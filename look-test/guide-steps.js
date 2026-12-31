import { MAX_STEPS } from "./height-rules.js";

export const PRAISE_MS = 700;

export function stepAt(steps, { step = 0, skipped = [] } = {}, holds) {
  const passed = (i) => skipped.includes(i) || holds(steps[i]);
  const broken = steps.findIndex((one, i) => i < step && one.keep && !passed(i));
  let at = broken < 0 ? Math.min(step, steps.length) : broken;
  while (at < steps.length && passed(at)) at++;
  return at;
}

const ROUTES = {
  goals: ["#goal"],
  spend: ["#zooB"],
  undo: ["#guideUndo", "#undoP"],
  river: ["#riverB"],
  speed: ['.zk-speed [data-sp="3"]', ".zk-speed [data-sp]"],
  rotate: ["#rr"],
  camera: ['#pNear[aria-pressed="false"]', "#pShot", "#fotoB"],
  erase: ["#eraseB", "#changeTool", "#catBack", '[data-mn="build"]'],
  keeper: ['[data-hire="keeper"]', '[data-mrow="staff"]', "#zooT", '[data-mn="zoo"]'],
  cleaner: ['[data-hire="cleaner"]', '[data-mrow="staff"]', "#zooT", '[data-mn="zoo"]'],
  visitors: ['[data-mrow="visB"]', "#zooT", '[data-mn="zoo"]'],
  price: ["#pPlus", "#zooB"],
  cheaper: ["#pFair:not(:disabled)", '#modal [data-go="money"]', "#modal .dx", "#zooB"],
  walk: ["#pFeed", "#walkB"],
  out: ["#pOut"],
  land: ["#lotBuy:not(:disabled)", ".zu-lot-sign:not([data-off])", '[data-t="terreno"]', "#changeTool", "#catBack", '[data-mn="build"]'],
  stroll: ['[data-stroll="{sp}"]'],
  move: ['.dest [data-role="primary"]', '[data-move="{sp}"]', '[data-pentab="animales"]'],
};

const WAY_OUT = ["#modal #mOk2", "#modal .zu-dialog-actions [data-tone=primary]", "#modal .dx", "#cx", "#catX", "#landDone"];

export const boxOf = ({ box }, S) => (typeof box === "function" ? box(S) : box);

export const menuPath = (tool, group) => [
  `[data-go="k:${tool}"]`,
  `.zk-card[data-k="${tool}"]`,
  `[data-pentab="${group}"]`,
  `#tray [data-t="${group}"]`,
  "#changeTool",
  "#catBack",
  group === "animales" ? '[data-mn="anim"]' : '[data-mn="build"]',
];

export function pathOf(step, groupOf) {
  const route = routeOf(step, groupOf);
  return route.length ? [...route, ...WAY_OUT] : [];
}

function routeOf(step, groupOf) {
  if (step.point) return (ROUTES[step.point] || []).map((one) => one.replace("{sp}", step.sp || ""));
  if (step.tool === "borrar") return ROUTES.erase;
  return step.tool ? menuPath(step.tool, groupOf(step.tool)) : [];
}

const needsHome = ({ pen, look, sp, road, tool }) => !!(pen || look || sp || road || tool === "recinto");
const buildsHome = ({ tool, point }) => tool === "recinto" || point === "land";

export function skippedWith(steps, i) {
  if (!buildsHome(steps[i])) return [i];
  const free = steps.findIndex((step, at) => at > i && !needsHome(step));
  return Array.from({ length: (free < 0 ? steps.length : free) - i }, (_, at) => i + at);
}

export const deepest = (path, visible) => path.find(visible) || null;

export const staleSave = (save, level) => (level.rev || 0) > (save?.rev || 0);

export const lessonsBehind = (lessons, passed) => lessons.filter(({ at, known = at }) => known && passed(known)).map(({ id }) => id);

export function guideState(raw) {
  const step = Number.isInteger(raw?.step) && raw.step > 0 ? raw.step : 0;
  const skipped = Array.isArray(raw?.skipped) ? raw.skipped.filter(Number.isInteger) : [];
  return { step, skipped };
}

const boxCells = (c0, r0, w, h) => Array.from({ length: w * h }, (_, i) => [c0 + (i % w), r0 + Math.floor(i / w)]);

function homeFor(sp, S) {
  const living = (pen) => S.anims.filter((one) => one.enc === pen.id);
  return (sp && (S.encs.findLast((pen) => living(pen).some((one) => one.sp === sp)) || S.encs.findLast((pen) => !living(pen).length))) || S.encs.at(-1) || null;
}

export function penOf(step, S) {
  const who = step.pen ?? step.look ?? step.road ?? step.grow ?? step.shrink;
  if (who === "new") return homeFor(step.tool?.startsWith("a:") ? step.tool.slice(2) : null, S);
  if (who === "first") return S.encs[0] || null;
  if (typeof who === "string") return S.encs.find((pen) => S.anims.some((one) => one.sp === who && one.enc === pen.id)) || null;
  return S.encs.find((pen) => pen.id === who) || null;
}

export function helpInHand(step, tool, asks) {
  const ask = asks.find((one) => one.tool === tool);
  return ask ? { tool, pen: step.look, left: ask.left } : null;
}

const tapAt = (cell) => cell && { gesture: "tap", cells: [cell], from: cell };
const dragOver = (cells) => (cells?.length ? { gesture: "drag", cells, from: cells[0], to: cells.at(-1) } : null);

function nextStep({ cells }, S, pen) {
  const height = ([c, r]) => S.hgt?.[c + "," + r] || 0;
  const asked = ([c, r]) => cells.some(([x, y]) => x === c && y === r);
  const open = boxCells(pen.c0, pen.r0, pen.w, pen.h).filter((cell) => S.terr[cell.join()] !== "agua" && height(cell) < MAX_STEPS);
  return open.sort((a, b) => height(b) - height(a) || asked(b) - asked(a))[0];
}

function floorTarget(step, S, pen) {
  if (step.tool === "h:subir" && step.cells && pen) return tapAt(nextStep(step, S, pen));
  if (step.cells) return dragOver(step.cells);
  if (!pen) return null;
  if (step.tool.startsWith("h:")) return dragOver(boxCells(pen.c0, pen.r0, pen.w, pen.h));
  const kind = step.tool.slice(2);
  const rows = step.rows || pen.h;
  const left = boxCells(pen.c0, pen.r0, pen.w, rows).filter(([c, r]) => ![kind, "agua"].includes(S.terr[c + "," + r] || "tierra"));
  return dragOver(left.slice(0, step.left));
}

export function worldTarget(step, S, { freeSpot, fits, besidePath, roadTo }) {
  const pen = penOf(step, S);
  const middle = pen && [pen.c0 + (pen.w - 1) / 2, pen.r0 + (pen.h - 1) / 2];
  if (step.cell) return tapAt(step.cell);
  if (step.look) return tapAt(middle);
  if (!step.tool) return null;
  if (step.tool === "recinto") {
    const box = boxOf(step, S);
    return box && fits(...box) ? dragOver(boxCells(...box)) : null;
  }
  if (step.tool === "camino") return dragOver(step.road ? firstStretch(roadTo?.(pen)) : nextLeg(step, S));
  if (/^[ph]:/.test(step.tool)) return floorTarget(step, S, pen);
  if (step.tool.startsWith("a:")) return middle && { ...tapAt(middle), cells: [] };
  if (step.tool.startsWith("o:")) return tapAt(pen && freeSpot(pen, step.tool.slice(2)));
  if (step.tool.startsWith("d:")) return tapAt(pen ? freeSpot(pen, step.tool.slice(2)) : besidePath(step.tool.slice(2)));
  return null;
}

function nextLeg({ legs = [] }, S) {
  return legs.map((leg) => lineCells(...leg)).find((cells) => cells.some(([c, r]) => !S.paths[c + "," + r]));
}

function firstStretch(cells) {
  if (!cells?.length) return null;
  const [[c0, r0], [c1, r1] = cells[0]] = cells;
  const bend = cells.findIndex(([c, r], i) => c !== c0 + (c1 - c0) * i || r !== r0 + (r1 - r0) * i);
  return bend < 0 ? cells : cells.slice(0, bend);
}

function lineCells([c0, r0], [c1, r1]) {
  const count = Math.max(Math.abs(c1 - c0), Math.abs(r1 - r0));
  return Array.from({ length: count + 1 }, (_, i) => [c0 + Math.sign(c1 - c0) * i, r0 + Math.sign(r1 - r0) * i]);
}

const onlyTells = ({ tool, point, beast, look, shrink }) => !(tool || point || beast || look || shrink);
const FIXES = {
  bebedero: ["o:agua", "p:agua"],
  comida: ["o:comida", "keeper"],
  reponer: ["keeper"],
  reponerA: ["keeper"],
  sucio: ["cleaner"],
  space: ["grow"],
  mezcla: ["move"],
  miedo: ["move"],
  solo: ["move"],
};
const stepKey = ({ tool, point, grow }) => tool || (grow ? "grow" : point);
export const toolsOf = ({ k, floor, mate }) => (mate ? ["a:" + mate] : floor ? ["p:" + floor] : FIXES[k] || []);
export const answers = (problem, step) => !!step && toolsOf(problem).includes(stepKey(step));
export function needOfStep(groups, step) {
  for (const group of groups) {
    const problem = group.P.find((one) => answers(one, step));
    if (problem) return { group, problem };
  }
  return null;
}

export const waitsForCalm = ({ when, steps }, i) => onlyTells(steps[i]) && !steps[i].now && (!!when || i > 0);

export function lessonDue(lessons, { learned, passed, key, state, game }) {
  const fits = ({ at }) => !at || (at === key && !passed(at));
  const called = ({ id, when }) => !when || when(state, game) || !!state.lessons?.[id];
  return lessons.find((lesson) => !learned[lesson.id] && fits(lesson) && called(lesson)) || null;
}

const GESTURE_MS = 2200;
const HOLD = 0.18;
export function gestureShare(ms, still) {
  if (still) return 1;
  const share = (ms % GESTURE_MS) / GESTURE_MS;
  const eased = Math.max(0, Math.min(1, (share - HOLD) / (1 - 2 * HOLD)));
  return eased * eased * (3 - 2 * eased);
}
