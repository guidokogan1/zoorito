export const ISLAND_RADIUS = 11;
export const ISLAND_DEPTH = 15;
export const PEN_RADIUS = 2.4;
const PLANS = {
  pradera: { pens: [[-3.8, 9.4], [3.6, 5], [-3.4, 0.4], [3.8, -4.2], [-1.2, -9]], mark: [-6, 4.8] },
  zoo: { pens: [[-3.8, 9.1], [3.9, 8.7], [4.1, -0.2], [3.6, -9.1], [-3.8, -9.4]], mark: [-0.6, 0.2] },
  desierto: { pens: [[3.7, 9.5], [-1.7, 6.2], [-4.5, -0.5], [2.6, -3.7], [-0.5, -9.6]], mark: [4.6, 2.6] },
  sabana: { pens: [[4.4, 10], [-4.4, 6.4], [4.3, 1.1], [-4.3, -3.3], [3.2, -8.9]], mark: [-6.2, 1.6] },
  selva: { pens: [[-1.7, 9.6], [4.4, 6.5], [4.6, -2.4], [1.8, -8.1], [-4.5, -9]], mark: [-6, -1.4] },
  pantano: { pens: [[3.6, 8.8], [-3, 8.4], [-4.5, -0.5], [2.4, -2.4], [-1.7, -8.5]], mark: [5.7, 3.4] },
  polo: { pens: [[-4, 9.7], [1.8, 7.2], [4.6, 0.5], [-2.3, -2.2], [1.9, -8.8]], mark: [-5.7, 3.4] },
  jungla: { pens: [[-3.7, 10.1], [-4.4, 1.2], [2, 0.2], [4.7, -6.7], [-2.9, -9.2]], mark: [5.1, 7.8] },
  granzoo: { pens: [[-3.2, 9], [3.4, 8.1], [4.6, -0.9], [-4.6, -2.3], [0.4, -8.9]], mark: [0, 2.5] },
  noche: { pens: [[2.3, 9.9], [-3.5, 7.2], [-4.6, -1.7], [-1.8, -7.4], [4.3, -9.3]], mark: [4.6, 0.6] },
  refugio: { pens: [[0.1, 10.1], [-4.6, 5.9], [-4.3, -3], [4.5, -3.3], [0, -8.8]], mark: [5.6, 3.2] },
  huerta: { pens: [[3.4, 8.4], [-3.4, 4.2], [3.9, -1.6], [-4.4, -4.6], [1.6, -9.9]], mark: [-5.4, 9] },
};
export const WORLD_BIOMES = ["pradera", "zoo", "desierto", "sabana", "rio", "selva", "pantano", "polo", "jungla", "granzoo", "islas", "noche", "montana", "refugio", "huerta"];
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

const STARS = { reach: 2.05, half: 1.25, left: 0.05 };
const shared = (a, b, room) => Math.max(0, room - Math.abs(a - b));
function crowding({ pens, mark }, sides) {
  const stars = pens.map(([x, z], i) => [x + (sides[i] === "left" ? -STARS.reach : STARS.reach), z]);
  const behind = (z, other, far) => other - z > 1.8 && other - z < far;
  return stars.reduce((sum, [x, z], i) => {
    const pets = pens.reduce((all, [px, pz]) => all + (behind(z, pz, 8.2) ? shared(x, px, STARS.half + 1.9) : 0), 0);
    const pins = pens.reduce((all, [px, pz], k) => all + (k !== i && Math.abs(pz - z) < 2.2 ? shared(x, px, STARS.half + 1) : 0), 0);
    const rows = stars.reduce((all, [px, pz], k) => all + (k > i && Math.abs(pz - z) < 1.6 ? shared(x, px, STARS.half * 2 + 0.3) : 0), 0);
    const icon = behind(z, mark[1], 7) ? shared(x, mark[0], STARS.half + 1.5) * 0.5 : 0;
    return sum + pets * 2 + pins * 2 + rows * 2 + icon + (sides[i] === "left" ? STARS.left : 0);
  }, 0);
}

export function starSides(plan) {
  const choices = Array.from({ length: 2 ** plan.pens.length }, (_, n) => plan.pens.map((_, i) => ((n >> i) & 1 ? "left" : "right")));
  return choices.reduce((best, sides) => (crowding(plan, sides) < crowding(plan, best) ? sides : best));
}
