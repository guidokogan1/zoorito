import { GAME_KEY, readGame } from "../backup.js";
import { openSave } from "../save-schema.js";
import { KINDS as STEP_KINDS, MAX_STEPS, plain } from "./flight.js";

export const FORMAT = 1;
export const CHOICES = {
  broken: { about: ["pens", "animals", "paths", "money", "other"], often: ["always", "sometimes", "once"] },
  lost: { about: ["goals", "animals", "money", "buttons", "other"] },
  idea: { about: ["animals", "build", "levels", "free", "other"] },
  like: { about: ["animals", "build", "looks", "music", "other"] },
};
export const TEXT_LETTERS = 1500;
export const CAPS = { text: 6000, state: 4000, log: 14000, save: 92000, shot: 82000 };
export const TOTAL = 200000;

const LEVEL = /^(free|[1-9][0-9]{0,2})$/;
const SHOT = /^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const ID = /^[a-z0-9]{20}$/;
const FIELDS = ["v", "id", "kind", "about", "often", "level", "text", "state", "log", "save", "shot"];
const LETTERS = "abcdefghijklmnopqrstuvwxyz0123456789";

const isPlain = (value) => !!value && typeof value === "object" && !Array.isArray(value);
const measure = new TextEncoder();
export const bytesOf = (text) => measure.encode(text).length;
export const sizeOf = (report) => FIELDS.reduce((sum, field) => sum + bytesOf(String(report[field] ?? "")), 0);
const orEmpty = (value, allowed) => (allowed?.includes(value) ? value : "");
const readJson = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const newId = (random = (many) => crypto.getRandomValues(new Uint8Array(many))) => Array.from(random(20), (n) => LETTERS[n % LETTERS.length]).join("");

export function cutText(text) {
  const clean = String(text ?? "").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim();
  return Array.from(clean).slice(0, TEXT_LETTERS).join("");
}

export function cutLog(steps) {
  let kept = steps.slice(-MAX_STEPS);
  while (kept.length && bytesOf(JSON.stringify(kept)) > CAPS.log) kept = kept.slice(1);
  return JSON.stringify(kept);
}

export function packSave(state) {
  const { zoo, name, ...rest } = state;
  const whole = JSON.stringify(state.lv === "free" ? { ...rest, zoo: "zoo-1" } : rest);
  if (bytesOf(whole) <= CAPS.save) return whole;
  const { dung, ...lighter } = JSON.parse(whole);
  const less = JSON.stringify(lighter);
  return bytesOf(less) <= CAPS.save ? less : "";
}

export function buildReport({ kind, about = "", often = "", text = "", level, state, steps = [], save = null, shot = "", id = newId() }) {
  const report = {
    v: FORMAT,
    id,
    kind,
    about: orEmpty(about, CHOICES[kind]?.about),
    often: orEmpty(often, CHOICES[kind]?.often),
    level: String(level),
    text: cutText(text),
    state: JSON.stringify(state),
    log: cutLog(steps),
    save: save ? packSave(save) : "",
    shot: SHOT.test(shot) && bytesOf(shot) <= CAPS.shot ? shot : "",
  };
  if (bytesOf(report.state) > CAPS.state) report.state = "{}";
  return report;
}

export function wrongIn(report) {
  if (!isPlain(report) || Object.keys(report).some((field) => !FIELDS.includes(field)) || FIELDS.some((field) => !(field in report))) return "fields";
  if (report.v !== FORMAT || !ID.test(report.id)) return "format";
  if (!Object.hasOwn(CHOICES, report.kind)) return "kind";
  if (FIELDS.slice(1).some((field) => typeof report[field] !== "string")) return "type";
  if (report.about && !CHOICES[report.kind].about.includes(report.about)) return "about";
  if (report.often && !CHOICES[report.kind].often?.includes(report.often)) return "often";
  if (!LEVEL.test(report.level)) return "level";
  for (const [field, cap] of Object.entries(CAPS)) if (bytesOf(report[field]) > cap) return field;
  if (report.shot && !SHOT.test(report.shot)) return "shot";
  return sizeOf(report) > TOTAL ? "total" : null;
}

const count = (value, most = 1e9) => (Number.isFinite(value) ? Math.max(-most, Math.min(most, Math.round(value))) : null);
const words = (value, longest = 90) => (typeof value === "string" ? plain(value, { longest }) : "");

export function readSteps(log) {
  const list = readJson(log);
  if (!Array.isArray(list)) return [];
  return list
    .slice(-MAX_STEPS)
    .filter((step) => isPlain(step) && STEP_KINDS.includes(step.k) && Number.isFinite(step.t))
    .map((step) => ({
      t: count(step.t, 1e6),
      k: step.k,
      w: words(step.w),
      q: words(step.q),
      n: count(step.n ?? 1, 9999),
      cell: Number.isFinite(step.c) && Number.isFinite(step.r) ? [count(step.c, 200), count(step.r, 200)] : null,
    }));
}

export function readState(text) {
  const state = readJson(text);
  if (!isPlain(state)) return {};
  return {
    name: words(state.name, 40),
    money: count(state.money),
    part: count(state.part, 99),
    screen: words(state.screen, 24),
    device: words(state.device, 40),
    quality: words(state.quality, 12),
    version: words(state.version, 24),
    where: words(state.where, 12),
    big: state.big === true,
    speed: count(state.speed, 9),
    goals: (Array.isArray(state.goals) ? state.goals : []).filter(isPlain).slice(0, 6).map((goal) => ({ label: words(goal.label), done: goal.done === true, progress: words(goal.progress, 40) })),
  };
}

const isCell = (value) => Number.isInteger(value) && Math.abs(value) <= 200;
const cellsOnly = (list) => (Array.isArray(list) ? list : []).filter((thing) => isPlain(thing) && typeof thing.t === "string" && isCell(thing.c) && isCell(thing.r)).slice(0, 5000);

export function readSave(report) {
  const found = readJson(report.save);
  if (!isPlain(found)) return null;
  const level = report.level === "free" ? "free" : Number(report.level) - 1;
  if (found.lv !== level) return null;
  const key = level === "free" ? "s-free-zoo-1" : "s-" + level;
  if (!GAME_KEY.test(key)) return null;
  const wrapped = JSON.stringify({ app: "zoorito", format: 1, savedAt: 0, game: { prog: { stars: {} }, [key]: found } });
  const back = readGame(wrapped, { canLoad: (save) => !!openSave(save) });
  const save = back.entries?.[key];
  if (!save) return null;
  return { ...openSave(save), deco: cellsOnly(save.deco), lv: level, ...(level === "free" ? { zoo: "zoo-1" } : {}) };
}

export function readReport(raw) {
  if (wrongIn(raw)) return null;
  return { ...raw, text: cutText(raw.text), steps: readSteps(raw.log), state: readState(raw.state), zoo: readSave(raw) };
}
