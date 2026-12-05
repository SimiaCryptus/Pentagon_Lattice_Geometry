# Educational Exploration — Pentagonal Lattice Geometry

Welcome to the complete educational exploration of **Pentagonal Lattice Geometry**: a hands-on journey into what happens when you refuse to accept that regular pentagons cannot tile the flat plane, lift them onto a **two-sheeted $\mathbb{Z}_2$ orientation cover**, and run cellular automata and spectral diagnostics across the resulting covering graph.

---

## Learning Path & Documents

Read the five guides in order—or jump straight to the hands-on labs or narrated video episodes:

| Step | Document | What You Will Learn |
| --- | --- | --- |
| 1 | [01-background.md](01-background.md) | Intuition, mental models (spiral parking garage, up/down bipartition, 10-pentagon vertex loop), gentle math, honest code-vs-prose notes, and a full control-panel guide. |
| 2 | [02-cli-and-discovery.md](02-cli-and-discovery.md) | Headless dual-engine CLI (`tools/cli.mjs`), cross-polygon scaling sweeps, CA regime probes, and six empirically confirmed parameter recipes. |
| 3 | [03-phenomena-catalog.md](03-phenomena-catalog.md) | Detailed visual, quantitative, and mathematical profiles of six confirmed phenomena (`P1`–`P6`) and how they connect across parameter space. |
| 4 | [04-ui-experiments.md](04-ui-experiments.md) | Six self-guided **Predict → Observe → Explain → Go Further** interactive browser labs plus three open-ended sandbox challenges. |
| 5 | [05-series-plan.md](05-series-plan.md) | Storyboard, curriculum arc, and technical Playwright harness specification for the 5-episode narrated video series. |

---

## Headless CLI Quickstart

Run directly from `quadratics/pentagon/`:

```bash
# Verify determinism, Z2 bipartiteness, vertex-loop holonomy, and web/exact parity
node tools/cli.mjs verify --quick

# Exact cyclotomic geometry & spectral run (pentagon, radius 4)
node tools/cli.mjs run --engine exact --n 5 --radius 4 --tau-mode z2

# Reproduce Bipartite Sheet Ping-Pong (P3) on the web engine
node tools/cli.mjs run --engine web --n 5 --radius 4 \
  --ca-family parity --ca-states 3 --ca-seed-shape single --steps 20
```

---

## Narrated Video & Walkthrough Series

Open the generated series hub at [demo/series/index.html](../../demo/series/index.html) (serve `quadratics/pentagon/demo/` over a local HTTP server such as `npx http-server -p 8080` so WebVTT subtitle tracks load in browsers):

| Episode | Title & Walkthrough Report | Focus |
| --- | --- | --- |
| 01 | [Welcome to the Pentagon Lattice Lab](../../demo/series/01-orientation/index.html) | Edge-walking across sheets, default `B2/S23` extinction, and radius-4 oscillator baseline (`P1`, Exp 1) |
| 02 | [Flat Tilings vs. Overlapping Covers](../../demo/series/02-geometry-and-sheets/index.html) | Comparing flat squares ($n=4$) with 2-sheet pentagons ($n=5$) and heptagons ($n=7$) (`P2`, Exp 2) |
| 03 | [Bipartite Sheet Ping-Pong](../../demo/series/03-bipartite-ping-pong/index.html) | 3-state `Parity (mod n)` wave teleporting 100% between Sheet 0 and Sheet 1 (`P3`, Exp 3) |
| 04 | [Pentagonal Life & Excitable Waves](../../demo/series/04-life-and-excitable-waves/index.html) | Conway's `B3/S23` collapse vs. `B2/S12` survival, plus 4-state `Cyclic (GH)` traveling waves (`P4`–`P5`, Exp 4–5) |
| 05 | [Sheet-Flow: Making Topology Visible](../../demo/series/05-sheet-flow-and-synthesis/index.html) | `Sheet-flow` pulsing on 2-sheet pentagons vs. freezing completely on 1-sheet squares (`P6`, Exp 6) |

To regenerate screenshots quickly (`DEMO_VIDEO=0`) or re-record all narrated videos (`DEMO_VIDEO=1`):

```bash
cd e2e
npm run demo:series:fast   # Fast headless E2E + HTML reports + screenshots (~12s)
npm run demo:series        # Full narrated MP4 + SRT/VTT + HTML series hub
```
