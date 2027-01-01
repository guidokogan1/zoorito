const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const key = (c, r) => c + "," + r;
const touches = ({ c0, r0, w, h }, c, r) => SIDES.some(([a, b]) => c + a >= c0 && c + a < c0 + w && r + b >= r0 && r + b < r0 + h);

export const REGROWS = 26;
export const ABREAST = 1.6;
export const FIRST_BEHIND = 2.1;
export const PARADE_LENGTH = 14;

export function spread(starts, open) {
  const seen = new Map(starts.filter((cell) => open(...cell)).map((cell) => [key(...cell), cell]));
  const queue = [...seen.values()];
  for (const [c, r] of queue)
    for (const [a, b] of SIDES) {
      const next = [c + a, r + b];
      if (seen.has(key(...next)) || !open(...next)) continue;
      seen.set(key(...next), next);
      queue.push(next);
    }
  return queue;
}

const gapTo = ({ c0, r0, w, h }, [c, r]) => Math.max(c0 - c, c - (c0 + w - 1), 0) + Math.max(r0 - r, r - (r0 + h - 1), 0);

const besideCell = ([c, r], isRoad) => SIDES.map(([a, b]) => [c + a, r + b]).filter((cell) => isRoad(...cell));

export function nearestPen(from, pens, isRoad) {
  const way = spread(besideCell(from, isRoad), isRoad);
  const reached = way.flatMap(([c, r]) => pens.filter((pen) => touches(pen, c, r)));
  return reached.find((pen) => gapTo(pen, from) === 1) || reached[0] || null;
}

export function standSpots(pen, pens, { isRoad, free, roads }) {
  const spots = new Map();
  for (const [c, r] of roads)
    for (const [a, b] of SIDES) {
      const at = [c + a, r + b];
      if (!spots.has(key(...at)) && free(...at) && nearestPen(at, pens, isRoad) === pen) spots.set(key(...at), at);
    }
  const middle = [pen.c0 + (pen.w - 1) / 2, pen.r0 + (pen.h - 1) / 2];
  const far = ([c, r]) => Math.abs(c - middle[0]) + Math.abs(r - middle[1]);
  return [...spots.values()].sort((p, q) => far(p) - far(q));
}

export function rimOf(patch, inside) {
  const held = new Set(patch.map((cell) => key(...cell)));
  const rim = new Map();
  for (const [c, r] of patch)
    for (const [a, b] of SIDES) {
      const at = [c + a, r + b];
      if (!held.has(key(...at)) && inside(...at)) rim.set(key(...at), at);
    }
  return [...rim.values()];
}

export function gapsIn(rim, doors, open) {
  const reached = new Set(spread(doors, open).map((cell) => key(...cell)));
  return rim.filter((cell) => reached.has(key(...cell)));
}

export function around([x, z], [a, b], i, count, far) {
  const facing = Math.atan2(a - x, b - z);
  const turn = facing + (i - (count - 1) / 2) * 0.85;
  return [x + Math.sin(turn) * far, z + Math.cos(turn) * far];
}

export function behind(trail, back) {
  let left = back;
  for (let i = trail.length - 1; i > 0; i--) {
    const [[x, z], [px, pz]] = [trail[i], trail[i - 1]];
    const step = Math.hypot(x - px, z - pz);
    if (step >= left) return [x + ((px - x) * left) / (step || 1), z + ((pz - z) * left) / (step || 1)];
    left -= step;
  }
  return trail[0] || null;
}

export function keeperCell(patch, open) {
  if (!patch.length) return null;
  const held = new Set(patch.map(String));
  const middle = patch.reduce(([c, r], [a, b]) => [c + a / patch.length, r + b / patch.length], [0, 0]);
  const near = patch.flatMap(([c, r]) => [-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => [c + a, r + b])));
  const corner = ([c, r]) => Math.abs(c - middle[0]) + Math.abs(r - middle[1]);
  return near.filter((cell) => !held.has(String(cell)) && open(...cell)).sort((a, b) => corner(b) - corner(a))[0] || null;
}
