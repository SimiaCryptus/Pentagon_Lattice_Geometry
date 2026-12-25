import { expect, test } from "@playwright/test";
import {
  blockExternalCdn,
  closeSettings,
  demoSelect,
  demoSetCheckbox,
  demoSetInput,
  installDemoCursor,
  setupEpisode,
  showIntroSplash,
  showOutroSplash,
  waitForLabReady,
  waitForRender,
  type EpisodeHandle,
} from "../fixtures/demoHarness";

const NARRATION = {
  square:
    "Let us turn off the cellular automaton overlay and compare polygons at radius four, starting with the familiar square.",
  pentagon:
    "Ninety-degree corners divide three hundred sixty evenly, so squares form a single flat sheet with zero overlap. Now switch to pentagons.",
  layers:
    "Pentagons need ten tiles and three full turns to close a vertex, creating two overlapping sheets. Isolating one sheet peels away half the tiles cleanly.",
  heptagon:
    "Push to the regular heptagon, and fourteen tiles are needed per vertex. Overlap explodes into a dense canopy of hundreds of tiles.",
} as const;

let ep: EpisodeHandle | undefined;
let rawVideoPath: string | undefined;
let testPassed = false;

test.describe("Episode 02 — Flat Tilings vs. Overlapping Covers", () => {
  test.beforeAll(async () => {
    ep = await setupEpisode({
      slug: "02-geometry-and-sheets",
      title: "Episode 02 — Flat Tilings vs. Overlapping Covers",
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

  test("compare square, pentagon, and heptagon covers", async ({ page }) => {
    const { url, demo, narrator } = ep!;
    const paced = narrator.enabled;

    demo.startSection("Episode 02 — Flat Tilings vs. Overlapping Covers");
    demo.log(
      "Compare single-sheet flat squares (n=4) with two-sheet overlapping pentagons (n=5) and heptagons (n=7) at BFS radius 4.",
    );

    await blockExternalCdn(page);
    await installDemoCursor(page, paced);
    narrator.start();

    await showIntroSplash(page, narrator, {
      badge: "EPISODE 02 · GEOMETRY",
      title: "Flat Tilings vs. Overlapping Covers",
      subtitle:
        "Comparing squares, pentagons, and heptagons across the Z₂ orientation cover",
      commands: ["Square n=4", "Pentagon n=5", "Heptagon n=7"],
    });

    await page.goto(url, { waitUntil: "domcontentloaded" });
    await waitForLabReady(page);

    await narrator.speakDuring(page, NARRATION.square, async () => {
      await demoSetCheckbox(page, page.locator("#caOverlay"), false, paced);
      await demoSetCheckbox(page, page.locator("#tileLabels"), false, paced);
      await demoSetCheckbox(page, page.locator("#edgelabels"), false, paced);
      await demoSetInput(page, page.locator("#radius"), 4, paced);
      await demoSelect(page, page.locator("#polyType"), "square", paced);
      await closeSettings(page, paced);
      await waitForRender(page);
    });
    await expect(page.locator("#fieldInfo")).toContainText("trivial (single sheet)");
    await demo.capture(
      page,
      "01-square-flat",
      "Square (n=4, Radius 4): a single flat sheet with zero overlap.",
    );

    await narrator.speakDuring(page, NARRATION.pentagon, async () => {
      await demoSelect(page, page.locator("#polyType"), "pentagon", paced);
      await closeSettings(page, paced);
      await waitForRender(page);
    });
    await expect(page.locator("#fieldInfo")).toContainText("Z₂ (orientation cover, 2 sheets)");
    await demo.capture(
      page,
      "02-pentagon-two-sheets",
      "Regular Pentagon (n=5, Radius 4): two translucent overlapping sheets governed by Q(√5).",
    );

    await narrator.speakDuring(page, NARRATION.layers, async () => {
      await demoSetCheckbox(page, page.locator("#onlySelSheet"), true, paced);
      await closeSettings(page, paced);
      if (paced) await page.waitForTimeout(1000);
    });
    await demo.capture(
      page,
      "03-pentagon-single-sheet",
      "With 'Show only selected sheet' enabled, half the pentagons peel away cleanly.",
    );

    await demoSetCheckbox(page, page.locator("#onlySelSheet"), false, paced);
    await demoSelect(page, page.locator("#colorMode"), "depth", paced);
    await closeSettings(page, paced);
    await waitForRender(page);
    await demo.capture(
      page,
      "04-pentagon-depth",
      "Coloring by BFS depth highlights concentric expansion shells across the covering graph.",
    );

    await narrator.speakDuring(page, NARRATION.heptagon, async () => {
      await demoSelect(page, page.locator("#colorMode"), "sheet", paced);
      await demoSelect(page, page.locator("#polyType"), "heptagon", paced);
      await closeSettings(page, paced);
      await waitForRender(page);
    });
    await demo.capture(
      page,
      "05-heptagon-canopy",
      "Regular Heptagon (n=7, Radius 4): k_close = 14 produces an explosive two-sheet overlapping canopy.",
    );

    await showOutroSplash(page, narrator);
  });
});
