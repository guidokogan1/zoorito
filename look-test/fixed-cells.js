const key = (c, r) => c + "," + r;
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const WATER = new Set(["rio", "laguna"]);
const SHADE = new Set(["risco", "bosque"]);
const NOTHING = { cells: new Map(), bridges: new Set() };
const read = new WeakMap();

const each = ([c0, r0, w = 1, h = 1], visit) => {
  for (let c = c0; c < c0 + w; c++) for (let r = r0; r < r0 + h; r++) visit(c, r);
};

function mapOf(level) {
  if (!level?.fixed) return NOTHING;
  if (read.has(level.fixed)) return read.get(level.fixed);
  const map = { cells: new Map(), bridges: new Set() };
  for (const { kind, at } of level.fixed)
    for (const area of at) each(area, (c, r) => (kind === "puente" ? map.bridges.add(key(c, r)) : map.cells.set(key(c, r), kind)));
  read.set(level.fixed, map);
  return map;
}

export const fixedAt = (level, c, r) => mapOf(level).cells.get(key(c, r)) || null;
export const bridgeAt = (level, c, r) => mapOf(level).bridges.has(key(c, r));
export const barredAt = (level, c, r) => !!fixedAt(level, c, r) && !bridgeAt(level, c, r);
export const fixedCells = (level) => [...mapOf(level).cells].map(([k, kind]) => [...k.split(",").map(Number), kind]);
export const isWater = (kind) => WATER.has(kind);

export function layBridges(level, S, skin = "arena") {
  for (const k of mapOf(level).bridges) S.paths[k] = skin;
}

export function gives(level, pen) {
  const near = { water: null, shade: null, trees: 0 };
  if (!level?.fixed) return near;
  each([pen.c0, pen.r0, pen.w, pen.h], (c, r) => {
    for (const [a, b] of STEPS) {
      const kind = fixedAt(level, c + a, r + b);
      if (WATER.has(kind)) near.water = kind;
      if (SHADE.has(kind)) near.shade = kind;
      if (kind === "bosque") near.trees++;
    }
  });
  return near;
}

export function blocksRect(level, c0, r0, w, h) {
  let found = null;
  if (level?.fixed) each([c0, r0, w, h], (c, r) => (found ||= fixedAt(level, c, r)));
  return found;
}
