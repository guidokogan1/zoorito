export const SIGHT = 3;

const span = (at, from, size) => Math.max(from, Math.min(from + size - 1, at));
const nearestOf = (c, r, { c0, r0, w, h }) => [span(c, c0, w), span(r, r0, h)];
export const apartBy = (c, r, pen) => {
  const [x, y] = nearestOf(c, r, pen);
  return Math.max(Math.abs(x - c), Math.abs(y - r));
};

function sightLine(c, r, pen) {
  const [x, y] = nearestOf(c, r, pen);
  const steps = Math.max(Math.abs(x - c), Math.abs(y - r));
  return Array.from({ length: steps }, (_, i) => [Math.round(c + ((x - c) * (i + 1)) / steps), Math.round(r + ((y - r) * (i + 1)) / steps)]);
}

export function watchedFrom(c, r, { pens, famous, blocks }) {
  const near = pens.map((pen) => ({ pen, far: apartBy(c, r, pen) })).filter(({ far }) => far > 0 && far <= SIGHT);
  const open = near.filter(({ pen }) => !sightLine(c, r, pen).some(([x, y]) => blocks(x, y)));
  return open.sort((a, b) => a.far - b.far || famous(a.pen) - famous(b.pen))[0]?.pen || null;
}

export const watchCells = (pen, zoo) => zoo.paths.filter(([c, r]) => watchedFrom(c, r, zoo) === pen);
export function watchCellsIf(pen, next, zoo) {
  const moved = { ...pen, ...next };
  return watchCells(moved, { ...zoo, pens: zoo.pens.map((one) => (one === pen ? moved : one)), famous: (one) => zoo.famous(one === moved ? pen : one) });
}
export const looksOf = (cells, crowd = 1) => Math.max(0, Math.ceil(cells.length * crowd - 1e-9));

export function bestScreen(pen, zoo, free) {
  const watching = watchCells(pen, zoo);
  const votes = new Map();
  for (const [c, r] of watching) for (const spot of sightLine(c, r, pen)) if (free(...spot)) votes.set(spot.join(), { spot, n: (votes.get(spot.join())?.n || 0) + 1 });
  return [...votes.values()].sort((a, b) => b.n - a.n)[0]?.spot || null;
}

export function bushesNeeded(pen, zoo, free, { most, crowd = 1, tries = 9 }) {
  const placed = new Set();
  const now = { ...zoo, blocks: (c, r) => placed.has(c + "," + r) || zoo.blocks(c, r) };
  const open = (c, r) => free(c, r) && !placed.has(c + "," + r);
  while (placed.size <= tries) {
    if (looksOf(watchCells(pen, now), crowd) <= most) return placed.size;
    const spot = bestScreen(pen, now, open);
    if (!spot) return 0;
    placed.add(spot.join());
  }
  return 0;
}

export const rimSeen = (pen, zoo) => [...new Map(watchCells(pen, zoo).map(([c, r]) => nearestOf(c, r, pen)).map((cell) => [cell.join(), cell])).values()];

export const FUN_KINDS = 3;
const onEdge = (c, r, { c0, r0, w, h }) => c === c0 || r === r0 || c === c0 + w - 1 || r === r0 + h - 1;
const cellsOf = ({ c0, r0, w, h }) => Array.from({ length: w * h }, (_, i) => [c0 + (i % w), r0 + Math.floor(i / w)]);

export function playIn(pen, { thingAt, levelAt, floorAt }) {
  const found = new Set();
  const ladders = [];
  for (const [c, r] of cellsOf(pen)) {
    const thing = thingAt(c, r);
    const climbs = thing === "arbol" || thing === "piedra" || levelAt(c, r) > 0;
    if (/^juguete/.test(thing) || thing === "arbol" || thing === "piedra") found.add(thing);
    if (levelAt(c, r) > 0) found.add("loma");
    if (floorAt(c, r) === "agua") found.add("charco");
    if (climbs && onEdge(c, r, pen)) ladders.push([c, r]);
  }
  return { kinds: found.size, found: [...found].sort(), ladders };
}
