# Background Knowledge — Pentagonal Lattice Geometry

> **Who this is for:** Curious learners, students, and educators who want to understand *why* regular pentagons refuse to tile the flat plane, *how* lifting them onto a multi-sheeted covering graph turns that geometric frustration into a rich mathematical playground, and *what every visual cue and control* in the **Pentagon Lattice Lab** actually means.

---

## 1. Big Picture & Why It Matters

Only three regular polygons can tile a flat Euclidean plane edge-to-edge without gaps or overlaps: the **equilateral triangle** ($n = 3$, interior angle $60^\circ$), the **square** ($n = 4$, $90^\circ$), and the **regular hexagon** ($n = 6$, $120^\circ$). In each case, the interior angle divides $360^\circ$ evenly.

The **regular pentagon** ($n = 5$, interior angle $108^\circ$) is the smallest regular polygon that fails this test. Three pentagons meeting at a corner sum to $324^\circ$, leaving a $36^\circ$ gap; adding a fourth jumps to $432^\circ$ and forces an overlap.

Most geometry lessons stop there and conclude "pentagons don't tile." This lab asks a more daring question: **what if you keep reflecting pentagons across every edge anyway, and let overlapping tiles live on stacked, transparent sheets?**

When you do this, the flat plane gives way to a **discrete covering graph** whose properties bridge several areas of modern mathematics and physics:

- **Quasicrystals and aperiodic order:** Five-fold symmetry is forbidden in ordinary periodic crystals, yet it appears in real alloys (quasicrystals) and Penrose tilings, governed by the algebra of the golden ratio $\varphi = \frac{1 + \sqrt{5}}{2}$.
- **Covering spaces and topology:** Stepping across an edge of an odd-sided polygon flips its orientation ($\uparrow$ to $\downarrow$), naturally lifting the reflection graph onto a **$\mathbb{Z}_2$ orientation double cover**—a two-sheeted discrete cousin of a Riemann surface.
- **Emergent dimension and anomalous diffusion:** Instead of assuming a 2D or 3D space up front, you can *measure* how many tiles lie within $R$ hops ($d_{\mathrm{eff}}$) and how slowly a random walker or wave spreads ($d_w$, $d_{\mathrm{spec}}$).
- **Non-Euclidean cellular automata:** Running Life-like, parity, excitable (Greenberg–Hastings), and sheet-coupled cellular automata on an overlapping 5-neighbor graph reveals patterns and phase transitions that never appear on a standard square grid.

```mermaid
flowchart LR
    Config["Choose Geometry & Rules\n(Polygon n, BFS Radius R,\nCA Family & Seed)"] --> Build["Build Covering Graph\nReflect across edges;\nflip orientation σ on odd n"]
    Build --> Graph["Multi-Sheeted Lattice\n(Tiles, Sheets, Neighbors)"]
    Graph --> Walk["Interactive Edge-Walking\nKeys 1..n · Click to inspect"]
    Graph --> CA["Cellular Automaton\n8 rule families on graph"]
    Graph --> CLI["Exact Z[ζ_n] Analysis CLI\nd_eff, d_w, d_spec, holonomy, Erdős"]
    Walk --> Canvas["2D Canvas + HUD\nSheet-layered alpha, labels,\nglow & live CA stats"]
    CA --> Canvas
```

---

## 2. Prerequisites & Mental Models

You do not need graduate algebra or topology to explore this lab. Four simple mental models carry almost all the intuition:

### Prerequisite Refreshers

- **Interior angle of a regular $n$-gon:** $\theta_n = \frac{(n - 2)\pi}{n}$ radians, or $\frac{(n - 2) \times 180^\circ}{n}$.
- **Breadth-first search (BFS) depth $R$:** Starting from one origin tile (depth $0$), depth $1$ adds its immediate edge-neighbors, depth $2$ adds *their* new neighbors, and so on up to hop distance $R$.
- **Modular arithmetic ($\bmod\, m$):** Clock arithmetic. In $\mathbb{Z}_2 = \{0, 1\}$, adding $1$ simply flips $0 \leftrightarrow 1$.

### Four Core Mental Models

1. **The Spiral Parking Garage (Covering Space):**
   When pentagons overlap in 2D, imagine two transparent floors stacked above the same blueprint. Two tiles can share nearly the same $(x, y)$ footprint on screen while living on different sheets (`s0` vs. `s1`)—just as two cars can park at the same GPS coordinate on Floor 0 and Floor 1 without colliding.
1. **The Up/Down Chessboard (Bipartite Orientation Cover):**
   Place a regular pentagon pointing *up* ($\sigma = 0$, $\uparrow$) and reflect it across any of its 5 edges. The neighbor must point *down* ($\sigma = 1$, $\downarrow$) to share that edge cleanly. Every edge of any odd $n$-gon ($n = 3, 5, 7, \dots$) connects an $\uparrow$ tile on Sheet 0 to a $\downarrow$ tile on Sheet 1. Even $n$-gons ($n = 4, 6, 8, \dots$) match edge-to-edge by a $180^\circ$ rotation without flipping orientation, so they stay on a single sheet (`s0`).
1. **Vertex Loop Closure ($10$ Pentagons = $3$ Full Turns):**
   Walk around a single vertex of a regular pentagon by stepping from tile to tile. After $3$ pentagons you have turned $3 \times 108^\circ = 324^\circ$ (still short of $360^\circ$). Keep going: only after **$10$ pentagons** do you reach $10 \times 108^\circ = 1080^\circ = 3 \times 360^\circ$ and close the loop cleanly! Because $10$ is an **even** number of orientation flips, you return to the *same* sheet you started on.
1. **Exact Algebra vs. Floating-Point Rounding:**
   Because $\cos 72^\circ = \frac{\sqrt{5} - 1}{4}$, pentagon coordinates naturally live in an algebraic number system built from the golden ratio (more generally, the cyclotomic ring $\mathbb{Z}[\zeta_n]$). Computers using decimal floating-point (`Float64`) can accumulate tiny rounding errors after many reflections; exact integer-polynomial arithmetic guarantees that two algebraically identical tiles always snap together cleanly.

---

## 3. Visual Vocabulary: Reading the Screen

When you open `index.html`, the **interactive 2D canvas** fills the entire viewport with a minimal **floating HUD bar** across the top (`←`, `Pentagon Lattice Lab`, `▶ Play`, `⏭ Step`, `↺ Reset`, live `gen · pop` telemetry, and `⚙ Settings`). Press `S` or `,` (or click `⚙ Settings`) to open the centralized **Settings popup**, which can float over the canvas or dock to the right edge (`◧`) and organizes every control into five tabs: **Lattice**, **CA**, **Inspector**, **Visuals**, and **About** (press `H` to toggle a clean, hidden-HUD view).

- **Polygons & Sheet Layering:** Tiles are grouped by sheet index (`s0`, `s1`, etc.). The **currently selected tile's sheet** is drawn on top at high opacity (default `0.92`, controlled by **Visuals → Display → `Selected sheet α`**), while tiles on **other sheets** are drawn underneath at lower opacity (default `0.28`, **`Other sheets α`**). This makes overlapping pentagons readable instead of turning into an opaque smear.
- **Color Modes (Visuals → Display → `Color mode`):**
  - `By sheet`: Distinct hues for each sheet (`s0` vs. `s1`).
  - `By orientation σ (↑/↓ bipartition)`: Highlights the $\uparrow$ vs. $\downarrow$ checkerboard directly.
  - `By depth`: Colors tiles by their BFS hop distance $d \in \{0, \dots, R\}$ from the origin—ideal for seeing concentric shells.
  - `Flat`: Uniform fill color so CA overlays or borders stand out.
- **Tile Center Labels (`sheet·orient`):** Shown at each tile's centroid (e.g., `0·0` means sheet `0`, orientation frame `0`). Toggle `Tile center labels (sheet·orient)`, `Show depth on tile`, or `Show tile index` under **Visuals → Labels**.
- **Edge Labels (`1–5` or `1–n`):** Small numbers placed just inside each edge of the selected tile (toggled under **Visuals → Labels → `Edge labels (1–5)`**). Pressing that number key (`1`–`9`) on your keyboard walks across that edge to the neighboring tile.
- **Selection Glow & Neighbor Link Dashes:** The selected tile has a bright outline glow, and dashed lines connect its centroid to the centroids of its in-lattice edge neighbors (configured under **Visuals → Selection**).
- **Origin Crosshair:** Faint crosshair marking $(0, 0)$ in world coordinates (**Visuals → Display → `Show origin crosshair`**).
- **CA Overlay:** When **CA → Rules & Dynamics → `Show CA overlay`** is enabled, live cells (state $> 0$) glow brightly while dead cells (state $0$) fade back (`caDeadAlphaSel = 0.20`, `caDeadAlphaOther = 0.06`), making waves, blinkers, and sheet-hopping patterns pop against the background.
- **HUD & Settings Popup Live Readouts:**
  - **Top Floating HUD (`#telemetry`):** Always-visible live `gen · pop` counter alongside `▶ Play`, `⏭ Step`, and `↺ Reset`.
  - **`Algebraic Field & Fiber` (`#fieldInfo`, under Lattice):** Displays the algebraic coordinate field (e.g., $\mathbb{Q}(\sqrt{5})$ for $n=5$), fiber group (`Z₂` vs. `trivial`), and tiling summary.
  - **`CA Statistics` (`#caStats`, under CA):** Live generation counter (`gen`), total non-zero cell count (`population`), and per-sheet breakdown (`by sheet`, e.g., `s0:12  s1:15`).
  - **`Selected Tile` & `Walk History` (under Inspector):** Shows the selected tile's index, sheet, orientation, depth, centroid, neighbors, and a numbered log of every edge step you have taken.

---

## 4. How It Works Under the Hood (Gentle Math)

For the full formal specification, see [docs/algorithm-and-math.md](../algorithm-and-math.md). Here is the essential math behind what the browser and CLI compute.

### 4.1 Geometry & Edge Reflection

A unit-edge regular $n$-gon has circumradius $R_n$ and interior angle $\theta_n$:

$$
R_n = \frac{1}{2\sin(\pi / n)}, \qquad \theta_n = \frac{(n - 2)\pi}{n}.
$$

Each tile is described by its centroid $c = (c_x, c_y)$, vertex-labeling rotation index $o \in \{0, \dots, n-1\}$, orientation bit $\sigma \in \{0, 1\}$, and sheet index $s$. Its $n$ vertices are:

$$
v_k = c + R_n \begin{pmatrix} \cos\alpha_k \\ \sin\alpha_k \end{pmatrix}, \qquad \alpha_k = (-1)^\sigma \frac{\pi}{2} + (o + k)\frac{2\pi}{n}.
$$

To step across edge $k$ (whose midpoint is $m_k = \frac{1}{2}(v_k + v_{(k+1)\bmod n})$), we reflect the centroid through $m_k$ and update orientation and sheet:

$$
c' = 2m_k - c, \qquad \sigma' = \begin{cases} 1 - \sigma & n \text{ odd}, \\ \sigma & n \text{ even}, \end{cases} \qquad s' = \sigma' \bmod |G|, \quad |G| = \begin{cases} 2 & n \text{ odd}, \\ 1 & n \text{ even}. \end{cases}
$$

Starting from the origin tile at depth $0$, breadth-first search (BFS) repeats this reflection up to depth $R_{\mathrm{BFS}}$. Boundary tiles at depth $R_{\mathrm{BFS}}$ leave unbuilt neighbor slots as `null` (which the CA treats as state `0` — fixed zero boundary conditions).

### 4.2 Vertex-Loop Closure and $\mathbb{Z}_2$ Holonomy

Walking around a single vertex of a regular $n$-gon closes after $k_{\mathrm{close}}(n)$ tiles and $W(n)$ full turns:

$$
k_{\mathrm{close}}(n) = \frac{2n}{\gcd(2n,\, n - 2)}, \qquad W(n) = \frac{k_{\mathrm{close}}(n)(n - 2)}{2n}.
$$

For $n = 5$, $k_{\mathrm{close}}(5) = 10$ and $W(5) = 3$. Because every edge of an odd $n$-gon flips $\sigma \mapsto 1 - \sigma$, the $\mathbb{Z}_2$ sheet shift around any closed loop of length $L$ is simply $L \bmod 2$. Since $k_{\mathrm{close}}(n)$ is always **even** for odd $n$, the vertex loop always has **trivial $\mathbb{Z}_2$ holonomy** ($10 \bmod 2 = 0$).

### 4.3 Cellular Automaton Update Rules

Each tile $i$ holds an integer state $x_i^{(t)} \in \{0, \dots, q-1\}$. Every step updates all tiles synchronously from their in-lattice neighbors $\mathcal{N}(i)$ using double buffering (`state` $\to$ `next`):

- **`life` (B/S):** Count live neighbors $c_i = \sum_{j \in \mathcal{N}(i)} \mathbf{1}[x_j^{(t)} \ne 0]$. A dead cell becomes `1` if $c_i \in B$; a live cell survives (`1`) if $c_i \in S$, otherwise dies (`0`).
- **`parity`:** $x_i^{(t+1)} = \left(\sum_{j \in \mathcal{N}(i)} x_j^{(t)}\right) \bmod q$. Linear over $\mathbb{Z}_q$; generates self-similar interference patterns.
- **`cyclic` (Greenberg–Hastings):** Advances $x_i \to (x_i + 1) \bmod q$ if at least $\theta_{\mathrm{cyc}}$ neighbors are already in state $(x_i + 1) \bmod q$. Produces excitable spiral waves when $q \ge 3$.
- **`majority`:** Adopts the most frequent state among self + neighbors (ties keep current state).
- **`threshold`:** Turns `1` if at least $\theta_{\mathrm{thr}} = 2$ neighbors are live, else `0`.
- **`diffusion`:** Discrete integer average $\mathrm{round}\!\left(\frac{x_i + \sum_{j \in \mathcal{N}(i)} x_j}{1 + |\mathcal{N}(i)|}\right) \bmod q$.
- **`sheetflow`:** $x_i^{(t+1)} = \left(x_i^{(t)} + \sum_{j \in \mathcal{N}(i),\, x_j^{(t)} \ne 0} s_j\right) \bmod q$. Directly couples CA state to the **sheet index** $s_j$ of live neighbors! On a single-sheet even $n$-gon ($s_j \equiv 0$), this rule freezes completely; on an odd $n$-gon cover ($s_j \in \{0, 1\}$), sheet-1 neighbors inject $+1$ while sheet-0 neighbors inject $0$, creating an asymmetric sheet-driven flow.
- **`xor`:** Bitwise XOR of neighbor states $\pmod q$.

### 4.4 Dimensional Observables (Exact CLI Suite)

The headless exact-arithmetic engine (`maxima/js_port/src/`) builds the same reflection graph in the exact cyclotomic ring $\mathbb{Z}[\zeta_n]$ and measures:

- **Effective (volume-growth) dimension $d_{\mathrm{eff}}$:** Fitted from $N(\le r) \sim r^{d_{\mathrm{eff}}}$ over interior BFS shells.
- **Walk dimension $d_w$ & spectral dimension $d_{\mathrm{spec}}$:** Fitted from random-walk mean-square displacement $\mathrm{MSD}(t) \sim t^{2/d_w}$, return probability $P_0(2m) \sim (2m)^{-d_{\mathrm{spec}, P_0}/2}$, and Laplacian density of states via the Kernel Polynomial Method (KPM).

### 4.5 Concept-to-Code Map

| Concept / Equation | Source File | Symbol / Function |
| --- | --- | --- |
| Regular $n$-gon geometry & BFS covering graph | `js/ngon.js` | `ngonVertices`, `ngonNeighbour`, `buildNgonLattice` |
| Sierpiński IFS tree & Pinwheel $\mathbb{Z}_4$ motif | `js/ngon.js` | `buildSierpinski`, `buildPinwheel` |
| Cellular automaton (8 rule families + seeding) | `js/ca.js` | `CA`, `CA.step`, `parseLifeRule`, `CA.seedShape` |
| Canvas 2D sheet-layered renderer & hit-testing | `js/render.js` | `LatticeView.draw`, `LatticeView.pickTile` |
| UI wiring, keyboard walking, automation hook | `js/main.js` | `rebuild`, `caTick`, `window.__PENTAGON_LAB__` |
| Exact cyclotomic ring $\mathbb{Z}[\zeta_n]$ & cluster | `maxima/js_port/src/math/cyclotomic.js`, `graph/lattice.js` | `CycRing`, `buildCluster`, `makeTau` |
| Spectral (KPM), random walk, holonomy, Erdős | `maxima/js_port/src/graph/spectral.js`, `dynamics/randomWalk.js`, `topology/holonomy.js`, `erdos/distances.js` | `runKpm`, `walkStatistics`, `analyzeHolonomy`, `distanceCatalog` |

### 4.6 Code vs. Prose: Honest Discrepancies to Know

Historical design notes (`docs/idea.md`, `docs/analysis.md`), `entry.json`, and `index.html`'s **About** tab contain wording from earlier drafts of the project. Here is what the live code actually does today (also reconciled in [README.md](../../README.md) and [docs/paper.md](../paper.md)):

1. **$\mathbb{Z}_2$ Orientation Cover, Not Spinor $\mathbb{Z}_5/\mathbb{Z}_{10}$ Holonomy:** Early notes (`docs/idea.md`, `entry.json`) describe a spinor-like $4\pi$ double-pass loop holonomy. Per the normative correction in `docs/sheet_fix.md`, both the web UI and the exact CLI implement the **$\mathbb{Z}_2$ orientation cover** (2 sheets for odd $n$, 1 sheet for even $n$), where the 10-step pentagon vertex loop has **trivial holonomy ($0$)**. (Legacy cocycle modes like `signed3` remain available in the CLI via `--tau-mode` for controlled ablation comparisons.)
1. **Floating-Point Web UI vs. Exact Cyclotomic CLI:** The "About" panel in `index.html` mentions exact $\mathbb{Q}(\sqrt{5}, S)$ arithmetic, and `js/field.js` / `js/geometry.js` exist in the repository, but `js/main.js` calls `js/ngon.js:buildNgonLattice`, which uses `Float64` trigonometry with $10^{-7}$ centroid snapping for all $n$. True exact integer arithmetic runs in the CLI (`--engine exact`, powered by `maxima/js_port/src/math/cyclotomic.js`).
1. **Orient-Tagged Keys in Web Lab:** Because `js/ngon.js:tileKey` includes the vertex-labeling frame `orient`, a tile visited along two paths that arrive with different edge numberings can create extra vertices in the web graph compared to the exact cyclotomic graph (for example, at $n = 4, R = 3$, the exact graph has $N = 25$ tiles while the web graph has $N = 37$ tiles over the same $25$ centroids).
1. **Sierpiński & Pinwheel Graph Topologies:** In the web UI, `Sierpiński Triangle` builds a **parent-to-child 3-ary tree** (not the vertex-contact Sierpiński gasket graph), and `Pinwheel` builds **disconnected 4-blade windmill cycles** rather than an inter-windmill planar tiling.
1. **Erdős Distinct Distances:** Earlier notes speculated about $D(N) = \Theta(\log N)$ distinct distances; by the **Guth–Katz theorem (2015)**, any $N$ distinct planar points must determine $\Omega(N / \log N)$ distinct distances.

---

## 5. Control Panel Decoded

Every control below matches the exact tab, section, label, and DOM element in `index.html` and `js/main.js`. Click **`⚙ Settings`** (or press `S` / `,`) to open the popup; use the top search bar (`Filter settings…`) to jump directly to any control, or click `◧` to dock the popup to the right edge.

### Top Floating HUD & Shortcuts

| UI Label / Shortcut | Code Name / ID | Action |
| --- | --- | --- |
| `▶ Play` / `⏭ Step` / `↺ Reset` | `#caPlay`, `#caStep`, `#caReset` | Starts/pauses CA playback (`Space`), advances 1 generation (`N`), or resets CA to generation `0`. |
| `gen 0 · pop 0` | `#telemetry` | Live generation and population telemetry readout. |
| `⚙ Settings` / `◧` Dock / `✕` Close | `#btn-settings`, `#btn-dock`, `#btn-close-settings` | Opens/closes the settings popup (`S` or `,`), docks it beside the canvas, or dismisses it. |
| **Canvas & Keyboard** | Drag / scroll / pinch / click; `1`–`9`, `Space`, `N`, `S`/`,`, `H`, double-click slider | Drag to pan, scroll/pinch to zoom, click to select (or paint), press `1`–`9` to walk across numbered edges, `H` to toggle clean HUD, double-click any slider to reset its default. |

### Lattice Tab (`Lattice Construction` & `Algebraic Field & Fiber`)

| UI Label | Code Name / ID | Default & Range | What Turning It Up / Down Does |
| --- | --- | --- | --- |
| `Polygon type` | `#polyType` | `Regular Pentagon (n=5)` (10 presets + `Pinwheel` injected by `main.js`) | Switches between regular $n$-gons ($3,4,5,6,7,8,10,12$, custom $3\text{--}24$), `Pinwheel`, and `Sierpiński Triangle`. Auto-rebuilds. |
| `Custom n` | `#customN` | `7` (`3..24`) | Shown when `Custom n-gon…` is selected; sets polygon side count $n$. |
| `Sierpiński depth` | `#sierpinskiDepth` | `4` (`1..7`) | Shown in Sierpiński mode; sets IFS recursion depth ($\frac{3^{D+1}-1}{2}$ triangles). |
| `Pinwheel options` (`a`, `b`, `c`, `Hypotenuse → sheet transitions`) | `#pinwheelA/B/C`, `#pinwheelHypSheets` | `a=2, b=1, c=1`, `false` (`0.5..6`, step `0.5`) | Shown in Pinwheel mode; adjusts blade rectangle ($a \times b$) and corner triangle leg ($c$). |
| `Radius (BFS depth)` | `#radius` | `3` (`0..12`) | Controls hop depth $R_{\mathrm{BFS}}$ from origin. Larger $R$ grows tile count rapidly for non-tiling $n \ge 5$ (keep $R \le 5$ for snappy browser rendering on $n = 5, 7$). |
| `Sheet group` | `#group` | `Z₂ (orientation cover)` | Fixed to $\mathbb{Z}_2$ per `docs/sheet_fix.md` (odd $n \to 2$ sheets, even $n \to 1$ sheet). |
| `Rebuild Lattice` / `Reset View` | `#rebuild`, `#reset-view` | Buttons | Reconstructs the lattice at the current radius/type, or re-centers and fits the camera. |
| `Algebraic Field & Fiber` | `#fieldInfo` | Readout | Shows the base algebraic number field (e.g., $\mathbb{Q}(\sqrt{5})$), fiber group, and vertex-packing summary. |

### CA Tab (`Rules & Dynamics`, `Seeding & Painting`, `CA Statistics`)

| UI Label | Code Name / ID | Default & Range | What Turning It Up / Down Does |
| --- | --- | --- | --- |
| `Show CA overlay` | `#caOverlay` | Checked | Dims dead cells and highlights live CA states on the lattice. |
| `Rule family` | `#caFamily` | `Life (B/S)` (8 families) | Selects `life`, `parity`, `cyclic`, `majority`, `threshold`, `diffusion`, `sheetflow`, or `xor`. |
| `B/S rule` / `Preset` | `#caLifeRule`, `#caLifePreset` | `B2/S23` (18 presets) | Shown for `Life (B/S)`; sets birth/survival neighbor counts (e.g., `B1/S12`, `B2/S12`, `B3/S23`). |
| `States` | `#caNumStates` | `2` (`2..16`) | Number of discrete cell states $q$. Crucial for `cyclic` (try `4`–`6`), `parity`, `diffusion`, and `sheetflow`. |
| `Cyclic threshold` | `#caThreshold` | `1` (`1..5`) | Shown for `Cyclic (GH)`; minimum advancing neighbors needed to trigger a cell. |
| `Speed (steps/s)` | `#caSpeed` | `8` (`1..60`) | Sets CA animation playback speed in generations per second. |
| `Seed origin` / `Random fill` / `Clear` | `#caSeedPoint`, `#caSeedRand`, `#caClear` | Buttons | Seeds the selected tile, fills randomly at `Random density`, or clears all cells. |
| `Seed pattern` + `Apply` | `#caSeedShape`, `#caSeedShapeApply` | `Single (origin)` (`single`, `pair`, `triple`, `petal`, `all5`, `ring`, `line`) | Seeds a structured geometric motif centered on the selected tile. |
| `Random density` | `#caDensity` | `0.30` (`0.00..1.00`) | Sets random-fill live probability $\rho_0$. |
| `Click to paint cells` | `#caPaintMode` | Unchecked | Clicking a tile cycles its CA state instead of selecting it for inspection. |
| `CA Statistics` (`gen`, `population`, `by sheet`) | `#caStats` | Readout | Live generation counter, total live cells, and per-sheet population split. |

### Inspector Tab (`Selected Tile` & `Walk History`)

| UI Label | Code Name / ID | Purpose |
| --- | --- | --- |
| `Selected Tile` | `#tile-info` | Displays the selected tile's index, sheet, orientation, BFS depth, centroid coordinates, and neighbor indices. |
| `Walk History` + `Clear` | `#walk-history`, `#clear-history` | Numbered log of every edge step taken with keyboard keys `1`–`9` (useful for counting closed loops). |

### Visuals Tab (`Display`, `Color Theme`, `Labels`, `Selection`)

| UI Label | Code Name / ID | Default & Range | What Turning It Up / Down Does |
| --- | --- | --- | --- |
| `Color mode` | `#colorMode` | `By sheet` (`sheet`, `orient`, `depth`, `flat`) | Changes what property drives tile fill color. |
| `Palette` | `#palette` | `HSL rainbow` (`hsl`, `warm`, `cool`, `mono`) | Switches tile fill color palette. |
| `Selected sheet α` / `Other sheets α` | `#alphaSel`, `#alphaOther` | `0.92` / `0.28` (`0.00..1.00`) | Controls transparency of the active sheet vs. background sheets. Lowering `Other sheets α` isolates one layer cleanly. |
| `Saturation` / `Lightness` / `Border width` | `#sat`, `#light`, `#border` | `60` / `56` / `1.3` | Adjusts color vividness, brightness, and polygon outline thickness. |
| `Fill tiles` / `Stroke borders` / `Show only selected sheet` / `Show origin crosshair` / `Background gradient` | `#fillTiles`, `#strokeTiles`, `#onlySelSheet`, `#originGuide`, `#bgGradient` | Checkboxes | Toggle fills, outlines, single-sheet isolation (`Show only selected sheet`), origin crosshair, and background gradient. |
| `Color Theme` | `#theme-menu` | Inline theme selector | Switches the app-wide UI color theme. |
| `Tile center labels (sheet·orient)` / `Edge labels (1–5)` / `Show depth on tile` / `Show tile index` / `Labels on all sheets` / `Label size` | `#tileLabels`, `#edgelabels`, `#depthLabels`, `#indexLabels`, `#labelsAllSheets`, `#labelSize` | Checked: center & edge; size `10` (`6..20`) | Controls text overlays on tiles. Turn off center/edge labels at higher radii ($R \ge 4$) for cleaner CA visuals. |
| `Selection glow` / `Neighbor link dashes` / `Glow strength` | `#showSelGlow`, `#showNeighborLinks`, `#glow` | Checked, `14` (`0..40`) | Highlights the currently selected tile and draws dashed lines to its graph neighbors. |

### About Tab & Popup Footer

- **About Tab:** Contains a quick `About` note, `Controls & Shortcuts` cheat sheet, an embedded `Docs` reader, and `Further Reading` links to the Companion Page, Background & Learning Guide, Research Paper & Results, Narrated Demo Video Series, and [Mathematical Glossary](../../../../glossary/index.html).
- **Popup Footer:** `↺ Defaults` restores default parameters; `🔗 Share ▾` copies a shareable state link; `{ } JSON ▾` imports or exports full configuration JSON (`Ctrl/⌘+V` pastes directly).

---

## 6. Further Reading & Accessible Resources

1. **Baake, M., & Grimm, U. (2013).** *Aperiodic Order. Volume 1: A Mathematical Invitation.* Cambridge University Press. ([Cambridge Core](https://www.cambridge.org/core/books/aperiodic-order/1E2A7534F7392E8B5B51A51681F059A8)) — The standard modern introduction to cyclotomic rings $\mathbb{Z}[\zeta_n]$, Penrose tilings, and cut-and-project quasicrystals.
1. **Smith, D., Myers, J. S., Kaplan, C. S., & Goodman-Strauss, C. (2024).** *"An aperiodic monotile."* *Combinatorial Theory*, 4(1), Paper No. 6 ([arXiv:2303.10798](https://arxiv.org/abs/2303.10798)) — The landmark discovery of the single-shape "hat" tiling, offering a sharp contrast to this lab's multi-sheeted pentagon cover.
1. **Gross, J. L., & Tucker, T. W. (1987).** *Topological Graph Theory.* Wiley-Interscience (Dover reprint, 2001) — Accessible introduction to voltage graphs, covering graphs, and loop holonomy—the exact combinatorial machinery behind `tauMode`.
1. **Alexander, S., & Orbach, R. (1982).** *"Density of states on fractals: 'fractons'."* *Journal de Physique Lettres*, 43(17), L625–L631 ([HAL archive](https://hal.science/jpa-00232097)) — Short, classic paper introducing spectral dimension $d_{\mathrm{spec}}$ and its link to volume growth and random walks.
1. **Rammal, R., & Toulouse, G. (1983).** *"Random walks on fractal structures and percolation clusters."* *Journal de Physique Lettres*, 44(1), L13–L22 ([HAL archive](https://hal.science/jpa-00232158)) — Connects random-walk return probability $P_0(t)$ and mean-square displacement to spectral dimension on fractals.
1. **Guth, L., & Katz, N. H. (2015).** *"On the Erdős distinct distances problem in the plane."* *Annals of Mathematics*, 181(1), 155–190 ([Annals of Mathematics](https://annals.math.princeton.edu/2015/181-1/p02)) — Proves the $\Omega(N / \log N)$ distinct-distance lower bound in $\mathbb{R}^2$, establishing why any apparent sublinear scaling in finite clusters must come from multi-sheet overlap.
1. **Weiße, A., Wellein, G., Alvermann, A., & Fehske, H. (2006).** *"The kernel polynomial method."* *Reviews of Modern Physics*, 78(1), 275–306 ([arXiv:cond-mat/0504627](https://arxiv.org/abs/cond-mat/0504627)) — Clear tutorial on the Chebyshev moment method used by the lab's CLI to compute large-graph Laplacian spectra in $O(N)$ time.
