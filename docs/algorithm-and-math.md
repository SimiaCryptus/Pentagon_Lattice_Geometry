# Algorithm and Mathematical Formulation — Pentagonal Lattice Geometry

> **Scope:** This specification grounds every equation, data structure, and algorithm in the actual source files of `quadratics/pentagon/`: the interactive web lab (`index.html`, `js/*.js`) and the accompanying exact-arithmetic Node.js/Maxima analysis suite (`maxima/js_port/src/**/*.js`). It explicitly reconciles the codebase against existing prose (`README.md`, `entry.json`, `docs/sheet_fix.md`, `docs/critique.md`, `docs/invariants_table.md`, and `docs/research_program.md`).

---

## 1. Overview & Problem Statement

A regular $n$-gon has interior angle $\theta_n = \frac{(n-2)\pi}{n}$. It tiles the Euclidean plane edge-to-edge without overlap if and only if $\theta_n \mid 2\pi$, i.e., $n \in \{3, 4, 6\}$. For the regular pentagon ($n = 5$), $\theta_5 = 108^\circ = \frac{3\pi}{5}$; three pentagons around a vertex leave a $36^\circ$ angular deficit, while four overlap.

This lab explores what happens when edge-to-edge reflection of a regular $n$-gon is iterated outward by breadth-first search (BFS) without forbidding planar overlap, lifting each tile onto a **discrete covering graph** indexed by its planar centroid, orientation, and sheet coordinate:

1. **Interactive Web Lab (`index.html`, `js/`):** Constructs finite BFS clusters of regular $n$-gons ($n \in [3, 24]$), a Sierpiński triangle IFS tree, and a $\mathbb{Z}_4$ pinwheel motif (rectangle + right triangle with inactive hypotenuse); renders them on a 2D HTML5 Canvas with sheet-resolved alpha blending; supports interactive edge-walking and an 8-family outer-totalistic/multi-state Cellular Automaton (CA).
1. **Exact-Arithmetic Analysis Suite (`maxima/js_port/src/`):** Constructs the $n$-gon covering graph using exact integer arithmetic in the cyclotomic ring $\mathbb{Z}[\zeta_n]$ (no floating-point hashing), and measures BFS volume growth ($d_{\mathrm{eff}}$), Laplacian spectra and Kernel Polynomial Method (KPM) density of states ($d_{\mathrm{spec}}$), random-walk mean-square displacement and return probability ($d_w$, $d_{\mathrm{spec}, P_0}$), simple-cycle holonomy, and exact squared-distance catalogs.

```mermaid
flowchart LR
    Params["Parameters\n(n, radius R, tauMode,\nCA family, seed)"] --> Builder{"Lattice Builder"}
    Builder -->|"Web Lab\njs/ngon.js"| FloatGraph["Float64 BFS Graph\n(centroid snap 1e-7,\nZ2 sheet = sigma)"]
    Builder -->|"Analysis Suite\nmaxima/js_port"| CycGraph["Exact Z[zeta_n] Graph\n(exact poly mod Phi_n,\nconfigurable tauMode)"]
    FloatGraph --> CA["Cellular Automaton\njs/ca.js (8 families)"]
    FloatGraph --> Render["Canvas 2D Renderer\njs/render.js + js/ui.js"]
    CycGraph --> Metrics["Observables\nd_eff, d_w, d_spec (DOS/KPM/P0),\nholonomy, distance catalog"]
```

---

## 2. Notation & Parameter Reference

### 2.1 Web Lab Parameters (`index.html`, `js/main.js`, `js/ngon.js`, `js/ca.js`)

| Symbol                      | Code Identifier & Source                                              | Domain / Units                 | Default                       | UI Bounds                                                                            | Interpretation                                                                   |
| --------------------------- | --------------------------------------------------------------------- | ------------------------------ | ----------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| $n$                         | `n` (`js/ngon.js:buildNgonLattice`, `#polyType` / `#customN`)         | $\mathbb{Z} \cap [3, 24]$      | `5`                           | Presets $\{3,4,5,6,7,8,10,12\}$, custom $3\text{--}24$                               | Number of sides of the regular polygon                                           |
| $R_{\mathrm{BFS}}$          | `radius` (`js/ngon.js:buildNgonLattice`, `#radius`)                   | $\mathbb{Z}_{\ge 0}$ (hops)    | `3`                           | HTML `0..12`, clamped in `js/main.js` to `0..8`                                      | Maximum BFS hop depth from the origin tile                                       |
| $D_{\mathrm{IFS}}$          | `depth` (`js/ngon.js:buildSierpinski`, `#sierpinskiDepth`)            | $\mathbb{Z}_{\ge 1}$           | `4`                           | `1..7`                                                                               | Recursion depth of the Sierpiński triangle tree                                  |
| $a, b, c$                   | `a, b, c` (`js/ngon.js:buildPinwheel`, `#pinwheelA/B/C`)              | $\mathbb{R}_{>0}$              | `2, 1, 1`                     | `0.5..6`, step `0.5`                                                                 | Pinwheel blade rectangle ($a \times b$) and right-triangle leg ($c$)             |
| $h_{\mathrm{sh}}$           | `hypotenuseSheets` (`js/ngon.js:buildPinwheel`, `#pinwheelHypSheets`) | Boolean                        | `false`                       | Checkbox                                                                             | Assigns visual $\Delta s = 1$ to inactive hypotenuse edge 3                      |
| $\lvert G \rvert$           | `groupOrder` / `effectiveGroupOrder` (`js/ngon.js:buildNgonLattice`)  | $\{1, 2\}$                     | `2` (odd $n$), `1` (even $n$) | Fixed (`Z2` only)                                                                    | Fiber order of the orientation cover (forced by `sheet_fix.md`)                  |
| $\sigma$                    | `tile.sigma` (`js/ngon.js`, `js/geometry.js`)                         | $\{0, 1\}$                     | `0` at origin                 | —                                                                                    | Reflection/orientation bit ($\uparrow$ for $0$, $\downarrow$ for $1$)            |
| $o$                         | `tile.orient` (`js/ngon.js`, `js/geometry.js`)                        | $\mathbb{Z}_n$                 | `0` at origin                 | —                                                                                    | Vertex-labeling frame index (rotates vertex 0 by $o \cdot 2\pi/n$)               |
| $s$                         | `tile.sheet` (`js/ngon.js`)                                           | $\mathbb{Z}_{\lvert G \rvert}$ | `0` at origin                 | —                                                                                    | Sheet coordinate; $s = \sigma \bmod \lvert G \rvert$ in the $\mathbb{Z}_2$ cover |
| $q$                         | `ca.numStates` (`js/ca.js:CA`, `#caNumStates`)                        | $\mathbb{Z} \cap [2, 16]$      | `2`                           | `2..16`                                                                              | Number of discrete CA states per tile                                            |
| $\mathcal{F}_{\mathrm{CA}}$ | `ca.family` (`js/ca.js:CA`, `#caFamily`)                              | 8-element enum                 | `'life'`                      | `life`, `parity`, `cyclic`, `majority`, `threshold`, `diffusion`, `sheetflow`, `xor` | Cellular automaton transition rule family                                        |
| $(B, S)$                    | `ca.lifeRule` (`js/ca.js:parseLifeRule`, `#caLifeRule`)               | $B, S \subseteq \{0,\dots,5\}$ | `B2/S23`                      | Text input + 18 presets                                                              | Birth and survival neighbor-count sets for `life` family                         |
| $\theta_{\mathrm{cyc}}$     | `ca.cyclicThreshold` (`js/ca.js:CA`, `#caThreshold`)                  | $\mathbb{Z} \cap [1, 5]$       | `1`                           | `1..5`                                                                               | Minimum neighbors in state $(s_i + 1) \bmod q$ for `cyclic` advance              |
| $\theta_{\mathrm{thr}}$     | `ca.threshold` (`js/ca.js:CA`)                                        | $\mathbb{Z} \cap [0, 5]$       | `2`                           | Not exposed in UI                                                                    | Minimum live neighbors for `threshold` rule                                      |
| $\rho_0$                    | `density` (`js/ca.js:randomize`, `#caDensity`)                        | $[0, 1]$                       | `0.30`                        | `0..100` (%)                                                                         | Initial probability of non-zero state in random CA fill                          |
| $f_{\mathrm{CA}}$           | `caStepsPerSec` (`js/main.js`, `#caSpeed`)                            | $\mathbb{Z} \cap [1, 60]$ Hz   | `8`                           | `1..60`                                                                              | Target CA animation rate in `requestAnimationFrame` loop                         |

### 2.2 Exact Analysis Suite Parameters (`maxima/js_port/src/`)

| Symbol                               | Code Identifier & Source                                   | Domain                                                                 | Default (`small` preset) | Interpretation                                                                |
| ------------------------------------ | ---------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------ | ----------------------------------------------------------------------------- |
| $\zeta_n$                            | `CycRing(n)` (`math/cyclotomic.js`)                        | Primitive $n$-th root of unity $e^{2\pi i/n}$                          | $n = 5$                  | Generator of exact cyclotomic ring $\mathbb{Z}[\zeta_n]$ of rank $\varphi(n)$ |
| $\tau$                               | `tauMode` (`graph/lattice.js:makeTau`)                     | `z2`, `none`, `every3`, `signed3`, `everyn`, `signedn`, `kmodn`, `cap` | `'z2'`                   | Sheet-shift cocycle / rule across edges                                       |
| $\tau_{\mathrm{cap}}$                | `capThreshold` (`graph/lattice.js:inAcceptanceWindow`)     | $\mathbb{R}$                                                           | `0.3`                    | Acceptance-window threshold for `cap` mode                                    |
| $M_{\mathrm{w}}, T$                  | `walks`, `steps` (`dynamics/randomWalk.js:walkStatistics`) | $\mathbb{Z}_{>0}$                                                      | `200`, `20`              | Number of random walks and walk length                                        |
| $M_{\mathrm{KPM}}, R_{\mathrm{KPM}}$ | `moments`, `samples` (`graph/spectral.js:runKpm`)          | $\mathbb{Z}_{>0}$                                                      | `96`, `12`               | Chebyshev expansion order and Hutchinson probe count                          |
| $\mathrm{seed}$                      | `makeRng(seed)` (`util/rng.js`)                            | `uint32`                                                               | `20250101`               | Deterministic Mulberry32 PRNG seed                                            |

---

## 3. Mathematical Formulation

### 3.1 Regular $n$-gon Geometry and Exact Algebraic Rings

A unit-edge regular $n$-gon has circumradius $R_n$, apothem $a_n$, interior angle $\theta_n$, and flat vertex-packing count $k_{\mathrm{flat}}(n)$ (`js/ngon.js:circumradius`, `maxima/js_port/src/geometry/ngon.js`):

$$
R_n = \frac{1}{2\sin(\pi/n)}, \qquad a_n = \frac{1}{2\tan(\pi/n)}, \qquad \theta_n = \frac{(n-2)\pi}{n}, \qquad k_{\mathrm{flat}}(n) = \left\lfloor \frac{2\pi}{\theta_n} \right\rfloor.
$$

The minimal positive integer $k_{\mathrm{close}}(n)$ such that $k_{\mathrm{close}}(n)\,\theta_n \in 2\pi\mathbb{Z}$ is the **vertex loop closure length** (`maxima/js_port/src/geometry/ngon.js:loopClosureIndex`):

$$
k_{\mathrm{close}}(n) = \frac{2n}{\gcd(2n,\, n - 2)}, \qquad W(n) = \frac{k_{\mathrm{close}}(n)(n-2)}{2n} \in \mathbb{Z}_{>0}.
$$

For $n = 5$: $\theta_5 = \frac{3\pi}{5}$, $k_{\mathrm{flat}}(5) = 3$ (leaving angular deficit $2\pi - 3\theta_5 = \frac{\pi}{5} = 36^\circ$), $k_{\mathrm{close}}(5) = 10$, and $W(5) = 3$ full turns.

Two distinct exact algebraic encodings exist in the repository:

1. **Nested-Radical Field $\mathbb{Q}(\sqrt{5}, S)$ (`js/field.js`, `js/geometry.js` — pentagon only, currently unused by `js/main.js`):**
   Elements are 4-tuples $(a, b, c, d) \in \mathbb{Q}^4$ representing $a + b\sqrt{5} + c S + d S\sqrt{5}$, where $S = \sqrt{10 + 2\sqrt{5}} = 4\sin 72^\circ$, with multiplication relations:

   $$
   (\sqrt{5})^2 = 5, \qquad S^2 = 10 + 2\sqrt{5}, \qquad S^2\sqrt{5} = 10 + 10\sqrt{5}, \qquad (S\sqrt{5})^2 = 50 + 10\sqrt{5}.
   $$

   Using the identity $S\sqrt{10 - 2\sqrt{5}} = 4\sqrt{5}$, the unit-edge circumradius and $72^\circ$ rotation matrix entries lie exactly in this 4D $\mathbb{Q}$-algebra:

   $$
   R_5 = \frac{S\sqrt{5}}{10} = \left(0, 0, 0, \tfrac{1}{10}\right), \qquad \cos 72^\circ = \left(-\tfrac{1}{4}, \tfrac{1}{4}, 0, 0\right), \qquad \sin 72^\circ = \left(0, 0, \tfrac{1}{4}, 0\right).
   $$

1. **Cyclotomic Ring $\mathbb{Z}[\zeta_n]$ (`maxima/js_port/src/math/cyclotomic.js:CycRing` — general $n \ge 3$):**
   Elements are exact integer vectors $(c_0, \dots, c_{\varphi(n)-1}) \in \mathbb{Z}^{\varphi(n)}$ representing $\sum_{j=0}^{\varphi(n)-1} c_j \zeta_n^j \pmod{\Phi_n(\zeta_n)}$, where $\Phi_n(x)$ is the $n$-th cyclotomic polynomial and $\varphi(n) = \deg \Phi_n$ is Euler's totient function. Embedding into $\mathbb{R}^2$ maps $\zeta_n^k \mapsto (\cos\frac{2\pi k}{n}, \sin\frac{2\pi k}{n})$. Complex conjugation is the Galois automorphism $\overline{\zeta_n} = \zeta_n^{n-1}$, so exact squared Euclidean distances live in the real subfield $\mathbb{Z}[\zeta_n + \zeta_n^{-1}]$:
   $$
   \|z_1 - z_2\|^2 = (z_1 - z_2)\overline{(z_1 - z_2)} \in \mathbb{Z}[\zeta_n + \zeta_n^{-1}].
   $$

### 3.2 Tile Reflection Operator and Covering Graph Construction

**Web Lab Formulation (`js/ngon.js:ngonVertices`, `ngonNeighbour`, `buildNgonLattice`):**
A tile state is a tuple $u = (c, o, \sigma, s)$ where $c = (c_x, c_y) \in \mathbb{R}^2$ is the centroid, $o \in \mathbb{Z}_n$ is the vertex-labeling frame, $\sigma \in \{0, 1\}$ is the orientation bit, and $s \in \mathbb{Z}_{|G|}$ is the sheet index. Vertices $v_k(u)$ ($k = 0, \dots, n-1$) are:

$$
v_k(u) = c + R_n \begin{pmatrix} \cos\alpha_k \\ \sin\alpha_k \end{pmatrix}, \qquad \alpha_k = (-1)^\sigma \frac{\pi}{2} + (o + k)\frac{2\pi}{n}.
$$

Crossing edge $k$ (connecting $v_k$ to $v_{(k+1)\bmod n}$ with midpoint $m_k = \frac{1}{2}(v_k + v_{(k+1)\bmod n})$) produces the reflected neighbor $u' = (c', o', \sigma', s')$:

$$
c' = 2 m_k - c, \qquad \sigma' = \begin{cases} 1 - \sigma & n \text{ odd}, \\ \sigma & n \text{ even}, \end{cases} \qquad s' = \sigma' \bmod |G|, \qquad |G| = \begin{cases} 2 & n \text{ odd}, \\ 1 & n \text{ even}, \end{cases}
$$

with $o' \in \mathbb{Z}_n$ and matching edge $k' \in \mathbb{Z}_n$ chosen in `ngonNeighbour()` by minimizing $\|m_{k'}(c', o', \sigma') - m_k(c, o, \sigma)\|^2$. (In the exact pentagon implementation `js/geometry.js:neighborOf`, $o' = (o + 3) \bmod 5$ and $k' = (k + 2) \bmod 5$ analytically.)

**Exact Cyclotomic Formulation (`maxima/js_port/src/graph/lattice.js:buildCluster`):**
A cell is a triple $(c, \chi, s) \in \mathbb{Z}[\zeta_n] \times \{0, 1\} \times S_{\mathrm{sheet}}$, scaled so that circumradius is $1$ and edge vectors from the centroid to edge midpoints double to $e_k = \zeta_n^k + \zeta_n^{k+1}$. Crossing edge $k \in \{0, \dots, n-1\}$ maps:

$$
c' = c + \begin{cases} \zeta_n^k + \zeta_n^{k+1} & \chi = 0, \\ \overline{\zeta_n^k + \zeta_n^{k+1}} & \chi = 1, \end{cases} \qquad \chi' = \begin{cases} 1 - \chi & n \text{ odd}, \\ 0 & n \text{ even}, \end{cases} \qquad s' = \begin{cases} (s + \tau(i, k)) \bmod 2 & \text{if } \tau\text{-mode} = \texttt{z2}, \\ s + \tau(i, k) & \text{otherwise}. \end{cases}
$$

The cocycle / sheet-shift rule $\tau$ takes one of 8 modes in `makeTau()`:

- `z2` (normative per `docs/sheet_fix.md`): $\tau \equiv 1 \pmod 2$.
- `none`: $\tau \equiv 0$.
- Legacy discovery-order rules (`every3`, `signed3`, `everyn`, `signedn`): $\tau$ depends on `(i + k) mod m` where `i` is the BFS discovery index.
- `kmodn`: $\tau(i, k) = \mathbf{1}[k \equiv 0 \pmod n]$.
- `cap` (cut-and-project window): $\tau = \mathbf{1}[W(c) \ne W(c')]$ where $W(x, y)$ evaluates a trigonometric acceptance inequality on the fractional phantom projection $\mathrm{frac}(2\cos(2\pi/n)\cdot(x, y))$.

### 3.3 Holonomy and Orientation Cover Topology

Under the normative $\mathbb{Z}_2$ orientation cover (`docs/sheet_fix.md`, `js/ngon.js`, `maxima/js_port/src/topology/holonomy.js`), every edge of an odd $n$-gon graph flips $\sigma \mapsto 1 - \sigma$ ($\Delta s \equiv 1 \pmod 2$). Consequently:

1. The covering graph is **bipartite** (partitioned by $\sigma \in \{0, 1\}$) for all odd $n$.
1. For any closed cycle $\gamma = (u_0, u_1, \dots, u_L = u_0)$ of length $L$, the $\mathbb{Z}_2$ holonomy is simply the length parity:
   $$
   \mathrm{Hol}_{\mathbb{Z}_2}(\gamma) = \left(\sum_{t=0}^{L-1} \Delta s(u_t, u_{t+1})\right) \bmod 2 = L \bmod 2.
   $$
1. For the regular pentagon ($n = 5$), the vertex loop has **even** length $k_{\mathrm{close}}(5) = 10$, so $\mathrm{Hol}_{\mathbb{Z}_2}(\gamma_{\mathrm{vertex}}) = 10 \bmod 2 = 0$ (trivial holonomy). In general, for any odd $n$, $\gcd(2n, n-2) \in \{1, 2\}$ is odd because $n-2$ is odd, hence $k_{\mathrm{close}}(n) = \frac{2n}{\gcd(2n, n-2)}$ is always **even**, making vertex-loop $\mathbb{Z}_2$ holonomy identically trivial for all odd regular $n$-gons.

### 3.4 Auxiliary Lattice Modes in the Web Lab

1. **Sierpiński Triangle IFS Tree (`js/ngon.js:buildSierpinski`):**
   Applies the three contractions $f_0(x) = \frac{1}{2}x$, $f_1(x) = \frac{1}{2}x + (\frac{1}{2}, 0)$, $f_2(x) = \frac{1}{2}x + (\frac{1}{4}, \frac{\sqrt{3}}{4})$ recursively to depth $D_{\mathrm{IFS}}$, creating $\sum_{d=0}^{D_{\mathrm{IFS}}} 3^d = \frac{3^{D_{\mathrm{IFS}}+1}-1}{2}$ triangles. Importantly, `neighbors` stores **only parent $\to$ child links** (a directed 3-ary tree, not the planar vertex-contact Sierpiński gasket graph).
1. **Pinwheel Tile (`js/ngon.js:buildPinwheel`):**
   Each blade is a 5-gon formed by an $a \times b$ rectangle joined to a right triangle of legs $(a, c)$, with CCW vertices $(0,0), (a,0), (a,b), (a,b+c), (0,b)$. Edge 3 (the hypotenuse of length $\sqrt{a^2 + c^2}$) is marked inactive (`activeEdges[3] = false`). Four blades rotated by $0^\circ, 90^\circ, 180^\circ, 270^\circ$ form a $\mathbb{Z}_4$ windmill motif, replicated on a diamond of Manhattan radius $R_{\mathrm{BFS}}$ with spacing $2\max(a, b+c)$ and sheet $(dx + dy) \bmod 4$. Note that inter-windmill edges are not linked in `neighbors`; each 4-blade windmill is a disconnected 4-cycle component.

### 3.5 Cellular Automaton Dynamics (`js/ca.js:CA`)

Let $G = (V, E)$ be the constructed lattice graph with $N = |V|$ tiles, neighbor list $\mathcal{N}(i) = \{j \in V : (i, j) \in E\}$ (excluding `null` boundary slots), and discrete state vector $x^{(t)} \in \{0, \dots, q-1\}^N$. Synchronous double-buffered updates $x^{(t+1)} = F(x^{(t)})$ implement 8 rule families:

| Family      | Update Equation $x_i^{(t+1)}$                                                                                                                                                        | Notes                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| `life`      | $\mathbf{1}\!\left[x_i^{(t)} \ne 0 \land c_i \in S\right] + \mathbf{1}\!\left[x_i^{(t)} = 0 \land c_i \in B\right]$, $c_i = \sum_{j \in \mathcal{N}(i)} \mathbf{1}[x_j^{(t)} \ne 0]$ | Binary output; `parseLifeRule` restricts $B, S \subseteq \{0,\dots,5\}$ |
| `parity`    | $\left(\sum_{j \in \mathcal{N}(i)} x_j^{(t)}\right) \bmod q$                                                                                                                         | Linear over $\mathbb{Z}_q$                                              |
| `cyclic`    | $(x_i^{(t)} + 1) \bmod q$ if $\left\lvert\{j \in \mathcal{N}(i) : x_j^{(t)} = (x_i^{(t)} + 1)\bmod q\}\right\rvert \ge \theta_{\mathrm{cyc}}$, else $x_i^{(t)}$                      | Greenberg–Hastings excitable medium                                     |
| `majority`  | $\arg\max_{v \in \mathbb{Z}_q} \left(\mathbf{1}[x_i^{(t)} = v] + \sum_{j \in \mathcal{N}(i)} \mathbf{1}[x_j^{(t)} = v]\right)$                                                       | Ties broken in favor of $x_i^{(t)}$                                     |
| `threshold` | $\mathbf{1}\!\left[\sum_{j \in \mathcal{N}(i)} \mathbf{1}[x_j^{(t)} \ne 0] \ge \theta_{\mathrm{thr}}\right]$                                                                         | Binary threshold activation                                             |
| `diffusion` | $\mathrm{round}\!\left(\frac{x_i^{(t)} + \sum_{j \in \mathcal{N}(i)} x_j^{(t)}}{1 + \lvert\mathcal{N}(i)\rvert}\right) \bmod q$                                                      | Discrete integer averaging                                              |
| `sheetflow` | $\left(x_i^{(t)} + \sum_{j \in \mathcal{N}(i),\, x_j^{(t)} \ne 0} s_j\right) \bmod q$                                                                                                | Couples state directly to neighbor sheet index $s_j$                    |
| `xor`       | $\left(\bigoplus_{j \in \mathcal{N}(i)} x_j^{(t)}\right) \bmod q$                                                                                                                    | Bitwise XOR over neighbors                                              |

### 3.6 Derived Observables & Dimensional Estimators (`maxima/js_port/src/`)

On the undirected graph $G = (V, E)$ with adjacency matrix $A$, degree matrix $D = \mathrm{diag}(d_i)$, and combinatorial Laplacian $L = D - A$:

1. **Effective (Volume-Growth) Dimension $d_{\mathrm{eff}}$ (`graph/analysis.js:estimateDeff`):**
   Let $N(\le r) = |\{v \in V : \mathrm{dist}_G(v_0, v) \le r\}|$. Fitted by ordinary least squares on $(\log r, \log N(\le r))$ over $r \in \{1, \dots, R_{\mathrm{BFS}}-1\}$ (interior shells, dropping the outermost boundary shell):
   $$
   N(\le r) \sim r^{d_{\mathrm{eff}}}.
   $$
1. **Walk Dimension $d_w$ and Return-Probability Spectral Dimension $d_{\mathrm{spec}, P_0}$ (`dynamics/randomWalk.js:walkStatistics`):**
   For $M_w$ simple random walks starting at $v_0$, let $\mathrm{MSD}(t) = \frac{1}{M_w}\sum_{w=1}^{M_w} \mathrm{dist}_G(v_0, X_w(t))^2$ and $P_0(t) = \frac{1}{M_w}\sum_{w=1}^{M_w} \mathbf{1}[X_w(t) = v_0]$ (sampled at even $t$ because odd-$n$ graphs are bipartite):
   $$
   \mathrm{MSD}(t) \sim t^{2/d_w}, \qquad P_0(2m) \sim (2m)^{-d_{\mathrm{spec}, P_0}/2}.
   $$
   The Alexander–Orbach consistency ratio is $d_{\mathrm{spec}}^{\mathrm{AO}} = \frac{2 d_{\mathrm{eff}}}{d_w}$.
1. **Dense Laplacian DOS Dimension $d_{\mathrm{spec}}^{\mathrm{DOS}}$ (`graph/spectral.js:dosFit`):**
   From Jacobi eigenvalues $0 = \lambda_0 \le \lambda_1 \le \dots \le \lambda_{N-1} = \lambda_{\max}$ (for $N \le N_{\max}$), the integrated density of states $I(\lambda) = |\{i : \lambda_i \le \lambda\}|$ is fitted at $\lambda = f \lambda_{\max}$ for $f \in \{0.05, 0.1, 0.2, 0.3, 0.4\}$:
   $$
   I(\lambda) \sim \lambda^{d_{\mathrm{spec}}^{\mathrm{DOS}}/2}.
   $$
1. **Kernel Polynomial Method (KPM) Spectral Dimension (`graph/spectral.js:runKpm`):**
   Rescaling $\tilde{L} = (L - a I)/b$ with $a = \bar{d}$ and $b = d_{\max} + 1$, stochastic Chebyshev moments $\mu_k = \frac{1}{N}\mathrm{Tr}(T_k(\tilde{L}))$ are estimated with $R_{\mathrm{KPM}}$ Rademacher probe vectors $z \in \{\pm 1\}^N$ and damped by the Jackson kernel $g_k(M)$:
   $$
   \rho(\tilde{\lambda}) \approx \frac{1}{\pi\sqrt{1 - \tilde{\lambda}^2}} \left(\mu_0 + 2\sum_{k=1}^{M-1} g_k(M)\,\mu_k\,T_k(\tilde{\lambda})\right).
   $$
   Fits yield $d_{\mathrm{spec}}^{\mathrm{KPM,tail}} = 2(\text{slope of }\rho(\lambda) + 1)$ and $d_{\mathrm{spec}}^{\mathrm{KPM,CDF}} = 2(\text{slope of }\int_0^\lambda \rho(\lambda')\,d\lambda')$.
1. **Exact Squared-Distance Catalog (`erdos/distances.js:distanceCatalog`):**
   Computes $D(N) = \left|\left\{\|c_i - c_j\|^2 : 0 \le i < j < N,\; c_i \ne c_j\right\}\right|$ over exact $\mathbb{Z}[\zeta_n]$ centroids (capped at `maxPairs`), plus ring multiplicities around the origin, Galois conjugate pairs, and distance-web graphs $W_d$.

---

## 4. Algorithmic Specification

### 4.1 Web Lab BFS Lattice Construction (`js/ngon.js:buildNgonLattice`)

```text
Input: n (polygon sides), radius R_BFS
Output: { tiles, byId, groupOrder, radius, n, isSierpinski: false }

1. effectiveGroupOrder <- (n mod 2 == 1) ? 2 : 1
2. Initialize tiles = [], byId = Map(), queue = []
3. originIdx <- addTile(0, 0, orient=0, sigma=0, sheet=0, depth=0)
4. Push originIdx to queue
5. While queue is not empty:
     tIdx <- queue.shift()
     t <- tiles[tIdx]
     For k = 0 .. n-1:
       If t.neighbors[k] != null: continue
       nb <- ngonNeighbour(t.centroid, n, t.orient, t.sigma, k)
         // Reflects centroid across edge k midpoint; flips sigma if n odd;
         // brute-forces (dO, kk) in Z_n x Z_n to minimize midpoint error.
       newSheet <- nb.sigma mod effectiveGroupOrder
       delta <- (newSheet - t.sheet) mod effectiveGroupOrder
       id <- tileKey(nb.centroid, nb.orient, nb.sigma) + "|sh" + newSheet
         // tileKey snaps centroid floats to 1e-7
       If id in byId:
         nIdx <- byId.get(id)
       Else if t.depth < R_BFS:
         nIdx <- addTile(nb.centroid, nb.orient, nb.sigma, newSheet, t.depth + 1)
         Push nIdx to queue
       Else:
         continue
       t.neighbors[k] <- nIdx
       t.neighborSheetDeltas[k] <- delta
       If tiles[nIdx].neighbors[nb.matchEdge] == null:
         tiles[nIdx].neighbors[nb.matchEdge] <- tIdx
         tiles[nIdx].neighborSheetDeltas[nb.matchEdge] <- (-delta) mod effectiveGroupOrder
6. Return lattice
```

### 4.2 Exact Cyclotomic Cluster Construction (`maxima/js_port/src/graph/lattice.js:buildCluster`)

```text
Input: n, depth D, tauMode, capThreshold, maxCells
Output: cluster { n, ring, cells, nbrs, originId, N, ... }

1. R <- CycRing(n)   // Precomputes Phi_n(x) and powers zeta^k mod Phi_n
2. Precompute edgeVec[k] = zeta^k + zeta^{k+1} and edgeVecConj[k] = conj(edgeVec[k]) for k = 0..n-1
3. originId <- addCell(center = 0, chir = 0, sheet = 0)
4. frontier <- [originId]
5. For d = 0 .. D-1:
     next <- []
     For each i in frontier:
       For k = 0 .. n-1:
         vec <- (cells[i].chir == 0) ? edgeVec[k] : edgeVecConj[k]
         center <- R.add(cells[i].center, vec)
         chir <- (n is odd) ? (1 - cells[i].chir) : 0
         ds <- tau(i, k, xy(cells[i]), xy(center))
         sheet <- (tauMode == 'z2') ? (cells[i].sheet + ds) mod 2 : cells[i].sheet + ds
         j <- addCell(center, chir, sheet)   // Exact integer vector key R.key(center)
         addEdge(i, j)                       // Undirected, deduplicated
         If j is newly created: push j to next
         If |cells| > maxCells: throw Error
     frontier <- next
6. Return cluster
```

### 4.3 Interactive Render & CA Loop (`js/main.js:caTick`, `js/render.js:LatticeView.draw`)

- **CA Step (`js/ca.js:CA.step`):** Allocates two `Uint8Array(N)` buffers (`this.state`, `this.next`), computes `out[i]` for every tile $i \in \{0,\dots,N-1\}$ from `this.state` and `tiles[i].neighbors`, swaps buffers, and increments `this.generation`.
- **Animation Loop (`js/main.js:caTick`):** Uses `requestAnimationFrame` with wall-clock throttling (`now - caLastStepTime >= 1000 / caStepsPerSec`). Each tick executes at most one `ca.step()`, redraws the full canvas (`view.draw()`), and updates DOM stats.
- **Canvas Rendering (`js/render.js:LatticeView.draw`):** Groups tiles by `t.sheet`, sorts sheets farthest-from-selected first so the selected sheet renders on top, draws filled/stroked polygons with sheet-dependent opacity (or CA live/dead opacity), renders monospace labels, and overlays selection glow + dashed neighbor links.

---

## 5. Complexity & Numerical Properties

### 5.1 Time and Space Complexity

Let $N$ be the number of tiles/cells in the cluster of BFS depth $R$ for a regular $n$-gon, and $E \le \frac{n}{2} N$ the number of undirected edges. Note that in the non-reconnective/hyperbolic-like regime ($n = 5, 7, 9, \dots$ at small depth before cycles close), $N(R)$ grows near-exponentially: $N(R) \lesssim 1 + n \frac{(n-1)^R - 1}{n-2}$.

| Component                  | Time Complexity                                                                                          | Space Complexity                 | Source                                      |
| -------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------------------------- |
| Web Lab `buildNgonLattice` | $O(N \cdot n^3)$ (due to $O(n^2)$ midpoint search $\times$ $O(n)$ `ngonVertices` inside `ngonNeighbour`) | $O(N \cdot n)$                   | `js/ngon.js`                                |
| Exact `buildCluster`       | $O(N \cdot n \cdot \varphi(n))$                                                                          | $O(N \cdot (\varphi(n) + n))$    | `maxima/js_port/src/graph/lattice.js`       |
| `CA.step()`                | $O(N \cdot n)$ (or $O(N \cdot (n + q))$ for `majority`)                                                  | $O(N)$ (`Uint8Array` $\times 2$) | `js/ca.js`                                  |
| `LatticeView.draw()`       | $O(N \cdot n)$ per frame                                                                                 | $O(N)$ (sheet buckets)           | `js/render.js`                              |
| `computePath()` (BFS)      | $O(N \cdot n)$                                                                                           | $O(N)$                           | `js/pathfind.js`                            |
| Dense `jacobiEigenvalues`  | $O(N^3)$ (skipped for $N > N_{\max}$)                                                                    | $O(N^2)$                         | `maxima/js_port/src/graph/spectral.js`      |
| `runKpm`                   | $O(R_{\mathrm{KPM}} \cdot M_{\mathrm{KPM}} \cdot N \cdot n)$                                             | $O(N + M_{\mathrm{KPM}})$        | `maxima/js_port/src/graph/spectral.js`      |
| `walkStatistics`           | $O(M_w \cdot T)$                                                                                         | $O(N + T)$                       | `maxima/js_port/src/dynamics/randomWalk.js` |
| `distanceCatalog`          | $O(\min(\binom{N}{2}, \text{maxPairs}) \cdot \varphi(n)^2)$                                              | $O(D(N) \cdot \varphi(n))$       | `maxima/js_port/src/erdos/distances.js`     |

### 5.2 Numerical Stability, Precision & Determinism

- **Floating-Point Hashing Risk in Web Lab (`js/ngon.js:tileKey`):** Centroids are stored as IEEE-754 `Float64` and snapped via `Math.round(v * 1e7) / 1e7`. At larger BFS depths ($R \ge 6$), accumulated trigonometric drift near half-integer boundaries of $10^{-7}$ can cause two algebraically identical tiles to hash to different keys ("sheet tearing"), whereas `maxima/js_port` avoids this completely via exact integer reduction modulo $\Phi_n(x)$ (valid until integer coefficients exceed $2^{53} - 1 \approx 9 \times 10^{15}$, which cannot occur at any tractable BFS depth).
- **KPM Rescaling Stability (`maxima/js_port/src/graph/spectral.js:runKpm`):** `runKpm` rescales $L$ using $a = \bar{d}$ and $b = d_{\max} + 1$, assuming eigenvalues lie in $[a - b, a + b]$. Since the maximum eigenvalue of a graph Laplacian satisfies $\lambda_{\max} \le 2 d_{\max}$, if $2 d_{\max} > \bar{d} + d_{\max} + 1$ (which happens whenever $d_{\max} > \bar{d} + 1$, common on boundary-heavy finite clusters where $\bar{d} < d_{\max}$), $\tilde{L}$ can have eigenvalues $> 1$, causing Chebyshev polynomial blow-up! A safer universal bound is $a = b = d_{\max} + \epsilon$ (mapping $[0, 2d_{\max}]$ strictly inside $(-1, 1)$).
- **Randomness & Determinism:**
  - `js/ngon.js` and `maxima/js_port/src/graph/lattice.js` are fully deterministic given fixed parameters (though legacy `tauMode` values `every3`/`signed3`/`everyn`/`signedn` depend on BFS cell discovery ID `i`, making sheet labels order-dependent).
  - `js/ca.js:randomize(density, seed)` defaults to `Math.random()` when called from `js/main.js` (non-deterministic in the UI), though it already accepts an optional integer `seed` using a 32-bit LCG (`s = (s * 1664525 + 1013904223) | 0`).
  - `maxima/js_port/src/util/rng.js` uses a deterministic, seedable Mulberry32 PRNG (`seed = 20250101` by default).

---

## 6. Implementation Notes & Discrepancies

A thorough audit of the source code against the existing prose reveals **seven concrete discrepancies** that must be accounted for in both engineering and research:

1. **Spinor Holonomy & $\mathbb{Z}_5/\mathbb{Z}_{10}$ Fiber (Stale Prose vs. Corrected Code):**
   `README.md`, `entry.json`, `docs/invariants_table.md`, and `docs/research_program.md` still claim a $\mathbb{Z}_5/\mathbb{Z}_{10}$ fiber, a `signed3` vortex rule, and spinor-like $4\pi$ holonomy ("a single loop requires two passes to return to identity"). In contrast, `docs/sheet_fix.md` (marked **Normative**), `js/ngon.js`, `js/geometry.js`, `js/ui.js`, and `maxima/js_port/` all implement the corrected **$\mathbb{Z}_2$ orientation cover** in which every edge flips $\sigma$ and the 10-step pentagon vertex loop has **trivial holonomy (0)**.
1. **Exact Arithmetic in the Web Lab (`README.md` / `index.html` vs. `js/main.js`):**
   `README.md` and the `index.html` "About" panel state that pentagon centroids and vertices are computed exactly in $\mathbb{Q}(\sqrt{5}, S)$. In reality, `js/field.js` and `js/geometry.js` are **dead code** (never imported by `js/main.js` or `js/lattice.js`); `js/main.js` calls `js/ngon.js:buildNgonLattice()`, which uses IEEE-754 floating-point trigonometry and $10^{-7}$ snapping for all $n$, including $n = 5$. Exact arithmetic is only active in `maxima/js_port/src/math/cyclotomic.js`.
1. **Unused Modules in `js/`:**
   In addition to `js/field.js` and `js/geometry.js`, `js/pathfind.js`, `js/kdtree.js`, and `js/affine.js` are implemented as ES modules but never imported by `js/main.js`. (Also `js/ui.js:initDocs` modal tabs point to `idea.md` etc. without the `docs/` prefix, whereas `index.html` sidebar buttons use `docs/idea.md`.)
1. **Radius Clamping Mismatch:**
   `index.html` sets `<input id="radius" max="12" min="0" value="3">`, but `js/main.js:rebuild()` silently clamps `radius` to `Math.min(8, ...)` (and `parseInt(...) || 3` turns `0` into `3`!).
1. **Life Rule Neighbor-Count Truncation for $n > 5$ (`js/ca.js:parseLifeRule`):**
   Lines 41 and 45 filter parsed digits with `if (n >= 0 && n <= 5)`, silently discarding neighbor counts $6, 7, 8, 9$ when running Life rules on hexagons, heptagons, octagons, decagons, or dodecagons.
1. **Sierpiński Mode Is a Tree, Not the Gasket Graph (`js/ngon.js:buildSierpinski`):**
   `buildSierpinski` only populates parent $\to$ child links in `neighbors` and leaves sibling/contact links `null`, so CA and random walks on it operate on a 3-ary tree (not the standard Sierpiński gasket with $d_f = \log 3 / \log 2 \approx 1.585$, $d_w = \log 5 / \log 2 \approx 2.322$, $d_s = 2\log 3/\log 5 \approx 1.365$).
1. **Erdős Distinct Distances $O(\log n)$ Claim vs. Guth–Katz Theorem (`maxima/js_port/src/erdos/distances.js`, `docs/research_program.md`):**
   The prose and `distinctDistanceScaling()` predict $D(P_N) = \Theta(\log N)$ distinct distances for $N$ points on the pentagonal lattice. By the **Guth–Katz theorem (2015)**, _any_ set of $N$ distinct points in $\mathbb{R}^2$ determines $\Omega(N / \log N)$ distinct Euclidean distances. Therefore, $D(N) = \Theta(\log N)$ is mathematically impossible for $N$ distinct planar points; any apparent sublinear scaling in finite clusters must be checked for (a) multi-sheeted point multiplicity (multiple graph vertices projecting to the same planar centroid), (b) `maxPairs` truncation in `distanceCatalog`, or (c) small-$N$ pre-asymptotic shell effects.
