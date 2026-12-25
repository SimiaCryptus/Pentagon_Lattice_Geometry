import { expect, test } from "@playwright/test";
import {
  blockExternalCdn,
  closeSettings,
  demoClick,
  demoSelect,
  demoSetCheckbox,
  demoSetInput,
  installDemoCursor,
  readCAStats,
  seedDeterministicRandom,
  setupEpisode,
  showIntroSplash,
  showOutroSplash,
  stepCA,
  waitForLabReady,
  waitForRender,
  type EpisodeHandle,
} from "../fixtures/demoHarness";

const NARRATION = {
  conway:
    "Conway's Game of Life, B3 S23, thrives on eight-neighbor square grids. On five-neighbor pentagons at thirty percent density, birth is too rare and it collapses to zero.",
  pentLife:
    "Lower the thresholds to Original Pentagonal Life, B2 S12. From the exact same seed, a thriving period-four ecology of fifty-six cells survives across both sheets.",
  cyclic:
    "Finally, switch to four-state Cyclic Greenberg-Hastings at fifty percent density. Random static instantly locks into vivid traveling waves sweeping every active tile.",
} as const;

let ep: EpisodeHandle | undefined;
let rawVideoPath: string | undefined;
let testPassed = false;

test.describe("Episode 04 — Pentagonal Life & Excitable Waves", () => {
  test.beforeAll(async () => {
    ep = await setupEpisode({
      slug: "04-life-and-excitable-waves",
      title: "Episode 04 — Pentagonal Life & Excitable Waves",
      narrationLines: Object.values(NARRATION),
    });
  });

  test.afterEach(async ({ page }, testInfo) => {
    testPassed = testInfo.status === "passed";
    rawVideoPath = await page.video()?.path();
    ep?.demo.endSection(testPassed ? "passed" : "failed", testInfo.duration);
  });

  test.afterAll(async () => {
    await ep?.stopAll(testPassed, rawVideoPath);
  });

  test("Conway B3/S23 collapse, B2/S12 survival, and Cyclic GH waves", async ({
    page,
  }) => {
    const { url, demo, narrator } = ep!;
    const paced = narrator.enabled;

    demo.startSection("Episode 04 — Pentagonal Life & Excitable Waves");
    demo.log(
      "Contrast Conway's B3/S23 extinction with Original Pentagonal Life (B2/S12), then ignite 4-state Greenberg–Hastings excitable waves.",
    );

    await blockExternalCdn(page);
    await installDemoCursor(page, paced);
    narrator.start();

    await showIntroSplash(page, narrator, {
      badge: "EPISODE 04 · DYNAMICS",
      title: "Pentagonal Life & Excitable Waves",
      subtitle:
        "Why Conway's Life dies on pentagons — and what thrives in its place",
      commands: ["B3/S23 Collapse", "B2/S12 Ecology", "Cyclic GH Waves"],
    });

    await page.goto(url, { waitUntil: "domcontentloaded" });
    await waitForLabReady(page);

    await demoSetCheckbox(page, page.locator("#tileLabels"), false, false);
    await demoSetCheckbox(page, page.locator("#edgelabels"), false, false);
    await demoSetInput(page, page.locator("#radius"), 4, false);
    await demoClick(page, page.locator("#rebuild"), false, 0);
    await closeSettings(page, false);
    await waitForRender(page);

    await narrator.speakDuring(page, NARRATION.conway, async () => {
      await demoSelect(page, page.locator("#caLifePreset"), "B3/S23", paced);
      await closeSettings(page, paced);
      await seedDeterministicRandom(page, 0.3, 20250101);
      await stepCA(page, 20, paced, 130);
    });
    await expect(page.locator("#caPop")).toHaveText("0");
    await demo.capture(
      page,
      "01-conway-collapse",
      "Conway's B3/S23 on the 5-neighbor pentagon lattice (seed 20250101, density 0.30) collapses to total extinction (pop: 0).",
    );

    await narrator.speakDuring(page, NARRATION.pentLife, async () => {
      await demoSelect(page, page.locator("#caLifePreset"), "B2/S12", paced);
      await closeSettings(page, paced);
      await seedDeterministicRandom(page, 0.3, 20250101);
      await stepCA(page, 40, paced, 95);
    });
    const b2s12Pop = (await readCAStats(page)).pop;
    expect(b2s12Pop).toBeGreaterThanOrEqual(35);
    await demo.capture(
      page,
      "02-pentagonal-life",
      `Original Pentagonal Life (B2/S12) from the exact same seed sustains a rich period-4 ecology (pop: ${b2s12Pop}).`,
    );

    await narrator.speakDuring(page, NARRATION.cyclic, async () => {
      await demoSelect(page, page.locator("#caFamily"), "cyclic", paced);
      await demoSetInput(page, page.locator("#caNumStates"), 4, paced);
      await closeSettings(page, paced);
      await seedDeterministicRandom(page, 0.5, 20250101);
      await stepCA(page, 30, paced, 110);
    });
    const cycPop = (await readCAStats(page)).pop;
    expect(cycPop).toBeGreaterThanOrEqual(220);
    await demo.capture(
      page,
      "03-cyclic-waves",
      `Greenberg–Hastings Cyclic CA (States: 4, density 0.50, seed 20250101): 100% active traveling waves (pop: ${cycPop}).`,
    );

    await showOutroSplash(page, narrator);
  });
});
