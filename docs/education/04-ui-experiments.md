# Hands-On UI Experiments — Pentagonal Lattice Geometry

> **How to use this guide:** Open the interactive **Pentagon Lattice Lab** in your browser and work through these six guided mini-labs in order. Each experiment follows the **Predict → Observe → Explain → Go Further** cycle and uses exact, CLI-confirmed parameter settings.

---

## 1. Getting Started in the UI

### Launching the Lab

From the `Math/` root directory, start a local static server:

```bash
npx http-server -p 8080
```

Then open `http://localhost:8080/experiments/pentagon/index.html` in your browser (or open the hosted page at `https://math.cognotik.com/pentagon-lattice-geometry/explore/`).

### Essential Controls at a Glance

- **Top floating HUD:** Use `▶ Play` (or `Space`) to run the CA, `⏭ Step` (or `N`) to advance one generation, and `↺ Reset` to clear to `gen 0`. Live `gen · pop` telemetry stays visible at top right beside the **`⚙ Settings`** button (shortcut `S` or `,`).
- **Centralized `⚙ Settings` popup:** Organized into five tabs—**Lattice**, **CA**, **Inspector**, **Visuals**, and **About**—with a top `Filter settings…` search box. Click `◧` in the popup header to dock it to the right edge while running these labs.
- **Canvas navigation:** Drag to pan, scroll or pinch to zoom, click any tile to select it (its sheet moves to the foreground), and click **Lattice → Lattice Construction → `Reset View`** to re-center.
- **Keyboard walking:** Press number keys `1`–`5` (up to `9` for higher $n$-gons) to step across the numbered edge of the currently selected tile.
- **Live readouts:** Watch `gen · pop` in the top HUD, `gen`, `population`, and `by sheet` in **CA → CA Statistics**, `Algebraic Field & Fiber` in **Lattice**, and `Selected Tile` / `Walk History` in **Inspector**.
- **Note on randomness:** Clicking `Random fill` in **CA → Seeding & Painting** uses fresh random draws each time, so exact cell counts vary slightly from run to run, while the qualitative regimes below (extinction, period-4 ecology, 100% active cyclic waves, sheet-flow freeze vs. pulse) occur reliably every time.

---

## 2. Guided Experiments

### Experiment 1: First Steps & The Instant-Extinction Surprise

- **Difficulty:** Introductory · **Estimated Time:** 3–4 min · **Related Phenomenon:** [P1](03-phenomena-catalog.md#p1-default-extinction-vs-period-2-baseline) · **Video:** [Episode 1](05-series-plan.md#episode-1-01-orientation)

**Goal:** Learn to walk across sheets of the pentagon lattice and discover why the default single-cell CA seed dies on its very first step.

**Starting Setup:** Reload the page (or open **`⚙ Settings`**, dock it with `◧`, and click **Lattice → `Rebuild Lattice`** with defaults):

| Control (Tab → Section) | Value |
| --- | --- |
| **Lattice → Lattice Construction → `Polygon type`** | `Regular Pentagon (n=5)` |
| **Lattice → Lattice Construction → `Radius (BFS depth)`** | `3` |
| **CA → Rules & Dynamics → `Rule family`** | `Life (B/S)` |
| **CA → Rules & Dynamics → `Preset`** | `B2/S23 (Life-like)` |
| **CA → Rules & Dynamics → `Show CA overlay`** | Checked |

**Before You Run (Predict):**

1. When you press key `1` to walk across edge `1` of the center pentagon, what will happen to the tile's sheet (`s0` vs. `s1`) and which tiles come to the foreground?
1. Right now, `pop 1` (only the origin tile is alive under `B2/S23`). When you click `⏭ Step` in the top HUD once, will the pattern grow into a 5-petal star or vanish?

**Steps:**

1. Open the **Inspector** tab in `⚙ Settings`, then click on the canvas background (outside any input box) so keyboard shortcuts are active and press `1`, then `2`, then `3`. Watch **Selected Tile** and **Walk History**.
1. Click `⏭ Step` in the top HUD (or press `N`) once and watch `gen · pop` in the HUD (or `population` under **CA → CA Statistics**).
1. Switch to the **Lattice** tab, change `Radius (BFS depth)` to `4`, click `Rebuild Lattice`, switch to the **CA** tab, click `Random fill` (leaving `Random density` at `0.30`), and click `▶ Play` in the top HUD. Let it run for ~5 seconds (~40 generations).

**What to Observe:**

- Every single edge key press (`1`, `2`, `3`) flips the selected tile's sheet `0 → 1 → 0 → 1`, swapping which translucent layer pops to the foreground.
- On the default single origin seed, clicking `⏭ Step` drops `pop` immediately from `1` to `0`.
- At `Radius: 4` with `Random fill` (`0.30`), the cluster flickers brightly and prunes down within ~3–5 seconds into a small, crisp blinking oscillator (~10–15 live tiles, often period-2).

**What Just Happened (Explain):**
Every edge of a regular pentagon connects an upright ($\uparrow$, `s0`) tile to an inverted ($\downarrow$, `s1`) tile. Under `B2/S23`, a live cell needs $2$ or $3$ live neighbors to survive and a dead cell needs $2$ to be born—so a lonely origin tile starves immediately, whereas a 30% random fill supplies enough adjacent pairs to sustain local oscillators.

**Try This Next (Go Further):**

- In **CA → Seeding & Painting**, set `Seed pattern` to `Petal (5 nbrs only)`, click `Apply`, then press `⏭ Step`. Does the 5-tile ring survive under `B2/S23`? Why or why not?
- Open **Visuals → Labels** and uncheck `Tile center labels (sheet·orient)` and `Edge labels (1–5)` to get a clean, clutter-free view of the CA.

---

### Experiment 2: Flat Tilings vs. Overlapping Covers

- **Difficulty:** Introductory · **Estimated Time:** 4–5 min · **Related Phenomenon:** [P2](03-phenomena-catalog.md#p2-flat-tilings-vs-fractional-cover-growth) · **Video:** [Episode 2](05-series-plan.md#episode-2-02-geometry-and-sheets)

**Goal:** Compare regular polygons that tile the plane flatly ($n = 4, 6$) against those that force multi-sheeted overlaps ($n = 5, 7$).

**Starting Setup:**

| Control (Tab → Section) | Value |
| --- | --- |
| **CA → Rules & Dynamics → `Show CA overlay`** | **Unchecked** |
| **Visuals → Display → `Color mode`** | `By sheet` |
| **Lattice → Lattice Construction → `Radius (BFS depth)`** | `4` |
| **Visuals → Labels → `Tile center labels (sheet·orient)`** | Unchecked |
| **Visuals → Labels → `Edge labels (1–5)`** | Unchecked |

**Before You Run (Predict):**

1. Which polygon will have **only 1 sheet** (`trivial`) and zero overlapping tiles: `Square (n=4)`, `Regular Pentagon (n=5)`, or `Regular Heptagon (n=7)`?
1. When you check **Visuals → Display → `Show only selected sheet`** on the pentagon, roughly what fraction of the tiles will disappear?

**Steps:**

1. In the **Lattice** tab, select `Polygon type` → `Square (n=4)` (it rebuilds automatically). Read the **Algebraic Field & Fiber** box directly below.
1. Switch `Polygon type` → `Regular Pentagon (n=5)`. Notice the two distinct sheet colors overlapping.
1. Open **Visuals → Display**, check `Show only selected sheet`, then uncheck it. Try switching `Color mode` to `By depth` to see the concentric BFS shells.
1. Switch `Color mode` back to `By sheet`, return to the **Lattice** tab, and switch `Polygon type` → `Regular Heptagon (n=7)` (keep `Radius: 4`—do not exceed `4` on heptagons).

**What to Observe:**

- **Square ($n=4$):** `Algebraic Field & Fiber` reports `Fiber / structure group: trivial (single sheet)`. Every square fits edge-to-edge with zero overlap.
- **Pentagon ($n=5$):** `Algebraic Field & Fiber` reports `Base field: ℚ(√5)` and `Fiber / structure group: Z₂ (orientation cover, 2 sheets)`. Checking `Show only selected sheet` cleanly peels away ~half the tiles, revealing one non-overlapping-looking layer of $\uparrow$ pentagons.
- **Heptagon ($n=7$):** Massive multi-layered rosette with 2 sheets and rapidly multiplying overlaps (`330` tiles in the exact graph).

**What Just Happened (Explain):**
Only $n \in \{3, 4, 6\}$ divide $360^\circ$ evenly. For odd non-tiling polygons ($n = 5, 7$), vertices do not close until $k_{\mathrm{close}}(5) = 10$ ($3$ full turns) and $k_{\mathrm{close}}(7) = 14$ ($5$ full turns), causing BFS volume to grow faster than $r^2$ while odd-$n$ edge reflection enforces a strict 2-sheet orientation cover.

**Try This Next (Go Further):**

- Switch to `Regular Octagon (n=8)` at `Radius: 3`. Notice it overlaps *and yet* has `trivial (single sheet)`! Why does an overlapping even polygon only need 1 sheet?
- Try `Equilateral Triangle (n=3)` at `Radius: 4` with `Color mode: By orientation σ (↑/↓ bipartition)`—it tiles the plane flatly *with* 2 alternating orientation sheets.

---

### Experiment 3: Bipartite Sheet Ping-Pong

- **Difficulty:** Intermediate · **Estimated Time:** 4–5 min · **Related Phenomenon:** [P3](03-phenomena-catalog.md#p3-bipartite-sheet-ping-pong) · **Video:** [Episode 3](05-series-plan.md#episode-3-03-bipartite-ping-pong)

**Goal:** Watch a deterministic wave teleport 100% back and forth between Sheet 0 and Sheet 1 on every single generation, proving the pentagon cover is strictly bipartite.

**Starting Setup:**

| Control (Tab → Section) | Value |
| --- | --- |
| **Lattice → Lattice Construction → `Polygon type`** | `Regular Pentagon (n=5)` |
| **Lattice → Lattice Construction → `Radius (BFS depth)`** | `4` (click `Rebuild Lattice`) |
| **CA → Rules & Dynamics → `Show CA overlay`** | Checked |
| **CA → Rules & Dynamics → `Rule family`** | `Parity (mod n)` |
| **CA → Rules & Dynamics → `States`** | `3` |
| **CA → Rules & Dynamics → `Speed (steps/s)`** | `4` |

**Before You Run (Predict):**

1. Starting from a single live tile on Sheet 0 (`s0:1`), after 1 step of `Parity (mod n)`, how many live tiles will be on Sheet 0 and how many on Sheet 1?
1. What will you see if you check **Visuals → Display → `Show only selected sheet`** while this pattern is running?

**Steps:**

1. In **CA → Seeding & Painting**, click `Seed origin`, and expand **CA → CA Statistics**. Verify `gen: 0`, `population: 1`, `by sheet: s0:1`.
1. Press `⏭ Step` (`N`) **five times slowly**, reading `by sheet:` after each step.
1. Now click `▶ Play` in the top HUD and watch the wave expand and reflect off the boundary.
1. While playing, switch to **Visuals → Display** and check `Show only selected sheet` for 3 seconds, then uncheck it.

**What to Observe:**

- The `by sheet:` readout alternates with 100% purity:
  `gen 0: s0:1` → `gen 1: s1:5` → `gen 2: s0:23` → `gen 3: s1:69` → `gen 4: s0:175` → `gen 5: s1:49`.
- With `Show only selected sheet` checked, the canvas strobes between a glowing 3-color kaleidoscope and **total darkness** on every alternating tick!

**What Just Happened (Explain):**
Because every edge of the pentagon cover connects Sheet 0 to Sheet 1 (never Sheet 0 to Sheet 0), and `Parity (mod n)` sums *only* a tile's neighbors (excluding itself), a pulse born on Sheet 0 can only light up Sheet 1 on odd generations and Sheet 0 on even generations.

**Try This Next (Go Further):**

- Click `Seed pattern:` → `Pair (origin + 1 nbr)` → `Apply` and step again. Does `by sheet:` still stay 100% on one sheet? Why does adding just one neighbor break the ping-pong?
- Switch `Rule family:` to `Life (B/S)`, `Preset:` to `B1/S1 (pure replicator)`, click `Seed origin`, and step—observe the exact same bipartite ping-pong!

---

### Experiment 4: Why Conway's Life Dies on Pentagons

- **Difficulty:** Intermediate · **Estimated Time:** 5 min · **Related Phenomenon:** [P4](03-phenomena-catalog.md#p4-conways-life-collapse-vs-pentagonal-life) · **Video:** [Episode 4](05-series-plan.md#episode-4-04-life-and-excitable-waves)

**Goal:** Experience the critical transition between Conway's famous `B3/S23` rule (which goes extinct on pentagons) and degree-adapted `B2/S12` (Original Pentagonal Life).

**Starting Setup:**

| Control (Tab → Section) | Value |
| --- | --- |
| **Lattice → Lattice Construction → `Polygon type`** | `Regular Pentagon (n=5)` |
| **Lattice → Lattice Construction → `Radius (BFS depth)`** | `4` (click `Rebuild Lattice`) |
| **Visuals → Display → `Show only selected sheet`** | Unchecked |
| **CA → Rules & Dynamics → `Rule family`** | `Life (B/S)` |
| **CA → Seeding & Painting → `Random density`** | `0.30` |
| **CA → Rules & Dynamics → `Speed (steps/s)`** | `8` |

**Before You Run (Predict):**

1. Conway's Game of Life (`B3/S23`) thrives on a square grid at 30% density. On a pentagon lattice (where each tile has at most 5 edge neighbors instead of 8 Moore neighbors), will `B3/S23` thrive, stabilize, or go extinct?
1. If you lower birth and survival counts by 1 (`B2/S12`), how will the long-term population compare?

**Steps:**

1. Set `Preset:` to `B3/S23 (Conway's Life)`. Click `Random fill`, then click `▶ Play`. Watch for ~4 seconds.
1. Click `Random fill` twice more to verify it wasn't just an unlucky seed.
1. Now change `Preset:` to `B2/S12 (original Pentagonal Life)`, click `Random fill`, and let it run for ~6 seconds (~45 generations). Watch `population:` and `by sheet:`.

**What to Observe:**

- Under `B3/S23`, the initial ~85 live tiles collapse rapidly to `population: 0` within ~10–15 generations on virtually every random fill.
- Under `B2/S12`, the cluster self-organizes into a rich, lively ecology of **~40–60 live tiles** split across both sheets, locking into crisp periodic oscillators (often period 4 or 6).

**What Just Happened (Explain):**
Each pentagon has only 5 edge neighbors (and boundary tiles have fewer). At 30% density, the probability of a dead cell having 3 live neighbors is nearly cut in half compared to an 8-neighbor square grid—starving `B3/S23` of births. Adapting the rule to `B2/S12` restores the birth–survival balance for degree-5 geometry.

**Try This Next (Go Further):**

- Test `B3/S23` again, but drag `Random density:` up to `0.50` or `0.60`. Can you keep anything alive, or do only tiny frozen still-lifes survive?
- Try `B2/S1234 (generous survival)`—watch how quickly it fills the lattice into a frozen crystalline solid.

---

### Experiment 5: Excitable Greenberg–Hastings Waves

- **Difficulty:** Intermediate · **Estimated Time:** 4 min · **Related Phenomenon:** [P5](03-phenomena-catalog.md#p5-greenberghastings-excitable-waves) · **Video:** [Episode 4](05-series-plan.md#episode-4-04-life-and-excitable-waves)

**Goal:** Turn random noise into continuous, self-sustaining multi-color traveling waves on the pentagonal covering graph.

**Starting Setup:**

| Control (Tab → Section) | Value |
| --- | --- |
| **Lattice → Lattice Construction → `Polygon type`** | `Regular Pentagon (n=5)` |
| **Lattice → Lattice Construction → `Radius (BFS depth)`** | `4` (click `Rebuild Lattice`) |
| **CA → Rules & Dynamics → `Rule family`** | `Cyclic (GH)` |
| **CA → Rules & Dynamics → `States`** | `4` |
| **CA → Rules & Dynamics → `Cyclic threshold`** | `1` |
| **CA → Seeding & Painting → `Random density`** | `0.50` |
| **CA → Rules & Dynamics → `Speed (steps/s)`** | `8` |

**Before You Run (Predict):**

1. Starting from a 50% random mix of 4 states, will the system average out to one uniform color, or lock into repeating waves?
1. What will happen if you raise `Cyclic threshold:` from `1` to `2`?

**Steps:**

1. Click `Random fill` and press `▶ Play`. Watch for ~5 seconds.
1. Observe how almost every tile on the canvas (`population ~245–270`) pulses smoothly in a repeating 4-step color cycle.
1. Pause, change `States:` to `5` and `Random density:` to `0.60`, click `Random fill`, and press `▶ Play` to see slower, broader 5-color wave trains.
1. Finally, pause, set `States:` back to `4`, raise `Cyclic threshold:` to `2`, click `Random fill`, and press `▶ Play`.

**What to Observe:**

- At `States: 4, threshold: 1`, the lattice rapidly synchronizes into vivid, unending traveling waves with nearly 100% tile activity.
- At `threshold: 2`, waves struggle to propagate and the lattice quickly freezes into static patchwork domains.

**What Just Happened (Explain):**
In a Greenberg–Hastings cyclic automaton, state $(s+1) \bmod q$ recruits adjacent state-$s$ tiles. Whenever a small loop in the covering graph happens to contain all $q$ states in sequence, it becomes a self-sustaining **wave pacemaker** that broadcasts phase fronts across the entire lattice. Raising `threshold` to `2` breaks those pacemakers.

**Try This Next (Go Further):**

- Check **CA → Seeding & Painting → `Click to paint cells`**, click `Clear`, and try hand-painting a 4-tile cycle of states `1 → 2 → 3 → 0` around a vertex—can you build a manual wave generator?

---

### Experiment 6: Making Invisible Sheets Visible with Sheet-Flow

- **Difficulty:** Advanced · **Estimated Time:** 5 min · **Related Phenomenon:** [P6](03-phenomena-catalog.md#p6-sheet-flow-topological-detector) · **Video:** [Episode 5](05-series-plan.md#episode-5-05-sheet-flow-and-synthesis)

**Goal:** Use the topology-coupled `Sheet-flow (anyonic)` rule as a live detector that freezes completely on even $n$-gons ($n = 4, 6$) and pulses asymmetrically on odd $n$-gons ($n = 5, 7$).

**Starting Setup:**

| Control (Tab → Section) | Value |
| --- | --- |
| **Lattice → Lattice Construction → `Polygon type`** | `Regular Pentagon (n=5)` |
| **Lattice → Lattice Construction → `Radius (BFS depth)`** | `4` (click `Rebuild Lattice`) |
| **CA → Rules & Dynamics → `Rule family`** | `Sheet-flow (anyonic)` |
| **CA → Rules & Dynamics → `States`** | `4` |
| **CA → Seeding & Painting → `Random density`** | `0.30` |
| **CA → Rules & Dynamics → `Speed (steps/s)`** | `6` |

**Before You Run (Predict):**

1. `Sheet-flow` updates each tile by adding the **sheet index** $s_j$ of its live neighbors ($\bmod\, 4$). On `Regular Pentagon (n=5)` (where $s \in \{0, 1\}$), which sheet's tiles will change color, and which sheet's tiles will stay constant?
1. When you switch `Polygon type:` to `Square (n=4)` or `Regular Hexagon (n=6)`, what will happen when you press `▶ Play`?

**Steps:**

1. On `Regular Pentagon (n=5)`, click `Random fill` (`0.30`) and press `▶ Play`. Watch for ~4 seconds and note `by sheet:` (e.g., `s0:` changes while `s1:` stays steady!).
1. Pause, switch `Polygon type:` to `Square (n=4)` (keep `Radius: 4`), verify `Rule family:` is still `Sheet-flow (anyonic)` and `States: 4`, click `Random fill`, and press `▶ Play`.
1. Watch `gen:` climb while the canvas stays completely frozen!
1. Repeat once on `Regular Hexagon (n=6)` (still frozen), then switch to `Equilateral Triangle (n=3)` (odd $n$ — it springs back to life!).

**What to Observe:**

- On **Pentagon ($n=5$)** and **Triangle ($n=3$)**, Sheet-0 tiles pulse continuously in a clean period-4 rhythm (`population` oscillates around ~120–150 on $n=5$), while Sheet-1 tiles act as steady "batteries."
- On **Square ($n=4$)** and **Hexagon ($n=6$)**, `gen:` increments rapidly, yet **zero tiles ever change state**.

**What Just Happened (Explain):**
Even $n$-gons have a trivial 1-sheet cover ($s_j \equiv 0$), so adding neighbor sheet indices adds $0$ everywhere and freezes the CA. Odd $n$-gons have a bipartite $\mathbb{Z}_2$ cover ($s_j \in \{0, 1\}$): every Sheet-0 tile is surrounded exclusively by Sheet-1 neighbors ($s_j = 1$), so live Sheet-1 tiles pump $+1 \pmod 4$ into Sheet 0 on every tick, while Sheet-1 tiles receive $0$ from Sheet-0 neighbors and remain constant.

**Try This Next (Go Further):**

- Change `States:` from `4` to `3` and `5` on `Regular Pentagon (n=5)`—notice how the pulse period tracks `States`.
- Turn on `Show only selected sheet` and click a tile on Sheet 0 vs. a tile on Sheet 1 while `Sheet-flow` is playing: Sheet 0 is a pulsing light show, while Sheet 1 is completely static!

---

## 3. Open-Ended Exploration Challenges

1. **The 10-Step Vertex Loop Quest:** Set **Lattice → `Regular Pentagon (n=5)`**, `Radius: 4`, **CA → `Show CA overlay`: unchecked**, **Visuals → Labels → `Edge labels (1–5)`: checked**. Starting from the origin tile, use only keyboard edge keys (`1`–`5`) to walk around a single shared vertex until you return to tile `0`. Check **Inspector → Walk History**—how many steps did it take, and what sheet did you land on? (Hint: $k_{\mathrm{close}}(5) = 10$!)
1. **Hunt for a Pentagonal Still-Life vs. Oscillator:** Under **CA → `Life (B/S)`** with `B2/S23` and `Click to paint cells`, can you hand-paint a small cluster of 4–6 tiles that survives forever without changing (a still-life) or blinks with period 2?
1. **Pinwheel $\mathbb{Z}_4$ Windmill Tour:** Switch **Lattice → `Polygon type`** to `Pinwheel (Rectangle + Corner Triangle)` at `Radius: 2`. Try walking across edges `1`–`5`—notice which edge is marked *inactive* (the free hypotenuse!) and check `Hypotenuse → sheet transitions (visualisation)` to see how the 4-blade motif is organized.

---

## 4. Troubleshooting & UI Tips

- **The browser feels sluggish after raising `Radius`:** Non-tiling polygons ($n = 5, 7, 8, \dots$) grow rapidly in tile count. Keep `Radius (BFS depth)` at `3` or `4` for $n = 5, 7$ in the browser; use the headless CLI (`node tools/cli.mjs run --engine exact --n 5 --radius 6`) for larger depths.
- **I pressed `1`–`5` or `Space`, and nothing happened:** Keyboard shortcuts are ignored while a number box, dropdown, or the `Filter settings…` search box has focus. Click once on the canvas background to return focus to the lattice.
- **The canvas looks blank or too zoomed in/out:** Open **`⚙ Settings` → Lattice → Lattice Construction** and click `Reset View` to automatically fit all tiles to the viewport.
- **My CA seems invisible:** Make sure **CA → Rules & Dynamics → `Show CA overlay`** is checked and that `pop` in the top HUD is greater than `0` (click `Seed origin` or `Random fill` under **CA → Seeding & Painting**).
