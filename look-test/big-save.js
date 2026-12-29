export const BIG_VERSION = 6;
export const MOST_BYTES = 900_000;
const GRIDS = ["landCells", "terr", "paths", "hgt", "outerRemoved"];
const OLD_LAND = { minC: -24, maxC: 43, minR: -36, maxR: 13 };
const OLD_LIST = 5000;
const LISTS = ["encs", "anims", "objs", "deco", "dung"];
const TOKEN = /^(-?\d+)(?:\*(\d+))?(?::(\d+))?$/;
const WIDEST_RUN = 2048;

const isRecord = (value) => !!value && typeof value === "object" && !Array.isArray(value);
const cellOf = (key) => key.split(",").map(Number);

const isOldLand = (key) => {
  const [c, r] = cellOf(key);
  return c >= OLD_LAND.minC && c <= OLD_LAND.maxC && r >= OLD_LAND.minR && r <= OLD_LAND.maxR;
};

export const isBig = (save) =>
  save?.lv === "free" && (LISTS.some((list) => save[list]?.length > OLD_LIST) || Object.keys(save.landCells || {}).some((key) => !isOldLand(key)));

export const isPacked = (save) => isRecord(save) && save.v === BIG_VERSION && isRecord(save.grids);

const token = ({ from, long, kind }) => from + (long > 1 ? "*" + long : "") + (kind ? ":" + kind : "");

function rowRuns(cells) {
  const runs = [];
  for (const [c, kind] of cells.sort((a, b) => a[0] - b[0])) {
    const last = runs.at(-1);
    if (last && last.kind === kind && last.from + last.long === c) last.long++;
    else runs.push({ from: c, long: 1, kind });
  }
  return runs.map(token).join(" ");
}

export function packGrid(grid) {
  const kinds = [];
  const rows = new Map();
  for (const [key, value] of Object.entries(grid)) {
    const [c, r] = cellOf(key);
    if (!kinds.includes(value)) kinds.push(value);
    if (!rows.has(r)) rows.set(r, []);
    rows.get(r).push([c, kinds.indexOf(value)]);
  }
  const sorted = [...rows.keys()].sort((a, b) => a - b);
  return { kinds, rows: sorted.map((r) => r + "|" + rowRuns(rows.get(r))) };
}

export function openGrid({ kinds, rows }) {
  const grid = {};
  for (const line of rows) {
    const [row, runs] = line.split("|");
    for (const text of runs.split(" ")) {
      const [, from, long = "1", kind = "0"] = TOKEN.exec(text);
      if (+long > WIDEST_RUN || !(kind in kinds)) throw new RangeError("run");
      for (let i = 0; i < +long; i++) grid[+from + i + "," + +row] = kinds[+kind];
    }
  }
  return grid;
}

export function packBig(save) {
  const small = { ...save, v: BIG_VERSION, grids: {} };
  for (const name of GRIDS) {
    if (!isRecord(save[name])) continue;
    small.grids[name] = packGrid(save[name]);
    delete small[name];
  }
  return small;
}

export function unpackBig({ grids, ...save }, version) {
  const open = { ...save, v: version };
  for (const name of GRIDS) if (grids[name]) open[name] = openGrid(grids[name]);
  return open;
}

export const NEARLY = 0.85;
export const LOAD_SHARE = 0.8;

export const shareOfMost = (cells, mostCells, text) => Math.max(cells / mostCells, text.length / (MOST_BYTES * LOAD_SHARE));
