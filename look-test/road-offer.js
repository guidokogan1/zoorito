import { shortestLink } from "./path-net.js";

export function edgesOf({ c0, r0, w, h }) {
  const cells = [];
  for (let c = c0; c < c0 + w; c++) cells.push([c, r0 - 1], [c, r0 + h]);
  for (let r = r0; r < r0 + h; r++) cells.push([c0 - 1, r], [c0 + w, r]);
  return cells;
}

export function roadOffer({ pens, isPath, isDoor, canPave }) {
  const open = ([c, r]) => isPath(c, r) || canPave(c, r);
  const starts = pens.flatMap((pen) => edgesOf(pen).filter(open).map((cell) => ({ cell, pen })));
  if (!starts.length) return null;
  const cells = shortestLink({ starts: starts.map(({ cell }) => cell), isWalk: isPath, isEnd: (c, r) => isDoor(c, r + 1), canPave });
  if (!cells) return null;
  const add = cells.filter(([c, r]) => !isPath(c, r));
  const { pen } = starts.find(({ cell }) => String(cell) === String(cells.at(-1)));
  return { pen, add, joins: add.length < cells.length };
}
