/* ---------------------------------------------------------------------
   tools/runner.mjs
   Single-job execution engine bridging:
     - Exact Z[zeta_n] engine (maxima/js_port/src/)
     - Web Lab engine (js/ngon.js, js/ca.js, js/pathfind.js)
     - Calibration benchmarks (sierpinski-gasket, square-torus, square-patch)
   --------------------------------------------------------------------- */

import { buildCluster, clusterStats } from '../maxima/js_port/src/graph/lattice.js';
import {
  buildSierpinskiGasket,
  buildSquareTorus,
  buildSquarePatch,
} from '../maxima/js_port/src/graph/benchmarks.js';
import {
  bfsVolumes,
  estimateDeff,
  girthAtNode,
} from '../maxima/js_port/src/graph/analysis.js';
import { laplacianSpectrum, runKpm } from '../maxima/js_port/src/graph/spectral.js';
import {
  walkStatistics,
  intraSheetStatistics,
  alexanderOrbach,
} from '../maxima/js_port/src/dynamics/randomWalk.js';
import { analyzeHolonomy } from '../maxima/js_port/src/topology/holonomy.js';
import { distanceCatalog } from '../maxima/js_port/src/erdos/distances.js';
import { makeRng } from '../maxima/js_port/src/util/rng.js';
import {
  buildNgonLattice,
  buildSierpinski,
  buildPinwheel,
} from '../js/ngon.js';
import { CA } from '../js/ca.js';

export const DEFAULT_JOB_OPTS = {
  engine: 'exact',
  mode: 'ngon',
  n: 5,
  radius: 3,
  tauMode: 'z2',
  capThreshold: 0.3,
  pinwheelDims: [2, 1, 1],
  hypotenuseSheets: false,
  walks: 1000,
  walkSteps: 60,
  eigMaxN: 1200,
  kpmMoments: 128,
  kpmSamples: 16,
  maxPairs: 60000,
  maxCells: 200000,
  caFamily: 'life',
  caRule: 'B2/S23',
  caStates: 2,
  caThreshold: 1,
  caSeedShape: 'single',
  caDensity: 0.3,
  steps: 0,
  sampleEvery: 1,
  seed: 20250101,
  modules: ['bfs', 'spectral', 'kpm', 'randomWalk', 'holonomy', 'erdos'],
};

/**
 * Derive a deterministic uint32 sub-seed for job `jobId` from `baseSeed`.
 */
export function deriveSeed(baseSeed, jobId) {
  let h = (baseSeed ^ Math.imul(jobId + 1, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Adapt a Web Lab lattice (`js/ngon.js`) into the cluster interface expected by
 * `maxima/js_port/src/` graph/spectral/RW routines.
 */
function webLatticeToCluster(lattice, opts) {
  const tiles = lattice.tiles;
  const cells = tiles.map((t) => ({
    id: t.index,
    center: t.centroidF,
    chir: t.sigma & 1,
    sheet: t.sheet,
    x: t.centroidF[0],
    y: t.centroidF[1],
  }));
  const nbrs = tiles.map((t) => {
    const out = [];
    for (const nb of t.neighbors) {
      if (nb !== null && nb >= 0 && nb < tiles.length && nb !== t.index && !out.includes(nb)) {
        out.push(nb);
      }
    }
    return out;
  });
  // Ensure undirected symmetry for Sierpinski tree / any asymmetric links
  for (let i = 0; i < nbrs.length; i++) {
    for (const j of nbrs[i]) {
      if (!nbrs[j].includes(i)) nbrs[j].push(i);
    }
  }
  return {
    n: lattice.n ?? opts.n,
    ring: null,
    depth: lattice.radius ?? opts.radius,
    tauMode: opts.mode === 'ngon' ? 'z2' : 'none',
    chiralActive: opts.mode === 'ngon' && (lattice.n ?? opts.n) % 2 === 1,
    sheetModulus: lattice.groupOrder ?? 1,
    cells,
    nbrs,
    originId: 0,
    N: cells.length,
    vertexLoopLength: null,
    fiberOrder: lattice.groupOrder ?? 1,
    _webLattice: lattice,
  };
}

/**
 * Adapt an exact cluster (`maxima/js_port/src/`) into the lattice interface
 * expected by `js/ca.js:CA`.
 */
function clusterToCaLattice(cluster) {
  if (cluster._webLattice) return cluster._webLattice;
  const tiles = cluster.cells.map((c, idx) => ({
    index: idx,
    sheet: c.sheet,
    neighbors: cluster.nbrs[idx],
  }));
  return { tiles, groupOrder: cluster.sheetModulus || 1, n: cluster.n };
}

function shannonEntropy(state, numStates) {
  const n = state.length;
  if (n === 0) return 0;
  const counts = new Int32Array(numStates);
  for (let i = 0; i < n; i++) counts[state[i]]++;
  let H = 0;
  for (let v = 0; v < numStates; v++) {
    if (counts[v] === 0) continue;
    const p = counts[v] / n;
    H -= p * Math.log2(p);
  }
  return H;
}

function sheetAsymmetry(ca) {
  const by = ca.populationBySheet();
  const s0 = by.get(0) || 0;
  const s1 = by.get(1) || 0;
  const tot = s0 + s1;
  return tot > 0 ? (s0 - s1) / tot : 0;
}

function countDistinctCentroids(cluster) {
  const keys = new Set();
  if (cluster.ring) {
    for (const c of cluster.cells) keys.add(cluster.ring.key(c.center));
  } else {
    for (const c of cluster.cells) {
      keys.add(`${Math.round(c.x * 1e7) / 1e7},${Math.round(c.y * 1e7) / 1e7}`);
    }
  }
  return keys.size;
}

function localSlopeLast(cumulative) {
  const hi = cumulative.length - 2; // interior outermost
  if (hi < 2) return null;
  const y1 = cumulative[hi - 1];
  const y2 = cumulative[hi];
  if (y1 <= 0 || y2 <= 0) return null;
  return Math.log(y2 / y1) / Math.log(hi / (hi - 1));
}

function runCaSimulation(cluster, opts, jobId, timeseries) {
  const caLattice = clusterToCaLattice(cluster);
  const ca = new CA(caLattice, {
    numStates: opts.caStates,
    family: opts.caFamily,
    cyclicThreshold: opts.caThreshold,
    threshold: opts.caThreshold,
  });
  ca.setLifeRule(opts.caRule);

  if (opts.caSeedShape === 'random') {
    ca.randomize(opts.caDensity, opts.seed);
  } else {
    ca.seedShape(opts.caSeedShape, cluster.originId);
  }

  const seenHashes = new Map();
  let period = null;
  let lastActivity = 0;
  const stateHash = (arr) => Buffer.from(arr).toString('base64');

  const recordStep = (t, hammingDelta) => {
    const byObj = {};
    for (const [sh, cnt] of ca.populationBySheet().entries()) byObj[String(sh)] = cnt;
    timeseries.push({
      jobId,
      series: 'ca',
      t,
      population: ca.population(),
      density: cluster.N > 0 ? ca.population() / cluster.N : 0,
      bySheet: byObj,
      hammingDelta,
    });
  };

  seenHashes.set(stateHash(ca.state), 0);
  if (opts.sampleEvery > 0) recordStep(0, 0);

  const prev = new Uint8Array(ca.state.length);
  for (let t = 1; t <= opts.steps; t++) {
    prev.set(ca.state);
    ca.step();
    let delta = 0;
    for (let i = 0; i < prev.length; i++) if (prev[i] !== ca.state[i]) delta++;
    lastActivity = prev.length > 0 ? delta / prev.length : 0;

    if (period === null) {
      const h = stateHash(ca.state);
      if (seenHashes.has(h)) {
        period = t - seenHashes.get(h);
      } else if (seenHashes.size < 256) {
        seenHashes.set(h, t);
      }
    }

    if (opts.sampleEvery > 0 && t % opts.sampleEvery === 0) {
      recordStep(t, delta);
    }
  }

  const finalPop = ca.population();
  return {
    caFinalPop: finalPop,
    caFinalDensity: cluster.N > 0 ? finalPop / cluster.N : 0,
    caFinalEntropy: shannonEntropy(ca.state, ca.numStates),
    caFinalActivity: lastActivity,
    caSheetAsymmetry: sheetAsymmetry(ca),
    caPeriod: period,
  };
}

/**
 * Execute a single configured job and return { summary, timeseries }.
 */
export function executeJob(rawOpts = {}, jobId = 0) {
  const t0 = performance.now();
  const opts = { ...DEFAULT_JOB_OPTS, ...rawOpts };
  const mods = new Set(opts.modules);
  const rng = makeRng(opts.seed);
  const timeseries = [];

  // 1. Build cluster
  let cluster;
  if (opts.mode === 'sierpinski-gasket') {
    cluster = buildSierpinskiGasket(opts.radius);
  } else if (opts.mode === 'square-torus') {
    cluster = buildSquareTorus(opts.radius);
  } else if (opts.mode === 'square-patch') {
    cluster = buildSquarePatch(opts.radius);
  } else if (opts.engine === 'web') {
    let webLat;
    if (opts.mode === 'sierpinski') {
      webLat = buildSierpinski(opts.radius);
    } else if (opts.mode === 'pinwheel') {
      const [a, b, c] = opts.pinwheelDims;
      webLat = buildPinwheel({
        radius: opts.radius,
        a,
        b,
        c,
        hypotenuseSheets: opts.hypotenuseSheets,
      });
    } else {
      webLat = buildNgonLattice({ n: opts.n, radius: opts.radius, groupOrder: 2 });
    }
    cluster = webLatticeToCluster(webLat, opts);
  } else {
    cluster = buildCluster({
      n: opts.n,
      depth: opts.radius,
      tauMode: opts.tauMode,
      capThreshold: opts.capThreshold,
      maxCells: opts.maxCells,
    });
  }

  const stats = clusterStats(cluster);
  const distinctCentroids = countDistinctCentroids(cluster);

  const summary = {
    jobId,
    engine: opts.engine,
    mode: opts.mode,
    n: cluster.n,
    radius: opts.radius,
    tauMode: cluster.tauMode,
    seed: opts.seed,
    N: stats.N,
    distinctCentroids,
    edges: stats.totalEdges,
    degreeMean: Number(stats.degreeMean.toFixed(6)),
    degreeMax: stats.degreeMax,
    bipartiteViolations: stats.bipartiteViolations,
    vortexFraction: Number(stats.vortexFraction.toFixed(6)),
    vertexLoopLength: cluster.vertexLoopLength ?? null,
    vertexLoopTrivial:
      cluster.vertexLoopLength != null ? cluster.vertexLoopLength % 2 === 0 : null,
  };

  // 2. BFS volume growth & d_eff
  let dEffInterior = null;
  if (mods.has('bfs')) {
    const vols = bfsVolumes(cluster.nbrs, cluster.originId);
    // On periodic tori, shells wrap around after floor(L/2); restrict interior
    // fit to the pre-wrap scaling window [1, floor(L/2) - 1].
    const cumForFit =
      opts.mode === 'square-torus'
        ? vols.cumulative.slice(0, Math.max(4, Math.floor(cluster.L / 2)))
        : vols.cumulative;
    const fitInt = estimateDeff(cumForFit, { interior: true });
    const fitAll = estimateDeff(vols.cumulative, { interior: false });
    // Upper-half interior shell fit reduces r=1,2 origin-offset bias on large graphs
    const loUpper = Math.max(1, Math.floor((cumForFit.length - 1) / 2));
    const ux = [];
    const uy = [];
    for (let r = loUpper; r < cumForFit.length - 1; r++) {
      if (cumForFit[r] > 0) {
        ux.push(Math.log(r));
        uy.push(Math.log(cumForFit[r]));
      }
    }
    let dEffUpper = fitInt.slope;
    if (ux.length >= 2) {
      const mx = ux.reduce((a, b) => a + b, 0) / ux.length;
      const my = uy.reduce((a, b) => a + b, 0) / uy.length;
      let num = 0,
        den = 0;
      for (let i = 0; i < ux.length; i++) {
        num += (ux[i] - mx) * (uy[i] - my);
        den += (ux[i] - mx) ** 2;
      }
      if (den > 0) dEffUpper = num / den;
    }
    dEffInterior = fitInt.slope;
    summary.bfsMaxRadius = vols.radius;
    summary.dEffInterior = Number(fitInt.slope.toFixed(6));
    summary.dEffUpper = Number(dEffUpper.toFixed(6));
    summary.dEffAll = Number(fitAll.slope.toFixed(6));
    const loc = localSlopeLast(vols.cumulative);
    summary.dEffLocal = loc !== null ? Number(loc.toFixed(6)) : null;

    if (opts.sampleEvery > 0) {
      for (let r = 0; r < vols.shells.length; r++) {
        timeseries.push({
          jobId,
          series: 'bfs',
          r,
          shellSize: vols.shells[r],
          cumulativeN: vols.cumulative[r],
        });
      }
    }
  }

  // 3. Random walks
  if (mods.has('randomWalk') && opts.walks > 0 && opts.walkSteps > 0) {
    const msdHi = Math.max(4, Math.min(opts.walkSteps, Math.max(6, cluster.depth * 2)));
    const p0Hi = Math.max(6, Math.min(opts.walkSteps, Math.max(12, cluster.depth * 4)));
    const rw = walkStatistics(cluster, {
      walks: opts.walks,
      steps: opts.walkSteps,
      rng,
      msdWindow: [2, msdHi],
      p0Window: [2, p0Hi],
    });
    const intra = intraSheetStatistics(cluster, {
      walks: Math.min(opts.walks, 500),
      steps: opts.walkSteps,
      rng,
      msdWindow: [2, msdHi],
    });
    summary.dW = Number(rw.dW.toFixed(6));
    summary.dWIntra = Number(intra.dWIntra.toFixed(6));
    summary.dSpecP0 = Number(rw.dSpecP0.toFixed(6));
    summary.dSpecAO =
      dEffInterior !== null && rw.dW > 0
        ? Number(alexanderOrbach(dEffInterior, rw.dW).toFixed(6))
        : null;
    summary.crossingsPerStep = Number(rw.crossingsPerStep.toFixed(6));

    if (opts.sampleEvery > 0) {
      for (let t = 0; t <= opts.walkSteps; t += opts.sampleEvery) {
        timeseries.push({
          jobId,
          series: 'rw',
          t,
          msd: Number(rw.msd[t].toFixed(6)),
          p0: Number(rw.p0[t].toFixed(6)),
        });
      }
    }
  }

  // 4. Dense Laplacian spectrum (if N <= eigMaxN)
  if (mods.has('spectral') && opts.eigMaxN > 0) {
    const spec = laplacianSpectrum(cluster.nbrs, { maxN: opts.eigMaxN });
    if (!spec.skipped) {
      summary.dSpecDos = Number(spec.dos.dSpec.toFixed(6));
      summary.spectralGap = Number(spec.spectralGap.toFixed(6));
      summary.lambdaMax = Number(spec.lambdaMax.toFixed(6));
    } else {
      summary.dSpecDos = null;
      summary.spectralGap = null;
      summary.lambdaMax = null;
    }
  }

  // 5. KPM spectral density
  if (mods.has('kpm') && opts.kpmMoments > 0 && opts.kpmSamples > 0) {
    const kpm = runKpm(cluster, {
      moments: opts.kpmMoments,
      samples: opts.kpmSamples,
      rng,
      degreeMean: stats.degreeMean,
      degreeMax: stats.degreeMax,
    });
    summary.dSpecKpmCdf = Number(kpm.dSpecCdf.toFixed(6));
    summary.dSpecKpmTail = Number(kpm.dSpecTail.toFixed(6));
    summary.kpmMu0 = Number(kpm.rescale.mu0.toFixed(6));
  }

  // 6. Holonomy & girth
  if (mods.has('holonomy')) {
    const g = girthAtNode(cluster.nbrs, cluster.originId, 8);
    summary.girth = Number.isFinite(g) ? g : null;
    const hol = analyzeHolonomy(cluster, {
      maxLen: 6,
      groups: [2],
      root: cluster.originId,
    });
    summary.cycleCount = hol.cycleCount;
    summary.holonomyParityMismatches = hol.parityMismatches;
  }

  // 7. Exact Erdos distance catalog (only when exact CycRing is available)
  if (mods.has('erdos') && cluster.ring) {
    const maxPairs = opts.maxPairs === 0 ? Infinity : opts.maxPairs;
    const cat = distanceCatalog(cluster, { maxPairs });
    summary.distinctDistances = cat.count;
    summary.distancePairsEvaluated = cat.pairs;
    summary.distancePairsCapped = cat.capped;
  }

  // 8. Cellular Automaton (if steps > 0 or 'ca' module requested)
  if (opts.steps > 0 || mods.has('ca')) {
    const caRes = runCaSimulation(cluster, { ...opts, steps: Math.max(opts.steps, 1) }, jobId, timeseries);
    Object.assign(summary, caRes);
  }

  summary.wallTimeMs = Math.round(performance.now() - t0);
  return { summary, timeseries };
}
