export const ISLAND_RADIUS = 11;
export const ISLAND_DEPTH = 15;
export const PEN_RADIUS = 2.4;
export const PEN_SPOTS = [
  [-3.8, 9.4],
  [3.6, 5.0],
  [-3.4, 0.4],
  [3.8, -4.2],
  [-1.2, -9.0],
];

export const LANDMARK_SPOT = [-6.0, 4.8];
export const LANDMARK_CLEAR = 3.6;

export const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const SIGHT_SLOPE = 0.53;
const SIGHT_SIDE = 1.1;

export const hidesPen = (x, z, tall) =>
  PEN_SPOTS.some(([px, pz]) => z > pz && Math.abs(px - x) < PEN_RADIUS + SIGHT_SIDE && (z - pz) * SIGHT_SLOPE < tall);

export function decorSpots(world, count = 7, clear = false, { tall = [], allowed = null } = {}) {
  const rand = seeded(world * 97 + 13);
  const spots = [];
  for (let tries = 0; spots.length < count && tries < 2400; tries++) {
    const angle = rand() * Math.PI * 2;
    const reach = 0.3 + rand() * 0.6;
    const x = Math.cos(angle) * ISLAND_RADIUS * reach;
    const z = Math.sin(angle) * ISLAND_DEPTH * reach;
    const nearPen = PEN_SPOTS.some(([px, pz]) => Math.hypot(px - x, pz - z) < PEN_RADIUS + 1.3);
    const nearPath = PEN_SPOTS.slice(1).some(([px, pz], i) => segmentDistance(x, z, PEN_SPOTS[i], [px, pz]) < 0.9);
    const nearOther = spots.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < 2.2);
    const nearMark = clear && Math.hypot(LANDMARK_SPOT[0] - x, LANDMARK_SPOT[1] - z) < LANDMARK_CLEAR;
    const inSight = hidesPen(x, z, tall[spots.length] || 0);
    if (!nearPen && !nearPath && !nearOther && !nearMark && !inSight && (!allowed || allowed(x, z))) spots.push([x, z]);
  }
  return spots;
}

export function segmentDistance(x, z, [ax, az], [bx, bz]) {
  const dx = bx - ax;
  const dz = bz - az;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(ax + dx * t - x, az + dz * t - z);
}
