# Publishable Research and Experiment Agenda — Pentagonal Lattice Geometry

> **Building on Existing Docs:** This agenda synthesizes and updates the earlier `docs/research_program.md` and `docs/critique.md` under the normative $\mathbb{Z}_2$ orientation-cover correction (`docs/sheet_fix.md`), the exact-arithmetic formulation in `docs/algorithm-and-math.md`, the literature boundaries in `docs/prior-work.md` (including the Guth–Katz theorem), and the headless CLI pipeline in `docs/cli-plan.md`.

---

## 1. Research Thesis & Target Venues

### Central Scientific Question

> **When edge-to-edge reflection of a regular $n$-gon is iterated in the exact cyclotomic ring $\mathbb{Z}[\zeta_n]$ without a planar non-overlap constraint, how do the algebraic rank $\varphi(n)$ and the choice of covering cocycle $\tau$ jointly determine the asymptotic volume-growth dimension $d_{\mathrm{eff}}$, the spectral dimension $d_{\mathrm{spec}}$, Alexander–Orbach transport closure, distinct-distance multiplicity, and cellular-automaton dynamical phases?**

This reframes the project away from refuted claims (spinor $4\pi$ holonomy, $\mathbb{Z}_{10}$ fibers, and impossible $O(\log N)$ distinct planar distances) toward a **rigorous, falsifiable, and publishable computational-mathematics investigation** of overlapping cyclotomic reflection covers.

### Target Publication Venues

| Venue                                                                                      | Focus & Fit                                                                                                                          | Expectations                                                                                                                  |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| _**Experimental Mathematics**_ (Taylor & Francis)                                          | Computational discovery of exact algebraic, geometric, and spectral scaling laws in $\mathbb{Z}[\zeta_n]$ reflection graphs.         | High numerical rigor, exact arithmetic, convergence proofs or sharp conjectures, reproducible code.                           |
| _**Physical Review E**_ (APS) or _**Journal of Statistical Mechanics (JSTAT)**_            | Anomalous diffusion, KPM spectral dimension $d_{\mathrm{spec}}$, Alexander–Orbach closure vs. cocycle-induced transport bottlenecks. | Finite-size scaling collapses, calibrated benchmarks (Sierpiński gasket), error bars over random ensembles.                   |
| _**Complex Systems**_ or _**Journal of Cellular Automata**_                                | Phase diagrams of outer-totalistic (`B/S`) and topology-coupled (`sheetflow`) CAs across regular $n$-gon covering graphs.            | Systematic rule/geometry sweeps, classification of gliders/oscillators/ash densities, comparison with Owens & Stepney (2010). |
| _**Journal of Open Source Software (JOSS)**_ / **arXiv (`math.CO`, `cond-mat.stat-mech`)** | Open-source exact cyclotomic covering-graph + KPM + CA laboratory with Playwright/Node reproducibility harness.                      | Clean CLI, automated test suite, documented API, benchmark verification.                                                      |

---

## 2. Research Questions & Falsifiable Hypotheses

Tied directly to the four research gaps identified in `docs/prior-work.md` (§6):

- **RQ1 (Pipeline Calibration — Gap 2):** Does the corrected KPM and random-walk pipeline recover known exact fractal and Euclidean dimensions on benchmark graphs?
  - **H1:** With the corrected KPM bound ($a = b = d_{\max} + 0.5$) and a true Sierpiński gasket adjacency graph (`level` $\in \{5, 6, 7\}$), the pipeline recovers $d_f = 1.585 \pm 0.03$, $d_w = 2.322 \pm 0.08$, and $d_{\mathrm{spec}}^{\mathrm{KPM}} = 1.365 \pm 0.06$, and recovers $d_{\mathrm{eff}} = d_w = d_{\mathrm{spec}} = 2.00 \pm 0.05$ on a periodic square torus ($L \ge 32$).
  - _Confirmation:_ All estimators fall within stated tolerances with monotonic error decay as graph size increases. _Refutation:_ Persistent bias $> 5\%$ indicates a remaining bug in the KPM window or random-walk fitting routine, halting downstream claims.

- **RQ2 (Asymptotic Volume & Spectral Dimension of Exact $\mathbb{Z}[\zeta_n] \times \mathbb{Z}_2$ Covers — Gap 1):** Does the pentagon's reported $d_{\mathrm{eff}} \approx 2.37$ at $R_{\mathrm{BFS}} = 3$ represent a converged fractional dimension, or a pre-asymptotic transient toward the algebraic rank $\varphi(n)$ (or exponential growth)?
  - **H2:** Because edge translations $c' = c + \zeta_n^k + \zeta_n^{k+1}$ generate a finitely generated abelian subgroup of $\mathbb{Z}[\zeta_n]$ of rank $r(n) \le \varphi(n)$ (with $r(5) = 4$), the volume $N(\le R)$ of the canonical $\mathbb{Z}_2$ reflection graph grows **polynomially** as $N(\le R) = \Theta(R^{r(n)})$ once $R \gg k_{\mathrm{close}}(n)$ — implying that the apparent $d_{\mathrm{eff}} \approx 2.37$ at $R = 3$ is a finite-depth crossover, and $d_{\mathrm{eff}}(R)$ drifts upward toward $r(5) = 4$ (and $d_{\mathrm{spec}} \to r(5)$) at large $R$.
  - _Confirmation:_ Local log-log slope $d_{\mathrm{eff}}(R) = \frac{\log(N(R)/N(R-1))}{\log(R/(R-1))}$ increases monotonically with $R$ for $R = 3 \dots 8$ and approaches $r(n)$ (e.g., $2$ for $n \in \{3,4,6\}$, $4$ for $n \in \{5,8,10,12\}$, $6$ for $n = 7$). _Refutation:_ $d_{\mathrm{eff}}(R)$ plateaus to a strictly non-integer value $< \varphi(n)$ across $R \in [5, 8]$ with $|\Delta d_{\mathrm{eff}}| < 0.05$, or grows exponentially ($\log N(R) \propto R$).

- **RQ3 (Canonical $\mathbb{Z}_2$ vs. Cocycle-Induced Sub-Diffusion — Gap 2):** Does the Alexander–Orbach relation $d_{\mathrm{spec}} = 2 d_{\mathrm{eff}} / d_w$ close on the canonical $\mathbb{Z}_2$ cover at large depth, and was the previously reported sub-diffusion ($d_{\mathrm{spec}} \approx 1.1$) an artifact of discovery-order `signed3` cocycles?
  - **H3:** Under `tauMode = "z2"`, $d_{\mathrm{spec}}^{\mathrm{KPM}}$, $d_{\mathrm{spec}}^{\mathrm{DOS}}$, and $2 d_{\mathrm{eff}} / d_w$ converge toward mutual agreement ($|d_{\mathrm{spec}}^{\mathrm{KPM}} - d_{\mathrm{spec}}^{\mathrm{AO}}| < 0.15$) as $R$ grows, whereas legacy `signed3` artificially lowers $d_{\mathrm{spec}}$ by fracturing the graph into weakly coupled sheet bottlenecks.
  - _Confirmation:_ Convergence of all three spectral estimators under `z2` alongside a statistically significant drop in $d_{\mathrm{spec}}$ under `signed3`. _Refutation:_ Persistent AO violation ($|d_{\mathrm{spec}}^{\mathrm{KPM}} - d_{\mathrm{spec}}^{\mathrm{AO}}| > 0.3$) even on large `z2` clusters after boundary-shell correction.

- **RQ4 (Distinct Distances & Guth–Katz Reconciliation — Gap 3):** How does the exact squared-distance count $D(N)$ scale with both total tiles $N$ and deduplicated planar centroids $N_{\mathrm{uniq}}$ when `maxPairs` truncation is removed?
  - **H4:** When measured against deduplicated planar centroids $N_{\mathrm{uniq}}$, $D(N_{\mathrm{uniq}})$ strictly obeys the Guth–Katz lower bound $\Omega(N_{\mathrm{uniq}} / \log N_{\mathrm{uniq}})$ (scaling as $\Theta(N_{\mathrm{uniq}} / (\log N_{\mathrm{uniq}})^\alpha)$ or faster), while any apparent sublinear $D / N$ compression in earlier runs is quantitatively explained by (a) multi-sheet centroid multiplicity $N / N_{\mathrm{uniq}} \le 2$ (under `z2`) or unbounded (under `signed3`) and (b) `maxPairs` truncation.
  - _Confirmation:_ Log-log regression of $D$ vs. $N_{\mathrm{uniq}}$ yields exponent $\beta \ge 0.85$ (consistent with $\Omega(N_{\mathrm{uniq}}/\log N_{\mathrm{uniq}})$) with uncapped pairs. _Refutation:_ Finding $\beta \ll 1$ for truly distinct planar points would signal a bug in `CycRing.absSquared` or `distanceCatalog`.

- **RQ5 (CA Phase Transitions Across $n$-gon Covers — Gap 4):** Under fixed outer-totalistic `B/S` rules and topology-coupled `sheetflow`, is the CA dynamical phase (extinct / frozen / periodic / active-chaotic) governed primarily by node degree $n$, or does the covering girth $k_{\mathrm{close}}(n)$ and $\mathbb{Z}_2$ sheet bipartition create distinct phases?
  - **H5:** For fixed binary rules (e.g. `B2/S23`, `B3/S23`), the critical initial density $\rho_c$ for survival shifts systematically with $n$, while `sheetflow` on odd-$n$ bipartite $\mathbb{Z}_2$ covers exhibits period-2 sheet-oscillation attractors absent on even-$n$ single-sheet covers.
  - _Confirmation:_ Statistically distinct phase boundaries and period-2 power-spectrum peaks separating odd-$n$ (`groupOrder = 2`) from even-$n$ (`groupOrder = 1`) covers. _Refutation:_ Identical asymptotic density and temporal spectra after rescaling birth/survival thresholds by degree $n$.

---

## 3. Experimental Program (CLI-Driven Studies)

All five suites run directly through `tools/cli.mjs` from `docs/cli-plan.md`:

| Suite                                    | Purpose                                                 | Sweep Grid & Controls                                                                                                                                                               | Seeds             | Key Metrics                                                                                                                       | Rough Compute Budget    |
| ---------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| **S1: Calibration Benchmarks**           | Test H1 on exact-solution graphs                        | `mode` $\in$ `{sierpinski-gasket (L=4..7), square-torus (L=16,32,64), square-patch (R=4..12)}`                                                                                      | 10                | $d_{\mathrm{eff}}, d_w, d_{\mathrm{spec}}^{\mathrm{KPM}}, d_{\mathrm{spec}}^{\mathrm{DOS}}, d_{\mathrm{spec}}^{P_0}$              | ~2 min (single machine) |
| **S2: Depth Convergence & Rank Scaling** | Test H2 across $n$ and $R_{\mathrm{BFS}}$               | `n` $\in \{3,4,5,6,7,8,10,12\}$, `radius` $\in \{2,3,4,5,6,7,8\}$ (capped at `maxCells=200000`), `tauMode="z2"`                                                                     | 10                | $N(R)$, local slope $d_{\mathrm{eff}}(R)$, girth, $d_{\mathrm{spec}}^{\mathrm{KPM}}$, $\lambda_1$                                 | ~30 min (8 workers)     |
| **S3: Cocycle Ablation & AO Closure**    | Test H3 (`z2` vs `none` vs `cap` vs `signed3`)          | `n` $\in \{4,5,8,10,12\}$, `radius` $\in \{4,5,6\}$, `tauMode` $\in$ `{z2, none, cap, kmodn, signed3}`, `walks=10000`, `walkSteps=400`                                              | 10                | $d_{\mathrm{spec}}^{\mathrm{KPM}}, d_{\mathrm{spec}}^{\mathrm{AO}}, d_w, d_w^{\mathrm{intra}}$, crossings/step, holonomy parity   | ~45 min (8 workers)     |
| **S4: Uncapped Exact Distance Catalog**  | Test H4 against Guth–Katz                               | `n` $\in \{4,5,6,8,12\}$, `radius` $\in \{2,3,4,5,6\}$, `maxPairs=0` (uncapped up to $N \le 5000$), `tauMode` $\in$ `{z2, none, signed3}`                                           | 1 (deterministic) | $N, N_{\mathrm{uniq}}, D(N_{\mathrm{uniq}})$, $D / (N_{\mathrm{uniq}}/\log N_{\mathrm{uniq}})$, Galois pairs, ring multiplicities | ~20 min (8 workers)     |
| **S5: CA Phase Diagrams & Sheetflow**    | Test H5 across rules and polygons                       | `n` $\in \{3,4,5,6,7,8,10,12\}$, `radius=5`, `caFamily` $\in$ `{life (B2/S12, B2/S23, B3/S23), parity, cyclic, sheetflow}`, `caDensity` $\in \{0.1, 0.2, \dots, 0.9\}$, `steps=200` | 20                | Final density, extinction fraction, Hamming activity, temporal period, sheet-asymmetry index                                      | ~30 min (8 workers)     |
| **S6: Robustness & Precision Audit**     | Quantify float64 tearing vs exact $\mathbb{Z}[\zeta_n]$ | `engine` $\in$ `{exact, web}`, `n` $\in \{5,7,8,10,12\}$, `radius` $\in \{2..7\}$                                                                                                   | 1                 | Tile-count discrepancy $\Delta N$, edge mismatch count, KPM moment sensitivity to $(M_{\mathrm{KPM}}, R_{\mathrm{KPM}})$          | ~5 min                  |

---

## 4. Metrics, Statistical Analysis & Figure Plan

### 4.1 New Observables to Add to the CLI

In addition to existing `maxima/js_port` metrics, `tools/cli.mjs` should compute:

- **Local shell growth exponent:** $d_{\mathrm{eff}}^{\mathrm{loc}}(r) = \frac{\log(N(\le r) / N(\le r-1))}{\log(r / (r-1))}$ to detect plateau vs. drift directly.
- **Deduplicated planar centroid count $N_{\mathrm{uniq}}$:** Number of distinct exact `R.key(center)` values in the cluster (separating planar points from multi-sheet lifts).
- **CA Hamming activity & sheet asymmetry:** $A(t) = \frac{1}{N}\sum_i \mathbf{1}[x_i^{(t)} \ne x_i^{(t-1)}]$ and $\Delta_{\mathrm{sheet}}(t) = \frac{\rho_{s=0}(t) - \rho_{s=1}(t)}{\rho_{s=0}(t) + \rho_{s=1}(t)}$.

### 4.2 Statistical Methodology

- **Uncertainty quantification:** Report medians and 95% percentile bootstrap confidence intervals ($B = 2000$ resamples) across random seeds for all stochastic estimators ($d_w$, $d_{\mathrm{spec}}^{\mathrm{KPM}}$, $d_{\mathrm{spec}}^{P_0}$, CA densities).
- **Power-law & asymptotic fits:** Report $R^2$, residual curvature (quadratic log-log term test to detect non-convergence), and sliding-window slope stability rather than single-window OLS alone.
- **Multiple comparisons:** Apply Benjamini–Hochberg FDR control ($q = 0.05$) when testing CA phase differences across $(n, \text{rule})$ grids.

### 4.3 Planned Figures & Tables

| Artifact     | Content                                                                                                                                                                                                                                           | Feeding CLI Command                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| **Figure 1** | Multi-panel geometric schematic: $n=5$ $\mathbb{Z}_2$ orientation cover (sheets 0 & 1), 10-step trivial vertex cycle, and `sheetflow` CA snapshot.                                                                                                | `node tools/cli.mjs render --n 5 --radius 3 ...`          |
| **Figure 2** | Calibration benchmark panel: Sierpiński gasket & square torus recovering exact $(d_f, d_w, d_{\mathrm{spec}})$ vs. system size (Suite S1).                                                                                                        | `node tools/cli.mjs benchmark --out results/s1`           |
| **Figure 3** | Convergence curves: local $d_{\mathrm{eff}}^{\mathrm{loc}}(R)$ and $d_{\mathrm{spec}}^{\mathrm{KPM}}(R)$ vs. $R_{\mathrm{BFS}}$ for $n \in \{4,5,6,7,8,10,12\}$ with horizontal lines at algebraic rank $r(n)$ (Suite S2).                        | `node tools/cli.mjs sweep --config tools/configs/s2.json` |
| **Figure 4** | Cocycle ablation & AO closure scatter: $d_{\mathrm{spec}}^{\mathrm{KPM}}$ vs. $2 d_{\mathrm{eff}} / d_w$ comparing `z2`, `none`, `cap`, and legacy `signed3` (Suite S3).                                                                          | `node tools/cli.mjs sweep --config tools/configs/s3.json` |
| **Figure 5** | Distinct distances $D(N_{\mathrm{uniq}})$ vs. $N_{\mathrm{uniq}}$ overlaid with the Guth–Katz $\Omega(N/\log N)$ reference curve and $\mathbb{Z}^2$ baseline (Suite S4).                                                                          | `node tools/cli.mjs sweep --config tools/configs/s4.json` |
| **Figure 6** | CA phase diagrams (extinction/activity heatmaps over $n \times \rho_0$) for `B2/S23`, `B3/S23`, and `sheetflow` (Suite S5).                                                                                                                       | `node tools/cli.mjs sweep --config tools/configs/s5.json` |
| **Table 1**  | Master exact-vs-empirical summary table across $n \in \{3,4,5,6,7,8,10,12\}$ (algebraic rank $\varphi(n)$, $k_{\mathrm{close}}(n)$, converged $d_{\mathrm{eff}}$, $d_{\mathrm{spec}}$, girth, and float64 tearing threshold $R_{\mathrm{tear}}$). | Aggregated from Suites S2, S4, S6                         |

---

## 5. Theoretical & Analytical Extensions

To elevate the manuscript from purely empirical to a strong _Experimental Mathematics_ or _PRE_ paper, three targeted analytical results are tractable:

1. **Theorem 1 (Exact Rank Bound for Abelian Reflection Translation Groups):** Prove that for every odd $n$, the centroid set of the edge-reflection graph lies in the $\mathbb{Z}$-module $\Lambda_n = \langle \zeta_n^k + \zeta_n^{k+1} \rangle_{\mathbb{Z}} \subset \mathbb{Z}[\zeta_n]$, compute its exact free abelian rank $r(n)$ (e.g., $r(5) = 4$), and derive the exact polynomial growth upper bound $N(\le R) = O(R^{r(n)})$ via word-length counting in $\mathbb{Z}^{r(n)} \rtimes \mathbb{Z}_2$.
1. **Theorem 2 (Universal Triviality of $\mathbb{Z}_2$ Vertex Holonomy for Odd $n$-gons):** Formally prove that for every odd $n \ge 3$, $k_{\mathrm{close}}(n) = \frac{2n}{\gcd(2n, n-2)}$ is even, hence the $\mathbb{Z}_2$ orientation holonomy around every vertex cycle is identically $0$ — giving a clean theorem-level replacement for the retracted spinor claim.
1. **Proposition 3 (Precision-Drift Bound for Float64 vs. Exact Cyclotomic Hashing):** Derive an analytical lower bound on the BFS depth $R_{\mathrm{tear}}(n)$ at which IEEE-754 trigonometric rounding in `js/ngon.js:tileKey` (snap $10^{-7}$) first diverges from exact $\mathbb{Z}[\zeta_n]$ equality, and verify it against Suite S6.

---

## 6. Paper Blueprint

### Working Title Candidates

1. _Overlapping Cyclotomic Reflection Covers: Volume Growth, Spectral Dimension, and Cellular Automata on Regular $n$-gon Graphs_
1. _From Angular Deficit to Cyclotomic Covers: Exact Algebraic Arithmetic, Spectral Transport, and Cellular Automata on Multi-Sheeted Polygon Lattices_
1. _Separating Geometry from Voltage Cocycles in Regular $n$-gon Covering Graphs_

### Draft Abstract Pitch

> Regular $n$-gons with $n \notin \{3, 4, 6\}$ cannot tile the Euclidean plane without overlap, yet iterating edge-to-edge reflection in the exact cyclotomic ring $\mathbb{Z}[\zeta_n]$ generates a canonical $\mathbb{Z}_2$ orientation double cover whose combinatorial geometry bridges periodic lattices and aperiodic quasicrystals. Using a deterministic, exact-arithmetic computational pipeline calibrated against the Sierpiński gasket and periodic square tori, we investigate the asymptotic volume growth ($d_{\mathrm{eff}}$), Laplacian and Kernel Polynomial Method spectral dimension ($d_{\mathrm{spec}}$), random-walk transport ($d_w$), exact distinct-distance scaling, and outer-totalistic cellular automata across $n \in \{3, \dots, 12\}$. We prove that vertex-loop $\mathbb{Z}_2$ holonomy is universally trivial for all odd $n$ and show how finite-depth crossovers and non-canonical voltage cocycles can mimic fractional dimensions and Alexander–Orbach violations at small radii. Finally, we reconcile exact cyclotomic distance multiplicities with the Guth–Katz lower bound and map dynamical phase diagrams for Life-like and sheet-coupled cellular automata on these overlapping covers.

### Section-by-Section Outline

1. **Introduction:** Motivate overlapping $n$-gon reflection covers; summarize the four main questions and contributions.
1. **Mathematical Background & Prior Work:** Cyclotomic rings $\mathbb{Z}[\zeta_n]$, cut-and-project sets, voltage graphs, Alexander–Orbach scaling, Guth–Katz theorem, and aperiodic CAs.
1. **Model & Exact-Arithmetic Construction:** Formalize the $\mathbb{Z}[\zeta_n] \times \mathbb{Z}_2$ reflection graph, prove Theorems 1–2, and contrast canonical $\mathbb{Z}_2$ vs. voltage cocycles (`cap`, `signed3`).
1. **Computational Pipeline & Calibration:** Describe `tools/cli.mjs`, KPM rescaling fix, and Suite S1 calibration results (Sierpiński gasket & square torus).
1. **Results:**
   - 5.1 Depth Convergence and Algebraic Rank Scaling (Suite S2)
   - 5.2 Cocycle Ablations and Alexander–Orbach Closure (Suite S3)
   - 5.3 Exact Distance Catalogs and Guth–Katz Scaling (Suite S4)
   - 5.4 Cellular Automaton Phase Diagrams and Sheetflow Oscillations (Suite S5)
   - 5.5 Exact Cyclotomic vs. Float64 Tearing Audit (Suite S6)
1. **Discussion:** Reconciling pre-asymptotic fractional dimensions with asymptotic polynomial rank; implications for overlapping vs. window-filtered quasicrystal models.
1. **Limitations & Future Work:** Memory limits at $R \ge 8$ for $n \ge 7$; 3D dodecahedral/icosahedral covers over $\mathbb{Q}(\sqrt{5})$ (Ticket C1); Conway–Radin infinite-orientation pinwheels.
1. **Reproducibility Statement:** Git SHA, Node.js/Playwright versions, exact `tools/cli.mjs` commands, and Zenodo/GitHub archive for all scripts and configs.

---

## 7. Threats to Validity, Risks & Execution Roadmap

### Key Risks & Mitigations

| Risk                                                                                                                           | Impact                                        | Mitigation                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pre-asymptotic boundary saturation** at small $R_{\mathrm{BFS}}$ masquerading as fractional $d_{\mathrm{eff}}$ or huge $d_w$ | High (already observed in `docs/critique.md`) | Always plot local slope $d_{\mathrm{eff}}^{\mathrm{loc}}(R)$ up to $R = 7\text{--}8$ and measure $d_{\mathrm{spec}}$ via fixed-bound KPM rather than short-radius RW alone. |
| **Exponential memory blow-up** for $n \ge 7$ (where $\varphi(n) \ge 6$)                                                        | Medium                                        | Use `maxCells = 200000` guard, compact `Int32Array` adjacency lists, and skip dense Jacobi diagonalization when $N > 1500$.                                                 |
| **Stale prose contaminating paper claims** (`README.md`, `entry.json`, `invariants_table.md`)                                  | High (credibility)                            | Treat `docs/sheet_fix.md` and `docs/algorithm-and-math.md` as single source of truth; update `README.md`/`entry.json` before public release.                                |
| **KPM spectral edge distortion** on boundary-heavy finite clusters                                                             | Medium                                        | Enforce safe rescaling $a = b = d_{\max} + 0.5$ and cross-validate against dense Jacobi eigenvalues at $N \le 1200$ and Sierpiński benchmark (Suite S1).                    |

### Phased Execution Roadmap

1. **Phase 1 — CLI & Calibration (Weeks 1–2):** Implement the 4 core fixes (`parseLifeRule`, Mulberry32, KPM rescaling, `radius=0`), add `benchmarks.js` (Sierpiński gasket + square torus), build `tools/cli.mjs`, and pass Suite S1 + `verify`.
1. **Phase 2 — Pilot Sweeps & Proof Verification (Weeks 3–4):** Run pilot versions of Suites S2–S6 at moderate depth; finalize proofs of Theorems 1–2 and Proposition 3; verify H2–H5 trends before committing full compute.
1. **Phase 3 — Full Experimental Campaign (Weeks 5–6):** Execute full multi-seed Suites S2–S6 via `worker_threads`; run bootstrap statistics and goodness-of-fit diagnostics.
1. **Phase 4 — Figures, Writing & Reproducibility Package (Weeks 7–8):** Generate Playwright Canvas snapshots (Figure 1) and data plots (Figures 2–6), update `README.md` / `entry.json` to match `sheet_fix.md`, and assemble the manuscript and reproducibility archive.
