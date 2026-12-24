const SIDES = [[0, 1], [1, 0], [-1, 0], [0, -1]];
const ON_THE_LINE = 0.5;
const INSIDE = 0.33;

const turnFrom = ([a, b]) => Math.atan2(-a, -b);
const backOf = (rot) => [Math.round(-Math.sin(rot)), Math.round(-Math.cos(rot))];
const same = ([a, b], [c, d]) => a === c && b === d;

export const benchSides = (spot, { isPath }) => SIDES.filter(([a, b]) => !isPath(spot.c + a, spot.r + b));

export function benchPose(spot, ground) {
  const sides = benchSides(spot, ground);
  const chosen = Number.isFinite(spot.rot) ? backOf(spot.rot) : null;
  if (!sides.length) return { shift: [0, 0], angle: chosen ? spot.rot : 0 };
  const cost = ([a, b]) => (ground.isTaken(spot.c + a, spot.r + b) ? 2 : 0) + (ground.isOutside(spot.c + a, spot.r + b) ? 1 : 0);
  const best = sides.find((side) => chosen && same(side, chosen)) || [...sides].sort((p, q) => cost(p) - cost(q))[0];
  const reach = ground.isTaken(spot.c + best[0], spot.r + best[1]) ? INSIDE : ON_THE_LINE;
  return { shift: [best[0] * reach, best[1] * reach], angle: turnFrom(best) };
}

export function turnBench(spot, ground) {
  const sides = benchSides(spot, ground);
  const now = benchPose(spot, ground).angle;
  if (!sides.length) return (now + Math.PI / 2) % (Math.PI * 2);
  const at = sides.findIndex((side) => same(side, backOf(now)));
  return turnFrom(sides[(at + 1) % sides.length]);
}
