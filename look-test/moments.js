export const MOMENT_MS = 5200;

const inside = (pen, c, r) => c >= pen.c0 && c < pen.c0 + pen.w && r >= pen.r0 && r < pen.r0 + pen.h;
const cellsOf = (pen) => Array.from({ length: pen.w * pen.h }, (_, i) => [pen.c0 + (i % pen.w), pen.r0 + Math.floor(i / pen.w)]);
const gap = ([a, b], [c, d]) => Math.hypot(a - c, b - d);
const AROUND = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export const edgeSpots = (pen, wanted) =>
  cellsOf(pen).flatMap(([c, r]) => {
    const face = AROUND.map(([a, b]) => [c + a, r + b]).find(([a, b]) => !inside(pen, a, b) && wanted(a, b));
    return face ? [{ stand: [c, r], face }] : [];
  });

export function lapFor(pen, from, legs = 6) {
  const inset = (long) => Math.min(1, (long - 1) / 4);
  const [dc, dr] = [inset(pen.w), inset(pen.h)];
  const [left, right] = [pen.c0 + dc, pen.c0 + pen.w - 1 - dc];
  const [top, bottom] = [pen.r0 + dr, pen.r0 + pen.h - 1 - dr];
  const corners = [[left, top], [right, top], [right, bottom], [left, bottom]];
  const middle = [(left + right) / 2, (top + bottom) / 2];
  const turn = ([c, r]) => (Math.atan2(r - middle[1], c - middle[0]) + Math.PI * 2) % (Math.PI * 2);
  const ahead = (corner) => (turn(corner) - turn(from) + Math.PI * 2) % (Math.PI * 2);
  const first = corners.reduce((best, corner, i) => (ahead(corner) > 0.2 && ahead(corner) < ahead(corners[best]) ? i : best), corners.findIndex((corner) => ahead(corner) > 0.2));
  return Array.from({ length: legs }, (_, i) => corners[(first + i) % 4]);
}

export function spotEach(spots, from) {
  const left = [...spots];
  return from.map((at) => {
    if (!left.length) return null;
    const best = left.reduce((a, b) => (gap(b.stand, at) < gap(a.stand, at) ? b : a));
    left.splice(left.indexOf(best), 1);
    return best;
  });
}

export const herdFor = (groups, kinds) => groups.filter((g) => kinds.includes(g.k) && g.mood === "feliz").sort((a, b) => b.cnt - a.cnt)[0] || null;
