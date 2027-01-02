import { isTree } from "./content/greens.js";
import { LAMP_REACH, lampsOf } from "./night-rules.js";

const key = (c, r) => c + "," + r;
const WALL = 2;
const STEP = 0.25;
const TORCH_REACH = 1;
const cellsOf = ({ c0, r0, w, h }) => Array.from({ length: w * h }, (_, i) => [c0 + (i % w), r0 + Math.floor(i / w)]);
const holds = ({ c0, r0, w, h }, c, r) => c >= c0 && r >= r0 && c < c0 + w && r < r0 + h;

export function blocksLight({ deco = [], hgt = {} }) {
  const trees = new Set(deco.filter(({ t }) => isTree(t)).map(({ c, r }) => key(c, r)));
  return (c, r) => trees.has(key(c, r)) || (hgt[key(c, r)] || 0) >= WALL;
}

export function reaches(lamp, c, r, blocked) {
  const far = Math.hypot(c - lamp.c, r - lamp.r);
  if (far > LAMP_REACH) return false;
  for (let gone = STEP; gone < far; gone += STEP) {
    const at = [Math.round(lamp.c + ((c - lamp.c) * gone) / far), Math.round(lamp.r + ((r - lamp.r) * gone) / far)];
    if (at[0] === c && at[1] === r) break;
    if ((at[0] !== lamp.c || at[1] !== lamp.r) && blocked(...at)) return false;
  }
  return true;
}

export const reachOf = (lamp, blocked) => {
  const wide = Math.ceil(LAMP_REACH);
  return cellsOf({ c0: lamp.c - wide, r0: lamp.r - wide, w: wide * 2 + 1, h: wide * 2 + 1 }).filter(([c, r]) => reaches(lamp, c, r, blocked));
};

export function glowMap({ deco = [], hgt = {}, torches = [] }) {
  const blocked = blocksLight({ deco, hgt });
  const glow = new Set();
  for (const lamp of lampsOf(deco)) for (const cell of reachOf(lamp, blocked)) glow.add(key(...cell));
  for (const [c, r] of torches) for (let a = -TORCH_REACH; a <= TORCH_REACH; a++) for (let b = -TORCH_REACH; b <= TORCH_REACH; b++) glow.add(key(c + a, r + b));
  return glow;
}

export const glowIn = (pen, glow) => cellsOf(pen).filter(([c, r]) => glow.has(key(c, r))).length;
export const halfOf = ({ w, h }) => Math.floor((w * h) / 2);
export const tooBright = (pen, glow, most = halfOf) => Math.max(0, glowIn(pen, glow) - most(pen));
export const tooDark = (pen, glow) => Math.max(0, Math.ceil((pen.w * pen.h) / 2) - glowIn(pen, glow));

export function lampOn(pen, { deco, hgt }) {
  const blocked = blocksLight({ deco, hgt });
  const hits = lampsOf(deco).map((lamp) => ({ lamp, n: reachOf(lamp, blocked).filter(([c, r]) => holds(pen, c, r)).length }));
  return hits.filter(({ n }) => n).sort((a, b) => b.n - a.n)[0]?.lamp || null;
}

const beamsInto = (pen, { deco, hgt }) => {
  const blocked = blocksLight({ deco, hgt });
  return lampsOf(deco).reduce((sum, lamp) => sum + reachOf(lamp, blocked).filter(([c, r]) => holds(pen, c, r)).length, 0);
};

export function screenSpot(pen, { deco, hgt, torches, free }) {
  const shareOf = (trees) => [glowIn(pen, glowMap({ deco: trees, hgt, torches })), beamsInto(pen, { deco: trees, hgt })];
  const [litNow, beamsNow] = shareOf(deco);
  let best = null;
  for (const [c, r] of cellsOf({ c0: pen.c0 - 3, r0: pen.r0 - 3, w: pen.w + 6, h: pen.h + 6 })) {
    if (!free(c, r)) continue;
    const [lit, beams] = shareOf([...deco, { t: "arbol", c, r }]);
    const gain = (litNow - lit) * 100 + beamsNow - beams;
    if (gain > 0 && (!best || gain > best.gain)) best = { gain, spot: [c, r] };
  }
  return best?.spot || null;
}

export function screensNeeded(pen, { deco, hgt, torches, free, mostLit }, most = 2) {
  const trees = [...deco];
  for (let n = 0; n <= most; n++) {
    if (!tooBright(pen, glowMap({ deco: trees, hgt, torches }), mostLit)) return n;
    const spot = n < most && screenSpot(pen, { deco: trees, hgt, torches, free: (c, r) => free(c, r) && !trees.some((d) => d.c === c && d.r === r) });
    if (!spot) return Infinity;
    trees.push({ t: "arbol", c: spot[0], r: spot[1] });
  }
  return Infinity;
}

export function plantSpot(pen, { deco, hgt, torches, free, mostLit, dark = false, bright = false }) {
  const spoilt = (trees) => {
    const glow = glowMap({ deco: trees, hgt, torches });
    return (dark ? tooBright(pen, glow, mostLit) : 0) + (bright ? tooDark(pen, glow) : 0);
  };
  const ranked = cellsOf(pen)
    .filter(([c, r]) => free(c, r))
    .map(([c, r]) => ({ spot: [c, r], harm: spoilt([...deco, { t: "arbol", c, r }]) }))
    .sort((a, b) => a.harm - b.harm);
  return ranked[0]?.spot || null;
}

export function lampSpot({ goal, deco, hgt, torches, free, area, mostLit, keepDark = [], want = null }) {
  const blocked = blocksLight({ deco, hgt });
  const glow = glowMap({ deco, hgt, torches });
  let best = null;
  for (const [c, r] of cellsOf(area)) {
    if (!free(c, r)) continue;
    const reach = reachOf({ c, r }, blocked).filter((cell) => !glow.has(key(...cell)));
    const good = reach.filter(([a, b]) => (want ? holds(want, a, b) : goal(a, b))).length;
    const after = new Set([...glow, ...reach.map((cell) => key(...cell))]);
    const harm = keepDark.filter((pen) => tooBright(pen, after, mostLit) > tooBright(pen, glow, mostLit)).length;
    const worth = good - harm * 50;
    if (good && worth > 0 && (!best || worth > best.worth)) best = { worth, spot: [c, r] };
  }
  return best?.spot || null;
}
