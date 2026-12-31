import { spill } from "./flood-rules.js";

const SIDES = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const key = (c, r) => c + "," + r;

export const runDry = ({ spring, inside, dug }, amount) =>
  spill({ river: spring, inside, levelAt: (c, r) => (dug(c, r) ? 0 : 1), ditchAt: () => false }, amount);

export const runOver = ({ spring, inside, dug, levelAt }, amount) =>
  spill({ river: spring, inside, levelAt, ditchAt: dug, holds: 1 }, amount);

export const SHADE_REACH = 1;
export const shadedBy = (things) => {
  const cool = new Set();
  for (const { c, r } of things)
    for (let a = -SHADE_REACH; a <= SHADE_REACH; a++) for (let b = -SHADE_REACH; b <= SHADE_REACH; b++) cool.add(key(c + a, r + b));
  return cool;
};

export function melt({ sea, iceAt, keptAt }, reach) {
  const gone = new Map();
  let edge = sea.map(([c, r]) => [c, r]);
  const seen = new Set(sea.map(([c, r]) => key(c, r)));
  for (let far = 1; far <= reach && edge.length; far++) {
    const next = [];
    for (const [c, r] of edge)
      for (const [a, b] of SIDES) {
        const [x, y] = [c + a, r + b];
        if (seen.has(key(x, y)) || !iceAt(x, y) || keptAt(x, y)) continue;
        seen.add(key(x, y));
        gone.set(key(x, y), far);
        next.push([x, y]);
      }
    edge = next;
  }
  return gone;
}

const within = (pen, c, r) => c >= pen.c0 && c < pen.c0 + pen.w && r >= pen.r0 && r < pen.r0 + pen.h;

export function stalk(from, to, openAt, steps, entersAt = () => true) {
  const came = new Map();
  let edge = [];
  for (let c = from.c0; c < from.c0 + from.w; c++)
    for (let r = from.r0; r < from.r0 + from.h; r++) {
      came.set(key(c, r), null);
      edge.push([c, r]);
    }
  for (let step = 0; step <= steps && edge.length; step++) {
    const next = [];
    for (const [c, r] of edge)
      for (const [a, b] of SIDES) {
        const [x, y] = [c + a, r + b];
        if (came.has(key(x, y))) continue;
        if (within(to, x, y)) {
          if (!entersAt(x, y)) continue;
          const trail = [];
          for (let at = [c, r]; at && !within(from, ...at); at = came.get(key(...at))) trail.unshift(at);
          return trail;
        }
        if (!openAt(x, y)) continue;
        came.set(key(x, y), [c, r]);
        next.push([x, y]);
      }
    edge = next;
  }
  return null;
}

export function digPlan({ from, home, canDig, dug }) {
  const came = new Map(from.map((k) => [k, null]));
  let edge = from.map((k) => k.split(",").map(Number));
  while (edge.length) {
    const next = [];
    for (const [c, r] of edge)
      for (const [a, b] of SIDES) {
        const [x, y] = [c + a, r + b];
        const k = key(x, y);
        if (came.has(k) || !(dug(x, y) || canDig(x, y))) continue;
        came.set(k, key(c, r));
        if (within(home, x, y)) {
          const trail = [];
          for (let at = k; at; at = came.get(at)) trail.unshift(at);
          return trail.map((one) => one.split(",").map(Number)).filter(([p, q]) => !from.includes(key(p, q)) && !dug(p, q));
        }
        next.push([x, y]);
      }
    edge = next;
  }
  return null;
}
