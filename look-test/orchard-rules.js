const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const key = (c, r) => c + "," + r;
const touches = ({ c0, r0, w, h }, c, r) => SIDES.some(([a, b]) => c + a >= c0 && c + a < c0 + w && r + b >= r0 && r + b < r0 + h);

export const REGROWS = 26;
export const ABREAST = 1.15;
export const FIRST_BEHIND = 1.9;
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

export const nearestPen = (starts, pens, isRoad) => spread(starts, isRoad).map(([c, r]) => pens.find((pen) => touches(pen, c, r))).find(Boolean) || null;

export const besideCell = ([c, r], isRoad) => SIDES.map(([a, b]) => [c + a, r + b]).filter((cell) => isRoad(...cell));

export function standSpots(pen, pens, { isRoad, free, roads }) {
  const spots = new Map();
  for (const [c, r] of roads)
    for (const [a, b] of SIDES) {
      const at = [c + a, r + b];
      if (!spots.has(key(...at)) && free(...at) && nearestPen(besideCell(at, isRoad), pens, isRoad) === pen) spots.set(key(...at), at);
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
