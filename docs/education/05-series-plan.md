# Educational Video & Walkthrough Series Plan — Pentagonal Lattice Geometry

> **Architecture:** Built on the repository's canonical `playwright-demo-series` stack (`e2e/` + `demo/series/`), driving the live **Pentagon Lattice Lab** (`index.html`) deterministically via `window.__PENTAGON_LAB__` and real UI controls.

---

## 1. Series Overview & Learning Arc

- **Target Audience:** Curious students, educators, and math/physics enthusiasts with no prior covering-space or quasicrystal background.
- **Total Episodes:** 5 focused episodes (target **50–80 seconds** each, ~5.5 minutes total runtime).
- **Narrative Arc:** Start with the puzzle of why pentagons cannot tile the flat plane (`Ep 1`), compare flat vs. overlapping polygon covers (`Ep 2`), reveal the hidden bipartite $\mathbb{Z}_2$ sheet symmetry via linear ping-pong waves (`Ep 3`), explore degree-5 cellular automaton transitions from Life to excitable waves (`Ep 4`), and finish by making the invisible sheet topology directly drive dynamics via `Sheet-flow` (`Ep 5`).

| Episode Slug & Title | Learning Objective | Phenomena Covered | Confirmed Parameter Settings | Linked Reader Lab | Target Duration |
| --- | --- | --- | --- | --- | --- |
| `01-orientation` — Welcome to the Pentagon Lattice Lab | Navigate the canvas, walk across sheets, and observe the default `B2/S23` extinction vs. period-2 baseline | P1 | `n=5`, `R=3` (`B2/S23`, `single`) → `R=4` (`B2/S23`, `random 0.30`, `seed=20250101`) | [Exp 1](04-ui-experiments.md#experiment-1-first-steps--the-instant-extinction-surprise) | ~65 s |
| `02-geometry-and-sheets` — Flat Tilings vs. Overlapping Covers | Contrast single-sheet flat tilings ($n=4$) with 2-sheet overlapping covers ($n=5, 7$) and inspect sheet/depth layers | P2 | `R=4`, `caOverlay=false`, `n=4` → `n=5` (`onlySelSheet`, `colorMode=depth`) → `n=7` | [Exp 2](04-ui-experiments.md#experiment-2-flat-tilings-vs-overlapping-covers) | ~60 s |
| `03-bipartite-ping-pong` — Bipartite Sheet Ping-Pong | Prove visually that every pentagon edge swaps sheets by watching a 3-state parity wave teleport 100% between Sheet 0 and Sheet 1 | P3 | `n=5`, `R=4`, `parity`, `States=3`, `single` (deterministic) | [Exp 3](04-ui-experiments.md#experiment-3-bipartite-sheet-ping-pong) | ~60 s |
| `04-life-and-excitable-waves` — Pentagonal Life & Excitable Waves | Contrast Conway's `B3/S23` collapse with `B2/S12` survival, then ignite 100% active Greenberg–Hastings cyclic waves | P4, P5 | `n=5`, `R=4`, `seed=20250101`: `B3/S23` (`0.30`) → `B2/S12` (`0.30`) → `cyclic` (`States=4, 0.50`) | [Exp 4](04-ui-experiments.md#experiment-4-why-conways-life-dies-on-pentagons), [Exp 5](04-ui-experiments.md#experiment-5-excitable-greenberghastings-waves) | ~75 s |
| `05-sheet-flow-and-synthesis` — Sheet-Flow: Making Topology Visible | Demonstrate `sheetflow` pulsing on odd $n=5$ vs. freezing on even $n=4$, synthesizing geometry, topology, and dynamics | P6 | `R=4`, `sheetflow`, `States=4`, `random 0.30`, `seed=20250101`: `n=5` vs. `n=4` | [Exp 6](04-ui-experiments.md#experiment-6-making-invisible-sheets-visible-with-sheet-flow) | ~65 s |

---

## 2. Technical Harness Plan

- **Local Static Server:** `e2e/fixtures/demoHarness.ts` spawns an in-process Node `http.createServer` serving `quadratics/pentagon/` on `127.0.0.1` with ephemeral port `0` (zero external dependencies, parallel-safe).
- **Deterministic Seeding:** Random-fill episodes invoke `window.__PENTAGON_LAB__.seedRandom(density, 20250101)` (already built into `js/main.js` using Mulberry32) so every recorded video frame and screenshot matches the exact populations and periods confirmed in [02-cli-and-discovery.md](02-cli-and-discovery.md).
- **TTS Provider & Recording:** Uses `e2e/narrator.ts` (`piper` / `edge-tts` / `espeak` auto-detected, cached in `e2e/.tts-cache/`). Viewport locked to `1440x1000` with `recordVideo: { size: { width: 1440, height: 1000 } }` when `DEMO_VIDEO=1`, and zero-overhead fast headless mode (`DEMO_VIDEO=0`) for CI and screenshot verification.
- **Theme:** Dark technical aesthetic matching `style.css` and `demo/demo.css`.

---

## 3. Episode-by-Episode Storyboards

### Episode 1 (`01-orientation`)

- **Intro Splash:** `badge: 'EPISODE 01 · ORIENTATION'`, `title: 'Welcome to the Pentagon Lattice Lab'`, `subtitle: 'Why pentagons refuse to tile flatly — and how two sheets unlock a new world'`, `commands: ['Z₂ Cover', 'Edge Walking', 'B2/S23 Baseline']`

| Beat | Narration Cue (15–25 words) | Delivery | UI Action | Settle / Wait | Screenshot (`demo.capture`) |
| --- | --- | --- | --- | --- | --- |
| 1 | Regular pentagons cannot tile the flat plane. Three leave a thirty-six degree gap, and four overlap. So we lift them onto two translucent sheets. | `say()` | Load `index.html` (default `n=5, R=3`) | Canvas ready | `01-initial-pentagon` — Default `n=5, R=3` two-sheet cluster |
| 2 | Press edge keys one, two, and three to walk across edges. Notice how every single step flips between Sheet zero and Sheet one. | `speakDuring()` | Click canvas, press `1`, `2`, `3` with paced pauses | 250 ms/key | `02-edge-walk` — After walking 3 edges; Walk History shows sheet flips |
| 3 | The lab starts with one live cell under Life rule B2/S23. Step once, and the lone cell vanishes immediately for lack of neighbors. | `speakDuring()` | Click `#caStep` | 300 ms | `03-default-extinction` — `gen: 1, population: 0` |
| 4 | Raise the radius to four, rebuild, and apply a thirty percent random fill. Watch the chaos prune down into a crisp period-two oscillator. | `speakDuring()` | Set `#radius` to `4`, click `#rebuild`, `seedRandom(0.30, 20250101)`, step/play to `gen 40` | 40 steps | `04-period2-baseline` — Settled period-2 oscillator (`pop: 12`) |

- **Reader Callout:** Try [Experiment 1](04-ui-experiments.md#experiment-1-first-steps--the-instant-extinction-surprise) in `04-ui-experiments.md`.

---

### Episode 2 (`02-geometry-and-sheets`)

- **Intro Splash:** `badge: 'EPISODE 02 · GEOMETRY'`, `title: 'Flat Tilings vs. Overlapping Covers'`, `subtitle: 'Comparing squares, pentagons, and heptagons across the Z₂ orientation cover'`, `commands: ['Square n=4', 'Pentagon n=5', 'Heptagon n=7']`

| Beat | Narration Cue | Delivery | UI Action | Settle / Wait | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 1 | Let us turn off the cellular automaton overlay and compare polygons at radius four, starting with the familiar square. | `speakDuring()` | Uncheck `#caOverlay`, `#tileLabels`, `#edgelabels`; set `#radius` to `4`; select `square` | Auto-rebuild | `01-square-flat` — Flat single-sheet square grid (`n=4, R=4`) |
| 2 | Ninety-degree corners divide three hundred sixty evenly, so squares form a single flat sheet with zero overlap. Now switch to pentagons. | `speakDuring()` | Select `pentagon` in `#polyType` | Auto-rebuild | `02-pentagon-two-sheets` — Overlapping 2-sheet pentagon cover |
| 3 | Pentagons require ten tiles and three full turns to close a vertex, creating two overlapping sheets. Isolating one sheet peels away half the tiles cleanly. | `speakDuring()` | Check `#onlySelSheet`, pause, uncheck, switch `#colorMode` to `depth` | 400 ms | `03-pentagon-single-sheet` & `04-pentagon-depth` |
| 4 | Push to the regular heptagon, and fourteen tiles are needed per vertex. Overlap explodes into a dense, super-planar canopy of hundreds of tiles. | `speakDuring()` | Switch `#colorMode` to `sheet`, select `heptagon` | Auto-rebuild | `05-heptagon-canopy` — Dense 2-sheet heptagon rosette (`n=7, R=4`) |

- **Reader Callout:** Try [Experiment 2](04-ui-experiments.md#experiment-2-flat-tilings-vs-overlapping-covers).

---

### Episode 3 (`03-bipartite-ping-pong`)

- **Intro Splash:** `badge: 'EPISODE 03 · TOPOLOGY'`, `title: 'Bipartite Sheet Ping-Pong'`, `subtitle: 'Watching a three-state parity wave teleport cleanly between Sheet 0 and Sheet 1'`, `commands: ['Parity mod 3', 'Single Origin', '100% Sheet Flip']`

| Beat | Narration Cue | Delivery | UI Action | Settle / Wait | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 1 | Because every edge of a pentagon flips orientation, the covering graph is strictly bipartite. A three-state parity rule makes that symmetry unmistakable. | `speakDuring()` | Set `n=5, R=4`, uncheck labels, set `#caFamily` to `parity`, `#caNumStates` to `3`, click `#caSeedPoint` | 200 ms | `01-parity-gen0` — Single origin cell on Sheet 0 (`s0:1`) |
| 2 | Step once: Sheet zero goes completely dark, and all five neighbors light up on Sheet one. Step again: twenty-three cells bloom back on Sheet zero. | `speakDuring()` | Click `#caStep` 4 times (`gen 1, 2, 3, 4`) | 500 ms/step | `02-parity-gen1-s1` & `03-parity-gen4-s0` |
| 3 | Now isolate the selected sheet while stepping. The entire fractal kaleidoscope flashes between glowing symmetry and total darkness on every alternating tick. | `speakDuring()` | Check `#onlySelSheet`, step `gen 5` (dark on s0!) and `gen 6` (glowing on s0!) | 600 ms/step | `04-isolated-dark-s1` & `05-isolated-glow-s0` |

- **Reader Callout:** Try [Experiment 3](04-ui-experiments.md#experiment-3-bipartite-sheet-ping-pong).

---

### Episode 4 (`04-life-and-excitable-waves`)

- **Intro Splash:** `badge: 'EPISODE 04 · DYNAMICS'`, `title: 'Pentagonal Life & Excitable Waves'`, `subtitle: 'Why Conway’s Life dies on pentagons — and what thrives in its place'`, `commands: ['B3/S23 Collapse', 'B2/S12 Ecology', 'Cyclic GH Waves']`

| Beat | Narration Cue | Delivery | UI Action | Settle / Wait | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 1 | Conway’s Game of Life, B3/S23, thrives on eight-neighbor square grids. On five-neighbor pentagons at thirty percent density, birth is too rare and it collapses to zero. | `speakDuring()` | Set `n=5, R=4`, `#caLifePreset` = `B3/S23`, `seedRandom(0.30, 20250101)`, step 20 gens | 20 steps | `01-conway-collapse` — Total extinction under `B3/S23` (`pop: 0`) |
| 2 | Lower the thresholds to Original Pentagonal Life, B2/S12. From the exact same seed, a thriving period-four ecology of fifty-six cells survives across both sheets. | `speakDuring()` | Set `#caLifePreset` = `B2/S12`, `seedRandom(0.30, 20250101)`, step 40 gens | 40 steps | `02-pentagonal-life` — Thriving `B2/S12` ecology (`pop: 56`) |
| 3 | Finally, switch to four-state Cyclic Greenberg–Hastings at fifty percent density. Random static instantly locks into vivid traveling waves sweeping every active tile. | `speakDuring()` | Set `#caFamily` = `cyclic`, `#caNumStates` = `4`, `seedRandom(0.50, 20250101)`, step 30 gens | 30 steps | `03-cyclic-waves` — 100% active 4-color cyclic waves (`pop: 249`) |

- **Reader Callout:** Try [Experiments 4 & 5](04-ui-experiments.md#experiment-4-why-conways-life-dies-on-pentagons).

---

### Episode 5 (`05-sheet-flow-and-synthesis`)

- **Intro Splash:** `badge: 'EPISODE 05 · SYNTHESIS'`, `title: 'Sheet-Flow: Making Topology Visible'`, `subtitle: 'A cellular automaton that directly senses whether a polygon has one sheet or two'`, `commands: ['Sheet-Flow q=4', 'Pentagon Pulse', 'Square Freeze']`

| Beat | Narration Cue | Delivery | UI Action | Settle / Wait | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 1 | The Sheet-flow rule adds each live neighbor’s sheet index to a tile’s state modulo four. On the two-sheet pentagon cover, Sheet-one tiles act as steady batteries pumping Sheet zero. | `speakDuring()` | Set `n=5, R=4`, `#caFamily` = `sheetflow`, `#caNumStates` = `4`, `seedRandom(0.30, 20250101)`, step 25 gens | 25 steps | `01-sheetflow-pentagon` — Active period-4 pulse on `n=5` (`pop: 140`) |
| 2 | Now switch to the square lattice with the exact same rule and seed. Because squares live on a single sheet with index zero, every tile freezes completely. | `speakDuring()` | Select `square` in `#polyType`, set `#caFamily` = `sheetflow`, `#caNumStates` = `4`, `seedRandom(0.30, 20250101)`, step 25 gens | 25 steps | `02-sheetflow-square-frozen` — Frozen `n=4` (`gen: 25, activity: 0`) |
| 3 | From angular deficits to bipartite ping-pong and topological sheet-flow, every regime is yours to explore in the live lab and hands-on experiments. | `say()` | Switch back to `pentagon`, `sheetflow` active state | Hold | `03-synthesis-finale` — Final showcase frame |

- **Reader Callout:** Try [Experiment 6](04-ui-experiments.md#experiment-6-making-invisible-sheets-visible-with-sheet-flow) and the [Open-Ended Exploration Challenges](04-ui-experiments.md#3-open-ended-exploration-challenges).
