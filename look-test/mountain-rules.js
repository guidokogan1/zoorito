const key = (c, r) => c + "," + r;
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const holds = ([c0, r0, w, h], c, r) => c >= c0 && r >= r0 && c < c0 + w && r < r0 + h;
const cellsOf = ([c0, r0, w, h]) => Array.from({ length: w * h }, (_, i) => [c0 + (i % w), r0 + Math.floor(i / w)]);

export const HIDES = 2;
export const REST_EVERY = 6;

export const naturalAt = (level, c, r) => (level?.relief || []).reduce((top, { up, at }) => (at.some((area) => holds(area, c, r)) ? Math.max(top, up) : top), 0);
export const naturalCells = (level) => [...new Map((level?.relief || []).flatMap(({ at }) => at.flatMap(cellsOf)).map((cell) => [key(...cell), cell])).values()];

export function layRelief(level, pens, hgt = {}, terr = {}) {
  if (!level?.relief) return hgt;
  const laid = { ...hgt };
  for (const { c0, r0, w, h } of pens)
    for (const [c, r] of cellsOf([c0, r0, w, h])) {
      const up = naturalAt(level, c, r);
      if (up && laid[key(c, r)] === undefined && terr[key(c, r)] !== "agua") laid[key(c, r)] = up;
    }
  return laid;
}

export function carryRelief(level, hgt, inside, [dc, dr], arrives) {
  const kept = {};
  const carried = {};
  for (const [k, up] of Object.entries(hgt)) {
    const [c, r] = k.split(",").map(Number);
    if (!inside(c, r)) {
      if (!arrives(c, r)) kept[k] = up;
    } else if (up > naturalAt(level, c, r)) carried[key(c + dc, r + dr)] = Math.max(up, naturalAt(level, c + dc, r + dr));
  }
  return { ...kept, ...carried };
}

export function climbPlan({ doors, top, paved, bench }) {
  const from = new Map(doors.filter((cell) => paved(...cell)).map((cell) => [key(...cell), null]));
  const queue = doors.filter((cell) => paved(...cell));
  const near = ([c, r]) => Math.abs(c - top[0]) + Math.abs(r - top[1]) <= 1;
  let last = null;
  while (queue.length && !last) {
    const at = queue.shift();
    if (near(at)) last = at;
    for (const [a, b] of STEPS) {
      const next = [at[0] + a, at[1] + b];
      if (!paved(...next) || from.has(key(...next))) continue;
      from.set(key(...next), at);
      queue.push(next);
    }
  }
  if (!last) return { joined: false, tired: null, way: [] };
  const way = [];
  for (let at = last; at; at = from.get(key(...at))) way.unshift(at);
  let since = 0;
  for (const at of way) {
    since = STEPS.concat([[0, 0]]).some(([a, b]) => bench(at[0] + a, at[1] + b)) ? 0 : since + 1;
    if (since > REST_EVERY) return { joined: true, tired: at, way };
  }
  return { joined: true, tired: null, way };
}
