# Prior and Related Work — Pentagonal Lattice Geometry

---

## 1. Executive Positioning

The **Pentagonal Lattice Geometry** lab sits at the intersection of five mathematical and computational fields: **(1) aperiodic order and cyclotomic model sets** (de Bruijn multigrids, cut-and-project quasicrystals, and substitution tilings), **(2) topological graph theory and discrete covering spaces** (voltage graphs, orientation double covers, and topological crystallography), **(3) spectral graph theory and anomalous diffusion on irregular graphs** (Alexander–Orbach scaling, spectral dimension $d_{\mathrm{spec}}$, and the Kernel Polynomial Method), **(4) discrete geometry and extremal combinatorics** (the Erdős distinct distances problem on algebraic point sets), and **(5) cellular automata on non-Euclidean and aperiodic tessellations** (Life-like and excitable rules on non-square tilings). Its closest formal relatives are **voltage-graph covering constructions** over regular polygon dual graphs and **cyclotomic cut-and-project sets** in $\mathbb{Z}[\zeta_n]$, combined with **KPM/random-walk spectral diagnostics** normally applied to fractals and quasicrystalline tight-binding models.

---

## 2. Foundational Literature

### 2.1 Aperiodic Tilings, Cut-and-Project Sets, and Cyclotomic Geometry

- **de Bruijn, N. G. (1981).** _"Algebraic theory of Penrose's non-periodic tilings of the plane, I & II."_ _Indagationes Mathematicae (Proceedings)_ / _Koninklijke Nederlandse Akademie van Wetenschappen_, Ser. A, 84(1), 39–66.
  - **Core result:** Demonstrates that planar Penrose tilings arise as projections of a 5-dimensional hypercubic lattice $\mathbb{Z}^5$ onto a 2D physical plane $E_\parallel$ filtered through a bounded acceptance window in the orthogonal internal space $E_\perp$, equivalently via dualization of pentagrids.
  - **Connection to this lab:** Directly motivates the exact cyclotomic ring $\mathbb{Z}[\zeta_5]$ encoding in `maxima/js_port/src/math/cyclotomic.js` and the `cap` (cut-and-project acceptance window) rule in `maxima/js_port/src/graph/lattice.js:inAcceptanceWindow`.

- **Baake, M., & Grimm, U. (2013).** _Aperiodic Order. Volume 1: A Mathematical Invitation._ Cambridge University Press.
  - **Core result:** Comprehensive modern mathematical treatment of cut-and-project schemes (model sets), cyclotomic integers $\mathbb{Z}[\zeta_n]$, inflation tilings, and diffraction theory.
  - **Connection to this lab:** Provides the rigorous algebraic framework for the $n$-gon coordinate fields $\mathbb{Q}(\zeta_n + \zeta_n^{-1})$ tabulated in `js/ngon.js:fieldInfoForN` and `docs/invariants_table.md`, and establishes the formal distinction between true model sets (uniformly discrete, relatively dense, Meyer sets) and unbounded reflection-generated subsets of $\mathbb{Z}[\zeta_n]$.

- **Radin, C. (1994).** _"The pinwheel tilings of the plane."_ _Annals of Mathematics_, 139(3), 661–702.
  - **Core result:** Introduces the Conway–Radin pinwheel tiling built from $(1, 2, \sqrt{5})$ right triangles via a 5-fold substitution rule, proving that tiles appear in infinitely many orientations dense in $S^1$.
  - **Connection to this lab:** Motivates the pinwheel experiment (`docs/pinwheels.md`, `maxima/js_port/src/pinwheel/pinwheel.js`) and the interactive pinwheel mode in `js/ngon.js:buildPinwheel` (though the web lab's rectangle-plus-triangle $\mathbb{Z}_4$ windmill has finite 4-fold rotational symmetry rather than Radin's infinite orientation group).

### 2.2 Covering Graphs, Voltage Graphs, and Topological Crystallography

- **Gross, J. L., & Tucker, T. W. (1987).** _Topological Graph Theory._ Wiley-Interscience (republished Dover, 2001).
  - **Core result:** Establishes the combinatorial theory of **voltage graphs**, where assigning elements of a group $G$ to directed edges of a base graph $B$ defines a derived covering graph $\tilde{B} \to B$ whose loop holonomy governs cycle lifts and surface embeddings.
  - **Connection to this lab:** The lab's `tauMode` edge-shift rules (`z2`, `every3`, `signed3`, `kmodn`) are exact instances of voltage assignments on the reflection graph. Under `docs/sheet_fix.md`, the normative `z2` rule assigns the generator $1 \in \mathbb{Z}_2$ to every edge of the odd-$n$ reflection graph, producing the canonical bipartite orientation double cover.

- **Sunada, T. (2013).** _Topological Crystallography: With a View Towards Discrete Geometric Analysis._ Springer.
  - **Core result:** Formulates crystal nets as infinite abelian covering graphs of finite quotient graphs, linking discrete homology, covering spaces, and spectral analysis of the discrete graph Laplacian.
  - **Connection to this lab:** Supplies the exact discrete-geometric-analysis language connecting the lab's covering-space construction to its combinatorial Laplacian spectrum (`maxima/js_port/src/graph/spectral.js`).

### 2.3 Spectral Dimension, Random Walks, and the Kernel Polynomial Method

- **Alexander, S., & Orbach, R. (1982).** _"Density of states on fractals: 'fractons'."_ _Journal de Physique Lettres_, 43(17), L625–L631.
  - **Core result:** Introduces the fracton/spectral dimension $\tilde{d}$ (here $d_{\mathrm{spec}}$) governing the low-frequency density of states $\rho(\omega) \sim \omega^{\tilde{d}-1}$ (equivalently Laplacian $I(\lambda) \sim \lambda^{d_{\mathrm{spec}}/2}$) and conjectures $\tilde{d} = 4/3$ for critical percolation clusters.
  - **Connection to this lab:** Defines the core scaling relation $d_{\mathrm{spec}} = 2 d_{\mathrm{eff}} / d_w$ tested in `maxima/js_port/src/dynamics/randomWalk.js:alexanderOrbach` and dissected in `docs/critique.md`.

- **Rammal, R., & Toulouse, G. (1983).** _"Random walks on fractal structures and percolation clusters."_ _Journal de Physique Lettres_, 44(1), L13–L22.
  - **Core result:** Connects spectral dimension $\tilde{d}$ directly to random-walk return probability $P_0(t) \sim t^{-\tilde{d}/2}$ and mean-square displacement $\langle r^2(t) \rangle \sim t^{2/d_w}$ on self-similar fractals such as the Sierpiński gasket ($d_f = \log 3/\log 2$, $d_w = \log 5/\log 2$, $d_s = 2\log 3/\log 5 \approx 1.365$).
  - **Connection to this lab:** Provides both the estimator $d_{\mathrm{spec}, P_0} = -2 \cdot \text{slope}(\log P_0 / \log t)$ in `randomWalk.js` and the canonical Sierpiński gasket benchmark requested as Control C2 in `docs/critique.md`.

- **Weiße, A., Wellein, G., Alvermann, A., & Fehske, H. (2006).** _"The kernel polynomial method."_ _Reviews of Modern Physics_, 78(1), 275–306. DOI: `10.1103/RevModPhys.78.275`; arXiv: `cond-mat/0504627`.
  - **Core result:** Authoritative review of $O(N)$ Chebyshev moment expansion with Jackson/Lorentz damping kernels and stochastic trace estimation for computing the density of states of large sparse operators without dense diagonalization.
  - **Connection to this lab:** `maxima/js_port/src/graph/spectral.js:kpmMoments`, `jacksonKernel`, and `runKpm` directly implement the Jackson-damped KPM algorithm from this review.

### 2.4 Extremal Discrete Geometry (Distinct Distances)

- **Erdős, P. (1946).** _"On sets of distances of $n$ points."_ _The American Mathematical Monthly_, 53(5), 248–250.
  - **Core result:** Poses the distinct distances problem in $\mathbb{R}^2$, showing that the $\sqrt{N} \times \sqrt{N}$ integer grid yields $O(N/\sqrt{\log N})$ distinct distances and conjecturing a near-linear lower bound.
- **Guth, L., & Katz, N. H. (2015).** _"On the Erdős distinct distances problem in the plane."_ _Annals of Mathematics_, 181(1), 155–190.
  - **Core result:** Proves that **any** set of $N$ distinct points in $\mathbb{R}^2$ determines $\Omega(N / \log N)$ distinct Euclidean distances (using the Elekes–Sharir reduction, polynomial partitioning, and flecnode polynomials).
  - **Connection to this lab:** Establishes a **hard theoretical boundary** that directly refutes the prose claim in `docs/research_program.md` (Ticket B1) and `maxima/js_port/src/erdos/distances.js:distinctDistanceScaling` that $N$ distinct planar points on the pentagonal lattice could achieve $D(N) = \Theta(\log N)$. Any empirical $O(\log N)$ scaling can only arise from high planar point-collision multiplicity (many covering-graph vertices projecting to the same planar centroid) or finite-sample `maxPairs` truncation.

---

## 3. Closely Related Models & Recent Work

- **Owens, N., & Stepney, S. (2010).** _"The Game of Life rules on Penrose tilings: still life and oscillators."_ In A. Adamatzky (Ed.), _Game of Life Cellular Automata_ (Springer) and _Journal of Cellular Automata_.
  - **Overlap & difference:** Investigates Conway's Game of Life (`B3/S23`) and related outer-totalistic rules on aperiodic Penrose rhomb/kite-and-dart tilings, measuring lifetimes, ash densities, and oscillators. This lab's `js/ca.js` extends the idea to 8 rule families (including topology-coupled `sheetflow`) on a multi-sheeted regular $n$-gon reflection cover rather than a flat non-overlapping Penrose tiling.
- **Goucher, A. P. (2012).** Discovery of the first glider in a Life-like cellular automaton on a Penrose tiling (documented in _Complex Systems_ / _Journal of Cellular Automata_ community literature; exact publication venue/DOI not independently verified here).
  - **Overlap & difference:** Demonstrates that coherent mobile structures can propagate across aperiodic tilings without translational invariance; directly motivates Ticket B4 (`docs/research_program.md`) searching for gliders and phase boundaries on the pentagonal cover.
- **Smith, D., Myers, J. S., Kaplan, C. S., & Goodman-Strauss, C. (2024).** _"An aperiodic monotile."_ _Combinatorial Theory_, 4(1), Paper No. 6 (preprint arXiv:`2303.10798`, 2023).
  - **Overlap & difference:** Solves the "einstein" problem with a single polykite ("the hat") that tiles $\mathbb{R}^2$ strictly aperiodically without matching rules. Referenced in `README.md` and `docs/einstein.md` as a contrasting mechanism for aperiodicity (flat planar non-overlapping monotile vs. this lab's overlapping multi-sheeted reflection cover of a single regular pentagon).

---

## 4. Comparable Software, Benchmarks & Interactive Labs

| Software / Tool                                                                                                             | Domain                                            | Strengths vs. This Lab                                                                                                                                                      | Limitations vs. This Lab                                                                                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Golly** (Trevorrow, Rokicki et al.; open-source C++/Python/Lua)                                                           | Cellular automata                                 | Hashlife algorithm scales to billions of generations; rich scripting API and rule library.                                                                                  | Optimized for periodic 2D/3D grids; does not natively construct cyclotomic covering graphs or compute Laplacian/KPM spectra.                                                       |
| **KITE** (João, Anđelković, Covaci, Rappoport, Lopes, Ferreira, _Royal Society Open Science_, 2020; open-source C++/Python) | KPM spectral & quantum transport                  | High-performance multi-node C++ KPM engine supporting $10^{10}$ orbitals, Kubo–Greenwood conductivity, and exact spectral bounds.                                           | Designed for condensed-matter tight-binding Hamiltonians; lacks interactive polygon covering-space visualization and CA sandbox.                                                   |
| **SageMath / GAP** (open-source CAS)                                                                                        | Cyclotomic fields, graph spectra, covering spaces | Arbitrary-precision exact algebraic number theory (`CyclotomicField(n)`), exact sparse eigensolvers, and formal group theory.                                               | Heavyweight installation; no lightweight browser-based interactive canvas + CA exploration.                                                                                        |
| **Pentagonal Lattice Geometry (this lab)**                                                                                  | Covering-graph geometry + CA + KPM/RW             | Zero-install browser UI (`js/`) paired with pure-JS exact $\mathbb{Z}[\zeta_n]$ engine (`maxima/js_port/`) integrating graph growth, KPM, RW, holonomy, and CA in one repo. | Web UI uses float64 hashing (`js/ngon.js`) instead of its own exact engine; KPM rescaling bound can overshoot; lacks Sierpiński gasket benchmark and parallel sweep orchestration. |

---

## 5. Comparative Matrix

| Axis                         | This Lab (`quadratics/pentagon`)                                                                                | Penrose Cut-and-Project (de Bruijn 1981; Baake–Grimm 2013)                      | Voltage Covering Graphs (Gross–Tucker 1987; Sunada 2013) | Sierpiński Gasket Fractals (Rammal–Toulouse 1983)                    | Penrose-Tiling CA (Owens–Stepney 2010)                             |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **State space**              | Finite BFS cluster of $\mathbb{Z}[\zeta_n] \times \mathbb{Z}_2$ (web: float64 snap) + CA state $\mathbb{Z}_q^N$ | Infinite Meyer set in $\mathbb{R}^2$ via $\mathbb{Z}^5$ projection + window $W$ | Covering graph $\tilde{B} \to B$ with fiber group $G$    | Self-similar nested graph ($N_k = \frac{3^{k+1}+3}{2}$)              | Finite patch of planar non-overlapping Penrose tiles + $\{0,1\}^N$ |
| **Governing rule**           | Iterated edge reflection ($c \mapsto c + \zeta_n^k + \zeta_n^{k+1}$) + $\mathbb{Z}_2$ orientation flip          | Acceptance window $W \subset E_\perp$                                           | Edge voltage cocycle $\alpha: E(B) \to G$                | 3-copy graph substitution                                            | Outer-totalistic B/S CA on vertex/edge adjacency                   |
| **Planar overlap**           | Allowed (multi-sheeted / overlapping centroids)                                                                 | Forbidden (flat tiling)                                                         | Abstract graph (no planar embedding required)            | Forbidden (planar fractal)                                           | Forbidden (flat tiling)                                            |
| **Holonomy**                 | Trivial around $k_{\mathrm{close}}(n)$-cycles under $\mathbb{Z}_2$ (`sheet_fix.md`)                             | N/A (flat planar tiling)                                                        | Non-trivial in general for $\pi_1(B) \to G$              | Trivial (planar)                                                     | N/A                                                                |
| **Known dimensions**         | Unconverged at $R=3$ ($d_{\mathrm{eff}} \approx 2.37$); requires depth $R \ge 6$ convergence test               | $d_{\mathrm{eff}} = 2$, $d_{\mathrm{spec}} = 2$ (diffusive/ballistic regimes)   | Depends on $\mathrm{rank}(\mathrm{Ab}(G))$ (Sunada)      | Exact: $d_f \approx 1.585$, $d_w \approx 2.322$, $d_s \approx 1.365$ | $d_{\mathrm{eff}} = 2$ (planar)                                    |
| **Empirical / proof status** | Empirical at small depth ($R \le 5$); exact ring arithmetic implemented                                         | Rigorous theorems + vast literature                                             | Rigorous theorems                                        | Rigorous theorems (Barlow–Perkins)                                   | Empirical CA census                                                |

---

## 6. Novelty, Gaps & Open Questions

### What Is Well-Established

- Exact representation of regular $n$-gon reflections in the cyclotomic ring $\mathbb{Z}[\zeta_n]$ and real subfield $\mathbb{Z}[\zeta_n + \zeta_n^{-1}]$ (standard in aperiodic order, Baake & Grimm 2013).
- Voltage-graph lifting and bipartite orientation double covers ($\mathbb{Z}_2$ fiber) of odd-degree graphs (Gross & Tucker 1987).
- Jackson-damped KPM density of states and Alexander–Orbach random-walk scaling diagnostics (Weiße et al. 2006; Alexander & Orbach 1982; Rammal & Toulouse 1983).
- The $\Omega(N / \log N)$ lower bound on distinct Euclidean distances for $N$ distinct planar points (Guth & Katz 2015).

### What Appears Novel or Underexplored

1. **Unconstrained Reflection-Generated Graphs in $\mathbb{Z}[\zeta_n]$ vs. Cut-and-Project Windows:** Most quasicrystal literature restricts $\mathbb{Z}[\zeta_n]$ via a bounded acceptance window $W$ to enforce uniform discreteness ($d_{\mathrm{eff}} = 2$). Iterating edge-to-edge reflection of a regular $n$-gon _without_ a window generates a dense, overlapping Cayley-like reflection graph in $\mathbb{Z}[\zeta_n] \times \mathbb{Z}_2$ whose asymptotic volume growth $N(R)$ (polynomial of degree $\varphi(n)$ vs. exponential) and spectral dimension $d_{\mathrm{spec}}$ as a function of $n$ are far less characterized numerically.
1. **Comparison of Canonical ($\mathbb{Z}_2$) vs. Non-Canonical Voltage Cocycle Rules:** The lab's `tauMode` family (`z2`, `none`, `cap`, `kmodn`, legacy `signed3`) offers a controlled testbed to separate _intrinsic geometric graph properties_ of the reflection graph from _artificial voltage-induced transport bottlenecks_ (as flagged in `docs/critique.md`).
1. **Topology-Coupled Cellular Automata (`sheetflow`) on Overlapping $n$-gon Covers:** Studying outer-totalistic and sheet-coupled CA phase transitions across $n \in \{3, 4, 5, 6, 7, 8, 10, 12\}$ on the exact reflection graph extends Owens & Stepney (2010) from flat Penrose tilings to higher-dimensional / overlapping cyclotomic graphs.

### Concrete Research Gaps Feeding `docs/research-agenda.md`

- **Gap 1 (Asymptotic Volume & Spectral Convergence):** Does $d_{\mathrm{eff}}(R)$ of the exact $\mathbb{Z}[\zeta_5] \times \mathbb{Z}_2$ reflection graph converge to a fractional value ($\approx 2.37$), to the algebraic rank $\varphi(5) = 4$ (as a finitely generated abelian translation subgroup would predict), or grow exponentially?
- **Gap 2 (Benchmark Validation & AO Closure):** The pipeline has never been validated on a true Sierpiński gasket adjacency graph (Control C2) or on $R \ge 6$ clusters with corrected KPM rescaling bounds ($a = b = d_{\max} + \epsilon$) to test whether the Alexander–Orbach relation $d_{\mathrm{spec}} = 2 d_{\mathrm{eff}} / d_w$ closes at convergence.
- **Gap 3 (Reconciling the Distinct-Distance Scaling with Guth–Katz):** Measuring $D(N_{\text{distinct}})$ vs. $N_{\text{distinct}}$ (deduplicated planar centroids) and $N_{\text{tiles}}$ (covering-graph vertices) without `maxPairs` truncation to quantify the exact multiplicity-driven collapse vs. the Guth–Katz $\Omega(N/\log N)$ lower bound.
- **Gap 4 (CA Phase Diagrams Across Polygon Families):** Testing whether fixed B/S CA rules exhibit a sharp dynamical phase transition controlled by degree $n$ vs. cycle structure (girth $k_{\mathrm{close}}(n)$) and sheet coupling.

---

## 7. Annotated Bibliography

1. **Alexander, S., & Orbach, R. (1982).** _Density of states on fractals: "fractons"._ Journal de Physique Lettres, 43(17), L625–L631. (HAL archive: https://hal.science/jpa-00232097) — Introduces spectral/fracton dimension and the Alexander–Orbach scaling law tested in this lab.
1. **Baake, M., & Grimm, U. (2013).** _Aperiodic Order. Volume 1: A Mathematical Invitation._ Cambridge University Press. (https://www.cambridge.org/core/books/aperiodic-order/1E2A7534F7392E8B5B51A51681F059A8) — Standard mathematical reference for cyclotomic rings $\mathbb{Z}[\zeta_n]$ and cut-and-project model sets.
1. **de Bruijn, N. G. (1981).** _Algebraic theory of Penrose's non-periodic tilings of the plane, I & II._ Koninklijke Nederlandse Akademie van Wetenschappen, Ser. A, 84(1), 39–66. — Foundational algebraic cut-and-project construction for 5-fold aperiodic tilings.
1. **Erdős, P. (1946).** _On sets of distances of $n$ points._ The American Mathematical Monthly, 53(5), 248–250. — Formulates the planar distinct distances problem referenced by `erdos.mac` and `erdos/distances.js`.
1. **Gross, J. L., & Tucker, T. W. (1987).** _Topological Graph Theory._ Wiley-Interscience (Dover reprint, 2001). — Definitive reference on voltage graphs, derived covering graphs, and loop holonomy.
1. **Guth, L., & Katz, N. H. (2015).** _On the Erdős distinct distances problem in the plane._ Annals of Mathematics, 181(1), 155–190. (https://annals.math.princeton.edu/2015/181-1/p02) — Proves the $\Omega(N/\log N)$ lower bound for $N$ distinct planar points, refuting naive $O(\log N)$ claims.
1. **João, S. M., Anđelković, M., Covaci, L., Rappoport, T. G., Lopes, J. M. V. P., & Ferreira, A. (2020).** _KITE: high-performance accurate modelling of electronic structure and response functions of large molecules, disordered crystals and heterostructures._ Royal Society Open Science, 7(2), 191809. (https://quantum-kite.com/) — State-of-the-art open-source KPM spectral software benchmark.
1. **Owens, N., & Stepney, S. (2010).** _The Game of Life rules on Penrose tilings: still life and oscillators._ In A. Adamatzky (Ed.), _Game of Life Cellular Automata_, Springer, pp. 331–378. — Primary prior study of Life-like cellular automata on 5-fold aperiodic tilings.
1. **Radin, C. (1994).** _The pinwheel tilings of the plane._ Annals of Mathematics, 139(3), 661–702. — Foundational paper on Conway–Radin pinwheel tilings with dense tile orientations.
1. **Rammal, R., & Toulouse, G. (1983).** _Random walks on fractal structures and percolation clusters._ Journal de Physique Lettres, 44(1), L13–L22. (HAL archive: https://hal.science/jpa-00232158) — Establishes return-probability and MSD scaling on fractals including the Sierpiński gasket benchmark.
1. **Smith, D., Myers, J. S., Kaplan, C. S., & Goodman-Strauss, C. (2024).** _An aperiodic monotile._ Combinatorial Theory, 4(1), Paper No. 6; arXiv:2303.10798 (https://arxiv.org/abs/2303.10798). — Discovery of the "hat" aperiodic monotile, providing the flat-tiling contrast to this lab's multi-sheeted pentagon cover.
1. **Sunada, T. (2013).** _Topological Crystallography: With a View Towards Discrete Geometric Analysis._ Springer. — Links covering graphs, quotient graphs, and discrete Laplacian spectral geometry.
1. **Weiße, A., Wellein, G., Alvermann, A., & Fehske, H. (2006).** _The kernel polynomial method._ Reviews of Modern Physics, 78(1), 275–306. DOI: `10.1103/RevModPhys.78.275`; arXiv:`cond-mat/0504627` (https://arxiv.org/abs/cond-mat/0504627). — Primary reference for the Jackson-damped Chebyshev KPM algorithm implemented in `spectral.js`.
