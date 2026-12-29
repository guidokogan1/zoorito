import { plotBounds } from "./land.js";

const STEP = 16;
const MARGIN = 16;
export const START = Object.freeze({ minC: -24, maxC: 43, minR: -36 });
export const MOST_CELLS = 40000;
export const SIDES_BY_BOUGHT = [[2000, 16], [240, 8], [0, 4]];

const down = (v) => Math.floor(v / STEP) * STEP;
const up = (v) => Math.ceil((v + 1) / STEP) * STEP - 1;

export const lotSide = (bought = 0) => SIDES_BY_BOUGHT.find(([from]) => bought >= from)[1];

export function reachFor(w, h, cells) {
  const b = plotBounds(w, h, cells);
  const [left, right, far] = [b.minC - MARGIN, b.maxC + MARGIN, b.minR - MARGIN];
  return {
    minC: left < START.minC ? down(left) : START.minC,
    maxC: right > START.maxC ? up(right) : START.maxC,
    minR: far < START.minR ? down(far) : START.minR,
    maxR: h - 1,
  };
}

const wider = (a, b) => ({ minC: Math.min(a.minC, b.minC), maxC: Math.max(a.maxC, b.maxC), minR: Math.min(a.minR, b.minR), maxR: b.maxR });
const same = (a, b) => ["minC", "maxC", "minR", "maxR"].every((side) => a?.[side] === b[side]);

export function spread(land, w, h, cells, bought) {
  if (!land?.endless) return false;
  const wanted = reachFor(w, h, cells);
  const reach = land.reach ? wider(land.reach, wanted) : wanted;
  const grew = !same(land.reach, reach);
  land.side = lotSide(bought);
  land.reach = reach;
  return grew;
}

export function forget(land) {
  if (!land?.endless) return;
  delete land.reach;
  delete land.side;
}

export const landLeft = (w, h, cells) => Math.max(0, MOST_CELLS - w * h - Object.keys(cells || {}).length);

const BLOCK = 8;
const ONE_IN = 4;
const GROVES = [["arbol", "arbol", "pino", "arbusto"], ["pino", "pino", "arbusto", "tronco"], ["piedra", "piedra", "arbusto", "tronco"]];

function chance(a, b, salt) {
  const wave = Math.sin(a * 127.1 + b * 311.7 + salt * 74.7) * 43758.5453;
  return wave - Math.floor(wave);
}

export function groveIn(block, row) {
  if (chance(block, row, 1) >= 1 / ONE_IN) return [];
  const kinds = GROVES[Math.floor(chance(block, row, 2) * GROVES.length)];
  const count = 4 + Math.floor(chance(block, row, 3) * 4);
  const spots = new Map();
  for (let i = 0; i < count; i++) {
    const c = block * BLOCK + Math.floor(chance(block, row, 10 + i) * BLOCK);
    const r = row * BLOCK + Math.floor(chance(block, row, 30 + i) * BLOCK);
    spots.set(c + "," + r, { t: kinds[i % kinds.length], c, r });
  }
  return [...spots.values()];
}

export function grovesOver({ minC, maxC, minR, maxR }) {
  const out = [];
  for (let b = Math.floor(minC / BLOCK); b <= Math.floor(maxC / BLOCK); b++)
    for (let q = Math.floor(minR / BLOCK); q <= Math.floor(maxR / BLOCK); q++)
      out.push(...groveIn(b, q).filter(({ c, r }) => c >= minC && c <= maxC && r >= minR && r <= maxR));
  return out;
}
