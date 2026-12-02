/* ---------------------------------------------------------------------
   tools/render.mjs
   Deterministic figure capture and live-UI parity verifier.
   - Uses Playwright headless Chromium against index.html when available.
   - Falls back cleanly to Node `canvas` 2D rendering for `render` when
     Playwright is not installed (or when --renderer canvas is requested).
   --------------------------------------------------------------------- */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildNgonLattice, buildSierpinski, buildPinwheel } from '../js/ngon.js';
import { CA } from '../js/ca.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LAB_ROOT = path.resolve(__dirname, '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

/**
 * Start a minimal static HTTP server rooted at `LAB_ROOT` on an ephemeral port.
 */
export function startStaticServer(rootDir = LAB_ROOT) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const fullPath = path.resolve(rootDir, rel);
      if (!fullPath.startsWith(rootDir)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      fs.readFile(fullPath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('Not Found');
          return;
        }
        const ext = path.extname(fullPath);
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function tryLoadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    return null;
  }
}

/**
 * Drive index.html via Playwright to either capture a PNG snapshot or inspect live state.
 */
export async function runPlaywrightSession(opts, { outPng = null, inspectOnly = false } = {}) {
  const pw = await tryLoadPlaywright();
  if (!pw) {
    return { available: false, reason: 'playwright package not installed' };
  }
  const { server, url } = await startStaticServer(LAB_ROOT);
  const browser = await pw.chromium.launch({ headless: opts.headless !== false });
  try {
    const page = await browser.newPage({
      viewport: { width: opts.width || 1280, height: opts.height || 860 },
    });
    await page.goto(`${url}/index.html`, {
      waitUntil: 'domcontentloaded',
      timeout: opts.timeout || 30000,
    });
    await page.waitForFunction(() => Boolean(window.__PENTAGON_LAB__), {
      timeout: opts.timeout || 15000,
    });

    const stateSummary = await page.evaluate((cfg) => {
      const setVal = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.value = String(v);
      };
      if (cfg.mode === 'sierpinski') {
        setVal('polyType', 'sierpinski');
        setVal('sierpinskiDepth', cfg.radius);
      } else if (cfg.mode === 'pinwheel') {
        setVal('polyType', 'pinwheel');
        setVal('radius', cfg.radius);
      } else {
        const presetMap = {
          3: 'triangle',
          4: 'square',
          5: 'pentagon',
          6: 'hexagon',
          7: 'heptagon',
          8: 'octagon',
          10: 'decagon',
          12: 'dodecagon',
        };
        if (presetMap[cfg.n]) {
          setVal('polyType', presetMap[cfg.n]);
        } else {
          setVal('polyType', 'custom');
          setVal('customN', cfg.n);
        }
        setVal('radius', cfg.radius);
      }
      setVal('caFamily', cfg.caFamily);
      setVal('caLifeRule', cfg.caRule);
      setVal('caNumStates', cfg.caStates);
      setVal('caThreshold', cfg.caThreshold);

      window.__PENTAGON_LAB__.rebuild();
      if (cfg.caSeedShape === 'random') {
        window.__PENTAGON_LAB__.seedRandom(cfg.caDensity, cfg.seed);
      } else if (cfg.caSeedShape && cfg.caSeedShape !== 'single') {
        const { ca } = window.__PENTAGON_LAB__.getState();
        ca.seedShape(cfg.caSeedShape, 0);
      }
      if (cfg.steps > 0) {
        window.__PENTAGON_LAB__.stepCA(cfg.steps);
      } else {
        window.__PENTAGON_LAB__.setView({ caOverlay: false });
      }

      const { lattice, ca } = window.__PENTAGON_LAB__.getState();
      return {
        tileCount: lattice.tiles.length,
        groupOrder: lattice.groupOrder,
        generation: ca.generation,
        population: ca.population(),
      };
    }, opts);

    if (!inspectOnly && outPng) {
      fs.mkdirSync(path.dirname(outPng), { recursive: true });
      const canvasEl = await page.$('#lattice');
      if (canvasEl) {
        await canvasEl.screenshot({ path: outPng });
      } else {
        await page.screenshot({ path: outPng });
      }
    }

    return { available: true, renderer: 'playwright', outPng, stateSummary };
  } finally {
    await browser.close();
    server.close();
  }
}

/**
 * Fallback pure-Node Canvas 2D renderer using the repo's `canvas` dependency.
 * Mirrors js/render.js geometry, sheet ordering, and CA overlay styling.
 */
export async function renderWithNodeCanvas(opts, outPng) {
  let createCanvas;
  try {
    ({ createCanvas } = await import('canvas'));
  } catch (err) {
    throw new Error(
      `Neither 'playwright' nor 'canvas' is available for rendering: ${err.message}`
    );
  }

  let lattice;
  if (opts.mode === 'sierpinski') {
    lattice = buildSierpinski(opts.radius);
  } else if (opts.mode === 'pinwheel') {
    const [a, b, c] = opts.pinwheelDims || [2, 1, 1];
    lattice = buildPinwheel({ radius: opts.radius, a, b, c });
  } else {
    lattice = buildNgonLattice({ n: opts.n, radius: opts.radius, groupOrder: 2 });
  }

  let ca = null;
  if (opts.steps > 0 || opts.caOverlay) {
    ca = new CA(lattice, {
      numStates: opts.caStates ?? 2,
      family: opts.caFamily ?? 'life',
      cyclicThreshold: opts.caThreshold ?? 1,
      threshold: opts.caThreshold ?? 1,
    });
    ca.setLifeRule(opts.caRule ?? 'B2/S23');
    if (opts.caSeedShape === 'random') {
      ca.randomize(opts.caDensity ?? 0.3, opts.seed ?? 20250101);
    } else {
      ca.seedShape(opts.caSeedShape ?? 'single', 0);
    }
    for (let t = 0; t < (opts.steps || 0); t++) ca.step();
  }

  const width = opts.width || 900;
  const height = opts.height || 700;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background gradient matching js/render.js
  const g = ctx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.7
  );
  g.addColorStop(0, '#11141c');
  g.addColorStop(1, '#07090d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  // Fit bounds
  let xmin = Infinity,
    xmax = -Infinity,
    ymin = Infinity,
    ymax = -Infinity;
  for (const t of lattice.tiles) {
    for (const [vx, vy] of t.vertsF) {
      if (vx < xmin) xmin = vx;
      if (vx > xmax) xmax = vx;
      if (vy < ymin) ymin = vy;
      if (vy > ymax) ymax = vy;
    }
  }
  const cx = (xmin + xmax) / 2;
  const cy = (ymin + ymax) / 2;
  const margin = 40;
  const scale = Math.min(
    (width - margin * 2) / Math.max(xmax - xmin, 0.5),
    (height - margin * 2) / Math.max(ymax - ymin, 0.5)
  );
  const ox = width / 2 - cx * scale;
  const oy = height / 2 + cy * scale;
  const toScreen = (wx, wy) => [wx * scale + ox, -wy * scale + oy];

  // Draw sheets farthest from sheet 0 first
  const bySheet = new Map();
  for (const t of lattice.tiles) {
    if (!bySheet.has(t.sheet)) bySheet.set(t.sheet, []);
    bySheet.get(t.sheet).push(t);
  }
  const sheets = [...bySheet.keys()].sort((a, b) => Math.abs(b) - Math.abs(a));
  const modulus = Math.max(lattice.groupOrder || 1, 1);

  for (const sh of sheets) {
    const isSel = sh === 0;
    const baseAlpha = isSel ? 0.92 : 0.28;
    for (const t of bySheet.get(sh)) {
      ctx.save();
      let alpha = baseAlpha;
      let fill = `hsl(${((t.sheet % modulus) / modulus) * 360}, ${isSel ? 60 : 45}%, ${isSel ? 56 : 48}%)`;
      if (ca) {
        const v = ca.state[t.index] | 0;
        if (v === 0) {
          alpha = isSel ? 0.2 : 0.06;
          fill = 'hsl(220, 10%, 24%)';
        } else {
          alpha = isSel ? 0.95 : 0.6;
          const h = ca.numStates <= 2 ? 38 : ((v - 1) / (ca.numStates - 1)) * 320;
          fill = `hsl(${h}, 75%, 62%)`;
        }
      }
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (let i = 0; i < t.vertsF.length; i++) {
        const [sx, sy] = toScreen(t.vertsF[i][0], t.vertsF[i][1]);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = isSel ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)';
      ctx.lineWidth = isSel ? 1.3 : 0.7;
      ctx.stroke();
      ctx.restore();
    }
  }

  fs.mkdirSync(path.dirname(outPng), { recursive: true });
  fs.writeFileSync(outPng, canvas.toBuffer('image/png'));

  return {
    available: true,
    renderer: 'node-canvas',
    outPng,
    stateSummary: {
      tileCount: lattice.tiles.length,
      groupOrder: lattice.groupOrder,
      generation: ca ? ca.generation : 0,
      population: ca ? ca.population() : 0,
    },
  };
}

export async function renderSnapshot(opts, outPng) {
  if (opts.renderer !== 'canvas') {
    const pwRes = await runPlaywrightSession(opts, { outPng, inspectOnly: false });
    if (pwRes.available) return pwRes;
    if (opts.renderer === 'playwright') {
      throw new Error(`Playwright renderer requested but unavailable: ${pwRes.reason}`);
    }
  }
  return renderWithNodeCanvas(opts, outPng);
}
