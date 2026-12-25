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
  pentagon:
    "The Sheet-flow rule adds each live neighbor's sheet index to a tile's state modulo four. On the two-sheet pentagon cover, Sheet-one tiles act as steady batteries pumping Sheet zero.",
  square:
    "Now switch to the square lattice with the exact same rule and seed. Because squares live on a single sheet with index zero, every tile freezes completely.",
  finale:
    "From angular deficits to bipartite ping-pong and topological sheet-flow, every regime is yours to explore in the live lab and hands-on experiments.",
} as const;

let ep: EpisodeHandle | undefined;
let rawVideoPath: string | undefined;
let testPassed = false;

test.describe("Episode 05 — Sheet-Flow: Making Topology Visible", () => {
  test.beforeAll(async () => {
    ep = await setupEpisode({
      slug: "05-sheet-flow-and-synthesis",
      title: "Episode 05 — Sheet-Flow: Making Topology Visible",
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

  test("sheetflow pulses on pentagons and freezes on squares", async ({
    page,
  }) => {
    const { url, demo, narrator } = ep!;
    const paced = narrator.enabled;

    demo.startSection("Episode 05 — Sheet-Flow: Making Topology Visible");
    demo.log(
      "Run 4-state Sheet-flow on the 2-sheet pentagon cover (active period-4 pulse) vs. the 1-sheet square grid (completely frozen).",
    );

    await blockExternalCdn(page);
    await installDemoCursor(page, paced);
    narrator.start();

    await showIntroSplash(page, narrator, {
      badge: "EPISODE 05 · SYNTHESIS",
      title: "Sheet-Flow: Making Topology Visible",
      subtitle:
        "A cellular automaton that directly senses whether a polygon has one sheet or two",
      commands: ["Sheet-Flow q=4", "Pentagon Pulse", "Square Freeze"],
    });

    await page.goto(url, { waitUntil: "domcontentloaded" });
    await waitForLabReady(page);

    await demoSetCheckbox(page, page.locator("#tileLabels"), false, false);
    await demoSetCheckbox(page, page.locator("#edgelabels"), false, false);
    await demoSetInput(page, page.locator("#radius"), 4, false);
    await demoClick(page, page.locator("#rebuild"), false, 0);
    await closeSettings(page, false);
    await waitForRender(page);

    await narrator.speakDuring(page, NARRATION.pentagon, async () => {
      await demoSelect(page, page.locator("#caFamily"), "sheetflow", paced);
      await demoSetInput(page, page.locator("#caNumStates"), 4, paced);
      await closeSettings(page, paced);
      await seedDeterministicRandom(page, 0.3, 20250101);
      await stepCA(page, 25, paced, 130);
    });
    const sfPentPop = (await readCAStats(page)).pop;
    expect(sfPentPop).toBeGreaterThanOrEqual(100);
    await demo.capture(
      page,
      "01-sheetflow-pentagon",
      `Pentagon (n=5, Radius 4) under Sheet-flow (States: 4): Sheet-1 tiles pump Sheet-0 in a sustained period-4 pulse (pop: ${sfPentPop}).`,
    );

    let sqPopBefore = "";
    await narrator.speakDuring(page, NARRATION.square, async () => {
      await demoSelect(page, page.locator("#polyType"), "square", paced);
      await closeSettings(page, paced);
      await waitForRender(page);
      await seedDeterministicRandom(page, 0.3, 20250101);
      sqPopBefore = String((await readCAStats(page)).pop);
      await stepCA(page, 25, paced, 100);
    });
    await expect(page.locator("#caGen")).toHaveText("25");
    await expect(page.locator("#caPop")).toHaveText(sqPopBefore);
    await demo.capture(
      page,
      "02-sheetflow-square-frozen",
      `Square (n=4, Radius 4) under the exact same Sheet-flow rule: single sheet (s=0) freezes every tile (gen: 25, pop unchanged at ${sqPopBefore}).`,
    );

    await demoSelect(page, page.locator("#polyType"), "pentagon", false);
    await closeSettings(page, false);
    await waitForRender(page);
    await seedDeterministicRandom(page, 0.3, 20250101);
    await stepCA(page, 25, false);
    await narrator.say(page, NARRATION.finale);
    await demo.capture(
      page,
      "03-synthesis-finale",
      "Pentagonal Lattice Geometry: geometry, covering-space topology, and cellular automata unified.",
    );

    await showOutroSplash(page, narrator);
  });
});
