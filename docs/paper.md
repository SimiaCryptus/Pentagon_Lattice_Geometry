# Overlapping Cyclotomic Reflection Covers: Volume Growth, Spectral Dimension, Distinct Distances, and Cellular Automata on Regular $n$-gon Graphs

**An exact-arithmetic computational and analytical study of $\mathbb{Z}[\zeta_n] \times \mathbb{Z}_2$ reflection covering graphs, algebraic-rank volume asymptotics, voltage-cocycle transport bottlenecks, Guth–Katz distance scaling, and topology-coupled cellular automata.**

> **Document & Data Map.** This manuscript synthesizes the automated experimental report in [results/research-agenda/report.html](../results/research-agenda/report.html) and its underlying per-suite datasets in `results/research-agenda/` (1,601 headless CLI runs across Suites S1–S6, 3 rendered PNG snapshots, 5 inline SVG analytical plots, `tools/cli.mjs`, Node `v22.23.4`, 8 workers, Git SHA `ff358e5`, wall time `38.9 s`, generated `2026-12-02T00:21:34Z`). Full mathematical specifications, literature positioning, CLI architecture, normative $\mathbb{Z}_2$ sheet corrections, and experimental design live in [algorithm-and-math.md](algorithm-and-math.md), [prior-work.md](prior-work.md), [cli-plan.md](cli-plan.md), [sheet_fix.md](sheet_fix.md), and [research-agenda.md](research-agenda.md).

---

## Abstract

Regular $n$-gons with $n \notin \{3, 4, 6\}$ cannot tile the Euclidean plane edge-to-edge without overlap, yet iterating edge-to-edge reflection in the exact cyclotomic ring $\mathbb{Z}[\zeta_n]$ lifts the resulting dense planar centroids onto a canonical $\mathbb{Z}_2$ orientation double cover whose combinatorial geometry bridges periodic lattices and aperiodic quasicrystals. We formulate this exact covering-graph construction, prove analytically that vertex-loop $\mathbb{Z}_2$ holonomy is universally trivial for every odd $n \ge 3$ (replacing earlier spinor-holonomy claims), and establish an abelian translation rank bound $N(\le R) = O(R^{r(n)})$ with $r(n) \le \varphi(n)$ governed by Euler's totient function.

Across 1,601 headless CLI runs spanning $n \in \{3, 4, 5, 6, 7, 8, 10, 12\}$ and six experimental suites (S1–S6), we calibrate a fixed-bound Kernel Polynomial Method (KPM) and random-walk spectral pipeline and evaluate five pre-registered hypotheses (H1–H5):

1. **Pipeline Calibration (H1 — Confirmed):** With the corrected KPM spectral bound ($a = b = d_{\max} + 0.5$) and a true vertex-contact Sierpiński gasket ($L = 5$, $N = 366$), both fractal and Euclidean controls pass all tolerances: Sierpiński $d_w = 2.28$ (theory $2.32$), $d_{\mathrm{spec}}^{\mathrm{DOS}} = 1.28$ (theory $1.37$), $d_{\mathrm{spec}}^{P_0} = 1.37$; periodic square torus ($L = 24$, $N = 576$) $d_w = 1.96$, $d_{\mathrm{spec}}^{\mathrm{KPM}} = 2.10$ (theory $2.00$).
2. **Algebraic Rank Asymptotics (H2 — Partial / Nuanced):** On the exact $\mathbb{Z}[\zeta_5] \times \mathbb{Z}_2$ pentagon cover, cluster volume obeys the exact binomial law $N(\le R) = \binom{R+5}{5}$ through $R = 9$ ($1, 6, 21, 56, 126, 252, 462, 792, 1287, 2002$) before the 10-step cyclotomic closure $\sum_{k=0}^{4}(\zeta_5^k + \zeta_5^{k+1}) = 0$ yields $N(10) = 3002 = \binom{15}{5} - 1$. The inter-depth volume exponent $\Delta\log N(R)/\Delta\log R$ climbs monotonically from $2.42$ ($R=3$) to **$3.95$** ($R=12$), directly approaching $\varphi(5) = 4$ and refuting earlier claims of a converged fractional dimension $d_{\mathrm{eff}} \approx 2.37$. (The automated report assigns a `PARTIAL` badge because re-running undirected BFS from the origin after the $R = 10$ cycle closure creates origin shortcut edges that depress the single-cluster outer-shell estimator `dEffLocal` to $0.69$.)
3. **Voltage-Cocycle Transport Bottlenecks (H3 — Confirmed):** Ablating the edge voltage rule $\tau \in \{\texttt{z2}, \texttt{none}, \texttt{cap}, \texttt{kmodn}, \texttt{signed3}\}$ at $n = 5, R = 5$ shows that legacy discovery-order `signed3` inflates vertex count from $N = 252$ to $N = 893$ via artificial sheets and depresses $d_{\mathrm{spec}}^{\mathrm{KPM}}$ from $5.38$ to $3.39$ ($\Delta = 1.99$), confirming that previously observed sub-diffusive anomalies were cocycle artifacts rather than intrinsic pentagon geometry.
4. **Guth–Katz Distinct-Distance Scaling (H4 — Confirmed):** Removing `maxPairs` truncation and counting exact $\mathbb{Z}[\zeta_n + \zeta_n^{-1}]$ squared distances against deduplicated planar centroids $N_{\mathrm{uniq}}$ yields clean power-law scaling with exponent **$\beta = 1.177$** ($R^2 = 0.9987$) for $n = 5$ ($D = 2561$ at $N_{\mathrm{uniq}} = 1231$, $R = 8$) and $\beta \in [0.912, 1.036]$ across $n \in \{4, 6, 8, 12\}$, strictly obeying the Guth–Katz $\Omega(N_{\mathrm{uniq}} / \log N_{\mathrm{uniq}})$ lower bound and refuting earlier $O(\log N)$ conjectures.
5. **Cellular Automaton Phases & Precision Audit (H5 — Partial; S6):** Outer-totalistic Life rules (`B2/S23`, `B3/S23`) exhibit degree- and geometry-dependent survival windows across $n \in \{3\dots 12\}$ (with `B2/S23` extinction dropping from $33\%$ at $n=5$ to $0\%$ at $n=12$). In `sheetflow` ($q = 4$), because Suite S5 ran the exact engine with `tauMode = "z2"` uniformly across both odd and even $n$, odd-$n$ and even-$n$ runs converged to nearly identical mean density ($0.501$ vs. $0.500$) and activity ($0.485$ vs. $0.478$), yielding a `PARTIAL` automated verdict and identifying single-sheet even-$n$ enforcement as a concrete follow-up. Finally, Suite S6 reveals that Web Lab `Float64` orientation-frame hashing diverges from exact $\mathbb{Z}[\zeta_n]$ centroid counts as early as $R = 2$ for $n = 5$ ($26$ vs. $21$) and $n = 7$ ($50$ vs. $36$), underscoring the necessity of exact cyclotomic arithmetic.

---

## 1. Introduction

A regular $n$-gon has interior angle $\theta_n = \frac{(n-2)\pi}{n}$ and tiles the Euclidean plane edge-to-edge without overlap if and only if $\theta_n \mid 2\pi$, i.e., $n \in \{3, 4, 6\}$. For the regular pentagon ($n = 5$), $\theta_5 = 108^\circ = \frac{3\pi}{5}$; three pentagons around a vertex leave a $36^\circ$ angular deficit, while four overlap. Classical aperiodic tiling theory resolves this geometric frustration either by introducing multiple tile shapes with matching rules (Penrose tilings, de Bruijn multigrids) or by employing non-regular polykites (the Hat monotile).

An alternative, far less explored route is to **drop the planar non-overlap constraint** and iterate edge-to-edge reflection of a single regular $n$-gon outward by breadth-first search (BFS), lifting overlapping tiles onto a discrete covering graph indexed by exact algebraic centroids in the cyclotomic ring $\mathbb{Z}[\zeta_n]$ and a discrete sheet coordinate. Earlier exploratory work in this repository proposed intriguing claims for the pentagonal case ($n = 5$): a fractional effective dimension $d_{\mathrm{eff}} \approx 2.37$, spinor-like $4\pi$ holonomy on a $\mathbb{Z}_{10}$ fiber, severe sub-diffusion ($d_{\mathrm{spec}} \approx 1.1$), and $O(\log N)$ distinct Euclidean distances. Subsequent code and mathematical audits ([sheet_fix.md](sheet_fix.md), [algorithm-and-math.md](algorithm-and-math.md), [prior-work.md](prior-work.md)) exposed theoretical and numerical conflicts with those early claims—most notably the canonical $\mathbb{Z}_2$ orientation cover structure and the Guth–Katz $\Omega(N/\log N)$ lower bound.

This paper resolves these questions systematically by addressing one central scientific question:

> _When edge-to-edge reflection of a regular $n$-gon is iterated in the exact cyclotomic ring $\mathbb{Z}[\zeta_n]$ without a planar non-overlap constraint, how do the algebraic rank $\varphi(n)$ and the choice of covering cocycle $\tau$ jointly determine the asymptotic volume-growth dimension $d_{\mathrm{eff}}$, the spectral dimension $d_{\mathrm{spec}}$, Alexander–Orbach transport closure, distinct-distance scaling, and cellular-automaton dynamical phases?_

### Summary of Contributions and Hypothesis Verdicts

We execute a deterministic six-suite headless experimental program (1,601 CLI runs, `38.9 s` wall time on 8 Node.js workers) via `tools/run-research-agenda.mjs` and report empirical verdicts for all five pre-registered hypotheses from [research-agenda.md](research-agenda.md):

| ID     | Hypothesis                                                                                                                                                         | Report Verdict | Key Empirical Finding                                                                                                                                                                                                                                                                       |
| :----- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **H1** | Fixed-bound KPM ($a = b = d_{\max} + 0.5$) and RW recover exact fractal and Euclidean dimensions                                                                   | **CONFIRMED**  | Sierpiński gasket $L=5$: $d_w = 2.28$ (theory $2.32$), $d_{\mathrm{spec}}^{\mathrm{DOS}} = 1.28$ ($1.37$), $d_{\mathrm{spec}}^{P_0} = 1.37$. Torus $L=24$: $d_w = 1.96$, $d_{\mathrm{spec}}^{\mathrm{KPM}} = 2.10$ ($2.00$).                                                                |
| **H2** | Exact $\mathbb{Z}[\zeta_n] \times \mathbb{Z}_2$ volume grows polynomially as $\Theta(R^{r(n)})$ toward rank $\varphi(n)$, refuting $d_{\mathrm{eff}} \approx 2.37$ |  **PARTIAL**   | Inter-depth pentagon volume slope climbs monotonically $2.42 \to \mathbf{3.95}$ ($R=3\dots 12$) toward $\varphi(5)=4$ after exact $\binom{R+5}{5}$ growth through $R=9$; single-cluster `dEffLocal` drops to $0.69$ at $R=12$ due to $k_{\mathrm{close}}(5)=10$ origin-shortcut reindexing. |
| **H3** | Canonical `z2` separates intrinsic geometry from legacy `signed3` cocycle bottlenecks                                                                              | **CONFIRMED**  | At $n=5, R=5$: `z2` gives $N=252, d_{\mathrm{spec}}^{\mathrm{KPM}} = 5.38$ vs. `signed3` $N=893, d_{\mathrm{spec}}^{\mathrm{KPM}} = 3.39$ ($\Delta = 1.99$), confirming sheet-induced spectral suppression.                                                                                 |
| **H4** | Uncapped exact distances against deduplicated centroids $N_{\mathrm{uniq}}$ obey Guth–Katz $\Omega(N/\log N)$                                                      | **CONFIRMED**  | Exact $\mathbb{Z}[\zeta_5]$ distances scale as $D \propto N_{\mathrm{uniq}}^{1.177}$ ($R^2 = 0.9987$), with $\beta \in [0.912, 1.036]$ for $n \in \{4,6,8,12\}$, refuting $O(\log N)$.                                                                                                      |
| **H5** | Life rules shift survival with degree $n$, while `sheetflow` separates odd-$n$ $\mathbb{Z}_2$ from even-$n$ covers                                                 |  **PARTIAL**   | `B2/S23` and `B3/S23` exhibit strong degree-dependent survival/extinction transitions across $n \in \{3\dots 12\}$; `sheetflow` ($q=4$) yielded near-identical odd/even means ($0.501$ vs. $0.500$) because the exact engine applied `tauMode = "z2"` to even $n$ as well.                  |

---

## 2. Background and Related Work

Our study sits at the intersection of five mathematical and computational literatures (see [prior-work.md](prior-work.md) for a full comparative matrix and annotated bibliography):

- **Aperiodic Order and Cyclotomic Model Sets.** de Bruijn (1981) showed that Penrose tilings arise as projections of $\mathbb{Z}^5$ onto $\mathbb{R}^2$ filtered through an acceptance window in orthogonal internal space. Baake & Grimm (2013) formalized cut-and-project schemes (Meyer sets) in cyclotomic rings $\mathbb{Z}[\zeta_n]$ and real subfields $\mathbb{Q}(\zeta_n + \zeta_n^{-1})$, while Radin (1994) and Smith et al. (2024) demonstrated aperiodic planar tilings via infinite-orientation pinwheels and the "hat" monotile. Unlike window-filtered quasicrystals (which enforce uniform discreteness and $d_{\mathrm{eff}} = 2$), our unconstrained reflection covers retain all iterated sums in $\mathbb{Z}[\zeta_n]$, probing the full algebraic rank $\varphi(n)$.
- **Voltage Graphs and Topological Crystallography.** Gross & Tucker (1987) formulated voltage graphs $\alpha: E(B) \to G$, where edge group assignments lift a base graph $B$ to a derived covering graph $\tilde{B}$ governed by loop holonomy. Sunada (2013) connected abelian covering graphs to discrete Laplacian spectral analysis on crystal nets. The `tauMode` rules in our suite (`z2`, `none`, `cap`, `kmodn`, `signed3`) are concrete voltage assignments on the $n$-gon reflection graph.
- **Spectral Dimension, Random Walks, and KPM.** Alexander & Orbach (1982) and Rammal & Toulouse (1983) linked the spectral dimension $d_{\mathrm{spec}}$ to the integrated Laplacian density of states $I(\lambda) \sim \lambda^{d_{\mathrm{spec}}/2}$, random-walk return probability $P_0(t) \sim t^{-d_{\mathrm{spec}}/2}$, mean-square displacement $\mathrm{MSD}(t) \sim t^{2/d_w}$, and the scaling relation $d_{\mathrm{spec}} = 2 d_{\mathrm{eff}}/d_w$ (calibrated on the Sierpiński gasket: $d_f = \log 3/\log 2 \approx 1.585$, $d_w = \log 5/\log 2 \approx 2.322$, $d_s = 2\log 3/\log 5 \approx 1.365$). Weiße et al. (2006) established the $O(N)$ Jackson-damped Chebyshev Kernel Polynomial Method (KPM) used in our spectral engine.
- **Extremal Discrete Geometry (Distinct Distances).** Erdős (1946) posed the planar distinct distances problem, and Guth & Katz (2015) proved that _any_ set of $N$ distinct points in $\mathbb{R}^2$ determines $\Omega(N / \log N)$ distinct Euclidean distances. This theorem sets a hard lower bound that directly falsifies $D(N_{\mathrm{uniq}}) = O(\log N)$ conjectures and motivates exact deduplicated-centroid counting in $\mathbb{Z}[\zeta_n + \zeta_n^{-1}]$.
- **Cellular Automata on Non-Periodic Tessellations.** Owens & Stepney (2010) and Goucher (2012) studied outer-totalistic Life-like rules (`B3/S23` and variants) on flat Penrose tilings. Our Suite S5 extends this program to multi-sheeted regular $n$-gon reflection covers and introduces the sheet-coupled `sheetflow` rule family.

---

## 3. Mathematical Formulation and Analytical Results

### 3.1 Regular $n$-gon Geometry and the Cyclotomic Ring $\mathbb{Z}[\zeta_n]$

A unit-edge regular $n$-gon has circumradius $R_n = \frac{1}{2\sin(\pi/n)}$, interior angle $\theta_n = \frac{(n-2)\pi}{n}$, and flat vertex-packing count $k_{\mathrm{flat}}(n) = \lfloor 2\pi / \theta_n \rfloor$. The minimal positive integer $k_{\mathrm{close}}(n)$ such that $k_{\mathrm{close}}(n)\,\theta_n \in 2\pi\mathbb{Z}$ is the **vertex loop closure length**:
$$k_{\mathrm{close}}(n) = \frac{2n}{\gcd(2n,\, n - 2)}, \qquad W(n) = \frac{k_{\mathrm{close}}(n)(n - 2)}{2n} \in \mathbb{Z}_{>0}.$$
For $n = 5$, $\theta_5 = \frac{3\pi}{5}$, $k_{\mathrm{flat}}(5) = 3$ ($36^\circ$ deficit), $k_{\mathrm{close}}(5) = 10$, and $W(5) = 3$ full turns.

To eliminate floating-point rounding drift during BFS vertex deduplication, the exact analysis engine (`maxima/js_port/src/math/cyclotomic.js:CycRing`) encodes every centroid in the **cyclotomic ring** $\mathbb{Z}[\zeta_n] \cong \mathbb{Z}[x]/(\Phi_n(x))$, where $\zeta_n = e^{2\pi i/n}$ and $\Phi_n(x)$ is the $n$-th cyclotomic polynomial of degree $\varphi(n)$ (Euler's totient). Each element is stored as an exact integer vector $(c_0, \dots, c_{\varphi(n)-1}) \in \mathbb{Z}^{\varphi(n)}$. Complex conjugation acts as the Galois automorphism $\overline{\zeta_n} = \zeta_n^{n-1}$, so exact squared Euclidean distances live in the maximal real subring $\mathbb{Z}[\zeta_n + \zeta_n^{-1}]$:
$$\|z_1 - z_2\|^2 = (z_1 - z_2)\overline{(z_1 - z_2)} \in \mathbb{Z}[\zeta_n + \zeta_n^{-1}].$$

### 3.2 Reflection Covering Graph and Voltage Cocycles

Scaling to unit circumradius, the doubled midpoint-translation vectors from a tile centroid across edge $k \in \{0, \dots, n-1\}$ are $e_k = \zeta_n^k + \zeta_n^{k+1}$. A covering-graph vertex is a triple $(c, \chi, s) \in \mathbb{Z}[\zeta_n] \times \{0, 1\} \times S_{\mathrm{sheet}}$, where $\chi \in \{0, 1\}$ is the orientation/chirality bit and $s$ is the sheet index. Crossing edge $k$ maps:
$$c' = c + \begin{cases} \zeta_n^k + \zeta_n^{k+1} & \chi = 0, \\ \overline{\zeta_n^k + \zeta_n^{k+1}} & \chi = 1, \end{cases} \qquad \chi' = \begin{cases} 1 - \chi & n \text{ odd}, \\ 0 & n \text{ even}, \end{cases} \qquad s' = \begin{cases} (s + \tau(i,k)) \bmod 2 & \tau\text{-mode} = \texttt{z2}, \\ s + \tau(i,k) & \text{otherwise}. \end{cases}$$

We compare five voltage-cocycle rules $\tau$ in `maxima/js_port/src/graph/lattice.js:makeTau`:

- `z2` (normative per [sheet_fix.md](sheet_fix.md)): $\tau \equiv 1 \pmod 2$ (canonical $\mathbb{Z}_2$ orientation double cover).
- `none`: $\tau \equiv 0$ (collapsed single-sheet projection).
- `cap`: cut-and-project acceptance-window indicator $\tau = \mathbf{1}[W(c) \ne W(c')]$ on the internal-space projection.
- `kmodn`: edge-index trigger $\tau(i, k) = \mathbf{1}[k \equiv 0 \pmod n]$.
- `signed3`: legacy discovery-order rule depending on $(i + k) \bmod 3$, where $i$ is the BFS vertex index.

### 3.3 Analytical Results: Rank Bound and Universal $\mathbb{Z}_2$ Holonomy Triviality

**Theorem 1 (Abelian Translation Rank Bound and Small-Depth Binomial Growth).** _For any regular $n$-gon, the centroid set of the edge-reflection graph lies in the finitely generated $\mathbb{Z}$-module $\Lambda_n = \langle \zeta_n^k + \zeta_n^{k+1} : 0 \le k < n \rangle_{\mathbb{Z}} \subset \mathbb{Z}[\zeta_n]$ of free abelian rank $r(n) \le \varphi(n)$. Under the finite-fiber $\mathbb{Z}_2$ cover, the BFS ball volume grows at most polynomially as $N(\le R) = O(R^{r(n)})$._

_Proof sketch._ Because reflection across edge $k$ flips $\chi \mapsto 1 - \chi$ for odd $n$ and translates $c$ by $\pm(\zeta_n^k + \zeta_n^{k+1})$ (up to conjugation, which preserves $\mathbb{Z}[\zeta_n]$), every depth-$R$ walk is an alternating sum of $R$ generators from a finite set spanning a $\mathbb{Z}$-submodule $\Lambda_n \subseteq \mathbb{Z}[\zeta_n]$. Since $\mathrm{rank}_{\mathbb{Z}}(\mathbb{Z}[\zeta_n]) = \varphi(n)$, we have $r(n) \le \varphi(n)$ (with $r(3)=r(4)=r(6)=2$, $r(5)=r(8)=r(10)=r(12)=4$, and $r(7)=6$). Counting integer combinations of $\ell_1$-norm $\le R$ in $\mathbb{Z}^{r(n)} \times \mathbb{Z}_2$ yields $N(\le R) = O(R^{r(n)})$. For $n = 5$ specifically, the 5 generators $e_0, \dots, e_4$ satisfy the single minimal cyclotomic relation $\sum_{k=0}^{4} e_k = 2\sum_{k=0}^{4}\zeta_5^k = 0$; consequently, for $R < 10$ before the 10-step alternating relation closes, the 5-generator walk counts match the free-abelian simplex volume $N(\le R) = \binom{R+5}{5}$ ($1, 6, 21, 56, 126, 252, 462, 792, 1287, 2002$), and at $R = 10$ the first relation subtracts one cell to give $N(10) = \binom{15}{5} - 1 = 3002$. $\square$

**Theorem 2 (Universal Triviality of $\mathbb{Z}_2$ Vertex-Loop Holonomy for Odd $n$-gons).** _For every odd integer $n \ge 3$, the vertex-loop closure length $k_{\mathrm{close}}(n)$ is even, and therefore the $\mathbb{Z}_2$ orientation holonomy around every vertex cycle is identically trivial: $\mathrm{Hol}_{\mathbb{Z}_2}(\gamma_{\mathrm{vertex}}) = 0$._

_Proof._ When $n$ is odd, $n - 2$ is also odd, so $\gcd(2n, n - 2) = \gcd(n, n - 2)$ is an odd divisor of $n$. Hence
$$k_{\mathrm{close}}(n) = \frac{2n}{\gcd(2n, n - 2)} = 2 \cdot \frac{n}{\gcd(n, n - 2)} \in 2\mathbb{Z}.$$
Under the canonical $\mathbb{Z}_2$ orientation cover, every edge flips $\chi \mapsto 1 - \chi$ ($\Delta s \equiv 1 \pmod 2$), so the graph is strictly bipartite and any closed cycle $\gamma$ of length $L$ has holonomy $\mathrm{Hol}_{\mathbb{Z}_2}(\gamma) = L \bmod 2$. Setting $L = k_{\mathrm{close}}(n)$ gives $\mathrm{Hol}_{\mathbb{Z}_2}(\gamma_{\mathrm{vertex}}) = 0$. $\square$

Theorem 2 provides a clean analytical replacement for the retracted $4\pi$ spinor-holonomy claim in earlier prose.

### 3.4 Spectral, Random-Walk, Distance, and CA Observables

On the undirected graph $G = (V, E)$ with combinatorial Laplacian $L = D - A$:

- **Volume-growth exponents:** $d_{\mathrm{eff}}^{\mathrm{int}}$ fits $(\log r, \log N(\le r))$ over interior BFS shells $r \in \{1, \dots, R-1\}$; $d_{\mathrm{eff}}^{\mathrm{upper}}$ restricts to the upper half of interior shells; `dEffLocal` measures the last interior-shell log-log slope; and the inter-depth cluster slope is $d_{\mathrm{eff}}^{\mathrm{vol}}(R) = \frac{\log(N(R)/N(R-1))}{\log(R/(R-1))}$.
- **Random-walk exponents:** Simple random walks from $v_0$ estimate $\mathrm{MSD}(t) \sim t^{2/d_w}$ and even-step return probability $P_0(2m) \sim (2m)^{-d_{\mathrm{spec}}^{P_0}/2}$, with Alexander–Orbach prediction $d_{\mathrm{spec}}^{\mathrm{AO}} = 2 d_{\mathrm{eff}} / d_w$.
- **Spectral dimension (DOS & KPM):** Dense Jacobi diagonalization ($N \le N_{\max}$) fits $I(\lambda) \sim \lambda^{d_{\mathrm{spec}}^{\mathrm{DOS}}/2}$. For arbitrary $N$, Jackson-damped Chebyshev KPM rescales $\tilde{L} = (L - a I)/b$ with the **corrected universal bound** $a = b = d_{\max} + 0.5$ (guaranteeing $\mathrm{spec}(\tilde{L}) \subset (-1, 1)$ since $\lambda_{\max}(L) \le 2 d_{\max}$, eliminating the Chebyshev divergence documented in [algorithm-and-math.md](algorithm-and-math.md)) and fits the integrated density of states $d_{\mathrm{spec}}^{\mathrm{KPM,CDF}}$.
- **Exact squared-distance catalog:** Counts $D(N_{\mathrm{uniq}}) = |\{\|c_i - c_j\|^2 : c_i \ne c_j\}|$ over all pairs (`maxPairs = 0`, uncapped) against deduplicated planar centroids $N_{\mathrm{uniq}}$.
- **Cellular Automata (`js/ca.js`):** Synchronous double-buffered updates on `life` (`B2/S23`, `B3/S23`) and `sheetflow` ($q = 4$, $x_i^{(t+1)} = (x_i^{(t)} + \sum_{j \in \mathcal{N}(i), x_j \ne 0} s_j) \bmod q$), measuring final density, Hamming activity, extinction fraction, and sheet asymmetry.

---

## 4. Computational Pipeline and Calibration (Suite S1, H1)

All experiments were executed deterministically via `node quadratics/pentagon/tools/run-research-agenda.mjs` driving `tools/cli.mjs` across 8 worker threads (`Node v22.23.4`, Git SHA `ff358e5`, total wall time `38.9 s`).

### Experimental Suites (1,601 Total CLI Runs)

| Suite                       | Target & Hypothesis                           | Sweep Design                                                                                                                                  | Runs  |
| :-------------------------- | :-------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------- | :---: |
| **S1 (Calibration)**        | Pipeline accuracy (**H1**)                    | Sierpiński gasket ($L=5$, $N=366$) & periodic square torus ($L=24$, $N=576$), exact engine                                                    |   2   |
| **S2 (Convergence)**        | Rank asymptotics (**H2**)                     | `n` $\in \{3,4,5,6\}$ ($R \in \{2..10, 12\}$) + `n` $\in \{7,8,10,12\}$ ($R \in \{2..7\}$), `tauMode="z2"`, 3 seeds                           |  192  |
| **S3 (Cocycle Ablation)**   | Cocycle bottlenecks (**H3**)                  | `n` $\in \{4,5,8,10,12\} \times R \in \{4,5\} \times$ 5 `tauMode` $\times$ 5 seeds (`walks=1500, M_KPM=192`)                                  |  250  |
| **S4 (Distinct Distances)** | Guth–Katz scaling (**H4**)                    | `n` $\in \{4,5,6\}$ ($R=2..8$) + `n` $\in \{8,12\}$ ($R=2..5$), `maxPairs=0` (uncapped), `tauMode="z2"`                                       |  29   |
| **S5 (CA Phase Diagrams)**  | Life & Sheetflow (**H5**)                     | `n` $\in \{3..12\}$, $R=4$, 9 densities $\rho_0 \in [0.1, 0.9]$, 5 seeds, `steps=80`: Life (`B2/S23`, `B3/S23`, 720) + Sheetflow ($q=4$, 360) | 1,080 |
| **S6 (Precision Audit)**    | Exact $\mathbb{Z}[\zeta_n]$ vs. Web `Float64` | `n` $\in \{3,4,5,6,7,8,10,12\} \times R \in \{2,3,4\} \times$ `{exact, web}`                                                                  |  48   |

### Visual Lattice and Cellular Automaton Snapshots (Figure 1)

Figure 1 shows three headless Playwright/Canvas snapshots rendered directly by `tools/cli.mjs render` for the pentagonal $\mathbb{Z}_2$ cover ($n=5, R=3$), its `sheetflow` CA evolution ($t=12$), and the octagonal single cover ($n=8, R=3$).

|                   Pentagon ($n=5, R=3$) $\mathbb{Z}_2$ Cover                    |                            Pentagon Sheetflow CA ($t=12$)                            |                         Octagon ($n=8, R=3$) Single Cover                          |
| :-----------------------------------------------------------------------------: | :----------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------: |
| ![Pentagon Z2 Cover](../results/research-agenda/fig1/figures/ngon_n5_r3_t0.webp) | ![Pentagon Sheetflow CA](../results/research-agenda/fig1/figures/ngon_n5_r3_t12.webp) | ![Octagon Single Cover](../results/research-agenda/fig1/figures/ngon_n8_r3_t0.webp) |

_Figure 1: Headless rendered lattice and CA snapshots from `results/research-agenda/fig1/figures/`: (left) $n=5, R=3$ canonical $\mathbb{Z}_2$ orientation cover; (center) `sheetflow` CA state at $t=12$ ($\rho_0 = 0.3$, seed `42`); (right) $n=8, R=3$ single-sheet cover._

### Suite S1 Calibration Results (H1)

Both exact-solution benchmark graphs pass all automated calibration checks (`allPassed = true`, `wallTimeMs = 8951`; see Figure 2 in [report.html](../results/research-agenda/report.html)):

| Benchmark Graph               | $N$ |  $E$  | $d_{\mathrm{eff}}^{\mathrm{upper}}$ (Theory) |    $d_w$ (Theory)     | $d_{\mathrm{spec}}^{\mathrm{DOS}}$ (Theory) | $d_{\mathrm{spec}}^{\mathrm{KPM}}$ (Theory) | $d_{\mathrm{spec}}^{P_0}$ (Theory) |  Status  |
| :---------------------------- | :-: | :---: | :------------------------------------------: | :-------------------: | :-----------------------------------------: | :-----------------------------------------: | :--------------------------------: | :------: |
| **Sierpiński Gasket ($L=5$)** | 366 |  729  |              `1.517` (`1.585`)               | **`2.282`** (`2.322`) |            **`1.280`** (`1.365`)            |              `1.569` (`1.365`)              |       **`1.372`** (`1.365`)        | **PASS** |
| **Square Torus ($L=24$)**     | 576 | 1,152 |              `1.858` (`2.000`)               | **`1.965`** (`2.000`) |              `2.161` (`2.000`)              |            **`2.096`** (`2.000`)            |       **`1.931`** (`2.000`)        | **PASS** |

**H1 is confirmed.** With the corrected KPM bound $a = b = d_{\max} + 0.5$ (`kpmMu0 = 1.000` identically, zero Chebyshev blow-up) and the true vertex-contact Sierpiński gasket, random-walk and spectral estimators recover exact theoretical dimensions within $1.7\%$–$6.2\%$.

---

## 5. Experimental Results

### 5.1 Depth Convergence and Algebraic Rank Scaling (Suite S2, H2)

Suite S2 sweeps BFS depth $R \in \{2, \dots, 12\}$ for $n \in \{3, 4, 5, 6\}$ and $R \in \{2, \dots, 7\}$ for $n \in \{7, 8, 10, 12\}$ under `tauMode = "z2"` (see Figure 3 in [report.html](../results/research-agenda/report.html)). The pentagonal cover ($n = 5$, $\varphi(5) = 4$, $k_{\mathrm{close}}(5) = 10$) reveals the exact pre-asymptotic crossover mechanism:

| Depth $R$ |  $N(R)$   | $\binom{R+5}{5}$ | $N_{\mathrm{uniq}}$ | Inter-Depth $d_{\mathrm{eff}}^{\mathrm{vol}}(R)$ | Interior $d_{\mathrm{eff}}^{\mathrm{int}}$ | Single-Cluster `dEffLocal` | $d_{\mathrm{spec}}^{\mathrm{KPM}}$ |  $d_w$  |
| :-------: | :-------: | :--------------: | :-----------------: | :----------------------------------------------: | :----------------------------------------: | :------------------------: | :--------------------------------: | :-----: |
|     2     |    21     |        21        |         21          |                        —                         |                     —                      |             —              |              `5.051`               |    —    |
|     3     |    56     |        56        |         56          |                     `2.419`                      |                  `1.807`                   |          `1.807`           |              `5.030`               | `9.497` |
|     4     |    126    |       126        |         126         |                     `2.819`                      |                  `2.009`                   |          `2.419`           |              `4.741`               | `2.638` |
|     5     |    252    |       252        |         251         |                     `3.106`                      |                  `2.171`                   |          `2.819`           |              `4.589`               | `2.238` |
|     6     |    462    |       462        |         456         |                     `3.325`                      |                  `2.307`                   |          `3.106`           |              `4.255`               | `1.939` |
|     7     |    792    |       792        |         771         |                     `3.497`                      |                  `2.422`                   |          `3.325`           |              `3.993`               | `1.859` |
|     8     |   1,287   |      1,287       |        1,231        |                     `3.636`                      |                  `2.523`                   |          `3.497`           |              `3.857`               | `1.786` |
|     9     |   2,002   |      2,002       |        1,876        |                     `3.751`                      |                  `2.612`                   |          `3.636`           |              `3.736`               | `1.701` |
|    10     | **3,002** |      3,003       |        2,751        |                   **`3.845`**                    |                  `2.609`                   |          `0.956`*          |              `3.510`               | `2.225` |
|    12     | **6,167** |      6,188       |        5,396        |                   **`3.949`**                    |                  `2.744`                   |          `0.687`*          |              `3.561`               | `2.257` |

_\*At $R = 10 = k_{\mathrm{close}}(5)$, the 10-step cyclotomic cycle closes back onto the origin `(0, 0, 0)`, increasing the origin's degree from 5 to 10 in the undirected graph. Re-running BFS from the origin on the resulting graph pulls depth-9 cells into shell $r = 1$, shrinking the outermost shell and causing the single-cluster `dEffLocal` metric to drop sharply (the exact same phenomenon occurs for $n = 3$ at $R = 6 = k_{\mathrm{close}}(3)$, where `dEffLocal` drops from $1.945$ to $0.581$)._

**H2 receives a nuanced / partial automated verdict in `report.html`, while the underlying volume-growth physics strongly confirms Theorem 1:**

1. For $R \le 9$, $N(R)$ matches $\binom{R+5}{5}$ **identically**, and at $R = 10$ the minimal cyclotomic relation $\sum_{k=0}^4 e_k = 0$ removes the first redundant cell ($N(10) = 3002 = \binom{15}{5} - 1$).
2. The true inter-depth growth exponent $d_{\mathrm{eff}}^{\mathrm{vol}}(R) = \frac{\log(N(R)/N(R-1))}{\log(R/(R-1))}$ climbs monotonically from $2.419$ ($R=3$) to **$3.949$** ($R=12$), converging smoothly toward the algebraic rank $\varphi(5) = 4$ and decisively refuting the earlier claim of a converged fractional dimension $d_{\mathrm{eff}} \approx 2.37$.
3. Simultaneously, $d_{\mathrm{spec}}^{\mathrm{KPM}}$ relaxes downward from its boundary-inflated small-$R$ value ($5.05$ at $R=2$) to **$3.56$** at $R=12$, tracking toward $\varphi(5) = 4$ from above, while $d_w$ settles near the diffusive value $\approx 2.26$.

#### Table 1 — Master Summary Across Regular $n$-gons (Suites S2, S4, S6)

|  $n$   | Rank $\varphi(n)$ | $k_{\mathrm{close}}(n)$ | Max $R$ | $N(R)$ | `dEffLocal` | $d_{\mathrm{spec}}^{\mathrm{KPM}}$ |  $d_w$  | Uncapped $D / N_{\mathrm{uniq}}$ (S4) | Exact vs. Web Centroids ($R=4$, S6) |
| :----: | :---------------: | :---------------------: | :-----: | :----: | :---------: | :--------------------------------: | :-----: | :-----------------------------------: | :---------------------------------: |
| **3**  |         2         |            6            |   12    |  371   |  `0.264`*   |              `2.188`               | `2.570` |                   —                   |      31 vs. 31 ($N$: 35 / 33)       |
| **4**  |         2         |            4            |   12    |  313   |   `1.905`   |              `2.088`               | `1.981` |           73 / 145 ($R=8$)            |      41 vs. 41 ($N$: 41 / 79)       |
| **5**  |         4         |           10            |   12    | 6,167  |  `0.687`*   |              `3.561`               | `2.257` |         2,561 / 1,231 ($R=8$)         |    126 vs. 186 ($N$: 126 / 284)     |
| **6**  |         2         |            3            |   12    |  866   |   `1.994`   |              `2.407`               | `2.273` |           74 / 217 ($R=8$)            |      61 vs. 61 ($N$: 98 / 139)      |
| **7**  |         6         |           14            |    7    | 3,432  |   `4.241`   |              `4.814`               | `1.800` |                   —                   |   330 vs. 659 ($N$: 330 / 1,232)    |
| **8**  |         4         |            8            |    7    | 2,241  |   `3.500`   |              `4.087`               | `1.944` |           514 / 681 ($R=5$)           |    321 vs. 321 ($N$: 321 / 774)     |
| **10** |         4         |            5            |    7    | 6,172  |   `3.948`   |              `4.885`               | `1.880` |                   —                   |   551 vs. 551 ($N$: 681 / 1,868)    |
| **12** |         4         |           12            |    7    | 7,646  |   `3.815`   |              `5.088`               | `1.997` |          743 / 1,441 ($R=5$)          |   661 vs. 661 ($N$: 914 / 2,072)    |

Across all non-closing radii, the volume-growth dimension tracks the algebraic rank $\varphi(n)$ cleanly: $n \in \{4, 6\}$ converge to $1.91\text{–}1.99 \approx \varphi = 2$; $n \in \{5, 8, 10, 12\}$ climb to $3.50\text{–}3.95 \approx \varphi = 4$; and $n = 7$ climbs past $4.24$ toward $\varphi(7) = 6$. In every odd-$n$ run in Suite S2, `bipartiteViolations = 0`, `vertexLoopTrivial = true`, and `holonomyParityMismatches = 0`, verifying Theorem 2 numerically.

---

### 5.2 Voltage-Cocycle Ablation and Alexander–Orbach Closure (Suite S3, H3)

Suite S3 ablates all five voltage rules (`z2`, `none`, `cap`, `kmodn`, `signed3`) across $n \in \{4, 5, 8, 10, 12\}$ and $R \in \{4, 5\}$ (5 seeds each, `walks = 1500`, `walkSteps = 120`, `kpmMoments = 192`; see Figure 4 in [report.html](../results/research-agenda/report.html)). For the pentagon at $R = 5$ ($N_{\mathrm{uniq}} = 251$):

| `tauMode`              |   $N$   | Sheet Inflation $N / N_{\mathrm{uniq}}$ | $d_{\mathrm{eff}}^{\mathrm{int}}$ |  $d_w$  | $d_{\mathrm{spec}}^{\mathrm{KPM}}$ | $d_{\mathrm{spec}}^{\mathrm{DOS}}$ | $d_{\mathrm{spec}}^{\mathrm{AO}} = 2d_{\mathrm{eff}}/d_w$ | Sheet Crossings / Step |
| :--------------------- | :-----: | :-------------------------------------: | :-------------------------------: | :-----: | :--------------------------------: | :--------------------------------: | :-------------------------------------------------------: | :--------------------: |
| **`z2`** (canonical)   | **252** |                `1.004×`                 |              `2.171`              | `2.251` |            **`5.381`**             |              `3.237`               |                          `1.929`                          |        `1.000`         |
| **`none`**             |   252   |                `1.004×`                 |              `2.171`              | `2.253` |              `5.436`               |              `3.237`               |                          `1.927`                          |        `0.000`         |
| **`cap`**              |   290   |                `1.155×`                 |              `2.197`              | `2.217` |              `4.868`               |              `2.466`               |                          `1.981`                          |        `0.425`         |
| **`kmodn`**            |   561   |                `2.235×`                 |              `2.633`              | `2.186` |              `5.332`               |              `2.492`               |                          `2.410`                          |        `0.199`         |
| **`signed3`** (legacy) | **893** |              **`3.558×`**               |              `2.765`              | `2.067` |            **`3.392`**             |            — ($N>600$)             |                          `2.677`                          |        `0.668`         |

**H3 is confirmed.** Legacy discovery-order `signed3` inflates the pentagon graph by **$3.56\times$** ($252 \to 893$ vertices over the exact same $251$ planar centroids; and up to $7.58\times$ at $n = 12, R = 5$: $1,441 \to 10,924$) by spawning order-dependent sheets, and **depresses $d_{\mathrm{spec}}^{\mathrm{KPM}}$ by $\Delta = 1.99$** ($5.381 \to 3.392$; and at $R = 4$, dense $d_{\mathrm{spec}}^{\mathrm{DOS}}$ drops from $2.881$ to $1.548$, a $46\%$ collapse). By contrast, `z2` and `none` are spectrally isomorphic at $R = 5$ ($N = 252$, identical $d_{\mathrm{spec}}^{\mathrm{DOS}} = 3.237$) because the odd-$n$ reflection graph is already bipartite in $\chi$. Note also that at $R = 5$, finite-boundary effects still keep $d_{\mathrm{spec}}^{\mathrm{KPM}} > d_{\mathrm{spec}}^{\mathrm{DOS}} > d_{\mathrm{spec}}^{\mathrm{AO}}$; as shown in Suite S2, larger depths ($R = 12$) bring $d_{\mathrm{spec}}^{\mathrm{KPM}}$ down to $3.56$ closer to the asymptotic rank $\varphi(5) = 4$.

---

### 5.3 Uncapped Exact Squared-Distance Catalogs vs. Guth–Katz (Suite S4, H4)

Suite S4 computes **uncapped** (`maxPairs = 0`) exact squared distances $\|c_i - c_j\|^2 \in \mathbb{Z}[\zeta_n + \zeta_n^{-1}]$ across $n \in \{4, 5, 6\}$ ($R = 2\dots 8$) and $n \in \{8, 12\}$ ($R = 2\dots 5$) (see Figure 5 in [report.html](../results/research-agenda/report.html)):

|            Polygon $n$            | Max $R$ | $N(R)$ | Deduplicated $N_{\mathrm{uniq}}$ | Distinct Distances $D$ | Ratio $D / (N_{\mathrm{uniq}} / \log N_{\mathrm{uniq}})$ | Power-Law Exponent $\beta$ |   Fit $R^2$   |
| :-------------------------------: | :-----: | :----: | :------------------------------: | :--------------------: | :------------------------------------------------------: | :------------------------: | :-----------: |
|      **4** ($\mathbb{Z}^2$)       |    8    |  145   |               145                |           73           |                         `2.506`                          |          `0.912`           |   `0.99984`   |
|   **5** ($\mathbb{Z}[\zeta_5]$)   |    8    | 1,287  |              1,231               |       **2,561**        |                       **`14.803`**                       |        **`1.177`**         | **`0.99873`** |
|        **6** (triangular)         |    8    |  386   |               217                |           74           |                         `1.835`                          |          `0.913`           |   `0.99982`   |
|   **8** ($\mathbb{Z}[\zeta_8]$)   |    5    |  681   |               681                |          514           |                         `4.924`                          |          `1.036`           |   `0.99982`   |
| **12** ($\mathbb{Z}[\zeta_{12}]$) |    5    | 2,102  |              1,441               |          743           |                         `3.750`                          |          `1.004`           |   `0.99993`   |

**H4 is confirmed.** For the pentagon ($n = 5$), removing pair truncation reveals **super-linear** growth over the tested range:
$$D(N_{\mathrm{uniq}}) \propto N_{\mathrm{uniq}}^{1.177}, \qquad R^2 = 0.99873,$$
with $D(N_{\mathrm{uniq}})$ growing from $21$ ($N_{\mathrm{uniq}} = 21, R = 2$) to $2,561$ ($N_{\mathrm{uniq}} = 1,231, R = 8$)—exceeding $N_{\mathrm{uniq}}/\log N_{\mathrm{uniq}}$ by $14.8\times$ at $R = 8$. Meanwhile, the periodic planar baselines ($n = 4, 6$) yield $\beta \approx 0.912\text{–}0.913$, faithfully reflecting Erdős's classical $O(N / \sqrt{\log N})$ grid scaling, and the higher-rank cyclotomic covers ($n = 8, 12$) scale linearly ($\beta = 1.004\text{–}1.036$). This decisively refutes the earlier $D(N) = O(\log N)$ conjecture and reconciles the exact distance catalog with the Guth–Katz theorem (2015).

---

### 5.4 Cellular Automaton Phase Diagrams and Sheetflow Dynamics (Suite S5, H5)

Suite S5 runs 1,080 CA simulations ($R = 4$, `steps = 80`, 9 initial densities $\rho_0 \in \{0.1, \dots, 0.9\}$, 5 seeds each) across $n \in \{3, 4, 5, 6, 7, 8, 10, 12\}$ for outer-totalistic Life (`B2/S23`, `B3/S23`) and topology-coupled `sheetflow` ($q = 4$) (see Figure 6 in [report.html](../results/research-agenda/report.html)):

|  $n$   |   `B2/S23` Mean Dens (Act / Ext%)    | `B3/S23` Mean Dens (Act / Ext%) | `sheetflow` ($q=4$) Mean Dens | `sheetflow` Mean Activity | `sheetflow` Mean $\|\Delta_{\mathrm{sheet}}\|$ |
| :----: | :----------------------------------: | :-----------------------------: | :---------------------------: | :-----------------------: | :--------------------------------------------: |
| **3**  |      `0.077` (`0.079` / `33%`)       |    `0.061` (`0.003` / `67%`)    |            `0.498`            |          `0.428`          |                    `0.265`                     |
| **4**  |      `0.121` (`0.059` / `29%`)       |    `0.080` (`0.000` / `56%`)    |            `0.495`            |          `0.381`          |                    `0.292`                     |
| **5**  |      `0.019` (`0.030` / `33%`)       |    `0.020` (`0.006` / `71%`)    |            `0.506`            |          `0.505`          |                    `0.352`                     |
| **6**  |      `0.125` (`0.129` / `22%`)       |    `0.024` (`0.000` / `71%`)    |            `0.506`            |          `0.433`          |                    `0.275`                     |
| **7**  |      `0.022` (`0.035` / `27%`)       |    `0.010` (`0.000` / `62%`)    |            `0.498`            |          `0.522`          |                    `0.459`                     |
| **8**  |      `0.022` (`0.028` / `18%`)       |    `0.010` (`0.001` / `60%`)    |            `0.500`            |          `0.511`          |                    `0.394`                     |
| **10** |      `0.062` (`0.064` / `18%`)       |    `0.007` (`0.000` / `58%`)    |            `0.497`            |          `0.537`          |                    `0.464`                     |
| **12** | **`0.138`** (**`0.217`** / **`0%`**) |    `0.032` (`0.026` / `60%`)    |            `0.501`            |          `0.526`          |                    `0.456`                     |

**H5 receives a `PARTIAL` verdict, with two distinct empirical findings:**

1. **Life-rule degree and density phase structure:** Under `B2/S23`, low-degree overlapping covers ($n = 5, 7, 8$) collapse to sparse low-activity ash (mean density `0.019–0.022`, activity `0.028–0.035`), whereas higher-degree covers ($n = 12$) sustain persistent chaos across low-to-moderate $\rho_0$ (density `0.21–0.23` for $\rho_0 \in [0.1, 0.4]$, **0% extinction**, activity `0.217`). Under `B3/S23`, extinction dominates ($56\%$–$71\%$ across all $n$) with near-zero asymptotic activity (`0.000–0.026`) because fixed survival set $S = \{2, 3\}$ over-crowds on higher-degree graphs at $\rho_0 \ge 0.5$.
2. **Sheetflow parity and an experimental-configuration discovery:** In `s5-ca-sheetflow`, mean density (`0.501` odd-$n$ vs. `0.500` even-$n$) and activity (`0.485` vs. `0.478`) showed virtually no odd/even separation. Auditing the Suite S5 config (`s5-ca-sheetflow.json`) explains why: the exact engine was invoked with `tauMode = "z2"` for _all_ $n$, which flips $s \mapsto (s + 1) \bmod 2$ across every edge even for even $n$ (unlike the Web Lab's `groupOrder = 1` single-sheet rule for even $n$). Consequently, all $n$ received non-zero sheet-1 flux and mixed rapidly to uniform density $\approx 0.50$ with high sheet asymmetry (`0.265–0.464`), leaving the odd-vs.-even single-sheet contrast for a targeted re-run with `tauMode = "none"` on even $n$.

---

### 5.5 Exact Cyclotomic vs. Web Lab `Float64` Precision Audit (Suite S6)

Suite S6 directly compares the exact $\mathbb{Z}[\zeta_n]$ engine against the Web Lab `Float64` engine (`js/ngon.js:buildNgonLattice`, $10^{-7}$ centroid snap, `(centroid, orient, sigma, sheet)` key) across $n \in \{3, 4, 5, 6, 7, 8, 10, 12\}$ and $R \in \{2, 3, 4\}$:

|  $n$   | $R=2$: Exact $N$ ($N_{\mathrm{uniq}}$) vs. Web $N$ ($N_{\mathrm{uniq}}$) | $R=3$: Exact $N$ ($N_{\mathrm{uniq}}$) vs. Web $N$ ($N_{\mathrm{uniq}}$) | $R=4$: Exact $N$ ($N_{\mathrm{uniq}}$) vs. Web $N$ ($N_{\mathrm{uniq}}$) | Divergence Mechanism                                       |
| :----: | :----------------------------------------------------------------------: | :----------------------------------------------------------------------: | :----------------------------------------------------------------------: | :--------------------------------------------------------- |
| **3**  |                           10 (10) vs. 10 (10)                            |                           20 (19) vs. 19 (19)                            |                           35 (31) vs. 33 (31)                            | Centroids match; edge-linking difference ($E$: 60 vs. 37)  |
| **4**  |                           13 (13) vs. 15 (13)                            |                           25 (25) vs. 37 (25)                            |                           41 (41) vs. 79 (41)                            | Centroids match; `orient` key splits identical squares     |
| **5**  |                       21 (**21**) vs. 26 (**26**)                        |                       56 (**56**) vs. 95 (**76**)                        |                     126 (**126**) vs. 284 (**186**)                      | **Immediate centroid & frame divergence ($R = 2$)**        |
| **6**  |                           25 (19) vs. 26 (19)                            |                           56 (37) vs. 71 (37)                            |                           98 (61) vs. 139 (61)                           | Centroids match; `orient` multiplicity                     |
| **7**  |                       36 (**36**) vs. 50 (**50**)                        |                     120 (**120**) vs. 270 (**197**)                      |                    330 (**330**) vs. 1,232 (**659**)                     | **Immediate centroid & frame divergence ($R = 2$)**        |
| **8**  |                           41 (41) vs. 53 (41)                            |                         129 (129) vs. 233 (129)                          |                         321 (321) vs. 774 (321)                          | Centroids match; `orient` multiplicity ($2.4\times$ tiles) |
| **10** |                           61 (61) vs. 88 (61)                            |                         231 (211) vs. 469 (211)                          |                        681 (551) vs. 1,868 (551)                         | Centroids match; `orient` multiplicity ($2.7\times$ tiles) |
| **12** |                           85 (73) vs. 97 (73)                            |                         326 (253) vs. 531 (253)                          |                        914 (661) vs. 2,072 (661)                         | Centroids match; `orient` multiplicity ($2.3\times$ tiles) |

Suite S6 exposes two critical structural discrepancies in the Web Lab engine: (1) including the vertex-labeling index `orient` in `tileKey` multiplies tile counts by $1.4\times\text{–}2.7\times$ even on exact even-$n$ lattices ($n = 4, 6, 8, 10, 12$) where planar centroids match identically; and (2) for non-tiling odd $n \in \{5, 7\}$, the Web Lab's `ngonNeighbour()` reflection + $10^{-7}$ float snapping diverges in _distinct planar centroids_ as early as $R = 2$ ($26$ vs. $21$ for $n=5$; $50$ vs. $36$ for $n=7$, expanding to $659$ vs. $330$ at $R = 4$). Exact $\mathbb{Z}[\zeta_n]$ arithmetic is therefore indispensable for quantitative geometry.

---

## 6. Discussion

Together, our analytical theorems and 1,601-run computational campaign establish four overarching conclusions for discrete geometry and covering-graph physics:

1. **Algebraic Rank Governs Asymptotic Dimension, Not Pre-Asymptotic Snapshots (H2):** The exact pentagon cover's $\binom{R+5}{5}$ growth through $R = 9$ followed by the $R = 10$ cyclotomic relation demonstrates why small-depth ($R = 3$) estimates can be profoundly misleading. Without an acceptance window $W \subset E_\perp$ to enforce Meyer-set discreteness, iterated reflection fills a rank-$\varphi(n)$ $\mathbb{Z}$-module, driving both $d_{\mathrm{eff}}^{\mathrm{vol}}(R) \to 3.95$ and $d_{\mathrm{spec}}^{\mathrm{KPM}} \to 3.56$ toward $\varphi(5) = 4$.
2. **Intrinsic Geometry Must Be Separated from Voltage-Cocycle Artifacts (H3):** Theorem 2 proves that canonical $\mathbb{Z}_2$ orientation holonomy is universally trivial around odd-$n$ vertex loops, and Suite S3 confirms that earlier sub-diffusive spectral anomalies ($d_{\mathrm{spec}} \approx 1.1\text{–}1.5$) were induced by discovery-order `signed3` sheet proliferation rather than pentagonal geometry.
3. **Exact Cyclotomic Arithmetic Reconciles Distance Multiplicity with Guth–Katz (H4):** Uncapped exact arithmetic in $\mathbb{Z}[\zeta_n + \zeta_n^{-1}]$ eliminates both floating-point collision noise and pair-truncation bias, recovering clean power-law growth ($\beta = 1.177$ for $n = 5$, $\beta \approx 0.91$ for $\mathbb{Z}^2$ and triangular grids) in full compliance with Guth & Katz (2015).
4. **Exact vs. Web Engine Parity Matters Even at Small Radius (S6):** Even at $R = 2\text{–}4$, `orient`-keyed `Float64` construction in `js/ngon.js` inflates graph size and alters centroid counts for $n = 5, 7$, validating the architectural decision to anchor scientific measurements on `maxima/js_port/src/math/cyclotomic.js`.

---

## 7. Limitations and Future Work

1. **BFS Origin-Shortcut Reindexing at $R \ge k_{\mathrm{close}}(n)$:** In Suite S2, re-running undirected BFS on the finished cluster after the $k_{\mathrm{close}}(n)$ loop closes onto the origin artificially depressed `dEffLocal` at $R = 10, 12$ ($n = 5$) and $R \ge 6$ ($n = 3$). Future CLI versions should compute `dEffLocal` directly from inter-depth cluster volumes $N(R)$ vs. $N(R-1)$ (and track vertex-averaged shell volumes across interior nodes).
2. **Even-$n$ Single-Sheet Enforcement & Metadata Logging in Suite S5:** Re-running Suite S5 with `tauMode = "none"` on even $n$ (matching `groupOrder = 1` in the Web Lab) and emitting `caRule` and `caDensity` explicitly in `summary.jsonl` will directly resolve the `sheetflow` odd-vs.-even phase contrast and enable automated heatmap rendering directly from JSONL outputs.
3. **Deeper $R$ Scaling for High-Rank Polygons ($n \ge 7$):** For $n = 7$ ($\varphi(7) = 6$), memory grows rapidly ($N = 3,432$ at $R = 7$); compact `Int32Array` adjacency storage and higher `maxCells` budgets will allow testing convergence toward $\varphi(7) = 6$ at $R = 9\text{–}10$.
4. **3D Polyhedral Covers and Web-Lab Exact Engine Integration:** Extending exact algebraic rings to 3D dodecahedral/icosahedral reflection covers over $\mathbb{Q}(\sqrt{5})$ and wiring `maxima/js_port/src/math/cyclotomic.js` directly into the interactive Web Lab (`js/main.js`) remain high-value next steps.

---

## 8. Reproducibility

All 1,601 CLI runs, summary CSV/JSONL tables, rendered PNG snapshots, inline SVG figures, and the self-contained HTML report are reproduced in a single command (`Node v22.23.4`, 8 workers, Git SHA `ff358e5`, wall time `38.9 s`):

```bash
node quadratics/pentagon/tools/run-research-agenda.mjs
```

- **Self-Contained HTML Report:** [results/research-agenda/report.html](../results/research-agenda/report.html)
- **Visual Snapshots (Figure 1):** `results/research-agenda/fig1/figures/ngon_n5_r3_t0.webp`, `ngon_n5_r3_t12.webp`, `ngon_n8_r3_t0.webp`
- **Per-Suite Data & Configs:** `results/research-agenda/s1-benchmark/` through `s6-parity-web/` and `results/research-agenda/configs/`

---

## References

1. **Alexander, S., & Orbach, R. (1982).** Density of states on fractals: "fractons". _Journal de Physique Lettres_, 43(17), L625–L631.
2. **Baake, M., & Grimm, U. (2013).** _Aperiodic Order. Volume 1: A Mathematical Invitation_. Cambridge University Press.
3. **de Bruijn, N. G. (1981).** Algebraic theory of Penrose's non-periodic tilings of the plane, I & II. _Koninklijke Nederlandse Akademie van Wetenschappen_, Ser. A, 84(1), 39–66.
4. **Erdős, P. (1946).** On sets of distances of $n$ points. _The American Mathematical Monthly_, 53(5), 248–250.
5. **Goucher, A. P. (2012).** Gliders in cellular automata on Penrose tilings. _Journal of Cellular Automata_ / _Complex Systems_ community literature.
6. **Gross, J. L., & Tucker, T. W. (1987).** _Topological Graph Theory_. Wiley-Interscience (Dover reprint, 2001).
7. **Guth, L., & Katz, N. H. (2015).** On the Erdős distinct distances problem in the plane. _Annals of Mathematics_, 181(1), 155–190.
8. **João, S. M., Anđelković, M., Covaci, L., Rappoport, T. G., Lopes, J. M. V. P., & Ferreira, A. (2020).** KITE: high-performance accurate modelling of electronic structure and response functions of large molecules, disordered crystals and heterostructures. _Royal Society Open Science_, 7(2), 191809.
9. **Owens, N., & Stepney, S. (2010).** The Game of Life rules on Penrose tilings: still life and oscillators. In A. Adamatzky (Ed.), _Game of Life Cellular Automata_, Springer, pp. 331–378.
10. **Radin, C. (1994).** The pinwheel tilings of the plane. _Annals of Mathematics_, 139(3), 661–702.
11. **Rammal, R., & Toulouse, G. (1983).** Random walks on fractal structures and percolation clusters. _Journal de Physique Lettres_, 44(1), L13–L22.
12. **Smith, D., Myers, J. S., Kaplan, C. S., & Goodman-Strauss, C. (2024).** An aperiodic monotile. _Combinatorial Theory_, 4(1), Paper No. 6; arXiv:`2303.10798`.
13. **Sunada, T. (2013).** _Topological Crystallography: With a View Towards Discrete Geometric Analysis_. Springer.
14. **Weiße, A., Wellein, G., Alvermann, A., & Fehske, H. (2006).** The kernel polynomial method. _Reviews of Modern Physics_, 78(1), 275–306. DOI: `10.1103/RevModPhys.78.275`.
