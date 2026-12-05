# Phenomena Catalog — Pentagonal Lattice Geometry

> **Grounded in CLI Evidence:** Every phenomenon below (`P1`–`P6`) corresponds directly to an empirically confirmed parameter recipe in [02-cli-and-discovery.md](02-cli-and-discovery.md) and links to a matching hands-on lab in [04-ui-experiments.md](04-ui-experiments.md) and narrated video episode in [05-series-plan.md](05-series-plan.md).

---

## 1. Phenomena Overview Matrix

| ID & Name | Regime Category | Key Parameter Setting | Visual Signature | Core Concept Illustrated | Reader Lab & Video |
| --- | --- | --- | --- | --- | --- |
| **P1: Default Extinction vs. Period-2 Baseline** | Extinction / Periodic | `n=5`, `R=3` (`B2/S23`, `single`) vs. `R=4` (`random`, `0.30`) | Single seed vanishes in 1 tick; random fill settles into crisp blinking pairs | Outer-totalistic birth/survival thresholds & boundary effects | [Exp 1](04-ui-experiments.md#experiment-1-first-steps--the-instant-extinction-surprise) · [Ep 1](05-series-plan.md#episode-1-01-orientation) |
| **P2: Flat Tiling vs. Fractional-Cover Growth** | Geometric / Scaling | `n=4` vs. `n=5` vs. `n=7` at `R=4` (`Z₂` cover) | Crisp 1-sheet square grid vs. overlapping 2-sheet pentagon/heptagon rosettes | Interior angle deficit, $k_{\mathrm{close}}(n)$, and emergent $d_{\mathrm{eff}} > 2$ | [Exp 2](04-ui-experiments.md#experiment-2-flat-tilings-vs-overlapping-covers) · [Ep 2](05-series-plan.md#episode-2-02-geometry-and-sheets) |
| **P3: Bipartite Sheet Ping-Pong** | Pattern-forming / Linear | `n=5`, `R=4`, `parity`, `States: 3`, `single` | Entire multi-colored floral wave teleports 100% between Sheet 0 and Sheet 1 every tick | Bipartite $\mathbb{Z}_2$ orientation double cover | [Exp 3](04-ui-experiments.md#experiment-3-bipartite-sheet-ping-pong) · [Ep 3](05-series-plan.md#episode-3-03-bipartite-ping-pong) |
| **P4: Conway's Life Collapse vs. Pentagonal Life** | Critical Transition | `n=5`, `R=4`, `B3/S23` vs. `B2/S12` (`random`, `0.30`) | `B3/S23` collapses to total darkness; `B2/S12` sustains a thriving period-4 ecology | Degree-5 neighborhood scarcity vs. Moore degree-8 grids | [Exp 4](04-ui-experiments.md#experiment-4-why-conways-life-dies-on-pentagons) · [Ep 4](05-series-plan.md#episode-4-04-life-and-excitable-waves) |
| **P5: Greenberg–Hastings Excitable Waves** | Excitable / Periodic | `n=5`, `R=4`, `cyclic`, `States: 4`, `threshold=1`, `random 0.50` | Vibrant 4-color traveling waves sweep continuously across 100% of active tiles | Excitable media & refractory cycles on non-Euclidean graphs | [Exp 5](04-ui-experiments.md#experiment-5-excitable-greenberghastings-waves) · [Ep 4](05-series-plan.md#episode-4-04-life-and-excitable-waves) |
| **P6: Sheet-Flow Topological Detector** | Topology-Coupled | `sheetflow`, `States: 4`, `random 0.30` on `n=5` vs. `n=4, 6` | Completely frozen on squares/hexagons; pulsing period-4 asymmetric flow on pentagons | Direct dynamical coupling to fiber sheet index $s_j \in \mathbb{Z}_2$ | [Exp 6](04-ui-experiments.md#experiment-6-making-invisible-sheets-visible-with-sheet-flow) · [Ep 5](05-series-plan.md#episode-5-05-sheet-flow-and-synthesis) |

---

## 2. Detailed Phenomenon Profiles

### P1: Default Extinction vs. Period-2 Baseline

- **What You See:** When the lab first opens (`Regular Pentagon (n=5)`, `Radius: 3`, `Life (B/S)`, `B2/S23`, single origin cell live), the central pentagon glows brightly on Sheet 0 (`s0:1`). Press `Step` (`n`) once—and the entire lattice instantly goes dark (`population: 0`). Increase `Radius` to `4`, click `Rebuild Lattice`, and click `Random fill` (`0.30`): a dense shower of ~85 glowing pentagons flickers across both sheets, sheds most of its mass over ~10–15 generations, and locks into a sparse, crisp **period-2 oscillator** blinking steadily across overlapping sheets.
- **Exact Parameter Recipe:**
  - *Extinction check:* `Polygon type: Regular Pentagon (n=5)`, `Radius: 3`, `Rule family: Life (B/S)`, `Preset: B2/S23`, `Seed pattern: Single (origin)`.
  - *Baseline oscillator:* `Polygon type: Regular Pentagon (n=5)`, `Radius: 4`, `Rule family: Life (B/S)`, `Preset: B2/S23`, `Random fill` at `Random density: 0.30` (`seed=20250101`).
  - **CLI Command:**

    ```bash
    node tools/cli.mjs run --engine web --n 5 --radius 4 \
      --ca-family life --ca-rule B2/S23 --ca-seed-shape random \
      --ca-density 0.30 --steps 40 --seed 20250101
    ```

- **Quantitative Signature:**
  - Default `single` seed (`R=3`, `N=95`): `caFinalPop = 0`, `caPeriod = 1` (extinct at $t = 1$).
  - Random fill (`R=4`, `N=284`, `seed=20250101`): `caFinalPop = 12`, `caFinalDensity = 0.042`, `caFinalActivity = 0.039`, `caPeriod = 2`.
- **Why It Happens:** Under `B2/S23`, a live cell needs $2$ or $3$ live neighbors to survive, and a dead cell needs exactly $2$ live neighbors to be born. A lone origin cell has $0$ live neighbors (so it dies), and each of its 5 neighbors sees only $1$ live neighbor (so none are born). A random 30% fill supplies enough local pairs to seed birth-and-survival pockets, which prune down to stable period-2 blinkers.
- **Nearby Regimes & Sensitivity:** Keeping `single` but lowering birth to `B1/S12` triggers immediate outward blooming (**P3**); keeping `random 0.30` and changing survival from `S23` to `S12` (`B2/S12`) boosts the surviving population nearly 5× (**P4**).

---

### P2: Flat Tiling vs. Fractional-Cover Growth

- **What You See:** Switch `Polygon type` from `Square (n=4)` to `Regular Pentagon (n=5)` and then `Regular Heptagon (n=7)` at `Radius: 4` (with `Show CA overlay` unchecked and `Color mode: By sheet`). On **Square**, every tile lies flat on a single opaque sheet (`s0`) with zero overlap. On **Pentagon**, two translucent sheets (`s0` and `s1`) interleave in a dense 5-fold rosette where overlapping tiles peek through at `0.28` opacity; clicking `Show only selected sheet` cleanly peels away half the tiles. On **Heptagon**, the 2-sheet overlap explodes into an intricate star-like canopy of 330+ tiles.
- **Exact Parameter Recipe:**
  - `Polygon type`: compare `Square (n=4)`, `Regular Pentagon (n=5)`, and `Regular Heptagon (n=7)` at `Radius: 4`, `Color mode: By sheet`, `Show CA overlay: unchecked`.
  - **CLI Command:**

    ```bash
    node tools/cli.mjs run --engine exact --n 5 --radius 4 --tau-mode z2
    # Compare with --n 4 and --n 7
    ```

- **Quantitative Signature (`exact` engine, `tau-mode=z2`, `R=4`):**
  - **Square ($n=4$):** $k_{\mathrm{close}} = 4$, $N = 41$, $1$ sheet, $d_{\mathrm{eff,local}} = 1.613$, $D(N) = 23$ distinct distances.
  - **Pentagon ($n=5$):** $k_{\mathrm{close}} = 10$, $N = 126$ (climbing to $N = 462$ at $R=6$), $2$ sheets, $d_{\mathrm{eff,local}} = 2.419$ (climbing to $3.106$ at $R=6$), $D(N) = 204$, `bipartiteViolations = 0`, `holonomyParityMismatches = 0`.
  - **Heptagon ($n=7$):** $k_{\mathrm{close}} = 14$, $N = 330$, $2$ sheets, $d_{\mathrm{eff,local}} = 2.969$, $D(N) = 804$.
- **Why It Happens:** Only $n \in \{3, 4, 6\}$ have interior angles $\theta_n = \frac{(n-2)\pi}{n}$ dividing $2\pi$, so their reflection graphs close into flat planar tilings ($d_{\mathrm{eff}} \le 2$). For $n = 5$ and $n = 7$, vertices do not close until $k_{\mathrm{close}}(5) = 10$ ($3$ full turns) and $k_{\mathrm{close}}(7) = 14$ ($5$ full turns). Without a flat-plane constraint, BFS shells branch faster than $r^2$, producing super-planar effective growth while odd $n$ forces a strict $\mathbb{Z}_2$ orientation double cover (`s0`/`s1`).
- **Nearby Regimes & Sensitivity:** Increasing $R$ from $3 \to 6$ on $n = 5$ shows $d_{\mathrm{eff,local}}$ rising steadily ($1.807 \to 2.419 \to 2.819 \to 3.106$), demonstrating why small-$R$ measurements are pre-asymptotic. In the CLI, switching `--tau-mode` from `z2` to legacy `signed3` artificially inflates $N$ from $126$ to $304$ over the exact same $126$ planar centroids.

---

### P3: Bipartite Sheet Ping-Pong

- **What You See:** Set `Regular Pentagon (n=5)`, `Radius: 4`, `Rule family: Parity (mod n)`, `States: 3`, and click `Seed origin`. Now single-step with `n` (or `Step`) and watch the `by sheet:` readout under **Cellular Automaton**:
  - `gen 0`: `s0:1` (a single glowing tile on Sheet 0)
  - `gen 1`: `s1:5` (Sheet 0 goes **completely dark**; all 5 neighbors light up on Sheet 1!)
  - `gen 2`: `s0:23` (Sheet 1 goes **completely dark**; 23 tiles bloom on Sheet 0!)
  - `gen 3`: `s1:69` (Sheet 0 vanishes again; 69 tiles flare on Sheet 1!)
  - `gen 4`: `s0:175` (a vast 3-color kaleidoscope fills Sheet 0 while Sheet 1 is empty!)
  If you check `Show only selected sheet` while `Play` runs, the entire screen flashes between a vibrant fractal flower and total darkness on alternating ticks.
- **Exact Parameter Recipe:**
  - `Polygon type: Regular Pentagon (n=5)`, `Radius: 4`, `Rule family: Parity (mod n)`, `States: 3`, `Seed pattern: Single (origin)` (click `Apply` or `Seed origin`). Completely deterministic (no RNG).
  - **CLI Command:**

    ```bash
    node tools/cli.mjs run --engine web --n 5 --radius 4 \
      --ca-family parity --ca-states 3 --ca-seed-shape single \
      --steps 20 --sample-every 1
    ```

- **Quantitative Signature:**
  - At $t = 20$: `caFinalPop = 136`, `caFinalDensity = 0.479`, `caFinalEntropy = 1.478` bits, `caFinalActivity = 0.630`, **`caSheetAsymmetry = 1.000`** (100% single-sheet occupancy!).
  - Exact `bySheet` trajectory ($t = 0\dots 8$): `s0:1 → s1:5 → s0:23 → s1:69 → s0:175 → s1:49 → s0:146 → s1:46 → s0:117`.
- **Why It Happens:** As explained in [01-background.md](01-background.md#2-prerequisites--mental-models), every edge of an odd $n$-gon flips orientation $\sigma \mapsto 1 - \sigma$, making the covering graph strictly **bipartite** between Sheet 0 and Sheet 1. Because `parity` computes $x_i^{(t+1)} = \left(\sum_{j \in \mathcal{N}(i)} x_j^{(t)}\right) \bmod q$ using *only* neighbors (never self), any signal starting purely on Sheet 0 can only occupy Sheet 1 on odd ticks and Sheet 0 on even ticks.
- **Nearby Regimes & Sensitivity:** Switching to `XOR neighbors` (`States: 2`) or `Life (B/S)` with `B1/S1` (pure replicator) from `single` produces the exact same `caSheetAsymmetry = 1.000` ping-pong! Switching to `Seed pattern: Pair (origin + 1 nbr)` seeds *both* sheets simultaneously and immediately breaks the ping-pong into two interwoven waves.

---

### P4: Conway's Life Collapse vs. Pentagonal Life

- **What You See:** On `Regular Pentagon (n=5)`, `Radius: 4`, select `Rule family: Life (B/S)` and `Preset: B3/S23 (Conway's Life)`, click `Random fill` (`0.30`), and press `▶ Play`. Within ~2–3 seconds (~10–15 generations), the colorful soup shrivels and collapses to **complete extinction** (`population: 0`). Now switch `Preset:` to `B2/S12 (original Pentagonal Life)`, click `Random fill` (`0.30`), and press `▶ Play`: the lattice stays vigorously alive, settling into a rich, structured period-4 ecology of ~45–56 glowing pentagons spanning both sheets.
- **Exact Parameter Recipe:**
  - *Collapse:* `n=5`, `Radius: 4`, `Life (B/S)`, `B3/S23`, `Random fill` (`0.30`, `seed=20250101`).
  - *Thriving:* `n=5`, `Radius: 4`, `Life (B/S)`, `B2/S12`, `Random fill` (`0.30`, `seed=20250101`).
  - **CLI Command:**

    ```bash
    # Collapse (Conway B3/S23)
    node tools/cli.mjs run --engine web --n 5 --radius 4 \
      --ca-family life --ca-rule B3/S23 --ca-seed-shape random \
      --ca-density 0.30 --steps 40 --seed 20250101

    # Thriving (Pentagonal Life B2/S12)
    node tools/cli.mjs run --engine web --n 5 --radius 4 \
      --ca-family life --ca-rule B2/S12 --ca-seed-shape random \
      --ca-density 0.30 --steps 40 --seed 20250101
    ```

- **Quantitative Signature (verified across 3 seeds: `20250101`, `42`, `7`):**
  - `B3/S23`: `caFinalPop = 0` on **3/3 seeds** (`act = 0`, `period = 1`). Even raising density to `0.50` leaves only 6 static cells (`act = 0`).
  - `B2/S12`: `caFinalPop = 56` (`seed=20250101`, `period=4`), `47` (`seed=42`, `period=6`), `41` (`seed=7`, `period=4`); `caFinalDensity = 0.197`, `caFinalEntropy = 0.716`.
- **Why It Happens:** Conway's `B3/S23` was tuned for a square grid's **8-neighbor Moore neighborhood**, where having 3 live neighbors at 30% density happens with probability $\binom{8}{3}(0.3)^3(0.7)^5 \approx 25.4\%$. On a 5-edge pentagon lattice (and even fewer neighbors on boundary tiles), having $\ge 3$ live neighbors at 30% density drops to $\binom{5}{3}(0.3)^3(0.7)^2 \approx 13.2\%$—below the percolation threshold for self-sustaining birth. Lowering the birth threshold to `B2` and survival to `S12` restores the balance between birth and overcrowding for degree-5 geometry.
- **Nearby Regimes & Sensitivity:** `B2/S23` (**P1**) sits right between `B3/S23` and `B2/S12`, surviving sparsely (`pop = 12`, `period = 2`). Pushing further to `B1/S12` tips into runaway replication (`pop = 71`, `act = 0.331`).

---

### P5: Greenberg–Hastings Excitable Waves

- **What You See:** Switch `Rule family:` to `Cyclic (GH)`, set `States:` to `4`, leave `Cyclic threshold:` at `1`, drag `Random density:` to `0.50`, click `Random fill`, and press `▶ Play`. Almost instantly, random static self-organizes into **pulsing, multi-colored wave fronts** that chase one another continuously around the pentagonal loops and across both sheets. Every single active tile cycles smoothly through states $0 \to 1 \to 2 \to 3 \to 0$ in a locked period-4 rhythm.
- **Exact Parameter Recipe:**
  - `Polygon type: Regular Pentagon (n=5)`, `Radius: 4`, `Rule family: Cyclic (GH)`, `States: 4`, `Cyclic threshold: 1`, `Random fill` at `Random density: 0.50` (`seed=20250101`).
  - **CLI Command:**

    ```bash
    node tools/cli.mjs run --engine web --n 5 --radius 4 \
      --ca-family cyclic --ca-states 4 --ca-threshold 1 \
      --ca-seed-shape random --ca-density 0.50 --steps 40 --seed 20250101
    ```

- **Quantitative Signature (verified across 3 seeds):**
  - `seed=20250101`: `caFinalPop = 249/284` (`dens = 0.877`), `caFinalEntropy = 1.826` bits (near maximum $\log_2 4 = 2.0$), **`caFinalActivity = 1.000`**, `caPeriod = 4`.
  - Robust across `seed=42` (`pop=248, act=0.99`) and `seed=7` (`pop=266, act=1.00, period=4`).
- **Why It Happens:** In a cyclic Greenberg–Hastings medium, state $(s + 1) \bmod q$ "eats" state $s$ whenever at least $\theta_{\mathrm{cyc}} = 1$ neighbor is ahead by 1 step. Any closed cycle in the covering graph whose tiles initially contain all $q = 4$ states in order acts as a topological **wave pacemaker** (a discrete spiral core), broadcasting unending phase waves outward across the lattice.
- **Nearby Regimes & Sensitivity:** Increasing `States:` to `5` (`density=0.60`) shifts the wave to a richer **period-6** multi-color oscillation (`pop=272`, `ent=1.968`, `act=0.940`). Raising `Cyclic threshold:` from `1` to `2` makes wave propagation much harder, causing most seeds to freeze into static color domains.

---

### P6: Sheet-Flow Topological Detector

- **What You See:** Set `Rule family:` to `Sheet-flow (anyonic)`, `States:` to `4`, `Radius: 4`, click `Random fill` (`0.30`), and press `▶ Play`.
  - On **Regular Pentagon ($n = 5$)**, the lattice comes alive in a vivid, asymmetric **period-4 pulse** (`population ~140`, `by sheet` heavily skewed toward Sheet 0 as Sheet-1 neighbors continuously pump state into Sheet 0).
  - Now switch `Polygon type:` to **Square ($n = 4$)** or **Regular Hexagon ($n = 6$)**, click `Random fill` (`0.30`), and press `▶ Play`. **Nothing moves!** The generation counter climbs (`gen: 1, 2, 3, ...`), yet every single tile remains frozen in its initial color forever (`activity = 0`).
- **Exact Parameter Recipe:**
  - *Active double cover:* `n=5`, `Radius: 4`, `Rule family: Sheet-flow (anyonic)`, `States: 4`, `Random fill` (`0.30`, `seed=20250101`).
  - *Frozen single sheet:* Same settings with `Polygon type: Square (n=4)` or `Regular Hexagon (n=6)`.
  - **CLI Command:**

    ```bash
    # Active on pentagon (2 sheets: s in {0, 1})
    node tools/cli.mjs run --engine web --n 5 --radius 4 \
      --ca-family sheetflow --ca-states 4 --ca-seed-shape random \
      --ca-density 0.30 --steps 25 --seed 20250101

    # Frozen on square (1 sheet: s = 0 everywhere)
    node tools/cli.mjs run --engine web --n 4 --radius 4 \
      --ca-family sheetflow --ca-states 4 --ca-seed-shape random \
      --ca-density 0.30 --steps 25 --seed 20250101
    ```

- **Quantitative Signature:**
  - **Pentagon ($n=5$):** `caFinalPop = 140` (`112–154` across 3/3 seeds), `caFinalEntropy = 1.741`, `caFinalActivity = 0.310`, `caSheetAsymmetry = 0.686`, **`caPeriod = 4`** (on 3/3 seeds!).
  - **Square ($n=4$):** `caFinalPop = 24`, **`caFinalActivity = 0.000`**, **`caPeriod = 1`** (completely frozen).
  - **Hexagon ($n=6$):** `caFinalPop = 45`, **`caFinalActivity = 0.000`**, **`caPeriod = 1`** (completely frozen).
- **Why It Happens:** Recall the `sheetflow` update rule from [01-background.md](01-background.md#43-cellular-automaton-update-rules):
  $$
  x_i^{(t+1)} = \left(x_i^{(t)} + \sum_{j \in \mathcal{N}(i),\, x_j^{(t)} \ne 0} s_j\right) \bmod q.
  $$
  On any **even** $n$-gon, there is only one sheet ($s_j \equiv 0$), so the sum is identically $0$ and every cell is a fixed point! On any **odd** $n$-gon, the $\mathbb{Z}_2$ orientation cover assigns $s_j = 1$ to Sheet 1 and $s_j = 0$ to Sheet 0. Because the graph is bipartite, every Sheet-0 tile has *only* Sheet-1 neighbors—so live Sheet-1 tiles keep adding $+1 \pmod 4$ to their Sheet-0 neighbors every tick (creating a period-4 clock!), while Sheet-1 tiles receive $0$ from their Sheet-0 neighbors and remain fixed as the driving "batteries."
- **Nearby Regimes & Sensitivity:** Changing `States:` to $q = 3, 5, 6$ changes the exact clock period to match $q$ (or a divisor of $q$). Trying `Regular Heptagon (n=7)` or `Equilateral Triangle (n=3)` also activates `sheetflow`, because *all* odd $n$-gons carry the $\mathbb{Z}_2$ cover!

---

## 3. Unified Picture: How the Regimes Connect

```mermaid
flowchart LR
    ParityN["Polygon Parity (n)"] -->|"Even n (4, 6, 8)"| SingleSheet["1 Sheet (s = 0)\nFlat for n=4,6 · Overlapping for n≥8\nsheetflow FROZEN (P6)"]
    ParityN -->|"Odd n (3, 5, 7)"| DoubleCover["Z₂ Orientation Cover (s ∈ {0,1})\nBipartite Graph · Trivial Vertex Holonomy (P2)"]
    DoubleCover --> Linear["Linear / Replicator Rules\n(parity, xor, B1/S1)\n→ 100% Sheet Ping-Pong (P3)"]
    DoubleCover --> Life["Outer-Totalistic Life (B/S)\nB3/S23 Extinct → B2/S23 Period-2 (P1)\n→ B2/S12 Period-4 Ecology (P4)"]
    DoubleCover --> Excitable["Multi-State Excitable (cyclic q≥4)\n→ 100% Active Traveling Waves (P5)"]
    DoubleCover --> Topo["Sheet-Coupled (sheetflow q=4)\n→ Sheet-1 Batteries Pump Sheet-0 (P6)"]
```

### Three Deepest Takeaways

1. **Geometry decides topology, and topology decides dynamics:** Simply changing whether $n$ is odd or even switches the lattice between a single sheet and a bipartite $\mathbb{Z}_2$ double cover—a change you can literally *watch* in real time via **P3** (bipartite ping-pong) and **P6** (`sheetflow` freeze vs. flow).
1. **Neighborhood degree reshapes cellular automata:** Rules like Conway's `B3/S23` are not universal—reducing coordination number from 8 (square Moore) to 5 (pentagon edge-neighbors) collapses `B3/S23` to extinction, requiring degree-adapted rules like `B2/S12` (**P4**).
1. **Fractional dimension is an empirical scaling question, not a slogan:** On the pentagon cover, $d_{\mathrm{eff}}$ climbs with radius ($1.81 \to 2.42 \to 2.82 \to 3.11$ for $R = 3\dots 6$), proving why exact algebraic CLI tools (`--engine exact`) are essential alongside interactive browser exploration (**P2**).
