export const DITCH_HOLDS = 3;
const SIDES = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const key = (c, r) => c + "," + r;

export function spill({ river, inside, levelAt, ditchAt, holds = DITCH_HOLDS }, amount) {
  const wet = new Map();
  const seen = new Set(river.map(([c, r]) => key(c, r)));
  const edge = [];
  const reach = (c, r, far) => {
    for (const [a, b] of SIDES) {
      const [x, y] = [c + a, r + b];
      if (seen.has(key(x, y)) || !inside(x, y)) continue;
      seen.add(key(x, y));
      if (levelAt(x, y) > 0) continue;
      edge.push({ c: x, r: y, far: far + 1, level: ditchAt(x, y) ? -1 : 0 });
    }
  };
  for (const [c, r] of river) reach(c, r, 0);
  let left = amount;
  while (left > 0 && edge.length) {
    let best = 0;
    for (let i = 1; i < edge.length; i++) {
      const [a, b] = [edge[i], edge[best]];
      if ((a.level - b.level || a.far - b.far || a.r - b.r || a.c - b.c) < 0) best = i;
    }
    const [{ c, r, far }] = edge.splice(best, 1);
    wet.set(key(c, r), far);
    left -= ditchAt(c, r) ? holds : 1;
    reach(c, r, far);
  }
  return wet;
}

export const wetIn = (pen, wet) => {
  let n = 0;
  for (let c = pen.c0; c < pen.c0 + pen.w; c++) for (let r = pen.r0; r < pen.r0 + pen.h; r++) n += wet.has(key(c, r));
  return n;
};

export const SOAKED_SHARE = { swims: 0.5, walks: 0.25 };
export const soaked = (pen, wet, swims) => wetIn(pen, wet) > SOAKED_SHARE[swims ? "swims" : "walks"] * pen.w * pen.h;
export const touchesWater = (pen, wet) => wetIn({ c0: pen.c0 - 1, r0: pen.r0, w: pen.w + 2, h: pen.h }, wet) + wetIn({ c0: pen.c0, r0: pen.r0 - 1, w: pen.w, h: pen.h + 2 }, wet) > 0;
export const sidesWet = ({ c0, r0, w, h }, wet) => {
  const line = (n, at) => Array.from({ length: n }, (_, i) => at(i)).filter(([c, r]) => wet.has(key(c, r))).length * 2 >= n;
  return [line(w, (i) => [c0 + i, r0 - 1]), line(w, (i) => [c0 + i, r0 + h]), line(h, (i) => [c0 - 1, r0 + i]), line(h, (i) => [c0 + w, r0 + i])].filter(Boolean).length;
};
export const tideOf = (rings, turn) => rings[Math.min(Math.max(turn, 1), rings.length) - 1];
