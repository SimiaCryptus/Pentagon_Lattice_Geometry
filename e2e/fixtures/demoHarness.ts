import { createServer, type Server } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import type { AddressInfo } from "node:net";
import path from "node:path";
import type { Locator, Page } from "@playwright/test";
import {
  DemoNarrator,
  DemoReport,
  createSplashHelpers,
  demoClick as uiDemoClick,
  demoSelect as uiDemoSelect,
  demoType,
  installDemoCursor,
} from "../../../../packages/e2e-demo-kit/dist/index.js";

export { demoType, installDemoCursor };

const PROJECT_NAME = "Pentagonal Lattice Geometry";
const REPO_ROOT = path.resolve(import.meta.dirname, "..", "..");
const MATH_ROOT = path.resolve(REPO_ROOT, "..", "..");
export const DEMO_ROOT = path.join(REPO_ROOT, "demo");
export const SERIES_DIR = path.join(DEMO_ROOT, "series");

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

const splash = createSplashHelpers({
  brandLabel: "Pentagon Lattice Lab",
  repoUrl: "https://math.cognotik.com/pentagon-lattice-geometry/explore/",
  installCmd: "cd Math && python3 -m http.server 8000",
});

export const { showIntroSplash, showOutroSplash } = splash;

export type SettingsTabId =
  | "tab-lattice"
  | "tab-ca"
  | "tab-inspector"
  | "tab-vis"
  | "tab-about";

interface StaticServer {
  url: string;
  stop: () => Promise<void>;
}

async function startStaticAppServer(): Promise<StaticServer> {
  const server: Server = createServer((req, res) => {
    const rawUrl = req.url ?? "/";
    const pathname = decodeURIComponent(rawUrl.split("?")[0] ?? "/");
    const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    let filePath = path.resolve(MATH_ROOT, rel);

    if (!filePath.startsWith(MATH_ROOT)) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    if (existsSync(filePath) && statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, "index.html");
    }

    if (!existsSync(filePath) || !statSync(filePath).isFile()) {
      res.writeHead(404);
      res.end(`Not found: ${pathname}`);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] ?? "application/octet-stream";
    const body = readFileSync(filePath);
    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": "no-store",
    });
    res.end(body);
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve());
  });

  const addr = server.address() as AddressInfo;
  const url = `http://127.0.0.1:${addr.port}/experiments/pentagon/index.html`;

  return {
    url,
    stop: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
      }),
  };
}

/** Block external CDN requests (MathJax/Mermaid) so headless runs never stall offline. */
export async function blockExternalCdn(page: Page): Promise<void> {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) =>
    route.abort(),
  );
}

/** Wait two animation frames so the canvas has rendered the latest state. */
export async function waitForRender(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}

/** Wait until window.__PENTAGON_LAB__, ExperimentUI, and the canvas are initialized. */
export async function waitForLabReady(page: Page): Promise<void> {
  await page.waitForFunction(
    () => {
      const win = window as unknown as {
        __PENTAGON_LAB__?: { getState: () => { lattice?: { tiles?: unknown[] } } };
        ExperimentUI?: unknown;
      };
      const canvas = document.getElementById("lattice") as HTMLCanvasElement | null;
      const rect = canvas?.getBoundingClientRect();
      return (
        !!win.__PENTAGON_LAB__ &&
        !!win.ExperimentUI &&
        (win.__PENTAGON_LAB__.getState().lattice?.tiles?.length ?? 0) > 0 &&
        !!rect &&
        rect.width > 0 &&
        rect.height > 0
      );
    },
    undefined,
    { timeout: 15_000 },
  );
  await waitForRender(page);
}

/** Open the centralized Settings popup if it is currently hidden. */
export async function openSettings(page: Page, paced: boolean): Promise<void> {
  const popup = page.locator(".exp-settings-popup");
  if (await popup.isVisible()) return;
  await uiDemoClick(page, page.locator("#btn-settings"), paced, 200);
  await popup.waitFor({ state: "visible" });
}

/** Close the centralized Settings popup if it is currently visible. */
export async function closeSettings(page: Page, paced: boolean): Promise<void> {
  const popup = page.locator(".exp-settings-popup");
  if (!(await popup.isVisible())) return;
  await uiDemoClick(page, page.locator("#btn-close-settings"), paced, 180);
  await popup.waitFor({ state: "hidden" });
  await waitForRender(page);
}

/** Set the Settings popup dock mode ("float" or "right"). */
export async function setSettingsDock(
  page: Page,
  mode: "float" | "right",
  paced: boolean,
): Promise<void> {
  await openSettings(page, paced);
  const current = await page.locator("#app").getAttribute("data-dock");
  if (current === mode) return;
  await uiDemoClick(page, page.locator("#btn-dock"), paced, 200);
  await waitForRender(page);
}

/** Switch to a tab inside the Settings popup (opening Settings if needed). */
export async function selectSettingsTab(
  page: Page,
  tabId: SettingsTabId,
  paced: boolean,
): Promise<void> {
  await openSettings(page, paced);
  const tab = page.locator(`#${tabId}`);
  const selected = await tab.getAttribute("aria-selected");
  if (selected === "true") return;
  await uiDemoClick(page, tab, paced, 180);
}

/** Expand a collapsed `<details class="exp-section">` by its `data-section-id`. */
export async function expandSection(
  page: Page,
  sectionId: string,
  paced: boolean,
): Promise<void> {
  const section = page.locator(
    `details.exp-section[data-section-id="${sectionId}"]`,
  );
  const isOpen = await section.evaluate((el) => (el as HTMLDetailsElement).open);
  if (isOpen) return;
  const summary = section.locator("summary.exp-section-summary");
  await uiDemoClick(page, summary, paced, 180);
}

/**
 * Ensure a control inside the Settings popup is visible by opening Settings,
 * activating its containing `[role="tabpanel"]` tab, and expanding any collapsed
 * `<details class="exp-section">` ancestor.
 */
export async function ensureControlVisible(
  page: Page,
  locator: Locator,
  paced: boolean,
): Promise<void> {
  if (await locator.isVisible()) return;

  const location = await locator.evaluate((el) => {
    const inPopup = Boolean(el.closest(".exp-settings-popup"));
    const tabPanel = el.closest('[role="tabpanel"]');
    const tabId = tabPanel?.getAttribute("aria-labelledby") ?? null;
    const closedSections: string[] = [];
    let cur: Element | null = el;
    while (cur) {
      const details = cur.closest("details.exp-section");
      if (!details) break;
      if (!(details as HTMLDetailsElement).open) {
        const sid = details.getAttribute("data-section-id");
        if (sid) closedSections.unshift(sid);
      }
      cur = details.parentElement;
    }
    return { inPopup, tabId, closedSections };
  });

  if (location.inPopup) {
    await openSettings(page, paced);
    if (location.tabId) {
      await selectSettingsTab(page, location.tabId as SettingsTabId, paced);
    }
    for (const sectionId of location.closedSections) {
      await expandSection(page, sectionId, paced);
    }
  }
  await locator.scrollIntoViewIfNeeded();
}

/** Click an element, automatically revealing it if it lives inside the Settings popup. */
export async function demoClick(
  page: Page,
  locator: Locator,
  paced: boolean,
  postPauseMs = 340,
): Promise<void> {
  await ensureControlVisible(page, locator, paced);
  await uiDemoClick(page, locator, paced, postPauseMs);
}

/** Select an option in a `<select>`, automatically revealing it inside Settings if needed. */
export async function demoSelect(
  page: Page,
  locator: Locator,
  value: string,
  paced: boolean,
  postPauseMs = 380,
): Promise<void> {
  await ensureControlVisible(page, locator, paced);
  await uiDemoSelect(page, locator, value, paced, postPauseMs);
}

/** Set a number or range input visibly and dispatch input + change events. */
export async function demoSetInput(
  page: Page,
  locator: Locator,
  value: number | string,
  paced: boolean,
): Promise<void> {
  await ensureControlVisible(page, locator, paced);
  await locator.scrollIntoViewIfNeeded();
  if (paced) {
    await uiDemoClick(page, locator, true, 200);
  }
  await locator.evaluate((el, val) => {
    const input = el as HTMLInputElement;
    input.value = String(val);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }, value);
  await waitForRender(page);
}

/** Toggle a checkbox to a specific checked state. */
export async function demoSetCheckbox(
  page: Page,
  locator: Locator,
  checked: boolean,
  paced: boolean,
): Promise<void> {
  await ensureControlVisible(page, locator, paced);
  await locator.scrollIntoViewIfNeeded();
  const isChecked = await locator.isChecked();
  if (isChecked !== checked) {
    if (paced) {
      await uiDemoClick(page, locator, true, 180);
    } else {
      await locator.setChecked(checked);
    }
    await waitForRender(page);
  }
}

/** Read live HUD telemetry (`gen X · pop Y`). */
export async function readTelemetry(page: Page): Promise<{
  gen: number;
  pop: number;
  raw: string;
}> {
  const raw = ((await page.locator("#telemetry").textContent()) ?? "").trim();
  const match = raw.match(/gen\s+(\d+)\s*·\s*pop\s+(\d+)/i);
  return {
    gen: match ? Number(match[1]) : Number.NaN,
    pop: match ? Number(match[2]) : Number.NaN,
    raw,
  };
}

/** Read CA stats from the CA Statistics elements (works even when Settings is closed). */
export async function readCAStats(page: Page): Promise<{
  gen: number;
  pop: number;
  bySheet: string;
}> {
  const [genText, popText, bySheetText] = await Promise.all([
    page.locator("#caGen").textContent(),
    page.locator("#caPop").textContent(),
    page.locator("#caBySheet").textContent(),
  ]);
  return {
    gen: Number((genText ?? "").trim()),
    pop: Number((popText ?? "").trim()),
    bySheet: (bySheetText ?? "").trim(),
  };
}

/** Deterministically seed random CA state via window.__PENTAGON_LAB__. */
export async function seedDeterministicRandom(
  page: Page,
  density: number,
  seed = 20250101,
): Promise<void> {
  await page.evaluate(
    ({ d, s }) => {
      const lab = (window as unknown as {
        __PENTAGON_LAB__: { seedRandom: (d: number, s: number) => void };
      }).__PENTAGON_LAB__;
      lab.seedRandom(d, s);
    },
    { d: density, s: seed },
  );
  await waitForRender(page);
}

/** Step CA synchronously (paced in video mode so viewers watch dynamics unfold). */
export async function stepCA(
  page: Page,
  steps: number,
  paced: boolean,
  delayMs = 90,
): Promise<void> {
  if (!paced) {
    await page.evaluate((k) => {
      const lab = (window as unknown as {
        __PENTAGON_LAB__: { stepCA: (n: number) => void };
      }).__PENTAGON_LAB__;
      lab.stepCA(k);
    }, steps);
    await waitForRender(page);
    return;
  }
  for (let i = 0; i < steps; i++) {
    await page.evaluate(() => {
      const lab = (window as unknown as {
        __PENTAGON_LAB__: { stepCA: (n: number) => void };
      }).__PENTAGON_LAB__;
      lab.stepCA(1);
    });
    await page.waitForTimeout(delayMs);
  }
  await waitForRender(page);
}

export interface EpisodeHandle {
  url: string;
  demo: DemoReport;
  narrator: DemoNarrator;
  stopAll: (passed: boolean, rawVideoPath?: string) => Promise<void>;
}

export interface SetupEpisodeOptions {
  slug: string;
  title: string;
  narrationLines: readonly string[];
}

export async function setupEpisode(
  options: SetupEpisodeOptions,
): Promise<EpisodeHandle> {
  const demoDir = path.join(SERIES_DIR, options.slug);
  const demo = new DemoReport({
    demoDir,
    demoRoot: DEMO_ROOT,
    title: options.title,
    projectName: PROJECT_NAME,
    experimentHref: "../../../index.html",
    companionHref: "../../../../../companion/pentagon-lattice-geometry/index.html",
  });
  demo.init();

  const narrator = new DemoNarrator({
    onSpeak: (text) => demo.logNarration(text),
  });
  await narrator.prerender([...options.narrationLines]);

  const server = await startStaticAppServer();

  return {
    url: server.url,
    demo,
    narrator,
    stopAll: async (passed: boolean, rawVideoPath?: string) => {
      try {
        if (rawVideoPath && narrator.enabled) {
          const composed = narrator.composeVideo(
            rawVideoPath,
            demo.demoDir,
            "video",
          );
          if (composed) {
            demo.setVideo({
              videoRelPath: path.basename(composed.videoPath),
              srtRelPath: path.basename(composed.srtPath),
              vttRelPath: path.basename(composed.vttPath),
              durationSec: composed.durationSec,
              ttsProvider: composed.provider,
              cueCount: composed.cueCount,
            });
          }
        }
        demo.write();
      } finally {
        narrator.cleanup();
        await server.stop();
      }
      if (!passed) {
        // Report is still written for inspection.
      }
    },
  };
}
