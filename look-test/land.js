import { TILE_M2 } from "./scale.js";

const key = (c, r) => `${c},${r}`;

export function owned(w, h, cells, c, r) {
  return (c >= 0 && c < w && r >= 0 && r < h) || !!cells?.[key(c, r)];
}

export function limits(w, h, land) {
  const extraW = Math.max(0, land.mw - w);
  return { minC: -Math.floor(extraW / 2), maxC: w + Math.ceil(extraW / 2) - 1,
    minR: h - land.mh, maxR: h - 1 };
}

export function canBuy(w, h, land, cells, c, r) {
  if (!land || owned(w, h, cells, c, r)) return false;
  const b = limits(w, h, land);
  return c >= b.minC && c <= b.maxC && r >= b.minR && r <= b.maxR &&
    [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => owned(w, h, cells, c + dc, r + dr));
}

export function plotCells(w, h, cells) {
  const out = [];
  for (let c = 0; c < w; c++) for (let r = 0; r < h; r++) out.push([c, r]);
  for (const k of Object.keys(cells || {})) {
    const [c, r] = k.split(',').map(Number);
    if (Number.isInteger(c) && Number.isInteger(r) && !(c >= 0 && c < w && r >= 0 && r < h)) out.push([c, r]);
  }
  return out;
}

export function outerCells(w, h, cells) {
  const out = new Map();
  for (const [c, r] of plotCells(w, h, cells))
    for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
      const x = c + dc, y = r + dr;
      if (!owned(w, h, cells, x, y)) out.set(key(x, y), [x, y]);
    }
  return [...out.values()];
}

export function entranceCells(w, h) {
  const left = Math.floor((w - 1) / 2), right = Math.ceil((w - 1) / 2);
  const out = [];
  for (let r = h + 1; r <= h + 45; r++) {
    out.push([left, r]);
    if (right !== left) out.push([right, r]);
  }
  return out;
}

export function plotBounds(w, h, cells) {
  let minC = 0, minR = 0, maxC = w - 1, maxR = h - 1;
  for (const [c, r] of plotCells(w, h, cells)) {
    minC = Math.min(minC, c); maxC = Math.max(maxC, c);
    minR = Math.min(minR, r); maxR = Math.max(maxR, r);
  }
  return { minC, minR, maxC, maxR };
}

export const LOT_SIDE = 12;
export const LAND_PRICE_M2 = 20 / 9 / TILE_M2;
export const LAND_RISE_M2 = 0.02 / 9 / TILE_M2;

export function lotPrice(m2, boughtM2 = 0) {
  const price = m2 * LAND_PRICE_M2 * (1 + LAND_RISE_M2 * (boughtM2 + m2 / 2));
  return Math.max(5, Math.round(price / 5) * 5);
}

const lotStart = (v, side) => Math.floor(v / side) * side;

export function lotAt(w, h, land, c, r, side = LOT_SIDE) {
  if (!land) return null;
  const b = limits(w, h, land);
  if (c < b.minC || c > b.maxC || r < b.minR || r > b.maxR) return null;
  const sc = lotStart(c, side), sr = lotStart(r, side);
  const c0 = Math.max(b.minC, sc), r0 = Math.max(b.minR, sr);
  const c1 = Math.min(b.maxC, sc + side - 1), r1 = Math.min(b.maxR, sr + side - 1);
  return { id: key(sc, sr), c0, r0, w: c1 - c0 + 1, h: r1 - r0 + 1 };
}

export function lotState(w, h, land, cells, lot) {
  const free = [];
  let open = false;
  for (let c = lot.c0; c < lot.c0 + lot.w; c++)
    for (let r = lot.r0; r < lot.r0 + lot.h; r++) {
      if (owned(w, h, cells, c, r)) continue;
      free.push([c, r]);
      if (!open && canBuy(w, h, land, cells, c, r)) open = true;
    }
  return { free, state: !free.length ? "owned" : open ? "buy" : "locked" };
}

export function lots(w, h, land, cells, side = LOT_SIDE) {
  if (!land) return [];
  const b = limits(w, h, land);
  const out = [];
  for (let c = lotStart(b.minC, side); c <= b.maxC; c += side)
    for (let r = lotStart(b.minR, side); r <= b.maxR; r += side) {
      const lot = lotAt(w, h, land, Math.max(c, b.minC), Math.max(r, b.minR), side);
      const status = lotState(w, h, land, cells, lot);
      if (status.state !== "owned") out.push({ ...lot, ...status });
    }
  return out;
}
