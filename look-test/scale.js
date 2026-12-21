export const TILE_M = 6;
export const TILE_M2 = TILE_M * TILE_M;
export const WORLD_PER_TILE = 2;
export const AUTHORED_SCALE = 1;
export const FINE_GRID = 3;
export const PEN_MIN_SIDE = 2;
export const PEN_MAX_M2 = 2400;
export const LARGE_PEN_M2 = 1000;
export const CAMERA_ZOOM = Object.freeze({ min: 6, max: 40 });

export const m2Of = (tiles) => Math.round(tiles * TILE_M2);
export const tilesFor = (m2) => Math.ceil(m2 / TILE_M2 - 1e-9);
export const PEN_MAX_TILES = Math.floor(PEN_MAX_M2 / TILE_M2);

const pos = (c, r) => c + "," + r;
const parse = (k) => k.split(",").map(Number);

function blockKeys(map, k) {
  if (!map) return map;
  const out = {};
  for (const [cell, value] of Object.entries(map)) {
    const [c, r] = parse(cell);
    if (!Number.isInteger(c) || !Number.isInteger(r)) continue;
    for (let dc = 0; dc < k; dc++) for (let dr = 0; dr < k; dr++) out[pos(c * k + dc, r * k + dr)] = value;
  }
  return out;
}

const center = (k) => Math.floor(k / 2);

export function upscaleState(state, k = AUTHORED_SCALE) {
  if (k === 1) return state;
  const mid = center(k);
  const at = (item) => ({ ...item, c: item.c * k + mid, r: item.r * k + mid });
  const out = {
    ...state,
    encs: (state.encs || []).map((e) => {
      const pen = { ...e, c0: e.c0 * k, r0: e.r0 * k, w: e.w * k, h: e.h * k };
      if (e.gate && Number.isInteger(e.gate.i)) pen.gate = { ...e.gate, i: e.gate.i * k + mid };
      return pen;
    }),
    terr: blockKeys(state.terr, k) || {},
    paths: blockKeys(state.paths, k) || {},
    objs: (state.objs || []).map(at),
    deco: (state.deco || []).map(at),
  };
  if (state.landCells) out.landCells = blockKeys(state.landCells, k);
  if (state.outerRemoved) out.outerRemoved = blockKeys(state.outerRemoved, k);
  if (state.dung) out.dung = state.dung.map((d) => ({ ...d, x: d.x * k, z: d.z * k }));
  if (Number.isFinite(state.W)) out.W = state.W * k;
  if (Number.isFinite(state.H)) out.H = state.H * k;
  if (Number.isFinite(state.bought)) out.bought = state.bought * k * k;
  return out;
}

function blockMajority(map, k, skip) {
  if (!map) return map;
  const votes = {};
  for (const [cell, value] of Object.entries(map)) {
    const [c, r] = parse(cell);
    if (!Number.isInteger(c) || !Number.isInteger(r)) continue;
    const at = pos(Math.floor(c / k), Math.floor(r / k));
    if (skip && skip(...parse(at))) continue;
    const tally = (votes[at] ||= new Map());
    tally.set(value, (tally.get(value) || 0) + 1);
  }
  const out = {};
  for (const [at, tally] of Object.entries(votes)) out[at] = [...tally].sort((a, b) => b[1] - a[1])[0][0];
  return out;
}

export function downscaleState(state, k = FINE_GRID) {
  if (k === 1) return state;
  const edge = (v) => Math.round(v / k);
  const encs = (state.encs || []).map((e) => {
    const c0 = edge(e.c0), r0 = edge(e.r0);
    const pen = { ...e, c0, r0, w: Math.max(1, edge(e.c0 + e.w) - c0), h: Math.max(1, edge(e.r0 + e.h) - r0) };
    delete pen.gate;
    delete pen.gate2;
    return pen;
  });
  const inside = (c, r) => encs.some((e) => c >= e.c0 && c < e.c0 + e.w && r >= e.r0 && r < e.r0 + e.h);
  const penOf = (c, r) => encs.find((e) => c >= e.c0 && c < e.c0 + e.w && r >= e.r0 && r < e.r0 + e.h);
  const placeAll = (items, home) => {
    const taken = new Set();
    const out = [];
    for (const item of items || []) {
      let c = Math.floor(item.c / k), r = Math.floor(item.r / k);
      const pen = home(item, c, r);
      const cells = [[c, r]];
      if (pen) for (let dc = 0; dc < pen.w; dc++) for (let dr = 0; dr < pen.h; dr++) cells.push([pen.c0 + dc, pen.r0 + dr]);
      const spot = cells.find(([a, b]) => !taken.has(pos(a, b)) && (!pen || penOf(a, b) === pen));
      if (!spot) continue;
      taken.add(pos(...spot));
      out.push({ ...item, c: spot[0], r: spot[1] });
    }
    return out;
  };
  const out = {
    ...state,
    encs,
    terr: blockMajority(state.terr, k) || {},
    paths: blockMajority(state.paths, k, inside) || {},
    objs: placeAll(state.objs, (o) => {
      const fine = (state.encs || []).find((e) => o.c >= e.c0 && o.c < e.c0 + e.w && o.r >= e.r0 && o.r < e.r0 + e.h);
      return fine && encs.find((e) => e.id === fine.id);
    }),
    deco: placeAll(state.deco, () => null),
  };
  if (state.landCells) out.landCells = blockMajority(state.landCells, k);
  if (state.outerRemoved) out.outerRemoved = blockMajority(state.outerRemoved, k);
  if (state.dung) out.dung = state.dung.map((d) => ({ ...d, x: d.x / k, z: d.z / k }));
  if (Number.isFinite(state.W)) out.W = Math.ceil(state.W / k);
  if (Number.isFinite(state.H)) out.H = Math.ceil(state.H / k);
  if (Number.isFinite(state.bought)) out.bought = Math.round(state.bought / (k * k));
  return out;
}
