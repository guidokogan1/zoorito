const HALF = 1;
const SUMMIT = 0.34;
const HILLOCK = 0.48;
const SHELF = 0.66;
const FLARE = 0.36;
const RUN = 0.52;
const WALL_FOOT = 0.78;
const WALL_RUN = 0.3;
const SIDES = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] };

const ease = (t) => t * t * (3 - 2 * t);

const pick = (x, z, salt) => {
  const n = Math.sin(x * 127.1 + z * 311.7 + salt * 74.7) * 43758.5453;
  return n - Math.floor(n) - 0.5;
};
export const drift = (x, z, salt, size = 0.55) => {
  const [u, v] = [x / size, z / size];
  const [i, j] = [Math.floor(u), Math.floor(v)];
  const [s, t] = [u - i, v - j].map((n) => n * n * (3 - 2 * n));
  const row = (k) => pick(i, k, salt) * (1 - s) + pick(i + 1, k, salt) * s;
  return row(j) * (1 - t) + row(j + 1) * t;
};

export function stepsAt(px, pz, { heightAt, isShelf = () => false }) {
  const [c0, r0] = [Math.round(px / 2), Math.round(pz / 2)];
  const near = [];
  let top = 0;
  for (let c = c0 - 1; c <= c0 + 1; c++)
    for (let r = r0 - 1; r <= r0 + 1; r++) {
      const height = heightAt(c, r);
      if (!height) continue;
      top = Math.max(top, height);
      const beside = {};
      for (const [side, [a, b]] of Object.entries(SIDES)) beside[side] = heightAt(c + a, r + b);
      near.push({ dx: px - c * 2, dz: pz - r * 2, height, beside, summit: isShelf(c, r) ? SHELF : height === 1 ? HILLOCK : SUMMIT });
    }
  let steps = 0;
  for (let level = 1; level <= top; level++) {
    let best = 0;
    for (const { dx, dz, height, beside, summit } of near) {
      if (height < level) continue;
      const beyond = (far, neighbour) => {
        if (neighbour === null) return Math.max(0, far - (WALL_FOOT - WALL_RUN)) / WALL_RUN;
        const reach = neighbour >= level ? HALF : summit + FLARE * (height - level);
        return Math.max(0, far - reach) / RUN;
      };
      const out = Math.hypot(beyond(Math.abs(dx), dx > 0 ? beside.east : beside.west), beyond(Math.abs(dz), dz > 0 ? beside.south : beside.north));
      best = Math.max(best, 1 - out);
    }
    if (best > 0) steps += level === top ? ease(best) : best;
  }
  return steps;
}

const LEDGES = [
  { from: 0.02, tall: 1.3 },
  { from: 0.4, tall: 0.95 },
  { from: 0.95, tall: 0.8 },
];
const LEDGE_RUN = 0.2;
const LOOK = 2;

const BLEND = 5;

const depthIn = (px, pz, inside) => {
  const [c0, r0] = [Math.round(px), Math.round(pz)];
  if (!inside(c0, r0)) return 0;
  let crowd = Math.exp(-LOOK * BLEND);
  for (let c = c0 - LOOK; c <= c0 + LOOK; c++)
    for (let r = r0 - LOOK; r <= r0 + LOOK; r++)
      if (!inside(c, r)) crowd += Math.exp(-BLEND * Math.hypot(Math.max(0, Math.abs(px - c) - 0.5), Math.max(0, Math.abs(pz - r) - 0.5)));
  return Math.max(0, -Math.log(crowd) / BLEND);
};

export function mesaAt(px, pz, inside) {
  const depth = depthIn(px, pz, inside);
  if (!depth) return 0;
  const worn = depth - Math.min(1, depth * 4) * (0.12 + drift(px, pz, 21, 0.9) * 0.24 + drift(px, pz, 22, 0.32) * 0.12);
  const lift = 1 + drift(px, pz, 23, 2.6) * 0.45;
  return LEDGES.reduce((sum, { from, tall }) => sum + ease(Math.min(1, Math.max(0, (worn - from) / LEDGE_RUN))) * tall, 0) * lift;
}
