# Pentagonal Lattice Geometry

Regular pentagons cannot tile the flat plane edge-to-edge without leaving a $36^\circ$ gap or forcing an overlap—this interactive laboratory refuses to stop, reflecting regular $n$-gons across every edge and lifting the overlapping tiles onto a canonical **$\mathbb{Z}_2$ orientation double cover** in the exact cyclotomic ring $\mathbb{Z}[\zeta_n]$. By pairing a real-time multi-sheeted canvas and 8-family cellular automaton sandbox with an exact-arithmetic headless CLI, the lab turns geometric frustration into a measurable bridge between quasicrystals, voltage covering graphs, distinct-distance geometry, and non-Euclidean dynamics.

---

## What You're Seeing (Quick Visual Guide)

| Visual Element | Meaning | What to Watch For |
| --- | --- | --- |
| **Translucent Overlapping Sheets (`s0`, `s1`)** | The currently selected tile's sheet renders on top at high opacity (`0.92`), while background sheets render underneath at `0.28`. | Clicking a tile or pressing an edge key (`1`–`5`) on an odd $n$-gon swaps which orientation sheet pops to the foreground. |
| **Color Modes (`By sheet`, `By orientation σ`, `By depth`)** | Encodes sheet index, upright/inverted ($\uparrow/\downarrow$) bipartition, or breadth-first search (BFS) hop shell $r \in \{0, \dots, R\}$. | Odd $n$-gons split into two alternating sheets; even $n$-gons ($n = 4, 6, 8, \dots$) collapse onto a single sheet (`s0`). |
| **Tile & Edge Labels (`sheet·orient`, `1–5`)** | Center labels show `(sheet · orientation frame)`; edge numbers (`1`–`9`) map directly to keyboard walking keys. | Press `1`–`5` to walk across edges and trace closed vertex loops in **Inspector → Walk History**. |
| **Selection Glow & Neighbor Link Dashes** | Highlights the active tile and connects its centroid to its in-lattice edge neighbors. | Reveals which visually overlapping pentagons are true graph neighbors vs. separate sheets sharing a footprint. |
| **CA Overlay & Top HUD Telemetry** | Live cellular automaton cells glow brightly while dead cells fade back; the floating top bar shows `▶ Play`, `⏭ Step`, `↺ Reset`, live `gen · pop`, and `⚙ Settings`. | Watch patterns bounce cleanly between sheets, collapse to ash, or form self-sustaining traveling waves. |

---

## Try These First (3 Signature Recipes)

Open **`⚙ Settings`** (or press `S` / `,`; click `◧` to dock the panel to the right) and try these three confirmed regimes:

| Recipe | Exact UI Settings | What to Watch For |
| --- | --- | --- |
| **1. Bipartite Sheet Ping-Pong** | **Lattice → Lattice Construction:** `Polygon type: Regular Pentagon (n=5)`, `Radius (BFS depth): 4`, click `Rebuild Lattice`. **CA → Rules & Dynamics:** `Rule family: Parity (mod n)`, `States: 3`, `Speed (steps/s): 4`. **CA → Seeding & Painting:** click `Seed origin`. Press `▶ Play` in the top HUD, then toggle **Visuals → Display → `Show only selected sheet`**. | Activity teleports 100% between Sheet 0 and Sheet 1 on every tick (`s0:1 → s1:5 → s0:23 → s1:69`). With `Show only selected sheet` checked, the canvas strobes between a 3-color kaleidoscope and total darkness—proving the cover is strictly bipartite. |
| **2. Conway's Collapse vs. Pentagonal Life** | **Lattice → Lattice Construction:** `Regular Pentagon (n=5)`, `Radius: 4`, `Rebuild Lattice`. **CA → Rules & Dynamics:** `Rule family: Life (B/S)`, `Preset: B3/S23 (Conway's Life)`. **CA → Seeding & Painting:** `Random density: 0.30`, click `Random fill`, press `▶ Play`. Then switch `Preset` to `B2/S12 (original Pentagonal Life)`, click `Random fill`, and press `▶ Play`. | Conway's `B3/S23` starves to extinction (`pop 0`) in ~10–15 steps because pentagons have only 5 edge neighbors instead of 8. Degree-adapted `B2/S12` self-organizes into a lively ~40–60 cell ecology split across both sheets. |
| **3. Sheet-Flow Topological Detector** | **Lattice → Lattice Construction:** `Regular Pentagon (n=5)`, `Radius: 4`, `Rebuild Lattice`. **CA → Rules & Dynamics:** `Rule family: Sheet-flow (anyonic)`, `States: 4`, `Speed (steps/s): 6`. **CA → Seeding & Painting:** click `Random fill`, press `▶ Play`. Then switch **Lattice → `Polygon type`** to `Square (n=4)`, click `Random fill`, and press `▶ Play`. | On the 2-sheet pentagon, Sheet-0 tiles pulse in a crisp period-4 rhythm while Sheet-1 tiles act as static "batteries." On the 1-sheet square ($s \equiv 0$), `gen` climbs while every single cell freezes completely. |

---

## How It Works (Intuition & Core Math)

Only three regular polygons tile the flat plane edge-to-edge without overlap: triangles ($n = 3$, $60^\circ$), squares ($n = 4$, $90^\circ$), and hexagons ($n = 6$, $120^\circ$). For a regular pentagon ($n = 5$, interior angle $\theta_5 = 108^\circ$), three tiles around a corner leave a $36^\circ$ gap and a fourth overlaps. Instead of stopping, this construction lets overlapping tiles occupy stacked, transparent sheets—like a spiral parking garage where two tiles can share the same $(x, y)$ footprint on different floors.

Reflecting an upright odd $n$-gon ($\chi = 0$, $\uparrow$) across any edge produces an inverted copy ($\chi = 1$, $\downarrow$). Scaling to unit circumradius with $\zeta_n = e^{2\pi i / n}$, every edge-reflection step translates the centroid in the exact **cyclotomic ring** $\mathbb{Z}[\zeta_n]$ and flips the orientation/sheet bit on odd $n$:

$$
c' = c + \begin{cases} \zeta_n^k + \zeta_n^{k+1} & \chi = 0, \\ \overline{\zeta_n^k + \zeta_n^{k+1}} & \chi = 1, \end{cases}
\qquad
\chi' = \begin{cases} 1 - \chi & n \text{ odd}, \\ 0 & n \text{ even}, \end{cases}
\qquad
s' = (s + \tau) \bmod 2.
$$

Walking around a single vertex of a regular $n$-gon closes after $k_{\mathrm{close}}(n)$ tiles and $W(n)$ full turns:

$$
k_{\mathrm{close}}(n) = \frac{2n}{\gcd(2n,\, n - 2)}, \qquad W(n) = \frac{k_{\mathrm{close}}(n)(n - 2)}{2n}.
$$

For $n = 5$, $k_{\mathrm{close}}(5) = 10$ pentagons complete $W(5) = 3$ full turns. Because $k_{\mathrm{close}}(n)$ is **always even** for every odd $n \ge 3$, every vertex loop executes an even number of orientation flips and therefore has **trivial $\mathbb{Z}_2$ holonomy** ($\mathrm{Hol}_{\mathbb{Z}_2} = 0$)—replacing earlier exploratory spinor-holonomy hypotheses. Meanwhile, because all centroids lie in the finitely generated $\mathbb{Z}$-module $\Lambda_n \subseteq \mathbb{Z}[\zeta_n]$ of rank $r(n) \le \varphi(n)$ (Euler's totient), cluster volume is polynomially bounded by $N(\le R) = O(R^{r(n)})$—obeying the exact binomial law $N(\le R) = \binom{R+5}{5}$ for $n = 5$ through $R = 9$ before the 10-step cyclotomic relation closes at $R = 10$ ($N(10) = 3002 = \binom{15}{5} - 1$).

For gentle intuition, mental models, and a complete control-panel guide, see [docs/education/01-background.md](docs/education/01-background.md) and the site-wide [Mathematical Glossary](../../glossary/index.html). For complete code-to-theory derivations and numerical audits, see [docs/algorithm-and-math.md](docs/algorithm-and-math.md).

---

## Working Results & Key Findings

Our full computational study ([docs/paper.md](docs/paper.md)) synthesizes **1,601 deterministic headless CLI runs** across six experimental suites (`S1`–`S6`) in [results/research-agenda/report.html](results/research-agenda/report.html), testing five pre-registered hypotheses (`H1`–`H5`) and resolving earlier exploratory claims:

| Pentagon ($n = 5, R = 3$) $\mathbb{Z}_2$ Cover | Pentagon `sheetflow` CA ($t = 12$) |
| :---: | :---: |
| ![Headless render of the regular pentagon n=5 radius-3 Z2 orientation cover showing two translucent overlapping sheets](results/research-agenda/fig1/figures/ngon_n5_r3_t0.webp) | ![Headless render of the 4-state sheetflow cellular automaton on the n=5 radius-3 pentagon cover at generation 12](results/research-agenda/fig1/figures/ngon_n5_r3_t12.webp) |

- **H1 — Spectral & Random-Walk Pipeline Calibration (Confirmed):** Fixing the Chebyshev KPM spectral bound to $a = b = d_{\max} + 0.5$ eliminates blow-up and recovers theoretical dimensions on both the Sierpiński gasket ($L = 5$: $d_w = 2.28$ vs. $2.32$; $d_{\mathrm{spec}}^{P_0} = 1.37$ vs. $1.37$) and the square torus ($L = 24$: $d_w = 1.96$; $d_{\mathrm{spec}}^{\mathrm{KPM}} = 2.10$ vs. $2.00$).
- **H2 — Algebraic Rank Volume Scaling (Partial / Nuanced):** On the exact $\mathbb{Z}[\zeta_5] \times \mathbb{Z}_2$ pentagon cover, the inter-depth volume exponent climbs monotonically from $2.42$ ($R = 3$) to **$3.95$** ($R = 12$), approaching $\varphi(5) = 4$ and refuting earlier claims of a converged fractional dimension $d_{\mathrm{eff}} \approx 2.37$. (The automated report badges H2 as `PARTIAL` because the $R = 10$ cycle closure creates origin shortcuts that depress the single-cluster `dEffLocal` metric.)
- **H3 — Voltage-Cocycle Transport Bottlenecks (Confirmed):** At $n = 5, R = 5$, legacy discovery-order `signed3` inflates vertex count $3.56\times$ ($252 \to 893$) and depresses $d_{\mathrm{spec}}^{\mathrm{KPM}}$ from $5.38$ to $3.39$ ($\Delta = 1.99$), proving earlier sub-diffusive anomalies were cocycle artifacts rather than intrinsic pentagon geometry.
- **H4 — Guth–Katz Distinct-Distance Scaling (Confirmed):** Uncapped exact squared-distance counts in $\mathbb{Z}[\zeta_5 + \zeta_5^{-1}]$ against deduplicated centroids $N_{\mathrm{uniq}}$ scale as $D \propto N_{\mathrm{uniq}}^{1.177}$ ($R^2 = 0.9987$, $D = 2561$ at $N_{\mathrm{uniq}} = 1231$), obeying Guth–Katz $\Omega(N/\log N)$ and refuting earlier $O(\log N)$ conjectures.
- **H5 & S6 — CA Phase Transitions & Precision Audit (Partial):** Outer-totalistic Life rules (`B2/S23`, `B3/S23`) show sharp degree-dependent survival transitions across $n \in \{3 \dots 12\}$ (`B2/S23` extinction drops from $33\%$ at $n = 5$ to $0\%$ at $n = 12$). Suite S6 further shows that browser `Float64` orientation-frame keys diverge from exact $\mathbb{Z}[\zeta_n]$ counts by $R = 2$ for $n = 5$ ($26$ vs. $21$) and $n = 7$ ($50$ vs. $36$), underscoring why exact cyclotomic arithmetic is essential for asymptotic proofs.

Read the full manuscript in [docs/paper.md](docs/paper.md) or browse the interactive plots in [results/research-agenda/report.html](results/research-agenda/report.html).

---

## Documentation & Exploration Map

### Primary Guides, Technical Suite & Results

| Depth | Document | Purpose |
| --- | --- | --- |
| **Learn** | [docs/education/README.md](docs/education/README.md) | Educational hub linking all five learning guides, CLI quickstart, and demo episodes |
| **Learn** | [docs/education/01-background.md](docs/education/01-background.md) | Intuition, mental models, visual decoder, gentle math, and full `.exp-settings-popup` control guide |
| **Learn** | [docs/education/02-cli-and-discovery.md](docs/education/02-cli-and-discovery.md) | Dual-engine CLI sweeps and empirically confirmed parameter recipes |
| **Learn** | [docs/education/03-phenomena-catalog.md](docs/education/03-phenomena-catalog.md) | Field guide to six confirmed phenomena (`P1`–`P6`) with quantitative signatures |
| **Learn** | [docs/education/04-ui-experiments.md](docs/education/04-ui-experiments.md) | Six guided **Predict → Observe → Explain** interactive browser mini-labs |
| **Learn** | [docs/education/05-series-plan.md](docs/education/05-series-plan.md) | Curriculum arc and Playwright harness spec for the 5-episode walkthrough |
| **Watch** | [demo/series/index.html](demo/series/index.html) | Multi-episode narrated video and screenshot walkthrough hub |
| **Spec** | [docs/algorithm-and-math.md](docs/algorithm-and-math.md) | Code-grounded equations, symbol table, discrepancy audit, and complexity analysis |
| **Spec** | [docs/prior-work.md](docs/prior-work.md) | Verified literature review, comparative matrix, and novelty positioning |
| **Spec** | [docs/cli-plan.md](docs/cli-plan.md) | Headless CLI architecture, parameter schema, and determinism design |
| **Spec** | [docs/sheet_fix.md](docs/sheet_fix.md) | Normative mathematical correction establishing the canonical $\mathbb{Z}_2$ orientation cover |
| **Results** | [docs/research-agenda.md](docs/research-agenda.md) | Pre-registered hypotheses (`H1`–`H5`) and experimental suite design (`S1`–`S6`) |
| **Results** | [docs/paper.md](docs/paper.md) | Full research manuscript synthesizing all 1,601 CLI runs |
| **Results** | [results/research-agenda/report.html](results/research-agenda/report.html) | Self-contained HTML experimental report with interactive plots and tables |
| **Glossary** | [../../glossary/index.html](../../glossary/index.html) | Site-wide mathematical terminology dictionary |

### Specialized Extensions & Historical Design Notes (`docs/`)

The `docs/` directory also preserves exploratory extension writeups and early project scratchpads for provenance. Note that early drafts predate the normative $\mathbb{Z}_2$ correction in [docs/sheet_fix.md](docs/sheet_fix.md) and the empirical resolution in [docs/paper.md](docs/paper.md).

- **Geometric & Combinatorial Extensions:**
  - [docs/erdos.md](docs/erdos.md) — Erdős distinct-distances problem and golden-ratio distance degeneracies (reconciled with Guth–Katz in Suite S4).
  - [docs/pinwheels.md](docs/pinwheels.md) — Cyclic pinwheel polygons (rectangle + corner triangle $\mathbb{Z}_4$ motif).
  - [docs/multipolygon.md](docs/multipolygon.md) — Multi-polygon tiling graphs connecting multiple generator shapes.
  - [docs/polyhedra.md](docs/polyhedra.md) — 3D polyhedral extensions (dodecahedron and icosahedral reflection covers).
  - [docs/affine.md](docs/affine.md) — Generalized replicative generators from irregular and affine-deformed polygons.
  - [docs/einstein.md](docs/einstein.md) — Examining the aperiodic "hat" monotile through the multi-polygon lens.
  - [docs/invariants_table.md](docs/invariants_table.md) — Catalog of algebraic invariants $(F, G, \tau)$ vs. geometric realizations.
  - [docs/how_to_extend.md](docs/how_to_extend.md) — Code-first guide for adding new generator polygons and analyses.
- **Historical Provenance, Audits & Early Maxima Prototypes:**
  - [docs/idea.md](docs/idea.md) — Original project concept paper (early fractional-dimension and spinor-holonomy framing).
  - [docs/insights.md](docs/insights.md), [docs/critique.md](docs/critique.md), and [docs/research_program.md](docs/research_program.md) — Adversarial critique, open questions, and initial research roadmap superseded by [docs/research-agenda.md](docs/research-agenda.md).
  - [docs/analysis.md](docs/analysis.md), [docs/experiment.md](docs/experiment.md), and [docs/sweep_ngon.md](docs/sweep_ngon.md) — Early Maxima/prototype verification reports and cross-polygon sweeps.
  - Maxima automation specs: [docs/maxima_create.md](docs/maxima_create.md), [docs/maxima_report.md](docs/maxima_report.md), [docs/maxima_report_sweep.md](docs/maxima_report_sweep.md), and [docs/maxima_summarize.md](docs/maxima_summarize.md).

---

## Running Locally & Headless CLI

### Interactive Browser Lab

From the `Math/` root directory, serve the repository over HTTP and open `http://localhost:8080/experiments/pentagon/index.html`:

```bash
npx http-server -p 8080
```

### Deterministic Headless CLI (`tools/cli.mjs`)

Run directly from `Math/experiments/pentagon/`:

```bash
# Quick verification of determinism, Z2 bipartiteness, vertex-loop holonomy, and engine parity
node tools/cli.mjs verify --quick

# Exact cyclotomic geometry & spectral run (pentagon, radius 4, canonical Z2 cover)
node tools/cli.mjs run --engine exact --n 5 --radius 4 --tau-mode z2

# Reproduce Bipartite Sheet Ping-Pong (P3) on the web-compatible CA engine
node tools/cli.mjs run --engine web --n 5 --radius 4 \
  --ca-family parity --ca-states 3 --ca-seed-shape single --steps 20

# Re-run the full 6-suite research agenda (1,601 runs) into results/research-agenda/
node tools/run-research-agenda.mjs
```

### Regenerating the Narrated Demo Series

```bash
cd e2e
npm run demo:series:fast   # Fast headless E2E + HTML walkthrough reports (~12 s)
npm run demo:series        # Full narrated MP4 + SRT/VTT + HTML series hub
```
