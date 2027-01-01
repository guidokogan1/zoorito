import { edgesOf } from "./road-offer.js";

const key = (c, r) => c + "," + r;
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const JAM_LOAD = 20;
export const JAM_CROWD = 0.6;
export const QUIET_WEIGHT = 0.5;

function flood(cells, isDoor, skip) {
  const queue = [...cells.values()].filter(([c, r]) => isDoor(c, r) && key(c, r) !== skip);
  const seen = new Set(queue.map(([c, r]) => key(c, r)));
  while (queue.length) {
    const [c, r] = queue.pop();
    for (const [a, b] of SIDES) {
      const next = cells.get(key(c + a, r + b));
      const id = next && key(...next);
      if (!next || id === skip || seen.has(id)) continue;
      seen.add(id);
      queue.push(next);
    }
  }
  return seen;
}

export function jamsOf({ paths, pens, isDoor, crowd, load = JAM_LOAD }) {
  const cells = new Map(paths.map(([c, r]) => [key(c, r), [c, r]]));
  const reached = flood(cells, isDoor);
  const homes = pens.map(({ pen, pull }) => ({ pull, by: edgesOf(pen).map(([c, r]) => key(c, r)).filter((k) => reached.has(k)) })).filter(({ by }) => by.length);
  const total = homes.reduce((sum, { pull }) => sum + pull, 0);
  if (!total || crowd < load) return [];
  return [...reached].filter((k) => {
    const open = flood(cells, isDoor, k);
    const beyond = homes.reduce((sum, { pull, by }) => sum + (by.some((cell) => open.has(cell) || cell === k) ? 0 : pull), 0);
    return (crowd * beyond) / total >= load;
  }).map((k) => cells.get(k));
}

export function widenAt(jams, { isPath, canPave }) {
  for (const [c, r] of jams)
    for (const [a, b] of SIDES) {
      if (isPath(c + a, r + b) || !canPave(c + a, r + b)) continue;
      return jams.map(([x, y]) => [x + a, y + b]).filter(([x, y]) => !isPath(x, y) && canPave(x, y));
    }
  return [];
}

export const strain = (pens, limit) => (limit ? Math.max(0, pens - limit) : 0);

const DOORSTEP = ["alpaca", "bisonte"];
export function guestsFrom(left = [], allowed = []) {
  const known = left.filter((sp) => allowed.includes(sp));
  return [...known, ...DOORSTEP.filter((sp) => !known.includes(sp))].slice(0, 2);
}
