/* ---------------------------------------------------------------------
   Calibration benchmark graphs for validating d_eff, d_w, and d_spec
   (Controls C1 & C2 from docs/critique.md and Suite S1 in research-agenda.md):
     - buildSierpinskiGasket(level): true undirected vertex-contact
       Sierpinski gasket graph SG_level with N = (3^(level+1) + 3) / 2
       vertices. Exact exponents:
         d_f = log(3)/log(2) ≈ 1.58496
         d_w = log(5)/log(2) ≈ 2.32193
         d_s = 2*log(3)/log(5) ≈ 1.36521
     - buildSquareTorus(L): periodic L x L 2D square torus (4-regular).
       Exact exponents: d_eff = 2, d_w = 2, d_s = 2.
     - buildSquarePatch(radius): finite L1-ball square grid of radius R.
   --------------------------------------------------------------------- */

/**
 * Build the undirected Sierpinski gasket graph SG_level.
 * Vertices are indexed by exact integer lattice coordinates in [0, 2^level]^2
 * on the triangular grid (u, v) with u + v <= 2^level.
 */
export function buildSierpinskiGasket(level = 5) {
  if (!Number.isInteger(level) || level < 0 || level > 10) {
    throw new Error(`buildSierpinskiGasket requires integer level in [0, 10], got ${level}`);
  }
  const S = 1 << level;
  let triangles = [
    [
      [0, 0],
      [S, 0],
      [0, S],
    ],
  ];

  for (let l = 0; l < level; l++) {
    const next = [];
    for (const [a, b, c] of triangles) {
      const ab = [(a[0] + b[0]) >> 1, (a[1] + b[1]) >> 1];
      const bc = [(b[0] + c[0]) >> 1, (b[1] + c[1]) >> 1];
      const ca = [(c[0] + a[0]) >> 1, (c[1] + a[1]) >> 1];
      next.push([a, ab, ca], [ab, b, bc], [ca, bc, c]);
    }
    triangles = next;
  }

  const index = new Map();
  const cells = [];
  const nbrs = [];
  const SQRT3_2 = Math.sqrt(3) / 2;

  const getVertex = (u, v) => {
    const key = `${u},${v}`;
    const existing = index.get(key);
    if (existing !== undefined) return existing;
    const id = cells.length;
    const x = (u + 0.5 * v) / S;
    const y = (v * SQRT3_2) / S;
    cells.push({ id, center: [u, v], chir: 0, sheet: 0, x, y });
    nbrs.push([]);
    index.set(key, id);
    return id;
  };

  const addEdge = (i, j) => {
    if (i === j) return;
    if (!nbrs[i].includes(j)) nbrs[i].push(j);
    if (!nbrs[j].includes(i)) nbrs[j].push(i);
  };

  for (const [a, b, c] of triangles) {
    const ia = getVertex(a[0], a[1]);
    const ib = getVertex(b[0], b[1]);
    const ic = getVertex(c[0], c[1]);
    addEdge(ia, ib);
    addEdge(ib, ic);
    addEdge(ic, ia);
  }

  // Use corner vertex (0, 0) as origin: from a corner, BFS shells obey the
  // exact self-similar volume law N(<= 2^k) = (3^(k+1) + 3)/2 for all k <= level.
  const originId = index.get('0,0') ?? 0;

  return {
    n: 3,
    mode: 'sierpinski-gasket',
    level,
    depth: S,
    tauMode: 'none',
    chiralActive: false,
    sheetModulus: 1,
    cells,
    nbrs,
    originId,
    N: cells.length,
    vertexLoopLength: 3,
    fiberOrder: 1,
  };
}

/**
 * Build a periodic L x L 2D square torus (4-regular, no boundary).
 */
export function buildSquareTorus(L = 32) {
  if (!Number.isInteger(L) || L < 3 || L > 512) {
    throw new Error(`buildSquareTorus requires integer L in [3, 512], got ${L}`);
  }
  const N = L * L;
  const cells = new Array(N);
  const nbrs = new Array(N);
  const idx = (x, y) => ((y + L) % L) * L + ((x + L) % L);

  for (let y = 0; y < L; y++) {
    for (let x = 0; x < L; x++) {
      const id = idx(x, y);
      cells[id] = { id, center: [x, y], chir: (x + y) & 1, sheet: 0, x, y };
      nbrs[id] = [idx(x + 1, y), idx(x - 1, y), idx(x, y + 1), idx(x, y - 1)];
    }
  }

  return {
    n: 4,
    mode: 'square-torus',
    L,
    depth: Math.floor(L / 2),
    tauMode: 'none',
    chiralActive: false,
    sheetModulus: 1,
    cells,
    nbrs,
    originId: 0,
    N,
    vertexLoopLength: 4,
    fiberOrder: 1,
  };
}

/**
 * Build a finite L1-ball square grid patch of BFS radius R.
 */
export function buildSquarePatch(radius = 8) {
  if (!Number.isInteger(radius) || radius < 0 || radius > 128) {
    throw new Error(`buildSquarePatch requires integer radius in [0, 128], got ${radius}`);
  }
  const index = new Map();
  const cells = [];
  const nbrs = [];

  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      if (Math.abs(x) + Math.abs(y) > radius) continue;
      const id = cells.length;
      index.set(`${x},${y}`, id);
      cells.push({ id, center: [x, y], chir: (x + y) & 1, sheet: 0, x, y });
      nbrs.push([]);
    }
  }

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const c of cells) {
    for (const [dx, dy] of dirs) {
      const nid = index.get(`${c.x + dx},${c.y + dy}`);
      if (nid !== undefined) nbrs[c.id].push(nid);
    }
  }

  return {
    n: 4,
    mode: 'square-patch',
    depth: radius,
    tauMode: 'none',
    chiralActive: false,
    sheetModulus: 1,
    cells,
    nbrs,
    originId: index.get('0,0'),
    N: cells.length,
    vertexLoopLength: 4,
    fiberOrder: 1,
  };
}
