import { createServer, type Server } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import type { AddressInfo } from "node:net";
import path from "node:path";
import type { Locator, Page } from "@playwright/test";
import { DemoReport } from "../demoReport";
import { DemoNarrator } from "../narrator";
import { createSplashHelpers } from "./splash";
import {
  demoClick,
  demoSelect,
  demoType,
  installDemoCursor,
} from "./uiMotion";

export { demoClick, demoSelect, demoType, installDemoCursor };

const PROJECT_NAME = "Pentagonal Lattice Geometry";
const REPO_ROOT = path.resolve(import.meta.dirname, "..", "..");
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
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

const splash = createSplashHelpers({
  brandLabel: "Pentagon Lattice Lab",
  repoUrl: "https://math.cognotik.com/quadratics/pentagon/index.html",
  installCmd: "cd quadratics/pentagon && python3 -m http.server 8000",
});

export const { showIntroSplash, showOutroSplash } = splash;

interface StaticServer {
  url: string;
  stop: () => Promise<void>;
}

async function startStaticAppServer(): Promise<StaticServer> {
  const server: Server = createServer((req, res) => {
    const rawUrl = req.url ?? "/";
    const pathname = decodeURIComponent(rawUrl.split("?")[0] ?? "/");
    const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    let filePath = path.resolve(REPO_ROOT, rel);

    if (!filePath.startsWith(REPO_ROOT)) {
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
  const url = `http://127.0.0.1:${addr.port}/`;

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

/** Wait until window.__PENTAGON_LAB__ is initialized and canvas is painted. */
export async function waitForLabReady(page: Page): Promise<void> {
  await page.waitForFunction(
    () => {
      const lab = (window as unknown as {
        __PENTAGON_LAB__?: { getState: () => { lattice?: { tiles?: unknown[] } } };
      }).__PENTAGON_LAB__;
      return !!lab && (lab.getState().lattice?.tiles?.length ?? 0) > 0;
    },
    undefined,
    { timeout: 15_000 },
  );
  await waitForRender(page);
}

/** Set a number or range input visibly and dispatch input + change events. */
export async function demoSetInput(
  page: Page,
  locator: Locator,
  value: number | string,
  paced: boolean,
): Promise<void> {
  await locator.scrollIntoViewIfNeeded();
  if (paced) {
    await demoClick(page, locator, true, 200);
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
  await locator.scrollIntoViewIfNeeded();
  const isChecked = await locator.isChecked();
  if (isChecked !== checked) {
    if (paced) {
      await demoClick(page, locator, true, 180);
    } else {
      await locator.setChecked(checked);
    }
    await waitForRender(page);
  }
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
  });
  demo.init();

  const narrator = new DemoNarrator();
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
