import { FINE_GRID, tilesFor, downscaleState } from "./scale.js";
import { LEGENDS, minAreaM2, SP } from "./animal-catalog.js";
import { eventCards } from "./content/events.js";
import { defaultGate, isValidGate } from "./pens.js";
import { isBig, isPacked, packBig, unpackBig } from "./big-save.js";

export const SAVE_VERSION = 5;

export const LEGACY_SPACE_TILES = Object.freeze({
  caballo: 5, burro: 4, alpaca: 4, ciervo: 5, zorro: 4, real: 8, lobo: 6, vaca: 5, oveja: 3, cerdo: 3, cabra: 3,
  camello: 7, cebra: 6, mono: 3, oso: 9, jirafa: 9, rinoceronte: 10, hipopotamo: 10, leon: 10, tigre: 10,
  elefante: 14, panda: 7, guepardo: 9, osopolar: 9, bisonte: 7, gacela: 4, nu: 6, gorila: 6,
  carpincho: 4, tapir: 6, ciervopantano: 6, reno: 7, jaguar: 10,
  cocodrilo: 8, tortuga: 4, komodo: 6, avestruz: 10, flamenco: 4, pinguino: 4,
  pony: 4, llama: 4, canguro: 6, lemur: 3, mapache: 3, nessie: 12, pandarojo: 3, koala: 3,
  gallina: 2, conejo: 2, puma: 7, ibice: 4, irbis: 7, okapi: 6, pangolin: 3, lince: 6, suricata: 3, hormiguero: 5, puercoespin: 3, pavoreal: 4, lobomarino: 6,
});

const key = (c, r) => c + "," + r;
const SIDES = [
  { dc: 1, dr: 0 },
  { dc: 0, dr: 1 },
  { dc: -1, dr: 0 },
  { dc: 0, dr: -1 },
];

function countsIn(save, pen) {
  const counts = {};
  for (const a of save.anims || []) if (a.enc === pen.id && a.sp in LEGACY_SPACE_TILES) counts[a.sp] = (counts[a.sp] || 0) + 1;
  return counts;
}

export function targetTiles(counts, legacyArea) {
  const species = Object.entries(counts);
  if (!species.length) return 0;
  const legacyNeed = species.reduce((t, [sp, n]) => t + n * LEGACY_SPACE_TILES[sp], 0);
  const ratio = Math.min(2, legacyArea / legacyNeed);
  const need = species.reduce((t, [sp, n]) => t + tilesFor(minAreaM2(sp, n)), 0);
  return Math.ceil(need * ratio - 1e-9);
}

function strip(pen, side) {
  const cells = [];
  if (side.dc === 1) for (let r = pen.r0; r < pen.r0 + pen.h; r++) cells.push([pen.c0 + pen.w, r, pen.c0 + pen.w - 1, r]);
  if (side.dc === -1) for (let r = pen.r0; r < pen.r0 + pen.h; r++) cells.push([pen.c0 - 1, r, pen.c0, r]);
  if (side.dr === 1) for (let c = pen.c0; c < pen.c0 + pen.w; c++) cells.push([c, pen.r0 + pen.h, c, pen.r0 + pen.h - 1]);
  if (side.dr === -1) for (let c = pen.c0; c < pen.c0 + pen.w; c++) cells.push([c, pen.r0 - 1, c, pen.r0]);
  return cells;
}

function growPen(save, pen, target, bounds) {
  const owned = (c, r) => (c >= 0 && c < bounds.W && r >= 0 && r < bounds.H) || !!save.landCells?.[key(c, r)];
  const taken = (c, r) =>
    !!save.paths?.[key(c, r)] ||
    (save.deco || []).some((d) => d.c === c && d.r === r) ||
    (save.objs || []).some((o) => o.c === c && o.r === r) ||
    save.encs.some((e) => e !== pen && c >= e.c0 && c < e.c0 + e.w && r >= e.r0 && r < e.r0 + e.h);
  let grew = false;
  let stuck = 0;
  for (let i = 0; pen.w * pen.h < target && stuck < SIDES.length; i = (i + 1) % SIDES.length) {
    const side = SIDES[i];
    const cells = strip(pen, side);
    if (!cells.every(([c, r]) => owned(c, r) && !taken(c, r))) {
      stuck++;
      continue;
    }
    stuck = 0;
    grew = true;
    for (const [c, r, fromC, fromR] of cells) {
      const ground = save.terr[key(fromC, fromR)];
      if (ground) save.terr[key(c, r)] = ground;
    }
    if (side.dc === -1) pen.c0--;
    if (side.dr === -1) pen.r0--;
    if (side.dc) pen.w++;
    else pen.h++;
  }
  return grew;
}

function growToNeeds(save, context) {
  const legacyAreas = new Map((save.encs || []).map((e) => [e.id, e.w * e.h]));
  const scaled = {
    ...save,
    encs: (save.encs || []).map((e) => ({ ...e })),
    terr: { ...(save.terr || {}) },
    paths: { ...(save.paths || {}) },
    objs: [...(save.objs || [])],
    deco: [...(save.deco || [])],
  };
  const bounds = {
    W: Number.isFinite(scaled.W) ? scaled.W : context?.W ?? Infinity,
    H: Number.isFinite(scaled.H) ? scaled.H : context?.H ?? Infinity,
  };
  const isPath = (c, r) => !!scaled.paths[key(c, r)];
  for (const pen of scaled.encs) {
    const target = targetTiles(countsIn(scaled, pen), legacyAreas.get(pen.id));
    const grew = pen.w * pen.h < target && growPen(scaled, pen, target, bounds);
    if (grew || !isValidGate(pen, pen.gate)) pen.gate = defaultGate(pen, isPath);
  }
  return { ...scaled, v: 3 };
}

function contentCells(save) {
  const cells = [];
  for (const e of save.encs || []) cells.push([e.c0 + e.w - 1, e.r0 + e.h - 1]);
  for (const k of Object.keys(save.paths || {})) cells.push(k.split(",").map(Number));
  for (const item of [...(save.objs || []), ...(save.deco || [])]) cells.push([item.c, item.r]);
  return cells.filter(([c, r]) => Number.isInteger(c) && Number.isInteger(r) && !save.landCells?.[key(c, r)]);
}

export function fitPlot(save, context) {
  const next = { ...save, v: 4 };
  if (Number.isFinite(save.W) || !Number.isFinite(context?.W) || !Number.isFinite(context?.H)) return next;
  let W = context.W, H = context.H;
  for (const [c, r] of contentCells(save)) {
    W = Math.max(W, c + 1);
    H = Math.max(H, r + 1);
  }
  if (W > context.W || H > context.H) Object.assign(next, { W, H });
  return next;
}

function toGameGrid(save, context) {
  const coarse = downscaleState(save, FINE_GRID);
  const isPath = (c, r) => !!coarse.paths[c + "," + r];
  for (const pen of coarse.encs) pen.gate = defaultGate(pen, isPath);
  return { ...fitPlot(coarse, context), v: 5 };
}

const migrations = {
  0: (save) => ({ ...save, v: 1 }),
  1: (save) => ({ ...save, cleaners: save.cleaners ?? save.keepers ?? 0, v: 2 }),
  2: (save, context) => ({ ...fitPlot(growToNeeds(save, context), context), v: 5 }),
  3: toGameGrid,
  4: toGameGrid,
};

export function migrateSave(save, context) {
  if (!save || typeof save !== "object" || Array.isArray(save)) return null;
  let current = isPacked(save) ? unpackBig(save, SAVE_VERSION) : save;
  let version = Number.isInteger(current.v) ? current.v : 0;
  if (version > SAVE_VERSION) return null;
  while (version < SAVE_VERSION) {
    const step = migrations[version];
    if (!step) return null;
    current = step(current, context);
    version = current.v;
  }
  return current;
}

const isRecord = (value) => !!value && typeof value === "object" && !Array.isArray(value);

const MAX_SIDE = 96;
const MAX_AWAY = 1024;
const MAX_THINGS = 5000;
const MOST_THINGS = 100_000;
const isSide = (size) => Number.isInteger(size) && size > 0 && size <= MAX_SIDE;
const isCell = (at) => Number.isInteger(at) && Math.abs(at) <= MAX_AWAY;
const isPen = (pen) => isCell(pen.c0) && isCell(pen.r0) && isSide(pen.w) && isSide(pen.h);
const fitsPlot = (save) => ["W", "H"].every((side) => save[side] == null || isSide(save[side]));

const absentOr = (check) => (value) => value == null || check(value);
const isList = absentOr((list) => Array.isArray(list) && list.length <= MAX_THINGS);
const isListOfRecords = (most) => absentOr((list) => Array.isArray(list) && list.length <= most && list.every(isRecord));
const hasSoundExtras = (save, most) =>
  isList(save.got) &&
  isList(save.asks) &&
  ["crew", "dung", "deco", "offers"].every((field) => isListOfRecords(most)(save[field])) &&
  ["hgt", "landCells", "shots", "did", "cand", "gifts", "litters", "hunt", "outerRemoved", "lent", "arrived", "dayBook", "back", "works"].every((field) => absentOr(isRecord)(save[field]));

export const isPlayable = (save, most = MAX_THINGS) =>
  isRecord(save) &&
  ["encs", "anims", "objs"].every((field) => Array.isArray(save[field]) && isListOfRecords(most)(save[field])) &&
  save.encs.every(isPen) &&
  fitsPlot(save) &&
  hasSoundExtras(save, most) &&
  isRecord(save.terr) &&
  isRecord(save.paths) &&
  ["money", "spent", "earned"].every((field) => Number.isFinite(save[field]));

const isEvent = (event) => isRecord(event) && Object.hasOwn(eventCards, event.k) && Number.isFinite(event.left);
const isEventClock = (clock) => isRecord(clock) && Number.isFinite(clock.t) && isList(clock.bag) && (clock.bag || []).every((kind) => Object.hasOwn(eventCards, kind)) && (!clock.warn || (Number.isFinite(clock.warn.left) && isRecord(clock.warn.dr) && Object.hasOwn(eventCards, clock.warn.dr.k)));

function withoutUnknownEvents({ ev, gift, cd, ...save }) {
  return { ...save, ...(isEvent(ev) && { ev }), ...(LEGENDS.includes(gift) && { gift }), ...(isEventClock(cd) && { cd }) };
}

function onlyKnown(save, { things }) {
  const pens = new Set(save.encs.map((pen) => pen.id));
  const anims = save.anims.filter((animal) => Object.hasOwn(SP, animal.sp) && pens.has(animal.enc));
  const objs = things ? save.objs.filter((thing) => things(thing.t)) : save.objs;
  return { ...withoutUnknownEvents(save), anims, objs };
}

export const isNewer = (save) => isRecord(save) && Number.isInteger(save.v) && save.v > SAVE_VERSION && !isPacked(save);

export function openSave(save, context = {}) {
  try {
    const current = migrateSave(save, context);
    return isPlayable(current, isPacked(save) ? MOST_THINGS : MAX_THINGS) ? onlyKnown(current, context) : null;
  } catch {
    return null;
  }
}

export const stampSave = (save) => (isPacked(save) ? save : isBig(save) ? packBig(save) : { ...save, v: SAVE_VERSION });
