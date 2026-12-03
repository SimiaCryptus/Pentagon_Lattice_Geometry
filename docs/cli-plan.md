# Headless CLI and Automation Plan — Pentagonal Lattice Geometry

> **Goal:** Design a unified, deterministic, high-throughput CLI and headless verification pipeline for `quadratics/pentagon/` that bridges the existing exact-arithmetic Node.js port (`maxima/js_port/src/`) with the interactive web lab (`index.html`, `js/`), enabling large parameter sweeps, CA phase diagrams, Sierpiński gasket benchmarks, and automated publication-figure capture.

---

## 1. Architecture & Runtime Strategy

### 1.1 Browser Dependency Audit

A file-by-file audit of `quadratics/pentagon/` shows a clean natural separation between pure ES-module computation and browser-bound UI/rendering:

| File(s)                                                         | Browser / DOM Couplings                                                                                                      | Pure Node.js Ready?       |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| `js/ngon.js`, `js/lattice.js`                                   | **None.** Pure ES modules (`Math.*`, `Map`).                                                                                 | **Yes**                   |
| `js/field.js`, `js/geometry.js`, `js/affine.js`, `js/kdtree.js` | **None.** Pure ES modules.                                                                                                   | **Yes**                   |
| `js/ca.js`                                                      | **None** (`Uint8Array`, `Map`, `Set`). Uses `Math.random` only when `randomize(density, seed)` is called with `seed = null`. | **Yes**                   |
| `js/pathfind.js`                                                | Safe guard `typeof window !== 'undefined'` for `window.PATHFIND_DEBUG`; otherwise pure ES module.                            | **Yes**                   |
| `maxima/js_port/src/**/*.js` (excluding `ui/`)                  | **None.** Already runs under Node.js via `maxima/js_port/src/cli.js` with Mulberry32 PRNG (`util/rng.js`).                   | **Yes**                   |
| `js/render.js`                                                  | `HTMLCanvasElement`, `CanvasRenderingContext2D`, `window.devicePixelRatio`, `ResizeObserver`, `window.addEventListener`.     | No (Browser / Playwright) |
| `js/ui.js`                                                      | `document.*`, `window.MathJax`, `window.mermaid`, global `marked`, `fetch()`.                                                | No (Browser / Playwright) |
| `js/main.js`                                                    | `document.getElementById`, `requestAnimationFrame`, `performance.now()`, DOM event listeners.                                | No (Browser / Playwright) |

### 1.2 Recommended Strategy: **Hybrid (Node.js Engine + Playwright Verifier/Renderer)**

- **Primary Compute Engine — Pure Node.js (`tools/cli.mjs`):** Imports `maxima/js_port/src/` (exact $\mathbb{Z}[\zeta_n]$ clusters, KPM, random walks, holonomy, Erdős distance catalog) and `js/ngon.js` + `js/ca.js` + `js/pathfind.js` directly as native ES modules, using `node:worker_threads` for parallel parameter sweeps.
- **Visual Renderer & Parity Verifier — Playwright Headless Chromium:** Serves `quadratics/pentagon/` over a local ephemeral HTTP server (`node:http`), opens `index.html`, drives UI state via a thin `window.__PENTAGON_LAB__` hook, captures pixel-exact Canvas 2D PNGs for publication figures, and verifies that the live browser lattice/CA states match the Node.js engine.

| Criterion                                   | Pure Node.js                               | Playwright Only              | **Hybrid (Recommended)**             |
| ------------------------------------------- | ------------------------------------------ | ---------------------------- | ------------------------------------ |
| Sweep throughput ($10^3\text{--}10^5$ runs) | **Excellent** (native V8 + worker threads) | Poor (browser IPC overhead)  | **Excellent** (Node.js sweeps)       |
| Refactoring effort                          | Very low (math modules already pure)       | Low                          | **Low** (one thin `window` hook)     |
| Exact $\mathbb{Z}[\zeta_n]$ + Web UI parity | Cannot verify DOM/Canvas                   | Native                       | **Verified** via `verify` subcommand |
| Publication figure capture                  | Needs `node-canvas` native deps            | **Native** (Canvas 2D exact) | **Native** (Playwright `render`)     |
| GPU / WebGL required?                       | No (Canvas 2D only)                        | No                           | No                                   |

---

## 2. Code Decoupling & Refactoring Plan

All simulation modules in `js/` and `maxima/js_port/src/` are already DOM-free, so **zero breaking changes** to `index.html` or interactive behavior are needed. The minimal seams to add are:

1. **Expose a Read/Control Hook in `js/main.js` (non-invasive):**
   At the bottom of `js/main.js` (after `rebuild(); initDocs();`), attach a diagnostic handle:

   ```js
   window.__PENTAGON_LAB__ = {
     getState: () => ({ lattice, ca, currentTileIdx, options: view.options }),
     rebuild,
     stepCA: (k = 1) => {
       for (let i = 0; i < k; i++) ca.step();
       view.draw();
       updateCAStats();
     },
     seedRandom: (density, seed) => {
       ca.randomize(density, seed);
       ensureCAOverlayOn();
       view.draw();
       updateCAStats();
     },
     setView: (opts) => {
       Object.assign(view.options, opts);
       view.draw();
     },
   };
   ```

   This leaves all user interactions untouched while giving Playwright deterministic control over CA seeding and stepping.

1. **Targeted Correctness Fixes in Core Modules (required for valid research sweeps):**
   - `js/ca.js:parseLifeRule()`: Lift the `n <= 5` cap to `n <= 24` (or `n <= maxDegree`) so Life rules work properly on hexagons, octagons, decagons, and dodecagons.
   - `js/ca.js:randomize()`: Replace the 32-bit modulo-`1000000` LCG with Mulberry32 (matching `maxima/js_port/src/util/rng.js`) for better statistical uniformity when `seed !== null`.
   - `js/main.js:rebuild()`: Fix `parseInt(els.radius.value, 10) || 3` (use `Number.isFinite` so `radius = 0` works) and reconcile the `Math.min(8, ...)` clamp with `index.html`'s `max="12"`.
   - `maxima/js_port/src/graph/spectral.js:runKpm()`: Change KPM rescaling from `a = degreeMean, b = degreeMax + 1` to `a = degreeMax + 0.5, b = degreeMax + 0.5` (guaranteeing $\mathrm{spec}(L) \subseteq [0, 2d_{\max}] \subset [a-b, a+b]$ so Chebyshev polynomials never diverge on boundary-heavy clusters).
   - **New module `maxima/js_port/src/graph/benchmarks.js`:** Add a true **Sierpiński gasket** undirected adjacency graph builder `buildSierpinskiGasket(level)` (with $N = \frac{3^{\ell+1} + 3}{2}$ vertices and exact vertex-contact edges, distinct from `js/ngon.js:buildSierpinski`'s 3-ary tree) plus a periodic square torus `buildSquareTorus(L)` so the existing `bfsVolumes`, `walkStatistics`, `laplacianSpectrum`, and `runKpm` functions can be benchmarked directly (Control C1 & C2 from `docs/critique.md`).
1. **Root `package.json` (in `quadratics/pentagon/`):**
   Keep `"type": "module"` (required for native ES module imports of `js/*.js`), use Node's built-in `node:util` `parseArgs` (zero CLI runtime dependencies), and declare `playwright` as an optional `devDependency` solely for `render` and `verify`:

   ```json
   {
     "name": "pentagon-lattice-geometry",
     "private": true,
     "type": "module",
     "scripts": {
       "cli": "node tools/cli.mjs",
       "smoke": "node tools/cli.mjs verify --quick",
       "sweep:convergence": "node tools/cli.mjs sweep --config tools/configs/convergence.json"
     },
     "devDependencies": {
       "playwright": "^1.49.0"
     }
   }
   ```

---

## 3. CLI Specification

### 3.1 Invocation & Subcommands

```bash
node tools/cli.mjs <subcommand> [options]
# or via npm:
npm run cli -- <subcommand> [options]
```

| Subcommand  | Runtime                    | Purpose                                                                                                                                                                                                                     |
| ----------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `run`       | Node.js                    | Execute a single lattice + spectral/RW/holonomy/Erdős/CA analysis run and emit structured JSON/CSV.                                                                                                                         |
| `sweep`     | Node.js (`worker_threads`) | Run a Cartesian grid or config-driven batch across $(n, R_{\mathrm{BFS}}, \tau, \text{seed})$ or CA rule families; stream rows to `summary.jsonl` and `timeseries.jsonl`.                                                   |
| `benchmark` | Node.js                    | Run the exact spectral/RW pipeline on calibration controls (`sierpinski-gasket`, `square-torus`, `square-patch`) and assert tolerance against exact theoretical values.                                                     |
| `render`    | Playwright                 | Launch headless Chromium against `index.html`, configure polygon/display/CA state via `window.__PENTAGON_LAB__`, and save deterministic PNG snapshots (or frame sequences).                                                 |
| `verify`    | Hybrid (Node + Playwright) | Check determinism (same seed $\Rightarrow$ byte-identical output), graph/CA parity between Node.js and live browser UI, and float64 (`js/ngon.js`) vs. exact $\mathbb{Z}[\zeta_n]$ (`cyclotomic.js`) adjacency equivalence. |

### 3.2 Complete Flag Reference

Flags map 1-to-1 to the parameters in `docs/algorithm-and-math.md`:

| Flag              | Type                                                                                 | Default                | Maps To                                           | Description                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------ | ---------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `--engine`        | `exact` \| `web`                                                                     | `exact`                | `buildCluster` vs `buildNgonLattice`              | Exact $\mathbb{Z}[\zeta_n]$ engine vs. Web Lab float64 engine                                         |
| `--mode`          | `ngon` \| `pinwheel` \| `sierpinski` \| `sierpinski-gasket`                          | `ngon`                 | Lattice constructor                               | Geometry mode                                                                                         |
| `--n`             | `int` (`3..24`)                                                                      | `5`                    | $n$ (`n`)                                         | Polygon side count                                                                                    |
| `--radius`        | `int` (`0..12`)                                                                      | `3`                    | $R_{\mathrm{BFS}}$ (`radius`/`depth`)             | BFS hop depth                                                                                         |
| `--tau-mode`      | `z2` \| `none` \| `every3` \| `signed3` \| `everyn` \| `signedn` \| `kmodn` \| `cap` | `z2`                   | $\tau$ (`tauMode`)                                | Sheet-shift cocycle mode (exact engine)                                                               |
| `--cap-threshold` | `float`                                                                              | `0.3`                  | $\tau_{\mathrm{cap}}$ (`capThreshold`)            | Cut-and-project acceptance threshold                                                                  |
| `--pinwheel-dims` | `a,b,c`                                                                              | `2,1,1`                | $a, b, c$                                         | Pinwheel blade dimensions                                                                             |
| `--walks`         | `int`                                                                                | `1000`                 | $M_w$ (`walks`)                                   | Random walk ensemble size                                                                             |
| `--walk-steps`    | `int`                                                                                | `60`                   | $T$ (`steps`)                                     | Steps per random walk                                                                                 |
| `--kpm-moments`   | `int`                                                                                | `128`                  | $M_{\mathrm{KPM}}$ (`moments`)                    | Chebyshev expansion order                                                                             |
| `--kpm-samples`   | `int`                                                                                | `16`                   | $R_{\mathrm{KPM}}$ (`samples`)                    | KPM Rademacher probe vectors                                                                          |
| `--max-pairs`     | `int` (`0` = uncapped)                                                               | `60000`                | `maxPairs`                                        | Pair cap for exact distance catalog (`0` computes all $\binom{N}{2}$)                                 |
| `--ca-family`     | enum (8 families)                                                                    | `life`                 | $\mathcal{F}_{\mathrm{CA}}$ (`ca.family`)         | CA rule family (`life`, `parity`, `cyclic`, `majority`, `threshold`, `diffusion`, `sheetflow`, `xor`) |
| `--ca-rule`       | `string`                                                                             | `B2/S23`               | $(B, S)$ (`ca.lifeRule`)                          | Birth/survival string for `life`                                                                      |
| `--ca-states`     | `int` (`2..16`)                                                                      | `2`                    | $q$ (`ca.numStates`)                              | Number of CA states                                                                                   |
| `--ca-threshold`  | `int` (`1..5`)                                                                       | `1`                    | $\theta_{\mathrm{cyc}}$ / $\theta_{\mathrm{thr}}$ | Cyclic or threshold trigger count                                                                     |
| `--ca-seed-shape` | enum \| `random`                                                                     | `single`               | `seedShape` / `randomize`                         | Initial CA configuration (`single`, `pair`, `triple`, `petal`, `all5`, `ring`, `line`, `random`)      |
| `--ca-density`    | `float` (`0..1`)                                                                     | `0.30`                 | $\rho_0$ (`density`)                              | Random CA fill density                                                                                |
| `--steps`         | `int`                                                                                | `50`                   | CA generations                                    | Number of CA steps to simulate                                                                        |
| `--sample-every`  | `int`                                                                                | `1`                    | Sampling stride                                   | Record CA/RW time-series every $k$ steps                                                              |
| `--seed`          | `uint32`                                                                             | `20250101`             | `makeRng(seed)`                                   | Deterministic PRNG seed                                                                               |
| `--config`        | `path`                                                                               | —                      | Sweep JSON                                        | Path to batch sweep configuration JSON                                                                |
| `--concurrency`   | `int`                                                                                | `os.cpus().length - 1` | Worker pool size                                  | Parallel workers for `sweep`                                                                          |
| `--out`           | `dir`                                                                                | `results/<run-id>`     | Output directory                                  | Destination directory for data and artifacts                                                          |
| `--format`        | `jsonl` \| `csv` \| `json`                                                           | `jsonl`                | Output format                                     | Primary structured serialization format                                                               |
| `--headless`      | `bool`                                                                               | `true`                 | Playwright launch                                 | Run Chromium headless (`--no-headless` for visual debug)                                              |
| `--timeout`       | `ms`                                                                                 | `60000`                | Per-job timeout                                   | Maximum runtime per sweep job or Playwright render                                                    |
| `--quiet`         | `bool`                                                                               | `false`                | Logging                                           | Suppress progress stdout                                                                              |

### 3.3 Example Sweep Configuration Schema (`tools/configs/convergence.json`)

```json
{
  "name": "pentagon-convergence-sweep",
  "engine": "exact",
  "grid": {
    "n": [4, 5, 6, 7, 8, 10, 12],
    "radius": [3, 4, 5, 6],
    "tauMode": ["z2", "none", "cap", "signed3"]
  },
  "seeds": [101, 102, 103, 104, 105],
  "fixed": {
    "walks": 5000,
    "walkSteps": 200,
    "kpmMoments": 256,
    "kpmSamples": 32,
    "maxPairs": 0
  },
  "modules": ["bfs", "spectral", "kpm", "randomWalk", "holonomy", "erdos"]
}
```

### 3.4 Standard Exit Codes

| Code | Meaning                                                                                                                     |
| ---- | --------------------------------------------------------------------------------------------------------------------------- |
| `0`  | Success (all jobs completed and all `verify` / `benchmark` assertions passed).                                              |
| `1`  | Verification or benchmark assertion failure (e.g., determinism mismatch, parity divergence, Sierpiński tolerance exceeded). |
| `2`  | Invalid CLI arguments or malformed JSON config.                                                                             |
| `3`  | Runtime error (e.g., `maxCells` exceeded, Playwright timeout, I/O error).                                                   |

---

## 4. Determinism, Reproducibility & Observability

1. **Unified PRNG Seeding:** Every stochastic component—`walkStatistics`, `kpmMoments`, `commuteScaling`, and `CA.randomize`—takes an explicit Mulberry32 instance (`makeRng(seed)`). In `sweep`, each job derives an independent deterministic sub-seed `hash(baseSeed, jobIndex)` so parallel worker scheduling never affects results.
1. **Clock-Independent Stepping:** Headless CA runs call `ca.step()` in a tight synchronous loop (`for (let t = 0; t < steps; t++)`), completely bypassing `requestAnimationFrame` and `performance.now()`. In Playwright `render`, `caPlaying` remains `false` and frames advance strictly via `window.__PENTAGON_LAB__.stepCA(k)`.
1. **Run Manifest (`run-meta.json`):** Every CLI invocation writes `<out>/run-meta.json`:

   ```json
   {
     "runId": "2026-12-01T19-10-00Z_pentagon-convergence",
     "gitSha": "abc1234",
     "gitDirty": false,
     "timestamp": "2026-12-01T19:10:00.000Z",
     "nodeVersion": "v22.x.x",
     "playwrightVersion": "1.49.0",
     "command": "node tools/cli.mjs sweep --config tools/configs/convergence.json",
     "config": { "...": "..." },
     "wallTimeMs": 14280,
     "jobsTotal": 140,
     "jobsSucceeded": 140
   }
   ```

---

## 5. Data Output Schema

### 5.1 Directory Layout & `.gitignore`

```text
results/
  <run-id>/
    run-meta.json          # Provenance manifest
    summary.jsonl          # One JSON object per completed simulation run
    summary.csv            # Optional flat CSV projection
    timeseries.jsonl       # Step-by-step CA / RW / BFS shell curves
    figures/               # Playwright PNG snapshots (if `render` invoked)
```

Add `quadratics/pentagon/results/` to `.gitignore` so multi-megabyte sweep dumps are never committed to version control (only small curated summary tables or plots go into paper artifacts).

### 5.2 Per-Run Summary Row (`summary.jsonl`)

```json
{
  "jobId": 12,
  "engine": "exact",
  "mode": "ngon",
  "n": 5,
  "radius": 5,
  "tauMode": "z2",
  "seed": 101,
  "N": 1234,
  "distinctCentroids": 617,
  "edges": 2500,
  "degreeMean": 4.05,
  "degreeMax": 5,
  "bipartiteViolations": 0,
  "girth": 10,
  "dEffInterior": 2.412,
  "dEffAll": 2.501,
  "dW": 3.18,
  "dWIntra": 0.0,
  "dSpecP0": 1.52,
  "dSpecAO": 1.517,
  "dSpecDos": 1.88,
  "dSpecKpmCdf": 1.84,
  "dSpecKpmTail": 1.79,
  "spectralGap": 0.0412,
  "lambdaMax": 9.81,
  "vortexFraction": 1.0,
  "vertexLoopLength": 10,
  "vertexLoopTrivial": true,
  "distinctDistances": 248,
  "distancePairsCapped": false,
  "caFinalPop": 312,
  "caFinalEntropy": 0.89,
  "caPeriod": null,
  "wallTimeMs": 314
}
```

### 5.3 Time-Series Row (`timeseries.jsonl`)

```json
{
  "jobId": 12,
  "series": "ca",
  "t": 10,
  "population": 145,
  "density": 0.1175,
  "bySheet": { "0": 72, "1": 73 },
  "hammingDelta": 48
}
```

(For `series: "rw"`, rows record `{ jobId, series: "rw", t, msd, p0, sheetCrossings }`; for `series: "bfs"`, rows record `{ jobId, series: "bfs", r, shellSize, cumulativeN }`.)

---

## 6. Implementation & Verification Checklist

### Phased Build Steps

1. **Phase 1 — Core Fixes & MVP CLI (`run` + `benchmark`):**
   - Apply the 4 targeted fixes (`parseLifeRule`, `CA.randomize` Mulberry32, `runKpm` rescaling, `radius=0`).
   - Add `maxima/js_port/src/graph/benchmarks.js` (`buildSierpinskiGasket`, `buildSquareTorus`).
   - Implement `tools/cli.mjs` supporting `run` and `benchmark`.
1. **Phase 2 — Parallel Sweep Runner (`sweep`):**
   - Add `node:worker_threads` job dispatcher, streaming `summary.jsonl`/`timeseries.jsonl` writer, and `run-meta.json` manifest.
1. **Phase 3 — Playwright Visual & Parity Harness (`render` + `verify`):**
   - Add `window.__PENTAGON_LAB__` hook to `js/main.js`.
   - Implement ephemeral HTTP server + Playwright controller for deterministic PNG capture and live-UI parity verification.

### Smoke-Test Commands & Expected Assertions

```bash
# 1. Determinism check: two identical runs must produce byte-identical JSON
node tools/cli.mjs run --n 5 --radius 3 --seed 42 --out /tmp/pent-run1
node tools/cli.mjs run --n 5 --radius 3 --seed 42 --out /tmp/pent-run2
diff /tmp/pent-run1/summary.jsonl /tmp/pent-run2/summary.jsonl

# 2. Calibration benchmark: Sierpinski gasket & square torus within tolerance
# Expected: Sierpinski d_eff in [1.55, 1.62], d_w in [2.25, 2.40], d_spec_kpm in [1.30, 1.43]
# Expected: Square torus d_eff in [1.95, 2.05], d_w in [1.95, 2.05], d_spec_kpm in [1.95, 2.05]
node tools/cli.mjs benchmark --out /tmp/pent-bench

# 3. Web vs Exact Engine parity & Z2 holonomy invariant check
# Expected: 0 bipartite violations for odd n; identical tile count & degree histogram
#           between js/ngon.js and cyclotomic.js at radius <= 5; exit code 0
node tools/cli.mjs verify --n 5 --radius 4

# 4. Headless Playwright snapshot capture (< 10 s wall time)
node tools/cli.mjs render --n 5 --radius 3 --ca-family sheetflow --steps 12 --out /tmp/pent-fig
```
