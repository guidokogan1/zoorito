const MARK = "zoorito";
const FORMAT = 1;
const MAX_CHARS = 20_000_000;
const ZOO_ID = /^[\w-]{1,40}$/;
const MARKUP = /[<>"`]/;
export const GAME_KEY = /^(prog|last|avatar|own|use|tix|loss|rescued|farmCard|taughtEntry|mapOpened|mapPainted|mapStars|free-slots|free-active|s-(\d{1,3}|free(-[\w-]{1,40})?))$/;

const isPlain = (value) => !!value && typeof value === "object" && !Array.isArray(value);

const plainText = (key, value) => {
  if (MARKUP.test(key)) return undefined;
  return typeof value === "string" ? value.replace(new RegExp(MARKUP, "g"), "") : value;
};

const cleanSlots = (slots) =>
  (Array.isArray(slots) ? slots : [])
    .filter((slot) => isPlain(slot) && ZOO_ID.test(slot.id))
    .map((slot) => ({ ...slot, name: String(slot.name ?? "").trim().slice(0, 32) || "Mi zoo" }));

export function summarize(entries) {
  const progress = entries.prog;
  const stars = isPlain(progress?.stars) ? Object.values(progress.stars) : [];
  const zoos = Array.isArray(entries["free-slots"]) ? entries["free-slots"].length : 0;
  return {
    levels: stars.filter((count) => count > 0).length,
    stars: stars.reduce((sum, count) => sum + Math.max(0, Math.min(3, Number(count) || 0)), 0),
    zoos,
  };
}

const highest = (one = {}, two = {}) => {
  const best = { ...one };
  for (const [key, value] of Object.entries(two)) best[key] = Math.max(Number(best[key]) || 0, Number(value) || 0);
  return best;
};

export function mergeProgress(mine, theirs) {
  const one = isPlain(mine) ? mine : {};
  const two = isPlain(theirs) ? theirs : {};
  return {
    ...two,
    ...one,
    seen: !!(one.seen || two.seen),
    stars: highest(one.stars, two.stars),
    pass: highest(one.pass, two.pass),
    tries: highest(one.tries, two.tries),
  };
}

export function packGame(entries, savedAt = Date.now()) {
  const game = {};
  for (const [key, value] of Object.entries(entries)) if (GAME_KEY.test(key) && value != null) game[key] = value;
  return JSON.stringify({ app: MARK, format: FORMAT, savedAt, game });
}

export function readGame(text, { canLoad = () => true } = {}) {
  if (typeof text !== "string" || text.length > MAX_CHARS) return { error: "file" };
  let parsed;
  try {
    parsed = JSON.parse(text, plainText);
  } catch {
    return { error: "file" };
  }
  if (!isPlain(parsed) || parsed.app !== MARK || !isPlain(parsed.game)) return { error: "file" };
  if (!(parsed.format <= FORMAT)) return { error: "newer" };
  const entries = {};
  for (const [key, value] of Object.entries(parsed.game)) {
    if (!GAME_KEY.test(key) || value == null) continue;
    if (/^s-/.test(key) && !canLoad(value)) return { error: "newer" };
    entries[key] = key === "free-slots" ? cleanSlots(value) : value;
  }
  if (!isPlain(entries.prog) || !isPlain(entries.prog.stars)) return { error: "file" };
  return { entries, savedAt: Number(parsed.savedAt) || 0, summary: summarize(entries) };
}

export const fileName = (date) => "zoorito-" + date.toISOString().slice(0, 10) + ".json";
