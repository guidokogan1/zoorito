const AROUND = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const key = (c, r) => c + "," + r;

export function paintSpots(pen, { kind, n, tile, taken, shares = {} }) {
  const cells = Array.from({ length: pen.w * pen.h }, (_, i) => [pen.c0 + (i % pen.w), pen.r0 + Math.floor(i / pen.w)]);
  const floors = new Map(cells.map(([c, r]) => [key(c, r), tile(c, r)]));
  const spare = (floor) => [...floors.values()].filter((one) => one === floor).length - Math.ceil((shares[floor] || 0) * cells.length - 1e-9);
  const spots = [];
  while (spots.length < n) {
    const open = cells.filter(([c, r]) => !["agua", kind].includes(floors.get(key(c, r))) && !taken(c, r) && spare(floors.get(key(c, r))) > 0);
    if (!open.length) break;
    const touches = ([c, r]) => AROUND.filter(([dc, dr]) => floors.get(key(c + dc, r + dr)) === kind).length;
    const best = open.reduce((top, cell) => (touches(cell) > touches(top) ? cell : top));
    floors.set(key(...best), kind);
    spots.push(best);
  }
  return spots;
}
