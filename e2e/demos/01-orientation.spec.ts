import { expect, test } from "@playwright/test";
import {
  blockExternalCdn,
  closeSettings,
  demoClick,
  demoSetInput,
  installDemoCursor,
  readCAStats,
  readTelemetry,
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
  intro:
    "Regular pentagons cannot tile the flat plane. Three leave a thirty-six degree gap, and four overlap. So we lift them onto two translucent sheets.",
  walk:
    "Press edge keys one, two, and three to walk across edges. Notice how every single step flips between Sheet zero and Sheet one.",
  extinct:
    "The lab starts with one live cell under Life rule B2 S23. Step once, and the lone cell vanishes immediately for lack of neighbors.",
  baseline:
    "Raise the radius to four, rebuild, and apply a thirty percent random fill. Watch the chaos prune down into a crisp period-two oscillator.",
} as const;

let ep: EpisodeHandle | undefined;
let rawVideoPath: string | undefined;
let testPassed = false;

test.describe("Episode 01 — Welcome to the Pentagon Lattice Lab", () => {
  test.beforeAll(async () => {
    ep = await setupEpisode({
      slug: "01-orientation",
      title: "Episode 01 — Welcome to the Pentagon Lattice Lab",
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

  test("orientation, edge walking, and B2/S23 baseline", async ({ page }) => {
    const { url, demo, narrator } = ep!;
    const paced = narrator.enabled;

    demo.startSection("Episode 01 — Orientation & B2/S23 Baseline");
    demo.log(
      "Explore the Z₂ orientation cover by walking across edges, see why a lone B2/S23 cell dies on step 1, and watch a radius-4 random fill settle into a period-2 oscillator.",
    );

    await blockExternalCdn(page);
    await installDemoCursor(page, paced);
    narrator.start();

    await showIntroSplash(page, narrator, {
      badge: "EPISODE 01 · ORIENTATION",
      title: "Welcome to the Pentagon Lattice Lab",
      subtitle:
        "Why pentagons refuse to tile flatly — and how two sheets unlock a new world",
      commands: ["Z₂ Cover", "Edge Walking", "B2/S23 Baseline"],
    });

    await page.goto(url, { waitUntil: "domcontentloaded" });
    await waitForLabReady(page);

    await narrator.say(page, NARRATION.intro);
    await demo.capture(
      page,
      "01-initial-pentagon",
      "Default Regular Pentagon (n=5, Radius 3) two-sheet covering cluster with origin selected on Sheet 0.",
    );

    await narrator.speakDuring(page, NARRATION.walk, async () => {
      await demoClick(page, page.locator("#lattice"), paced, 200);
      for (const key of ["1", "2", "3"]) {
        await page.keyboard.press(key);
        await waitForRender(page);
        if (paced) await page.waitForTimeout(450);
      }
    });
    await demo.capture(
      page,
      "02-edge-walk",
      "After walking across edges 1, 2, and 3: every step alternates between Sheet 0 and Sheet 1.",
    );

    await narrator.speakDuring(page, NARRATION.extinct, async () => {
      const stepBtn = page.locator("#caStep");
      await demoClick(page, stepBtn, paced, 220);
      await waitForRender(page);
    });
    expect((await readTelemetry(page)).pop).toBe(0);
    await expect(page.locator("#caPop")).toHaveText("0");
    await demo.capture(
      page,
      "03-default-extinction",
      "Instant extinction: under B2/S23, a single live cell has 0 neighbors and vanishes on generation 1.",
    );

    await narrator.speakDuring(page, NARRATION.baseline, async () => {
      await demoSetInput(page, page.locator("#radius"), 4, paced);
      await demoClick(page, page.locator("#rebuild"), paced, 200);
      await closeSettings(page, paced);
      await waitForRender(page);
      await seedDeterministicRandom(page, 0.3, 5);
      await stepCA(page, 40, paced, 85);
    });
    const pop4 = (await readCAStats(page)).pop;
    expect(pop4).toBeGreaterThan(0);
    await demo.capture(
      page,
      "04-period2-baseline",
      `Radius 4 random fill (density 0.30, seed 5) under B2/S23 settles into a crisp surviving oscillator (pop: ${pop4}).`,
    );

    await showOutroSplash(page, narrator);
  });
});
