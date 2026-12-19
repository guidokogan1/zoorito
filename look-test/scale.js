export const TILE_M = 2;
export const TILE_M2 = TILE_M * TILE_M;
export const AUTHORED_SCALE = 3;
export const PEN_MIN_SIDE = 3;
export const PEN_MAX_M2 = 2400;
export const CAMERA_SPAN_M = Object.freeze({ min: 15, max: 120 });

export const m2Of = (tiles) => Math.round(tiles * TILE_M2);
export const tilesFor = (m2) => Math.ceil(m2 / TILE_M2 - 1e-9);
export const PEN_MAX_TILES = Math.floor(PEN_MAX_M2 / TILE_M2);
export const perAuthoredTile = (price) => price / (AUTHORED_SCALE * AUTHORED_SCALE);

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

export function upscaleLevel(level, k = AUTHORED_SCALE) {
  const scaled = { ...level, W: level.W * k, H: level.H * k };
  if (level.land) scaled.land = { ...level.land, mw: level.land.mw * k, mh: level.land.mh * k };
  const startScale = level.startScale ?? k;
  if (level.start) scaled.start = (s) => {
    level.start(s);
    Object.assign(s, upscaleState(s, startScale));
  };
  return scaled;
}
