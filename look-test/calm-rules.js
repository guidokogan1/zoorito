export const CALM_SIDES = 3;
export const STAND_REACH = 2;
export const LOUD_SIDES = 3;

const cells = (from, count) => Array.from({ length: count }, (_, i) => from + i);

export const sidesOf = ({ c0, r0, w, h }) => ({
  top: cells(c0, w).map((c) => [c, r0, 0, -1]),
  bottom: cells(c0, w).map((c) => [c, r0 + h - 1, 0, 1]),
  left: cells(r0, h).map((r) => [c0, r, -1, 0]),
  right: cells(r0, h).map((r) => [c0 + w - 1, r, 1, 0]),
});

function noiseAt([c, r, dc, dr], { paved, stand }) {
  const near = cells(1, STAND_REACH).map((step) => [c + dc * step, r + dr * step]);
  return near.filter(([x, y], i) => (!i && paved(x, y)) || stand(x, y));
}

export const noisySides = (pen, zoo) =>
  Object.entries(sidesOf(pen))
    .filter(([, edge]) => edge.some((spot) => noiseAt(spot, zoo).length))
    .map(([side]) => side);

export function noiseCells(pen, zoo) {
  const found = Object.values(sidesOf(pen)).flatMap((edge) => edge.flatMap((spot) => noiseAt(spot, zoo)));
  return [...new Map(found.map((spot) => [spot.join(), spot])).values()];
}

export const quietSides = (pen, zoo) => 4 - noisySides(pen, zoo).length;

export function littersDue({ anims, pens, species, scoreOf, had = {} }) {
  const due = [];
  for (const sp of species) {
    if (had[sp]) continue;
    const home = pens.find((pen) => anims.filter((a) => a.enc === pen.id && a.sp === sp && !a.baby).length >= 2 && scoreOf(pen, sp) >= 10);
    if (home) due.push({ sp, pen: home });
  }
  return due;
}
