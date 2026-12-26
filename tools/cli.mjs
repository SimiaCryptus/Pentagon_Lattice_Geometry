#!/usr/bin/env node
/* ---------------------------------------------------------------------
   tools/cli.mjs
   Unified headless CLI for Pentagonal Lattice Geometry (docs/cli-plan.md).

   Subcommands:
     run        Execute a single configured simulation and emit metrics.
     sweep      Run a parallel parameter grid via worker_threads.
     benchmark  Calibrate against Sierpinski gasket & square torus.
     render     Capture deterministic PNG snapshots (Playwright / canvas).
     verify     Check determinism, exact-vs-web parity, and Z2 invariants.

   Exit codes:
     0  Success
     1  Verification or benchmark assertion failure
     2  Invalid CLI arguments or malformed config
     3  Runtime error
   --------------------------------------------------------------------- */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { parseArgs } from 'node:util';
import { execSync } from 'node:child_process';
import { Worker } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';

import { DEFAULT_JOB_OPTS, deriveSeed, executeJob } from './runner.mjs';
import { renderSnapshot, runPlaywrightSession } from './render.mjs';
import { loadConfigInput, loadRecipesFile } from '../../../scripts/lib/experiment-cli-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LAB_ROOT = path.resolve(__dirname, '..');

function usage() {
  console.log(`Usage: node tools/cli.mjs <subcommand> [options]

Subcommands:
  run        Execute a single lattice/spectral/RW/holonomy/Erdos/CA run
  sweep      Run a parallel parameter grid from --config <file.json>
  benchmark  Calibrate pipeline on Sierpinski gasket & square torus
  render     Capture deterministic PNG snapshot (Playwright or node-canvas)
  verify     Check determinism, exact-vs-web parity, and Z2 invariants

Key Options:
  --engine <exact|web>          Engine (default: exact)
  --mode <ngon|pinwheel|sierpinski|sierpinski-gasket|square-torus|square-patch>
  --n <int>                     Polygon sides 3..24 (default: 5)
  --radius <int>                BFS depth / level / torus L (default: 3)
  --tau-mode <z2|none|every3|signed3|everyn|signedn|kmodn|cap>
  --cap-threshold <float>       Cut-and-project threshold (default: 0.3)
  --pinwheel-dims <a,b,c>       Pinwheel blade dims (default: 2,1,1)
  --walks <int>                 Random walk count (default: 1000)
  --walk-steps <int>            Steps per random walk (default: 60)
  --kpm-moments <int>           KPM Chebyshev moments (default: 128)
  --kpm-samples <int>           KPM probe vectors (default: 16)
  --max-pairs <int>             Erdos distance pair cap, 0=uncapped (default: 60000)
  --ca-family <name>            life|parity|cyclic|majority|threshold|diffusion|sheetflow|xor
  --ca-rule <B/S>               Life rule string (default: B2/S23)
  --ca-states <int>             CA states 2..16 (default: 2)
  --ca-threshold <int>          Cyclic/threshold count (default: 1)
  --ca-seed-shape <shape>       single|pair|triple|petal|all5|ring|line|random
  --ca-density <float>          Random CA fill density (default: 0.30)
  --steps <int>                 CA simulation steps (default: 0)
  --sample-every <int>          Time-series stride (default: 1)
  --seed <uint32>               Mulberry32 PRNG seed (default: 20250101)
  --config <path>               JSON config file for sweep
  --concurrency <int>           Worker thread count for sweep
  --out <dir>                   Output directory (default: results/<run-id>)
  --format <jsonl|csv|json>     Output format (default: jsonl)
  --renderer <auto|playwright|canvas>  Renderer backend for render
  --headless / --no-headless    Playwright headless toggle (default: true)
  --timeout <ms>                Timeout in ms (default: 60000)
  --quick                       Fast smoke mode for verify
  --quiet                       Suppress progress logs
`);
}

function getGitInfo() {
  try {
    const gitSha = execSync('git rev-parse --short HEAD', {
      cwd: LAB_ROOT,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
    const status = execSync('git status --porcelain', {
      cwd: LAB_ROOT,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
    return { gitSha, gitDirty: status.length > 0 };
  } catch {
    return { gitSha: 'unknown', gitDirty: false };
  }
}

function makeRunId(prefix) {
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19) + 'Z';
  return `${ts}_${prefix}`;
}

function toCsv(rows) {
  if (!rows.length) return '';
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const esc = (v) => {
    if (v === null || v === undefined) return '';
    const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\n') + '\n';
}

function writeOutputs(outDir, summaries, timeseries, meta, format = 'jsonl') {
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'run-meta.json'), JSON.stringify(meta, null, 2) + '\n');

  if (format === 'json') {
    fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summaries, null, 2) + '\n');
  } else {
    fs.writeFileSync(
      path.join(outDir, 'summary.jsonl'),
      summaries.map((r) => JSON.stringify(r)).join('\n') + (summaries.length ? '\n' : '')
    );
  }
  if (format === 'csv' || summaries.length > 0) {
    fs.writeFileSync(path.join(outDir, 'summary.csv'), toCsv(summaries));
  }
  if (timeseries.length > 0) {
    fs.writeFileSync(
      path.join(outDir, 'timeseries.jsonl'),
      timeseries.map((r) => JSON.stringify(r)).join('\n') + '\n'
    );
  }
}

function parseIntOpt(v, name, fallback) {
  if (v === undefined) return fallback;
  const n = Number.parseInt(v, 10);
  if (!Number.isFinite(n)) throw Object.assign(new Error(`Invalid integer for --${name}: ${v}`), { code: 2 });
  return n;
}

function parseFloatOpt(v, name, fallback) {
  if (v === undefined) return fallback;
  const x = Number.parseFloat(v);
  if (!Number.isFinite(x)) throw Object.assign(new Error(`Invalid number for --${name}: ${v}`), { code: 2 });
  return x;
}

function expandCartesian(grid) {
  const keys = Object.keys(grid);
  let combos = [{}];
  for (const k of keys) {
    const vals = Array.isArray(grid[k]) ? grid[k] : [grid[k]];
    const next = [];
    for (const c of combos) {
      for (const v of vals) next.push({ ...c, [k]: v });
    }
    combos = next;
  }
  return combos;
}

async function runSweepParallel(jobs, concurrency, quiet) {
  const workerPath = path.join(__dirname, 'worker.mjs');
  const poolSize = Math.max(1, Math.min(concurrency, jobs.length));
  const results = new Array(jobs.length);
  let nextIdx = 0;
  let completed = 0;
  let failed = 0;

  await new Promise((resolve, reject) => {
    let activeWorkers = 0;
    const spawnWorker = () => {
      if (nextIdx >= jobs.length) return;
      activeWorkers++;
      const w = new Worker(workerPath);
      const dispatch = () => {
        if (nextIdx >= jobs.length) {
          w.terminate();
          return;
        }
        const jobId = nextIdx++;
        w.postMessage({ jobId, opts: jobs[jobId] });
      };
      w.on('message', (msg) => {
        if (msg.ok) {
          results[msg.jobId] = msg.result;
        } else {
          failed++;
          results[msg.jobId] = {
            summary: { jobId: msg.jobId, error: msg.error },
            timeseries: [],
          };
        }
        completed++;
        if (!quiet && (completed % Math.max(1, Math.floor(jobs.length / 10)) === 0 || completed === jobs.length)) {
          console.log(`[sweep] ${completed}/${jobs.length} completed (${failed} failed)`);
        }
        dispatch();
      });
      w.on('error', (err) => {
        w.terminate();
        reject(err);
      });
      w.on('exit', () => {
        activeWorkers--;
        if (activeWorkers === 0 && completed === jobs.length) resolve();
      });
      dispatch();
    };
    for (let i = 0; i < poolSize; i++) spawnWorker();
  });

  return { results, failed };
}

async function cmdRun(opts, outDir, format, quiet) {
  const t0 = performance.now();
  const { summary, timeseries } = executeJob(opts, 0);
  const { gitSha, gitDirty } = getGitInfo();
  const meta = {
    runId: path.basename(outDir),
    subcommand: 'run',
    gitSha,
    gitDirty,
    timestamp: new Date().toISOString(),
    nodeVersion: process.version,
    command: process.argv.join(' '),
    config: opts,
    wallTimeMs: Math.round(performance.now() - t0),
    jobsTotal: 1,
    jobsSucceeded: 1,
  };
  writeOutputs(outDir, [summary], timeseries, meta, format);
  if (!quiet) {
    console.log(JSON.stringify(summary, null, 2));
    console.log(`\n[written] ${outDir}`);
  }
  return 0;
}

async function cmdSweep(configPath, cliConcurrency, outDir, format, quiet) {
  if (!configPath) {
    throw Object.assign(new Error('sweep requires --config <file.json>'), { code: 2 });
  }
  let cfg;
  try {
    cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (err) {
    throw Object.assign(new Error(`Failed to read sweep config ${configPath}: ${err.message}`), {
      code: 2,
    });
  }

  const baseCombos = expandCartesian(cfg.grid || {});
  const seeds = Array.isArray(cfg.seeds) && cfg.seeds.length ? cfg.seeds : [DEFAULT_JOB_OPTS.seed];
  const jobs = [];
  for (const combo of baseCombos) {
    for (const s of seeds) {
      jobs.push({
        ...DEFAULT_JOB_OPTS,
        engine: cfg.engine || 'exact',
        ...(cfg.fixed || {}),
        ...combo,
        modules: cfg.modules || DEFAULT_JOB_OPTS.modules,
        seed: deriveSeed(s, jobs.length),
      });
    }
  }

  const concurrency = cliConcurrency || Math.max(1, os.cpus().length - 1);
  if (!quiet) {
    console.log(`[sweep] Launching ${jobs.length} jobs across ${Math.min(concurrency, jobs.length)} workers...`);
  }
  const t0 = performance.now();
  const { results, failed } = await runSweepParallel(jobs, concurrency, quiet);
  const summaries = results.map((r) => r.summary);
  const timeseries = results.flatMap((r) => r.timeseries);
  const { gitSha, gitDirty } = getGitInfo();

  const meta = {
    runId: path.basename(outDir),
    subcommand: 'sweep',
    name: cfg.name || 'sweep',
    gitSha,
    gitDirty,
    timestamp: new Date().toISOString(),
    nodeVersion: process.version,
    command: process.argv.join(' '),
    config: cfg,
    wallTimeMs: Math.round(performance.now() - t0),
    jobsTotal: jobs.length,
    jobsSucceeded: jobs.length - failed,
  };
  writeOutputs(outDir, summaries, timeseries, meta, format);
  if (!quiet) console.log(`[written] ${outDir} (${jobs.length - failed}/${jobs.length} succeeded)`);
  return failed === 0 ? 0 : 1;
}

async function cmdBenchmark(outDir, format, quiet, seed) {
  const t0 = performance.now();
  const cases = [
    {
      label: 'sierpinski-gasket-L5',
      opts: {
        mode: 'sierpinski-gasket',
        radius: 5,
        walks: 3000,
        walkSteps: 120,
        eigMaxN: 400,
        kpmMoments: 256,
        kpmSamples: 24,
        modules: ['bfs', 'spectral', 'kpm', 'randomWalk'],
        seed,
      },
      checks: [
        { key: 'N', exact: 366 },
        { key: 'dEffUpper', min: 1.48, max: 1.68, target: Math.log(3) / Math.log(2) },
        { key: 'dW', min: 2.05, max: 2.65, target: Math.log(5) / Math.log(2) },
        { key: 'dSpecKpmCdf', min: 1.1, max: 1.65, target: (2 * Math.log(3)) / Math.log(5) },
      ],
    },
    {
      label: 'square-torus-L24',
      opts: {
        mode: 'square-torus',
        radius: 24,
        walks: 3000,
        walkSteps: 80,
        eigMaxN: 600,
        kpmMoments: 256,
        kpmSamples: 24,
        modules: ['bfs', 'spectral', 'kpm', 'randomWalk'],
        seed: seed + 1,
      },
      checks: [
        { key: 'N', exact: 576 },
        { key: 'dEffUpper', min: 1.8, max: 2.15, target: 2.0 },
        { key: 'dW', min: 1.8, max: 2.25, target: 2.0 },
        { key: 'dSpecDos', min: 1.8, max: 2.2, target: 2.0 },
      ],
    },
  ];

  const summaries = [];
  const timeseries = [];
  let allPassed = true;

  for (let i = 0; i < cases.length; i++) {
    const c = cases[i];
    const { summary, timeseries: ts } = executeJob(c.opts, i);
    const failures = [];
    for (const chk of c.checks) {
      const val = summary[chk.key];
      if (chk.exact !== undefined && val !== chk.exact) {
        failures.push(`${chk.key}=${val} (expected ${chk.exact})`);
      }
      if (chk.min !== undefined && (val === null || val < chk.min || val > chk.max)) {
        failures.push(`${chk.key}=${val} outside [${chk.min}, ${chk.max}] (theory ${chk.target.toFixed(3)})`);
      }
    }
    const passed = failures.length === 0;
    if (!passed) allPassed = false;
    summary.benchmark = c.label;
    summary.passed = passed;
    summary.failures = failures;
    summaries.push(summary);
    timeseries.push(...ts);
    if (!quiet) {
      console.log(
        `[benchmark] ${c.label}: ${passed ? 'PASS' : 'FAIL'} | N=${summary.N} d_eff=${summary.dEffInterior} d_w=${summary.dW} d_spec_dos=${summary.dSpecDos} d_spec_kpm=${summary.dSpecKpmCdf}`
      );
      if (!passed) console.log(`  failures: ${failures.join('; ')}`);
    }
  }

  const { gitSha, gitDirty } = getGitInfo();
  writeOutputs(
    outDir,
    summaries,
    timeseries,
    {
      runId: path.basename(outDir),
      subcommand: 'benchmark',
      gitSha,
      gitDirty,
      timestamp: new Date().toISOString(),
      nodeVersion: process.version,
      allPassed,
      wallTimeMs: Math.round(performance.now() - t0),
    },
    format
  );
  return allPassed ? 0 : 1;
}

async function cmdRender(opts, outDir, quiet) {
  const outPng = path.join(outDir, 'figures', `${opts.mode}_n${opts.n}_r${opts.radius}_t${opts.steps}.png`);
  const res = await renderSnapshot(opts, outPng);
  if (!quiet) {
    console.log(`[render] renderer=${res.renderer} file=${res.outPng}`);
    console.log(`[render] state=${JSON.stringify(res.stateSummary)}`);
  }
  return 0;
}

const POLY_TO_N = {
  triangle: 3,
  square: 4,
  pentagon: 5,
  hexagon: 6,
  heptagon: 7,
  octagon: 8,
  decagon: 10,
  dodecagon: 12,
};

function mapEnvelopeParamsToJobOpts(params = {}, baseOpts = DEFAULT_JOB_OPTS) {
  const out = { ...baseOpts };
  if (params.polyType) {
    if (params.polyType === 'pinwheel' || params.polyType === 'sierpinski') {
      out.mode = params.polyType;
    } else {
      out.mode = 'ngon';
      out.n = POLY_TO_N[params.polyType] ?? params.customN ?? out.n;
    }
  }
  if (params.customN !== undefined) out.n = Number(params.customN);
  if (params.radius !== undefined) out.radius = Number(params.radius);
  if (params.caFamily !== undefined) out.caFamily = params.caFamily;
  if (params.caLifeRule !== undefined) out.caRule = params.caLifeRule;
  if (params.caNumStates !== undefined) out.caStates = Number(params.caNumStates);
  if (params.caThreshold !== undefined) out.caThreshold = Number(params.caThreshold);
  if (params.caSeedShape !== undefined) out.caSeedShape = params.caSeedShape;
  if (params.caDensity !== undefined) {
    const d = Number(params.caDensity);
    out.caDensity = d > 1 ? d / 100 : d;
    if (params.caSeedShape === undefined) out.caSeedShape = 'random';
  }
  if (params.seed !== undefined) out.seed = Number(params.seed);
  return out;
}

async function cmdVerify(opts, quick, quiet, recipesPath) {
  const checks = [];
  const check = (name, ok, detail) => {
    checks.push({ name, ok, detail });
    if (!quiet) console.log(`[verify] ${ok ? 'PASS' : 'FAIL'} ${name}: ${detail}`);
  };

  // 1. Determinism check: same seed -> identical JSON (excluding wallTimeMs)
  const r1 = executeJob({ ...opts, steps: 10, caSeedShape: 'random', walks: 200, walkSteps: 20 }, 0).summary;
  const r2 = executeJob({ ...opts, steps: 10, caSeedShape: 'random', walks: 200, walkSteps: 20 }, 0).summary;
  const stripTime = (o) => {
    const c = { ...o };
    delete c.wallTimeMs;
    return JSON.stringify(c);
  };
  check('determinism', stripTime(r1) === stripTime(r2), `seed=${opts.seed}`);

  // 2. Z2 orientation cover invariants (bipartite + trivial vertex loop for odd n)
  const exact = executeJob(
    { ...opts, engine: 'exact', mode: 'ngon', tauMode: 'z2', modules: ['bfs', 'holonomy'] },
    0
  ).summary;
  check(
    'z2-bipartite',
    exact.bipartiteViolations === 0,
    `n=${opts.n} r=${opts.radius} bipartiteViolations=${exact.bipartiteViolations}`
  );
  check(
    'z2-vertex-holonomy',
    exact.vertexLoopTrivial === true && exact.holonomyParityMismatches === 0,
    `k_close=${exact.vertexLoopLength} parityMismatches=${exact.holonomyParityMismatches}`
  );

  // 3. Exact Z[zeta_n] vs Web Lab float64 parity on n=4 (square: identical keys)
  //    plus n=opts.n tile-count diagnostic (web includes vertex-frame `orient` in key).
  const parityR = quick ? Math.min(opts.radius, 3) : Math.min(opts.radius, 4);
  const exSq = executeJob(
    { ...opts, engine: 'exact', mode: 'ngon', n: 4, radius: parityR, tauMode: 'none', modules: ['bfs'] },
    0
  ).summary;
  const webSq = executeJob(
    { ...opts, engine: 'web', mode: 'ngon', n: 4, radius: parityR, modules: ['bfs'] },
    0
  ).summary;
  check(
    'exact-vs-web-centroid-parity',
    exSq.distinctCentroids === webSq.distinctCentroids,
    `n=4 r=${parityR} exact(centroids=${exSq.distinctCentroids}, N=${exSq.N}) vs web(centroids=${webSq.distinctCentroids}, N=${webSq.N})`
  );

  // 4. Optional Playwright live-UI parity check (runs automatically if Playwright is installed)
  if (!quick) {
    const pwRes = await runPlaywrightSession(
      { ...opts, radius: parityR, steps: 5, caSeedShape: 'random' },
      { inspectOnly: true }
    );
    if (pwRes.available) {
      const nodeCa = executeJob(
        { ...opts, engine: 'web', mode: 'ngon', radius: parityR, steps: 5, caSeedShape: 'random', modules: ['ca'] },
        0
      ).summary;
      check(
        'playwright-ui-parity',
        pwRes.stateSummary.tileCount === nodeCa.N &&
          pwRes.stateSummary.population === nodeCa.caFinalPop,
        `browser(N=${pwRes.stateSummary.tileCount}, pop=${pwRes.stateSummary.population}) vs node(N=${nodeCa.N}, pop=${nodeCa.caFinalPop})`
      );
    } else if (!quiet) {
      console.log(`[verify] SKIP playwright-ui-parity (${pwRes.reason})`);
    }
  }

  // 5. Optional curated recipes catalog verification
  if (recipesPath) {
    const catalog = loadRecipesFile(recipesPath);
    for (const r of catalog.recipes) {
      const p = r.envelope?.params || {};
      const isGeometryOnly = p.caOverlay === false;
      const jobOpts = mapEnvelopeParamsToJobOpts(p, {
        ...DEFAULT_JOB_OPTS,
        engine: isGeometryOnly ? 'exact' : 'web',
        tauMode: 'z2',
        modules: isGeometryOnly ? ['bfs', 'holonomy'] : ['bfs', 'ca'],
        steps: isGeometryOnly ? 0 : 20,
        seed: Number(r.launchFlags?.seed ?? DEFAULT_JOB_OPTS.seed),
      });
      const a = executeJob(jobOpts, 0).summary;
      const b = executeJob(jobOpts, 0).summary;
      const ok = stripTime(a) === stripTime(b) && a.N > 0;
      check(
        `recipe:${r.id}`,
        ok,
        `n=${jobOpts.n} r=${jobOpts.radius} N=${a.N}${!isGeometryOnly ? ` pop=${a.caFinalPop}` : ''}`
      );
    }
  }

  const allOk = checks.every((c) => c.ok);
  return allOk ? 0 : 1;
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.length === 0 || argv[0] === '--help' || argv[0] === '-h') {
    usage();
    process.exit(0);
  }
  const sub = argv[0];
  const rest = argv.slice(1);

  let parsed;
  try {
    parsed = parseArgs({
      args: rest,
      allowPositionals: false,
      options: {
        engine: { type: 'string' },
        mode: { type: 'string' },
        n: { type: 'string' },
        radius: { type: 'string' },
        'tau-mode': { type: 'string' },
        'cap-threshold': { type: 'string' },
        'pinwheel-dims': { type: 'string' },
        walks: { type: 'string' },
        'walk-steps': { type: 'string' },
        'kpm-moments': { type: 'string' },
        'kpm-samples': { type: 'string' },
        'max-pairs': { type: 'string' },
        'ca-family': { type: 'string' },
        'ca-rule': { type: 'string' },
        'ca-states': { type: 'string' },
        'ca-threshold': { type: 'string' },
        'ca-seed-shape': { type: 'string' },
        'ca-density': { type: 'string' },
        steps: { type: 'string' },
        'sample-every': { type: 'string' },
        seed: { type: 'string' },
        config: { type: 'string' },
        concurrency: { type: 'string' },
        out: { type: 'string' },
        format: { type: 'string' },
        renderer: { type: 'string' },
        headless: { type: 'boolean', default: true },
        'no-headless': { type: 'boolean', default: false },
        timeout: { type: 'string' },
        recipes: { type: 'string' },
        quick: { type: 'boolean', default: false },
        quiet: { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h', default: false },
      },
    });
  } catch (err) {
    console.error(`Argument error: ${err.message}`);
    process.exit(2);
  }

  const v = parsed.values;
  if (v.help) {
    usage();
    process.exit(0);
  }

  const pinwheelDims = v['pinwheel-dims']
    ? v['pinwheel-dims'].split(',').map((s) => Number.parseFloat(s))
    : DEFAULT_JOB_OPTS.pinwheelDims;

  let opts = {
    ...DEFAULT_JOB_OPTS,
    engine: v.engine ?? DEFAULT_JOB_OPTS.engine,
    mode: v.mode ?? DEFAULT_JOB_OPTS.mode,
    n: parseIntOpt(v.n, 'n', DEFAULT_JOB_OPTS.n),
    radius: parseIntOpt(v.radius, 'radius', DEFAULT_JOB_OPTS.radius),
    tauMode: v['tau-mode'] ?? DEFAULT_JOB_OPTS.tauMode,
    capThreshold: parseFloatOpt(v['cap-threshold'], 'cap-threshold', DEFAULT_JOB_OPTS.capThreshold),
    pinwheelDims,
    walks: parseIntOpt(v.walks, 'walks', DEFAULT_JOB_OPTS.walks),
    walkSteps: parseIntOpt(v['walk-steps'], 'walk-steps', DEFAULT_JOB_OPTS.walkSteps),
    kpmMoments: parseIntOpt(v['kpm-moments'], 'kpm-moments', DEFAULT_JOB_OPTS.kpmMoments),
    kpmSamples: parseIntOpt(v['kpm-samples'], 'kpm-samples', DEFAULT_JOB_OPTS.kpmSamples),
    maxPairs: parseIntOpt(v['max-pairs'], 'max-pairs', DEFAULT_JOB_OPTS.maxPairs),
    caFamily: v['ca-family'] ?? DEFAULT_JOB_OPTS.caFamily,
    caRule: v['ca-rule'] ?? DEFAULT_JOB_OPTS.caRule,
    caStates: parseIntOpt(v['ca-states'], 'ca-states', DEFAULT_JOB_OPTS.caStates),
    caThreshold: parseIntOpt(v['ca-threshold'], 'ca-threshold', DEFAULT_JOB_OPTS.caThreshold),
    caSeedShape: v['ca-seed-shape'] ?? DEFAULT_JOB_OPTS.caSeedShape,
    caDensity: parseFloatOpt(v['ca-density'], 'ca-density', DEFAULT_JOB_OPTS.caDensity),
    steps: parseIntOpt(v.steps, 'steps', DEFAULT_JOB_OPTS.steps),
    sampleEvery: parseIntOpt(v['sample-every'], 'sample-every', DEFAULT_JOB_OPTS.sampleEvery),
    seed: parseIntOpt(v.seed, 'seed', DEFAULT_JOB_OPTS.seed),
    renderer: v.renderer ?? 'auto',
    headless: v['no-headless'] ? false : v.headless,
    timeout: parseIntOpt(v.timeout, 'timeout', 60000),
  };

  if (v.config && sub === 'run') {
    const loaded = loadConfigInput(v.config);
    opts = mapEnvelopeParamsToJobOpts(loaded.params, opts);
  }

  const format = v.format ?? 'jsonl';
  const outDir = v.out ? path.resolve(v.out) : path.join(LAB_ROOT, 'results', makeRunId(sub));
  const concurrency = v.concurrency ? parseIntOpt(v.concurrency, 'concurrency', 1) : undefined;

  let code = 0;
  switch (sub) {
    case 'run':
      code = await cmdRun(opts, outDir, format, v.quiet);
      break;
    case 'sweep':
      code = await cmdSweep(v.config, concurrency, outDir, format, v.quiet);
      break;
    case 'benchmark':
      code = await cmdBenchmark(outDir, format, v.quiet, opts.seed);
      break;
    case 'render':
      code = await cmdRender(opts, outDir, v.quiet);
      break;
    case 'verify':
      code = await cmdVerify(opts, v.quick, v.quiet, v.recipes);
      break;
    default:
      console.error(`Unknown subcommand: ${sub}`);
      usage();
      process.exit(2);
  }
  process.exit(code);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(err && typeof err.code === 'number' ? err.code : 3);
});
