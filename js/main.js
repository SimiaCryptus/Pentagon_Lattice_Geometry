// main.js
// Top-level wiring: build lattice, install canvas interactions,
// hook up keyboard walking and side-panel updates.

import {
  buildNgonLattice,
  buildSierpinski,
  buildPinwheel,
  fieldInfoForN,
  POLY_PRESETS,
} from './ngon.js';
import { LatticeView } from './render.js';
import { renderTileInfo, appendWalkStep, clearWalk } from './ui.js';
import { initDocs } from './ui.js';
import { CA } from './ca.js';
import { createExperimentConfig } from '../../../js/experiment-config.js';

const canvas = document.getElementById('lattice');
const view = new LatticeView(canvas);

const $ = (id) => document.getElementById(id);
// ── Inject pinwheel option into the polygon-type select and add options UI ──
(function injectPinwheelUI() {
  const polyType = document.getElementById('polyType');
  if (polyType && !polyType.querySelector('option[value="pinwheel"]')) {
    const opt = document.createElement('option');
    opt.value = 'pinwheel';
    opt.textContent = 'Pinwheel (Rectangle + Corner Triangle)';
    // Insert before sierpinski if present, else append.
    const sierp = polyType.querySelector('option[value="sierpinski"]');
    if (sierp) polyType.insertBefore(opt, sierp);
    else polyType.appendChild(opt);
  }
  // Add pinwheel options panel next to the sierpinski depth control.
  const sierpLabel = document.getElementById('sierpinskiDepthLabel');
  if (sierpLabel && !document.getElementById('pinwheelOptionsLabel')) {
    const label = document.createElement('label');
    label.id = 'pinwheelOptionsLabel';
    label.style.display = 'none';
    label.innerHTML =
      `<span style="font-size:12px;color:var(--muted)">Pinwheel options</span>` +
      `<div style="display:flex;gap:6px;margin-top:4px;align-items:center;font-size:12px">` +
      `<span>a</span><input type="number" id="pinwheelA" value="2" step="0.5" min="0.5" max="6" style="width:55px">` +
      `<span>b</span><input type="number" id="pinwheelB" value="1" step="0.5" min="0.5" max="6" style="width:55px">` +
      `<span>c</span><input type="number" id="pinwheelC" value="1" step="0.5" min="0.5" max="6" style="width:55px">` +
      `</div>` +
      `<label style="display:flex;align-items:center;gap:6px;font-size:12px;margin-top:4px">` +
      `<input type="checkbox" id="pinwheelHypSheets">` +
      `Hypotenuse → sheet transitions (visualisation)` +
      `</label>`;
    sierpLabel.parentNode.insertBefore(label, sierpLabel.nextSibling);
  }
})();

const els = {
  radius: $('radius'),
  group: $('group'),
  rebuild: $('rebuild'),
  reset: $('reset-view'),
  tileInfo: $('tile-info'),
  walk: $('walk-history'),
  clearHist: $('clear-history'),
  // polygon type
  polyType: $('polyType'),
  customNLabel: $('customNLabel'),
  customN: $('customN'),
  sierpinskiDepthLabel: $('sierpinskiDepthLabel'),
  sierpinskiDepth: $('sierpinskiDepth'),
  pinwheelOptionsLabel: $('pinwheelOptionsLabel'),
  pinwheelHypSheets: $('pinwheelHypSheets'),
  pinwheelA: $('pinwheelA'),
  pinwheelB: $('pinwheelB'),
  pinwheelC: $('pinwheelC'),
  fieldInfo: $('fieldInfo'),
  // display
  colorMode: $('colorMode'),
  palette: $('palette'),
  alphaSel: $('alphaSel'),
  alphaOther: $('alphaOther'),
  sat: $('sat'),
  light: $('light'),
  border: $('border'),
  fillTiles: $('fillTiles'),
  strokeTiles: $('strokeTiles'),
  onlySelSheet: $('onlySelSheet'),
  originGuide: $('originGuide'),
  bgGradient: $('bgGradient'),
  // labels
  tileLabels: $('tileLabels'),
  edgelabels: $('edgelabels'),
  depthLabels: $('depthLabels'),
  indexLabels: $('indexLabels'),
  labelsAllSheets: $('labelsAllSheets'),
  labelSize: $('labelSize'),
  // selection
  showSelGlow: $('showSelGlow'),
  showNeighborLinks: $('showNeighborLinks'),
  glow: $('glow'),
  // CA
  caOverlay: $('caOverlay'),
  caFamily: $('caFamily'),
  caLifeRule: $('caLifeRule'),
  caLifeRuleLabel: $('caLifeRuleLabel'),
  caLifePreset: $('caLifePreset'),
  caLifePresetLabel: $('caLifePresetLabel'),
  caNumStates: $('caNumStates'),
  caThreshold: $('caThreshold'),
  caThresholdLabel: $('caThresholdLabel'),
  caThresholdVal: $('caThresholdVal'),
  caPlay: $('caPlay'),
  caStep: $('caStep'),
  caReset: $('caReset'),
  caSeedPoint: $('caSeedPoint'),
  caSeedRand: $('caSeedRand'),
  caClear: $('caClear'),
  caSeedShape: $('caSeedShape'),
  caSeedShapeApply: $('caSeedShapeApply'),
  caDensity: $('caDensity'),
  caDensityVal: $('caDensityVal'),
  caSpeed: $('caSpeed'),
  caSpeedVal: $('caSpeedVal'),
  caPaintMode: $('caPaintMode'),
  caGen: $('caGen'),
  caPop: $('caPop'),
  caBySheet: $('caBySheet'),
  telemetry: $('telemetry'),
  btnResetDefaults: $('btn-reset-defaults'),
  // value displays
  alphaSelVal: $('alphaSelVal'),
  alphaOtherVal: $('alphaOtherVal'),
  satVal: $('satVal'),
  lightVal: $('lightVal'),
  borderVal: $('borderVal'),
  labelSizeVal: $('labelSizeVal'),
  glowVal: $('glowVal'),
};

let lattice = null;
let expConfig = null;
let currentTileIdx = 0;
let ca = null;
let caPlaying = false;
let caStepsPerSec = 8;
let caLastStepTime = 0;
let caRAF = null;

// ── Polygon type helpers ──────────────────────────────────────────────────────

function getPolyConfig() {
  const type = els.polyType.value;
  if (type === 'sierpinski') {
    return { mode: 'sierpinski', depth: parseInt(els.sierpinskiDepth.value, 10) || 4 };
  }
  if (type === 'pinwheel') {
    const a = parseFloat(els.pinwheelA && els.pinwheelA.value) || 2;
    const b = parseFloat(els.pinwheelB && els.pinwheelB.value) || 1;
    const c = parseFloat(els.pinwheelC && els.pinwheelC.value) || 1;
    return {
      mode: 'pinwheel',
      a,
      b,
      c,
      hypotenuseSheets: els.pinwheelHypSheets ? els.pinwheelHypSheets.checked : false,
    };
  }
  if (type === 'custom') {
    return { mode: 'ngon', n: Math.max(3, Math.min(24, parseInt(els.customN.value, 10) || 7)) };
  }
  const preset = POLY_PRESETS[type];
  if (preset) return { mode: 'ngon', n: preset.n };
  return { mode: 'ngon', n: 5 };
}

function updatePolyTypeUI() {
  const type = els.polyType.value;
  els.customNLabel.style.display = type === 'custom' ? '' : 'none';
  els.sierpinskiDepthLabel.style.display = type === 'sierpinski' ? '' : 'none';
  if (els.pinwheelOptionsLabel) {
    els.pinwheelOptionsLabel.style.display = type === 'pinwheel' ? '' : 'none';
  }

  // Show/hide BFS radius (not meaningful for Sierpiński; meaningful for pinwheel).
  const radiusLabel = els.radius.closest('label');
  if (radiusLabel) radiusLabel.style.display = type === 'sierpinski' ? 'none' : '';

  // Update field info box.
  if (type === 'sierpinski') {
    els.fieldInfo.innerHTML =
      `<b>Sierpiński Triangle</b><br>` +
      `Field: ℚ(√3) &nbsp;|&nbsp; Γ: ℤ₆<br>` +
      `IFS contraction ratio: ½<br>` +
      `Fractal dim: log3/log2 ≈ 1.585`;
  } else if (type === 'pinwheel') {
    const cfg = getPolyConfig();
    els.fieldInfo.innerHTML =
      `<b>Pinwheel Tile</b> (rectangle + free hypotenuse triangle)<br>` +
      `Rectangle: ${cfg.a} × ${cfg.b} &nbsp;|&nbsp; Triangle legs: ${cfg.a} × ${cfg.c}<br>` +
      `Hypotenuse: √(${cfg.a}² + ${cfg.c}²) = ${Math.hypot(cfg.a, cfg.c).toFixed(3)}<br>` +
      `Active edges: 4 of 5 (3 rectangle sides + vertical triangle leg)<br>` +
      `Inactive: hypotenuse (free edge, edge 4 in CCW order)<br>` +
      `Replication: ×4 by 90° rotations → windmill motif (ℤ₄)<br>` +
      `Irregular but symmetric; algebraically compact<br>` +
      `Field: ℚ (when a, b, c ∈ ℚ) &nbsp;|&nbsp; Target lattice: ℤ²<br>` +
      (cfg.hypotenuseSheets
        ? `Hypotenuses carry sheet-shift (visualisation only)`
        : `Hypotenuses are pure boundary (no sheet shift)`) +
      `<br>d<sub>eff</sub> = 2 exactly`;
  } else {
    const n = getPolyConfig().n;
    const info = fieldInfoForN(n);
    const isOdd = n % 2 === 1;
    const fiber = isOdd ? 'Z₂ (orientation cover, 2 sheets)' : 'trivial (single sheet)';
    els.fieldInfo.innerHTML =
      `<b>${n}-gon</b><br>` +
      `Base field: ${info.field}<br>` +
      `Fiber / structure group: ${fiber}<br>` +
      `<span style="color:var(--muted);font-size:11px">` +
      `Adjacent tiles flip orientation; vertex-loop holonomy is trivial ` +
      `(even-length cycle). ${info.result}</span>`;
  }

  // Update subtitle.
  const sub = $('subtitle-text');
  if (sub) {
    const cfg = getPolyConfig();
    if (cfg.mode === 'sierpinski') {
      sub.innerHTML =
        `Sierpiński Triangle IFS. Click a tile to inspect. ` +
        `Press <kbd>space</kbd> to play/pause CA, <kbd>n</kbd> to step.`;
    } else if (cfg.mode === 'pinwheel') {
      sub.innerHTML =
        `Pinwheel tile: rectangle (a×b) + right triangle (legs a, c) with free hypotenuse, ` +
        `replicated by 90° rotations (×4) about the inner corner to form a windmill (ℤ₄). ` +
        `Click a tile to inspect. Press <kbd>1</kbd>–<kbd>5</kbd> to walk edges ` +
        `(the hypotenuse edge is free / inactive). ` +
        `Press <kbd>space</kbd> to play/pause CA, <kbd>n</kbd> to step.`;
    } else {
      const edgeKeys =
        cfg.n <= 9 ? `<kbd>1</kbd>–<kbd>${cfg.n}</kbd>` : `<kbd>1</kbd>–<kbd>9</kbd>`;
      sub.innerHTML =
        `Regular ${cfg.n}-gon lattice (Z₂ orientation cover; ` +
        `each edge flips orientation, vertex-loop holonomy trivial). ` +
        `Click a tile to inspect. Press ${edgeKeys} to walk. ` +
        `Press <kbd>space</kbd> to play/pause CA, <kbd>n</kbd> to step.`;
    }
  }
}

function groupOrderFromSel() {
  // sheet_fix.md (NORMATIVE): the cover is Z₂ (orientation only). The old
  // Z₅ / Z₁₀ options were based on the corrected error and no longer exist.
  // buildNgonLattice further forces groupOrder to 2 (odd n) or 1 (even n),
  // so this value is only an upper bound / display hint.
  return 2;
}

function rebuild() {
  const cfg = getPolyConfig();

  if (cfg.mode === 'sierpinski') {
    lattice = buildSierpinski(cfg.depth);
  } else if (cfg.mode === 'pinwheel') {
    const parsedR = parseInt(els.radius.value, 10);
    const radius = Math.max(0, Math.min(12, Number.isFinite(parsedR) ? parsedR : 3));
    lattice = buildPinwheel({
      radius,
      a: cfg.a,
      b: cfg.b,
      c: cfg.c,
      hypotenuseSheets: cfg.hypotenuseSheets,
    });
  } else {
    const parsedR = parseInt(els.radius.value, 10);
    const radius = Math.max(0, Math.min(12, Number.isFinite(parsedR) ? parsedR : 3));
    const groupOrder = groupOrderFromSel();
    lattice = buildNgonLattice({ n: cfg.n, radius, groupOrder });
  }

  view.setLattice(lattice);
  currentTileIdx = 0;
  view.select(currentTileIdx);
  renderTileInfo(els.tileInfo, lattice.tiles[currentTileIdx], lattice);
  clearWalk(els.walk);
  appendWalkStep(els.walk, lattice.tiles[currentTileIdx], null, 'origin');
  initCA();
  updatePolyTypeUI();
}

function initCA() {
  const numStates = Math.max(2, Math.min(16, parseInt(els.caNumStates.value, 10) || 2));
  ca = new CA(lattice, {
    numStates,
    family: els.caFamily.value,
    cyclicThreshold: parseInt(els.caThreshold.value, 10) || 1,
  });
  ca.setLifeRule(els.caLifeRule.value);
  const initShape = els.caSeedShape ? els.caSeedShape.value || 'single' : 'single';
  ca.seedShape(initShape, 0);
  view.setCA(ca);
  updateCAStats();
}

function updateCAStats() {
  if (!ca) return;
  const pop = ca.population();
  els.caGen.textContent = String(ca.generation);
  els.caPop.textContent = String(pop);
  if (els.telemetry) {
    els.telemetry.textContent = `gen ${ca.generation} · pop ${pop}`;
  }
  const by = ca.populationBySheet();
  if (by.size === 0) {
    els.caBySheet.textContent = '—';
  } else {
    const parts = [...by.entries()].sort((a, b) => a[0] - b[0]).map(([s, n]) => `s${s}:${n}`);
    els.caBySheet.textContent = parts.join('  ');
  }
}

function caTick(now) {
  if (!caPlaying) {
    caRAF = null;
    return;
  }
  const interval = 1000 / caStepsPerSec;
  if (now - caLastStepTime >= interval) {
    ca.step();
    caLastStepTime = now;
    view.draw();
    updateCAStats();
  }
  caRAF = requestAnimationFrame(caTick);
}

function caPlayPause(force) {
  if (typeof force === 'boolean') caPlaying = force;
  else caPlaying = !caPlaying;
  els.caPlay.innerHTML = caPlaying
    ? '⏸ <span class="exp-hide-mobile">Pause</span>'
    : '▶ <span class="exp-hide-mobile">Play</span>';
  if (caPlaying) {
    caLastStepTime = performance.now();
    caRAF = requestAnimationFrame(caTick);
  } else if (caRAF !== null) {
    cancelAnimationFrame(caRAF);
    caRAF = null;
  }
}

function updateFamilyVisibility() {
  const fam = els.caFamily.value;
  els.caLifeRuleLabel.style.display = fam === 'life' ? '' : 'none';
  els.caLifePresetLabel.style.display = fam === 'life' ? '' : 'none';
  els.caThresholdLabel.style.display = fam === 'cyclic' ? '' : 'none';
}

// ── Event wiring ─────────────────────────────────────────────────────────────

els.rebuild.addEventListener('click', () => {
  rebuild();
  if (expConfig) expConfig.notifyChange();
});
els.reset.addEventListener('click', () => {
  view.fit();
  view.draw();
  if (expConfig) expConfig.notifyChange();
});
els.radius.addEventListener('change', () => {
  if (expConfig) expConfig.notifyChange();
});

els.polyType.addEventListener('change', () => {
  updatePolyTypeUI();
  // Auto-rebuild when type changes.
  rebuild();
  if (expConfig) expConfig.notifyChange();
});
els.customN.addEventListener('change', () => {
  if (els.polyType.value === 'custom') {
    updatePolyTypeUI();
    rebuild();
  }
  if (expConfig) expConfig.notifyChange();
});
els.sierpinskiDepth.addEventListener('change', () => {
  if (els.polyType.value === 'sierpinski') rebuild();
  if (expConfig) expConfig.notifyChange();
});
if (els.pinwheelHypSheets) {
  els.pinwheelHypSheets.addEventListener('change', () => {
    if (els.polyType.value === 'pinwheel') rebuild();
    if (expConfig) expConfig.notifyChange();
  });
}
// Pinwheel a, b, c dimension changes trigger rebuild.
['pinwheelA', 'pinwheelB', 'pinwheelC'].forEach((id) => {
  const el = document.getElementById(id);
  if (el)
    el.addEventListener('change', () => {
      if (els.polyType.value === 'pinwheel') {
        // Refresh refs (in case they were added after initial $()).
        els.pinwheelA = document.getElementById('pinwheelA');
        els.pinwheelB = document.getElementById('pinwheelB');
        els.pinwheelC = document.getElementById('pinwheelC');
        rebuild();
      }
      if (expConfig) expConfig.notifyChange();
    });
});

// ---- Display option wiring ----
function bindCheckbox(el, name) {
  if (!el) return;
  view.setOption(name, el.checked);
  el.addEventListener('change', (e) => {
    view.setOption(name, e.target.checked);
    if (expConfig) expConfig.notifyChange();
  });
}
function bindSelect(el, name) {
  if (!el) return;
  view.setOption(name, el.value);
  el.addEventListener('change', (e) => {
    view.setOption(name, e.target.value);
    if (expConfig) expConfig.notifyChange();
  });
}
function bindRange(el, name, display, transform = (x) => x, fmt = (x) => x) {
  if (!el) return;
  const apply = () => {
    const v = transform(parseFloat(el.value));
    view.setOption(name, v);
    if (display) display.textContent = fmt(v);
  };
  apply();
  el.addEventListener('input', () => {
    apply();
    if (expConfig) expConfig.notifyChange();
  });
}

bindSelect(els.colorMode, 'colorMode');
bindSelect(els.palette, 'palette');
bindRange(
  els.alphaSel,
  'alphaSelected',
  els.alphaSelVal,
  (v) => v / 100,
  (v) => v.toFixed(2)
);
bindRange(
  els.alphaOther,
  'alphaOther',
  els.alphaOtherVal,
  (v) => v / 100,
  (v) => v.toFixed(2)
);
bindRange(
  els.sat,
  'saturation',
  els.satVal,
  (v) => v,
  (v) => String(Math.round(v))
);
bindRange(
  els.light,
  'lightness',
  els.lightVal,
  (v) => v,
  (v) => String(Math.round(v))
);
bindRange(
  els.border,
  'borderWidth',
  els.borderVal,
  (v) => v / 10,
  (v) => v.toFixed(1)
);
bindCheckbox(els.fillTiles, 'fillTiles');
bindCheckbox(els.strokeTiles, 'strokeTiles');
bindCheckbox(els.onlySelSheet, 'onlySelSheet');
bindCheckbox(els.originGuide, 'originGuide');
bindCheckbox(els.bgGradient, 'bgGradient');

bindCheckbox(els.tileLabels, 'tileLabels');
bindCheckbox(els.edgelabels, 'edgeLabels');
bindCheckbox(els.depthLabels, 'depthLabels');
bindCheckbox(els.indexLabels, 'indexLabels');
bindCheckbox(els.labelsAllSheets, 'labelsAllSheets');
bindRange(
  els.labelSize,
  'labelSize',
  els.labelSizeVal,
  (v) => v,
  (v) => String(Math.round(v))
);

bindCheckbox(els.showSelGlow, 'showSelGlow');
bindCheckbox(els.showNeighborLinks, 'showNeighborLinks');
bindRange(
  els.glow,
  'glowStrength',
  els.glowVal,
  (v) => v,
  (v) => String(Math.round(v))
);

// ---- CA wiring ----
bindCheckbox(els.caOverlay, 'caOverlay');
els.caFamily.addEventListener('change', () => {
  if (ca) ca.setFamily(els.caFamily.value);
  updateFamilyVisibility();
  view.draw();
  if (expConfig) expConfig.notifyChange();
});
els.caLifeRule.addEventListener('change', () => {
  if (ca) ca.setLifeRule(els.caLifeRule.value);
  if (els.caLifePreset && els.caLifePreset.value !== els.caLifeRule.value) {
    els.caLifePreset.value = '';
  }
  if (expConfig) expConfig.notifyChange();
});
els.caLifePreset.addEventListener('change', () => {
  const v = els.caLifePreset.value;
  if (!v) return;
  els.caLifeRule.value = v;
  if (ca) ca.setLifeRule(v);
  if (expConfig) expConfig.notifyChange();
});
els.caNumStates.addEventListener('change', () => {
  const n = Math.max(2, Math.min(16, parseInt(els.caNumStates.value, 10) || 2));
  if (ca) ca.setNumStates(n);
  view.draw();
  updateCAStats();
  if (expConfig) expConfig.notifyChange();
});
els.caThreshold.addEventListener('input', () => {
  const t = parseInt(els.caThreshold.value, 10) || 1;
  els.caThresholdVal.textContent = String(t);
  if (ca) ca.setCyclicThreshold(t);
  if (expConfig) expConfig.notifyChange();
});
els.caDensity.addEventListener('input', () => {
  const d = (parseInt(els.caDensity.value, 10) || 0) / 100;
  els.caDensityVal.textContent = d.toFixed(2);
  if (expConfig) expConfig.notifyChange();
});
els.caSpeed.addEventListener('input', () => {
  caStepsPerSec = Math.max(1, parseInt(els.caSpeed.value, 10) || 1);
  els.caSpeedVal.textContent = String(caStepsPerSec);
  if (expConfig) expConfig.notifyChange();
});
els.caSeedShape.addEventListener('change', () => {
  if (expConfig) expConfig.notifyChange();
});
els.caPaintMode.addEventListener('change', () => {
  if (expConfig) expConfig.notifyChange();
});
els.caPlay.addEventListener('click', () => caPlayPause());
els.caStep.addEventListener('click', () => {
  if (!ca) return;
  caPlayPause(false);
  ca.step();
  ensureCAOverlayOn();
  view.draw();
  updateCAStats();
});
els.caReset.addEventListener('click', () => {
  if (!ca) return;
  caPlayPause(false);
  ca.clear();
  view.draw();
  updateCAStats();
});
els.caSeedPoint.addEventListener('click', () => {
  if (!ca) return;
  ca.seedPoint(currentTileIdx, 1);
  ensureCAOverlayOn();
  view.draw();
  updateCAStats();
});
els.caSeedRand.addEventListener('click', () => {
  if (!ca) return;
  const d = (parseInt(els.caDensity.value, 10) || 30) / 100;
  ca.randomize(d);
  ensureCAOverlayOn();
  view.draw();
  updateCAStats();
});
els.caSeedShapeApply.addEventListener('click', () => {
  if (!ca) return;
  const shape = els.caSeedShape.value;
  ca.seedShape(shape, currentTileIdx);
  ensureCAOverlayOn();
  view.draw();
  updateCAStats();
});
els.caClear.addEventListener('click', () => {
  if (!ca) return;
  ca.clear();
  view.draw();
  updateCAStats();
});

function ensureCAOverlayOn() {
  if (!els.caOverlay.checked) {
    els.caOverlay.checked = true;
    view.setOption('caOverlay', true);
  }
}

caStepsPerSec = parseInt(els.caSpeed.value, 10) || 8;
els.caSpeedVal.textContent = String(caStepsPerSec);
els.caDensityVal.textContent = ((parseInt(els.caDensity.value, 10) || 0) / 100).toFixed(2);
updateFamilyVisibility();

els.clearHist.addEventListener('click', () => {
  clearWalk(els.walk);
  if (lattice) appendWalkStep(els.walk, lattice.tiles[currentTileIdx], null, 'origin');
});

// Canvas interaction: click/tap to select or paint, drag to pan, wheel/pinch to zoom.
const activePointers = new Map();
let dragMoved = false;
let lastX = 0,
  lastY = 0;
let prevPinchDist = 0;
let prevMidX = 0,
  prevMidY = 0;

function getPinchMetrics() {
  const pts = [...activePointers.values()];
  const dx = pts[1].x - pts[0].x;
  const dy = pts[1].y - pts[0].y;
  return {
    dist: Math.hypot(dx, dy),
    midX: (pts[0].x + pts[1].x) / 2,
    midY: (pts[0].y + pts[1].y) / 2,
  };
}

canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch {
    /* ignore */
  }
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (activePointers.size === 1) {
    dragMoved = false;
    lastX = e.clientX;
    lastY = e.clientY;
  } else if (activePointers.size === 2) {
    dragMoved = true;
    const m = getPinchMetrics();
    prevPinchDist = m.dist;
    prevMidX = m.midX;
    prevMidY = m.midY;
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (!activePointers.has(e.pointerId)) return;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (activePointers.size === 1) {
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
    lastX = e.clientX;
    lastY = e.clientY;
    view.pan(dx, dy);
  } else if (activePointers.size === 2) {
    const m = getPinchMetrics();
    const dx = m.midX - prevMidX;
    const dy = m.midY - prevMidY;
    view.pan(dx, dy);
    if (prevPinchDist > 0 && m.dist > 0) {
      const [sx, sy] = view.eventToCanvas({ clientX: m.midX, clientY: m.midY });
      view.zoom(m.dist / prevPinchDist, sx, sy);
    }
    prevPinchDist = m.dist;
    prevMidX = m.midX;
    prevMidY = m.midY;
  }
});

function handlePointerEnd(e) {
  if (!activePointers.has(e.pointerId)) return;
  const wasSingleTap = e.type === 'pointerup' && activePointers.size === 1 && !dragMoved;
  activePointers.delete(e.pointerId);
  if (activePointers.size === 1) {
    const rem = [...activePointers.values()][0];
    lastX = rem.x;
    lastY = rem.y;
  }
  if (activePointers.size === 0 && dragMoved && expConfig) {
    expConfig.notifyChange();
  }
  if (wasSingleTap) {
    const [sx, sy] = view.eventToCanvas(e);
    const idx = view.pickTile(sx, sy);
    if (idx !== null) {
      if (els.caPaintMode.checked && ca) {
        ca.toggleCell(idx);
        ensureCAOverlayOn();
        view.draw();
        updateCAStats();
      } else {
        currentTileIdx = idx;
        view.select(idx);
        renderTileInfo(els.tileInfo, lattice.tiles[idx], lattice);
        appendWalkStep(els.walk, lattice.tiles[idx], null, 'click');
      }
    }
  }
}

canvas.addEventListener('pointerup', handlePointerEnd);
canvas.addEventListener('pointercancel', handlePointerEnd);

if (els.btnResetDefaults) {
  els.btnResetDefaults.addEventListener('click', () => {
    caPlayPause(false);
    if (expConfig) expConfig.resetDefaults({ push: true });
  });
}
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    const [sx, sy] = view.eventToCanvas(e);
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    view.zoom(factor, sx, sy);
    if (expConfig) expConfig.notifyChange();
  },
  { passive: false }
);

// Keyboard walking: 1..9 steps across edges of the currently selected tile.
window.addEventListener('keydown', (e) => {
  if (!lattice) return;
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

  if (e.key === ' ' || e.code === 'Space') {
    e.preventDefault();
    caPlayPause();
    return;
  }
  if (e.key === 'n' || e.key === 'N') {
    if (ca) {
      caPlayPause(false);
      ca.step();
      view.draw();
      updateCAStats();
    }
    return;
  }

  // Support 1..9 for up to 9-gons.
  const k = '123456789'.indexOf(e.key);
  if (k < 0) return;
  const t = lattice.tiles[currentTileIdx];
  if (k >= t.neighbors.length) return;
  if (t.activeEdges && !t.activeEdges[k]) {
    appendWalkStep(els.walk, t, k, 'inactive edge (pinwheel)');
    return;
  }
  const nIdx = t.neighbors[k];
  if (nIdx === null) {
    appendWalkStep(els.walk, t, k, 'no neighbor in lattice');
    return;
  }
  currentTileIdx = nIdx;
  view.select(nIdx);
  renderTileInfo(els.tileInfo, lattice.tiles[nIdx], lattice);
  appendWalkStep(els.walk, lattice.tiles[nIdx], k);
});

// ---- Config-centric schema, URL/favorites lifecycle ---------------------
const CONFIG_SCHEMA = {
  // Lattice construction (structural)
  polyType: {
    type: 'enum',
    options: [
      'pentagon',
      'triangle',
      'square',
      'hexagon',
      'heptagon',
      'octagon',
      'decagon',
      'dodecagon',
      'custom',
      'pinwheel',
      'sierpinski',
    ],
    default: 'pentagon',
    urlKey: 'poly',
    structural: true,
  },
  customN: { type: 'int', min: 3, max: 24, default: 7, urlKey: 'n', structural: true },
  sierpinskiDepth: { type: 'int', min: 1, max: 7, default: 4, urlKey: 'sdepth', structural: true },
  radius: { type: 'int', min: 0, max: 12, default: 3, urlKey: 'r', structural: true },
  pinwheelA: { type: 'float', min: 0.5, max: 6, precision: 2, default: 2, urlKey: 'pa', structural: true },
  pinwheelB: { type: 'float', min: 0.5, max: 6, precision: 2, default: 1, urlKey: 'pb', structural: true },
  pinwheelC: { type: 'float', min: 0.5, max: 6, precision: 2, default: 1, urlKey: 'pc', structural: true },
  pinwheelHypSheets: { type: 'bool', default: false, urlKey: 'phyp', structural: true },
  // CA rules, speed, init
  caOverlay: { type: 'bool', default: true, urlKey: 'cao' },
  caFamily: {
    type: 'enum',
    options: ['life', 'parity', 'cyclic', 'majority', 'threshold', 'diffusion', 'sheetflow', 'xor'],
    default: 'life',
    urlKey: 'caf',
  },
  caLifeRule: { type: 'string', default: 'B2/S23', urlKey: 'car' },
  caNumStates: { type: 'int', min: 2, max: 16, default: 2, urlKey: 'cas' },
  caThreshold: { type: 'int', min: 1, max: 5, default: 1, urlKey: 'cat' },
  caSpeed: { type: 'int', min: 1, max: 60, default: 8, urlKey: 'caspd' },
  caSeedShape: {
    type: 'enum',
    options: ['single', 'pair', 'triple', 'petal', 'all5', 'ring', 'line'],
    default: 'single',
    urlKey: 'cainit',
  },
  caDensity: { type: 'int', min: 0, max: 100, default: 30, urlKey: 'cadens' },
  caPaintMode: { type: 'bool', default: false, urlKey: 'capaint' },
  // Display & visuals
  colorMode: { type: 'enum', options: ['sheet', 'orient', 'depth', 'flat'], default: 'sheet', urlKey: 'cm' },
  palette: { type: 'enum', options: ['hsl', 'warm', 'cool', 'mono'], default: 'hsl', urlKey: 'pal' },
  alphaSel: { type: 'int', min: 0, max: 100, default: 92, urlKey: 'asel' },
  alphaOther: { type: 'int', min: 0, max: 100, default: 28, urlKey: 'aoth' },
  sat: { type: 'int', min: 0, max: 100, default: 60 },
  light: { type: 'int', min: 0, max: 100, default: 56 },
  border: { type: 'int', min: 0, max: 40, default: 13, urlKey: 'bw' },
  fillTiles: { type: 'bool', default: true, urlKey: 'fill' },
  strokeTiles: { type: 'bool', default: true, urlKey: 'stroke' },
  onlySelSheet: { type: 'bool', default: false, urlKey: 'onlysel' },
  originGuide: { type: 'bool', default: true, urlKey: 'orig' },
  bgGradient: { type: 'bool', default: true, urlKey: 'bg' },
  tileLabels: { type: 'bool', default: true, urlKey: 'tlbl' },
  edgeLabels: { type: 'bool', default: true, urlKey: 'elbl' },
  depthLabels: { type: 'bool', default: false, urlKey: 'dlbl' },
  indexLabels: { type: 'bool', default: false, urlKey: 'ilbl' },
  labelsAllSheets: { type: 'bool', default: false, urlKey: 'alllbl' },
  labelSize: { type: 'int', min: 6, max: 20, default: 10, urlKey: 'lsize' },
  showSelGlow: { type: 'bool', default: true, urlKey: 'sglow' },
  showNeighborLinks: { type: 'bool', default: true, urlKey: 'nlinks' },
  glow: { type: 'int', min: 0, max: 40, default: 14 },
  // Camera
  camera: { type: 'json', category: 'camera', default: null },
};

function readDomState() {
  return {
    polyType: els.polyType.value,
    customN: parseInt(els.customN.value, 10) || 7,
    sierpinskiDepth: parseInt(els.sierpinskiDepth.value, 10) || 4,
    radius: Number.isFinite(parseInt(els.radius.value, 10)) ? parseInt(els.radius.value, 10) : 3,
    pinwheelA: parseFloat(els.pinwheelA?.value) || 2,
    pinwheelB: parseFloat(els.pinwheelB?.value) || 1,
    pinwheelC: parseFloat(els.pinwheelC?.value) || 1,
    pinwheelHypSheets: Boolean(els.pinwheelHypSheets?.checked),
    caOverlay: els.caOverlay.checked,
    caFamily: els.caFamily.value,
    caLifeRule: els.caLifeRule.value,
    caNumStates: parseInt(els.caNumStates.value, 10) || 2,
    caThreshold: parseInt(els.caThreshold.value, 10) || 1,
    caSpeed: parseInt(els.caSpeed.value, 10) || 8,
    caSeedShape: els.caSeedShape.value,
    caDensity: parseInt(els.caDensity.value, 10) || 0,
    caPaintMode: els.caPaintMode.checked,
    colorMode: els.colorMode.value,
    palette: els.palette.value,
    alphaSel: parseInt(els.alphaSel.value, 10),
    alphaOther: parseInt(els.alphaOther.value, 10),
    sat: parseInt(els.sat.value, 10),
    light: parseInt(els.light.value, 10),
    border: parseInt(els.border.value, 10),
    fillTiles: els.fillTiles.checked,
    strokeTiles: els.strokeTiles.checked,
    onlySelSheet: els.onlySelSheet.checked,
    originGuide: els.originGuide.checked,
    bgGradient: els.bgGradient.checked,
    tileLabels: els.tileLabels.checked,
    edgeLabels: els.edgelabels.checked,
    depthLabels: els.depthLabels.checked,
    indexLabels: els.indexLabels.checked,
    labelsAllSheets: els.labelsAllSheets.checked,
    labelSize: parseInt(els.labelSize.value, 10),
    showSelGlow: els.showSelGlow.checked,
    showNeighborLinks: els.showNeighborLinks.checked,
    glow: parseInt(els.glow.value, 10),
    camera: {
      scale: Math.round(view.scale * 100) / 100,
      x: Math.round(view.offset.x * 10) / 10,
      y: Math.round(view.offset.y * 10) / 10,
    },
  };
}

function applyDomState(s, { structural }) {
  els.polyType.value = s.polyType;
  els.customN.value = String(s.customN);
  els.sierpinskiDepth.value = String(s.sierpinskiDepth);
  els.radius.value = String(s.radius);
  if (els.pinwheelA) els.pinwheelA.value = String(s.pinwheelA);
  if (els.pinwheelB) els.pinwheelB.value = String(s.pinwheelB);
  if (els.pinwheelC) els.pinwheelC.value = String(s.pinwheelC);
  if (els.pinwheelHypSheets) els.pinwheelHypSheets.checked = Boolean(s.pinwheelHypSheets);

  els.caOverlay.checked = Boolean(s.caOverlay);
  view.options.caOverlay = Boolean(s.caOverlay);
  els.caFamily.value = s.caFamily;
  els.caLifeRule.value = s.caLifeRule;
  if (els.caLifePreset) {
    const hasOpt = [...els.caLifePreset.options].some((o) => o.value === s.caLifeRule);
    els.caLifePreset.value = hasOpt ? s.caLifeRule : '';
  }
  els.caNumStates.value = String(s.caNumStates);
  els.caThreshold.value = String(s.caThreshold);
  els.caThresholdVal.textContent = String(s.caThreshold);
  els.caSpeed.value = String(s.caSpeed);
  caStepsPerSec = Math.max(1, s.caSpeed);
  els.caSpeedVal.textContent = String(caStepsPerSec);
  els.caSeedShape.value = s.caSeedShape;
  els.caDensity.value = String(s.caDensity);
  els.caDensityVal.textContent = (s.caDensity / 100).toFixed(2);
  els.caPaintMode.checked = Boolean(s.caPaintMode);

  els.colorMode.value = s.colorMode;
  view.options.colorMode = s.colorMode;
  els.palette.value = s.palette;
  view.options.palette = s.palette;
  els.alphaSel.value = String(s.alphaSel);
  els.alphaSelVal.textContent = (s.alphaSel / 100).toFixed(2);
  view.options.alphaSelected = s.alphaSel / 100;
  els.alphaOther.value = String(s.alphaOther);
  els.alphaOtherVal.textContent = (s.alphaOther / 100).toFixed(2);
  view.options.alphaOther = s.alphaOther / 100;
  els.sat.value = String(s.sat);
  els.satVal.textContent = String(s.sat);
  view.options.saturation = s.sat;
  els.light.value = String(s.light);
  els.lightVal.textContent = String(s.light);
  view.options.lightness = s.light;
  els.border.value = String(s.border);
  els.borderVal.textContent = (s.border / 10).toFixed(1);
  view.options.borderWidth = s.border / 10;
  els.fillTiles.checked = Boolean(s.fillTiles);
  view.options.fillTiles = Boolean(s.fillTiles);
  els.strokeTiles.checked = Boolean(s.strokeTiles);
  view.options.strokeTiles = Boolean(s.strokeTiles);
  els.onlySelSheet.checked = Boolean(s.onlySelSheet);
  view.options.onlySelSheet = Boolean(s.onlySelSheet);
  els.originGuide.checked = Boolean(s.originGuide);
  view.options.originGuide = Boolean(s.originGuide);
  els.bgGradient.checked = Boolean(s.bgGradient);
  view.options.bgGradient = Boolean(s.bgGradient);
  els.tileLabels.checked = Boolean(s.tileLabels);
  view.options.tileLabels = Boolean(s.tileLabels);
  els.edgelabels.checked = Boolean(s.edgeLabels);
  view.options.edgeLabels = Boolean(s.edgeLabels);
  els.depthLabels.checked = Boolean(s.depthLabels);
  view.options.depthLabels = Boolean(s.depthLabels);
  els.indexLabels.checked = Boolean(s.indexLabels);
  view.options.indexLabels = Boolean(s.indexLabels);
  els.labelsAllSheets.checked = Boolean(s.labelsAllSheets);
  view.options.labelsAllSheets = Boolean(s.labelsAllSheets);
  els.labelSize.value = String(s.labelSize);
  els.labelSizeVal.textContent = String(s.labelSize);
  view.options.labelSize = s.labelSize;
  els.showSelGlow.checked = Boolean(s.showSelGlow);
  view.options.showSelGlow = Boolean(s.showSelGlow);
  els.showNeighborLinks.checked = Boolean(s.showNeighborLinks);
  view.options.showNeighborLinks = Boolean(s.showNeighborLinks);
  els.glow.value = String(s.glow);
  els.glowVal.textContent = String(s.glow);
  view.options.glowStrength = s.glow;

  updateFamilyVisibility();

  if (structural || !lattice) {
    caPlayPause(false);
    rebuild();
  } else if (ca) {
    ca.setFamily(s.caFamily);
    ca.setLifeRule(s.caLifeRule);
    ca.setNumStates(s.caNumStates);
    ca.setCyclicThreshold(s.caThreshold);
    updateCAStats();
  }

  if (s.camera && typeof s.camera === 'object') {
    if (Number.isFinite(s.camera.scale)) view.scale = Math.max(1, Math.min(2000, s.camera.scale));
    if (Number.isFinite(s.camera.x)) view.offset.x = s.camera.x;
    if (Number.isFinite(s.camera.y)) view.offset.y = s.camera.y;
  }
  view.draw();
}

expConfig = createExperimentConfig({
  slug: 'pentagon',
  version: 1,
  schema: CONFIG_SCHEMA,
  getState: readDomState,
  applyState: applyDomState,
  isRunning: () => caPlaying,
  onVisibilityPause: () => caPlayPause(false),
  onVisibilityResume: () => caPlayPause(true),
  onLaunchFlags: ({ autoplay, warmup }) => {
    if (warmup > 0 && ca) {
      const steps = Math.min(warmup, 2000);
      for (let i = 0; i < steps; i++) ca.step();
      ensureCAOverlayOn();
      view.draw();
      updateCAStats();
    }
    if (autoplay === true) {
      ensureCAOverlayOn();
      caPlayPause(true);
    } else if (autoplay === false) {
      caPlayPause(false);
    }
  },
});

initDocs();

// Non-invasive automation/verification hook (used by Playwright harness)
window.__PENTAGON_LAB__ = {
  getState: () => ({ lattice, ca, currentTileIdx, options: view.options }),
  rebuild,
  stepCA: (k = 1) => {
    if (!ca) return;
    caPlayPause(false);
    for (let i = 0; i < k; i++) ca.step();
    ensureCAOverlayOn();
    view.draw();
    updateCAStats();
  },
  seedRandom: (density = 0.3, seed = 20250101) => {
    if (!ca) return;
    ca.randomize(density, seed);
    ensureCAOverlayOn();
    view.draw();
    updateCAStats();
  },
  setView: (opts = {}) => {
    Object.assign(view.options, opts);
    view.draw();
  },
};
