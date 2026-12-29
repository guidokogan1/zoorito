export const ISLAND_RADIUS = 11;
export const ISLAND_DEPTH = 15;
export const PEN_RADIUS = 2.4;
const PLANS = {
  pradera: { pens: [[-3.8, 9.4], [3.6, 5], [-3.4, 0.4], [3.8, -4.2], [-1.2, -9]], mark: [-6, 4.8] },
  zoo: { pens: [[-3.9, 8.8], [3.9, 7.6], [4.1, -0.6], [3.6, -8], [-3.8, -8.8]], mark: [-0.6, 0.2] },
  desierto: { pens: [[3.4, 9.4], [-2.6, 6.4], [-3.4, -0.4], [2.6, -3.8], [-0.6, -9.6]], mark: [4.6, 2.6] },
  sabana: { pens: [[4.4, 9.4], [-4.4, 6.4], [4.4, 1.6], [-4.2, -3.2], [3.2, -8.8]], mark: [-6.2, 1.6] },
  selva: { pens: [[-1.6, 9.6], [4.4, 5.6], [4.4, -1.8], [2.2, -7.8], [-4.4, -9]], mark: [-5.4, -2.6] },
  pantano: { pens: [[3.6, 8.8], [-2.9, 7.4], [-4.2, 0.6], [2.4, -2.4], [-2, -8.6]], mark: [5.7, 3.4] },
  polo: { pens: [[-3.6, 9.4], [2.8, 7.4], [4, 0.6], [-2.4, -2.2], [1.8, -8.8]], mark: [-5.6, 3.4] },
  jungla: { pens: [[-3.8, 9.4], [-3.8, 2.4], [3.2, 0.2], [3.8, -6.6], [-3, -9.2]], mark: [5.2, 7.8] },
  granzoo: { pens: [[-3.2, 9], [3.5, 8], [4.6, -0.8], [-4.6, -2.4], [0.4, -8.8]], mark: [0, 2.5] },
  noche: { pens: [[2.2, 9.8], [-3.4, 6.2], [-4.6, -0.6], [-2.8, -7.2], [3.8, -9]], mark: [4.5, 0.6] },
  refugio: { pens: [[-0.6, 10], [-4.6, 5], [-4.2, -2], [4.4, -2.8], [0, -8.8]], mark: [5.6, 3.2] },
};
export const WORLD_BIOMES = ["pradera", "zoo", "desierto", "sabana", "rio", "selva", "pantano", "polo", "jungla", "granzoo", "islas", "noche", "montana", "refugio"];
export const planFor = (biome) => PLANS[biome] || PLANS.pradera;
export const PEN_SPOTS = PLANS.pradera.pens;
export const LANDMARK_SPOT = PLANS.pradera.mark;
export const LANDMARK_CLEAR = 3.6;

export const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const SIGHT_SLOPE = 0.53;
const SIGHT_SIDE = 1.1;

export const hidesPen = (x, z, tall, { pens } = PLANS.pradera) =>
  pens.some(([px, pz]) => z > pz && Math.abs(px - x) < PEN_RADIUS + SIGHT_SIDE && (z - pz) * SIGHT_SLOPE < tall);

export function decorSpots(world, count = 7, clear = false, { tall = [], allowed = null, plan = PLANS.pradera } = {}) {
  const { pens, mark } = plan;
  const rand = seeded(world * 97 + 13);
  const spots = [];
  for (let tries = 0; spots.length < count && tries < 2400; tries++) {
    const angle = rand() * Math.PI * 2;
    const reach = 0.3 + rand() * 0.6;
    const x = Math.cos(angle) * ISLAND_RADIUS * reach;
    const z = Math.sin(angle) * ISLAND_DEPTH * reach;
    const nearPen = pens.some(([px, pz]) => Math.hypot(px - x, pz - z) < PEN_RADIUS + 1.3);
    const nearPath = pens.slice(1).some(([px, pz], i) => segmentDistance(x, z, pens[i], [px, pz]) < 0.9);
    const nearOther = spots.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < 2.2);
    const nearMark = clear && Math.hypot(mark[0] - x, mark[1] - z) < LANDMARK_CLEAR;
    const inSight = hidesPen(x, z, tall[spots.length] || 0, plan);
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

const PIN = { drop: PEN_RADIUS, stars: [0.8, 3.3], screen: 7.3, clear: 1.5 };
export function starSide({ pens }, i) {
  const [x, z] = pens[i];
  const y = z + PIN.drop;
  const crowding = (way) => {
    const [from, to] = PIN.stars.map((reach) => x + way * reach);
    if (Math.abs(to) > PIN.screen) return Infinity;
    const nearest = (px) => Math.min(Math.max(px, Math.min(from, to)), Math.max(from, to));
    const others = pens.filter((_, k) => k !== i).flatMap(([px, pz]) => [[px, pz], [px, pz + PIN.drop]]);
    return others.filter(([px, pz]) => Math.hypot(nearest(px) - px, y - pz) < PIN.clear).length;
  };
  return crowding(-1) < crowding(1) ? "left" : "right";
}
