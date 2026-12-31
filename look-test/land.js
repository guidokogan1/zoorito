
const key = (c, r) => `${c},${r}`;

export function owned(w, h, cells, c, r) {
  return (c >= 0 && c < w && r >= 0 && r < h) || !!cells?.[key(c, r)];
}

export function limits(w, h, land) {
  if (land.reach) return land.reach;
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

export function coversGate({ c0, r0, w, h }, W, H) {
  const row = H - 1;
  return r0 <= row && r0 + h > row && [Math.floor((W - 1) / 2), Math.ceil((W - 1) / 2)].some((c) => c >= c0 && c < c0 + w);
}

export function thresholdCells(w, h) {
  const out = [];
  for (let c = Math.ceil((w - 1) / 2 - 1); c <= (w - 1) / 2 + 1; c++) out.push([c, h]);
  return out;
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

export const LOT_SIDE = 4;
export const LAND_PRICE_M2 = 20 / 36;
export const LAND_RISE_M2 = 0.02 / 36;
export const LAND_RISE_ENDS_M2 = 3120 * 36;

export function lotPrice(m2, boughtM2 = 0) {
  const rising = Math.max(0, Math.min(m2, LAND_RISE_ENDS_M2 - boughtM2));
  const price = rising * LAND_PRICE_M2 * (1 + LAND_RISE_M2 * (boughtM2 + rising / 2)) + (m2 - rising) * LAND_PRICE_M2 * (1 + LAND_RISE_M2 * LAND_RISE_ENDS_M2);
  return Math.max(5, Math.round(price / 5) * 5);
}

export const LOT_MIN_SIDE = 2;
const gridStart = (v, side) => Math.floor(v / side) * side;

function lotSpan(v, min, max, side) {
  const start = gridStart(v, side), last = gridStart(max, side);
  const joined = last > gridStart(min, side) && max - last + 1 < LOT_MIN_SIDE;
  if (joined && start >= last - side) return { id: last - side, from: Math.max(min, last - side), to: max };
  return { id: start, from: Math.max(min, start), to: Math.min(max, start + side - 1) };
}

export function lotAt(w, h, land, c, r, side = land?.side || LOT_SIDE) {
  if (!land) return null;
  const b = limits(w, h, land);
  if (c < b.minC || c > b.maxC || r < b.minR || r > b.maxR) return null;
  const col = lotSpan(c, b.minC, b.maxC, side), row = lotSpan(r, b.minR, b.maxR, side);
  return { id: key(col.id, row.id), c0: col.from, r0: row.from, w: col.to - col.from + 1, h: row.to - row.from + 1 };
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

export function lots(w, h, land, cells, side = land?.side || LOT_SIDE) {
  if (!land) return [];
  const b = limits(w, h, land);
  const out = [];
  for (let c = b.minC; c <= b.maxC; c = lotSpan(c, b.minC, b.maxC, side).to + 1)
    for (let r = b.minR; r <= b.maxR; r = lotSpan(r, b.minR, b.maxR, side).to + 1) {
      const lot = lotAt(w, h, land, c, r, side);
      const status = lotState(w, h, land, cells, lot);
      if (status.state !== "owned") out.push({ ...lot, ...status });
    }
  return out;
}

export const fitsRect = (...args) => !!rectNear(...args);

export function rectNear(cells, isFree, tiles, side = LOT_MIN_SIDE, [nc, nr] = [0, 0]) {
  const tall = new Map();
  for (const [c, r] of [...cells].sort((one, two) => one[1] - two[1])) {
    if (!isFree(c, r)) continue;
    tall.set(key(c, r), (tall.get(key(c, r - 1)) || 0) + 1);
  }
  let best = null;
  let least = Infinity;
  for (const [c, r] of cells) {
    let height = tall.get(key(c, r)) || 0;
    for (let w = 1; height >= side; w++) {
      const h = Math.max(side, Math.ceil(tiles / w));
      if (w >= side && h <= height) {
        const away = Math.hypot(c + (w - 1) / 2 - nc, r - (h - 1) / 2 - nr) + Math.abs(w - h) + (w * h - tiles) * 0.5;
        if (away < least) [least, best] = [away, { c0: c, r0: r - h + 1, w, h }];
      }
      height = Math.min(height, tall.get(key(c + w, r)) || 0);
    }
  }
  return best;
}
