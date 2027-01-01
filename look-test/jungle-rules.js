import { isTree } from "./content/greens.js";

const key = (c, r) => c + "," + r;
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const NOON = [[0, 0], ...SIDES];
const fall = (way) => [[0, 0], ...[1, 2].flatMap((far) => [-1, 0, 1].map((r) => [far * way, r]))];
const FALL = { morning: fall(-1), afternoon: fall(1) };
export const SPROUT = "brote";
export const GROWN = "ceiba";
export const SEEN_FROM = 3;
export const VIEW_FROM = 4;

const cellsOf = ({ c0, r0, w, h }) => Array.from({ length: w * h }, (_, i) => [c0 + (i % w), r0 + Math.floor(i / w)]);
const holds = ({ c0, r0, w, h }, c, r) => c >= c0 && r >= r0 && c < c0 + w && r < r0 + h;
const apart = ({ c0, r0, w, h }, c, r) => Math.max(c0 - c, c - c0 - w + 1, r0 - r, r - r0 - h + 1, 0);

export const shadeFrom = (c, r, hour = null) => (FALL[hour] || NOON).map(([a, b]) => [c + a, r + b]);

export function shadeMap({ trees, bare = new Set(), patches = [], hour = null }) {
  const cool = new Set();
  for (const { c, r } of trees) if (!bare.has(key(c, r))) for (const spot of shadeFrom(c, r, hour)) cool.add(key(...spot));
  for (const [c0, r0, w, h] of patches) for (const spot of cellsOf({ c0, r0, w, h })) cool.add(key(...spot));
  return cool;
}

export const shadeIn = (pen, cool) => cellsOf(pen).filter(([c, r]) => cool.has(key(c, r))).length;
export const shadeNeed = (pen) => Math.ceil((pen.w * pen.h) / 2);
export const grownTrees = (deco = []) => deco.filter(({ t }) => isTree(t));
export const treesIn = (pen, deco) => grownTrees(deco).filter(({ c, r }) => holds(pen, c, r));

export function eatenTrees(pens, deco, mouthsIn) {
  const bare = new Set();
  for (const pen of pens) {
    const [mc, mr] = [pen.c0 + (pen.w - 1) / 2, pen.r0 + (pen.h - 1) / 2];
    const inner = treesIn(pen, deco).sort((a, b) => Math.hypot(a.c - mc, a.r - mr) - Math.hypot(b.c - mc, b.r - mr) || a.c - b.c || a.r - b.r);
    for (const { c, r } of inner.slice(0, mouthsIn(pen))) bare.add(key(c, r));
  }
  return bare;
}

export const branchesOn = (pen, deco) =>
  grownTrees(deco)
    .filter(({ c, r }) => (holds(pen, c, r) ? SIDES.some(([a, b]) => !holds(pen, c + a, r + b)) : SIDES.some(([a, b]) => holds(pen, c + a, r + b))))
    .map(({ c, r }) => [c, r]);

export function bestShade(pen, { cool, free, hour = null, shun = () => false }) {
  let best = null;
  for (let c = pen.c0 - 2; c < pen.c0 + pen.w + 2; c++)
    for (let r = pen.r0 - 2; r < pen.r0 + pen.h + 2; r++) {
      if (!free(c, r) || shun(c, r)) continue;
      const gain = shadeFrom(c, r, hour).filter(([a, b]) => holds(pen, a, b) && !cool.has(key(a, b))).length + (holds(pen, c, r) ? 0 : 0.5);
      if (gain >= 1 && (!best || gain > best.gain)) best = { gain, spot: [c, r] };
    }
  return best?.spot || null;
}

export const touchesFence = (pen, c, r) => branchesOn(pen, [{ t: GROWN, c, r }]).length > 0;

export function grow(deco = []) {
  const ready = deco.filter(({ t }) => t === SPROUT);
  for (const tree of ready) Object.assign(tree, { t: GROWN, grown: true });
  return ready.length;
}

export const parkedAt = (machines = [], stage, drove = []) => machines.filter(({ id, leaves }) => !drove.includes(id) && !(leaves.part <= stage));
const penOf = ([c0, r0, w, h]) => ({ c0, r0, w, h });
export const machineSeen = ({ at }, { paths, views }) => paths.some(([c, r]) => apart(penOf(at), c, r) <= SEEN_FROM) || views.some(([c, r]) => apart(penOf(at), c, r) <= VIEW_FROM);
