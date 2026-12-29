import { PEN_RADIUS, segmentDistance } from "./island-layout.js";

export const TAU = Math.PI * 2;
export const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));
export const ease = (from, to, v) => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};
export const ripple = (x, z) => Math.sin(x * 1.1 + z * 0.7) * 0.5 + Math.sin(x * 2.3 - z * 1.9 + 1.7) * 0.3 + Math.sin(z * 3.1 + x * 0.6 + 4.2) * 0.2;
export const color = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
export function layered(base, ...layers) {
  let [r, g, b] = base;
  for (const [tone, share] of layers) {
    if (share <= 0) continue;
    r += (tone[0] - r) * share;
    g += (tone[1] - g) * share;
    b += (tone[2] - b) * share;
  }
  return [r, g, b];
}
export const chance = (x, z, salt = 0) => {
  const v = Math.sin(x * 127.1 + z * 311.7 + salt * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
export const swirl = (a, turns, start = 0) => Math.sin(a * turns + start);
export const bump = (a, at, width) => Math.exp(-((((a - at + Math.PI * 3) % TAU) - Math.PI) ** 2) / width);

const seeds = new Map();
function seedOf(i, j, jitter) {
  const key = (i + 512) * 4096 + (j + 512) * 4 + (jitter > 0.7 ? 1 : 0);
  let seed = seeds.get(key);
  if (!seed) seeds.set(key, (seed = [i + 0.5 + (chance(i, j) - 0.5) * jitter, j + 0.5 + (chance(i, j, 3) - 0.5) * jitter, [i, j]]));
  return seed;
}

export function cells(x, z, size, jitter = 0.8) {
  const u = x / size;
  const v = z / size;
  const cx = Math.floor(u);
  const cz = Math.floor(v);
  let near = Infinity;
  let next = Infinity;
  let home = null;
  for (let i = cx - 1; i <= cx + 1; i++)
    for (let j = cz - 1; j <= cz + 1; j++) {
      const seed = seedOf(i, j, jitter);
      const away = (seed[0] - u) ** 2 + (seed[1] - v) ** 2;
      if (away < near) [next, near, home] = [near, away, seed[2]];
      else if (away < next) next = away;
    }
  near = Math.sqrt(near) * size;
  return { near, seam: Math.sqrt(next) * size - near, home };
}

export function penGap({ pens }, x, z) {
  let near = Infinity;
  for (const pen of pens) near = Math.min(near, (pen[0] - x) ** 2 + (pen[1] - z) ** 2);
  return Math.sqrt(near) - PEN_RADIUS;
}
export function pathGap({ pens }, x, z) {
  let near = Infinity;
  for (let i = 1; i < pens.length; i++) near = Math.min(near, segmentDistance(x, z, pens[i - 1], pens[i]));
  return near;
}
export const markGap = ({ mark: [mx, mz] }, x, z) => Math.hypot(mx - x, mz - z);
export const busy = (plan, x, z) => Math.min(penGap(plan, x, z), pathGap(plan, x, z) - 0.5, markGap(plan, x, z) - 1.9);
export function curveThrough(knots, count) {
  const last = knots.length - 1;
  const at = (i) => knots[clamp(i, 0, last)];
  const bend = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
  return Array.from({ length: count + 1 }, (_, n) => {
    const along = (n / count) * last;
    const i = Math.min(last - 1, Math.floor(along));
    return [0, 1].map((axis) => bend(at(i - 1)[axis], at(i)[axis], at(i + 1)[axis], at(i + 2)[axis], along - i));
  });
}
