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
  setupEpisode,
  showIntroSplash,
  showOutroSplash,
  stepCA,
  waitForLabReady,
  waitForRender,
  type EpisodeHandle,
} from "../fixtures/demoHarness";

const NARRATION = {
  setup:
    "Because every edge of a pentagon flips orientation, the covering graph is strictly bipartite. A three-state parity rule makes that symmetry unmistakable.",
  steps:
    "Step once: Sheet zero goes completely dark, and all five neighbors light up on Sheet one. Step again: twenty-three cells bloom back on Sheet zero.",
  isolate:
    "Now isolate the selected sheet while stepping. The entire fractal kaleidoscope flashes between glowing symmetry and total darkness on every alternating tick.",
} as const;

let ep: EpisodeHandle | undefined;
let rawVideoPath: string | undefined;
let testPassed = false;

test.describe("Episode 03 — Bipartite Sheet Ping-Pong", () => {
  test.beforeAll(async () => {
    ep = await setupEpisode({
      slug: "03-bipartite-ping-pong",
      title: "Episode 03 — Bipartite Sheet Ping-Pong",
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

  test("three-state parity wave teleports between sheets", async ({ page }) => {
    const { url, demo, narrator } = ep!;
    const paced = narrator.enabled;

    demo.startSection("Episode 03 — Bipartite Sheet Ping-Pong");
    demo.log(
      "Run 3-state Parity (mod n) from a single origin seed on n=5, Radius 4 and observe 100% alternating sheet occupancy (s0 ↔ s1).",
    );

    await blockExternalCdn(page);
    await installDemoCursor(page, paced);
    narrator.start();

    await showIntroSplash(page, narrator, {
      badge: "EPISODE 03 · TOPOLOGY",
      title: "Bipartite Sheet Ping-Pong",
      subtitle:
        "Watching a three-state parity wave teleport cleanly between Sheet 0 and Sheet 1",
      commands: ["Parity mod 3", "Single Origin", "100% Sheet Flip"],
    });

    await page.goto(url, { waitUntil: "domcontentloaded" });
    await waitForLabReady(page);

    await narrator.speakDuring(page, NARRATION.setup, async () => {
      await demoSetCheckbox(page, page.locator("#tileLabels"), false, paced);
      await demoSetCheckbox(page, page.locator("#edgelabels"), false, paced);
      await demoSetInput(page, page.locator("#radius"), 4, paced);
      await demoClick(page, page.locator("#rebuild"), paced, 180);
      await demoSelect(page, page.locator("#caFamily"), "parity", paced);
      await demoSetInput(page, page.locator("#caNumStates"), 3, paced);
      await demoClick(page, page.locator("#caSeedPoint"), paced, 180);
      await closeSettings(page, paced);
      await waitForRender(page);
    });
    await expect(page.locator("#caBySheet")).toHaveText("s0:1");
    await demo.capture(
      page,
      "01-parity-gen0",
      "Generation 0: single live origin tile on Sheet 0 (s0:1).",
    );

    await narrator.speakDuring(page, NARRATION.steps, async () => {
      await stepCA(page, 1, paced, 600);
      await expect(page.locator("#caBySheet")).toHaveText(/^s1:\d+$/);
      if (paced) await page.waitForTimeout(450);
      await stepCA(page, 1, paced, 600);
      await expect(page.locator("#caBySheet")).toHaveText(/^s0:\d+$/);
      if (paced) await page.waitForTimeout(450);
      await stepCA(page, 2, paced, 650);
    });
    await expect(page.locator("#caBySheet")).toHaveText(/^s0:\d+$/);
    const gen4Text = (await readCAStats(page)).bySheet;
    await demo.capture(
      page,
      "02-parity-gen4-s0",
      `Generation 4: all live cells occupy Sheet 0 (${gen4Text}) while Sheet 1 is completely empty.`,
    );

    await narrator.speakDuring(page, NARRATION.isolate, async () => {
      await demoSetCheckbox(page, page.locator("#onlySelSheet"), true, paced);
      await closeSettings(page, paced);
      await stepCA(page, 1, paced, 700);
      await expect(page.locator("#caBySheet")).toHaveText(/^s1:\d+$/);
    });
    const gen5Text = (await readCAStats(page)).bySheet;
    await demo.capture(
      page,
      "03-isolated-dark-s1",
      `Generation 5 with Sheet 0 isolated: all live cells jumped to Sheet 1 (${gen5Text}), leaving Sheet 0 completely dark.`,
    );

    await stepCA(page, 1, paced, 700);
    await expect(page.locator("#caBySheet")).toHaveText(/^s0:\d+$/);
    const gen6Text = (await readCAStats(page)).bySheet;
    await demo.capture(
      page,
      "04-isolated-glow-s0",
      `Generation 6 with Sheet 0 isolated: live cells snap back onto Sheet 0 (${gen6Text}) in a 3-color fractal wave.`,
    );

    await showOutroSplash(page, narrator);
  });
});
