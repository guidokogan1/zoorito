import { GAME_KEY, mergeProgress } from "./backup.js";

export const MAX_VALUE = 900_000;
const BATCH_CHARS = 4_000_000;
const SHORT_GAP = 3 * 60_000;
const ZOO = /^s-free-(.+)$/;
const LEVEL = /^s-(\d+|free)$/;

const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const starsOf = (save) => (Array.isArray(save?.got) ? save.got.filter(Boolean).length : 0);
const union = (one, two) => [...new Set([...(one || []), ...(two || [])])];
const highest = (one, two) => {
  const best = { ...one };
  for (const [key, value] of Object.entries(two || {})) best[key] = Math.max(best[key] || 0, value || 0);
  return best;
};

export function mergeSlots(mine, theirs) {
  const slots = new Map((theirs || []).map((slot) => [slot.id, slot]));
  for (const slot of mine || []) slots.set(slot.id, slot);
  return [...slots.values()];
}

const MERGE = {
  prog: mergeProgress,
  own: union,
  mapPainted: union,
  mapOpened: union,
  tix: (one, two) => Math.max(one || 0, two || 0),
  mapStars: (one, two) => Math.max(one || 0, two || 0),
  rescued: (one, two) => Math.max(one || 0, two || 0),
  farmCard: (one, two) => !!(one || two),
  taughtEntry: (one, two) => !!(one || two),
  loss: highest,
  "free-slots": mergeSlots,
};

const SINCE = {
  tix: (one, two, base) => Math.max(0, two + one - base),
  "free-slots": (one, two, base) => {
    const [mineIds, theirIds] = [one, two].map((slots) => new Set(slots.map((slot) => slot.id)));
    const erased = new Set(base.map((slot) => slot.id).filter((id) => !mineIds.has(id) || !theirIds.has(id)));
    return mergeSlots(one, two).filter((slot) => !erased.has(slot.id));
  },
};

export function settle(key, mine, theirs, last = null) {
  const one = parse(mine.v);
  const two = parse(theirs.v);
  if (one == null) return { v: theirs.v };
  if (two == null) return { v: mine.v };
  const base = parse(last);
  if (SINCE[key] && base != null) return { v: JSON.stringify(SINCE[key](one, two, base)) };
  if (MERGE[key]) return { v: JSON.stringify(MERGE[key](one, two)) };
  if (!LEVEL.test(key) && !ZOO.test(key)) return { v: mine.known && mine.t > theirs.t ? mine.v : theirs.v };
  if (mine.known && mine.t - mine.syncedAt <= SHORT_GAP) return { v: theirs.v };
  const mineWins = !mine.known && starsOf(one) !== starsOf(two) ? starsOf(one) > starsOf(two) : mine.t > theirs.t;
  const [kept, other] = mineWins ? [mine.v, two] : [theirs.v, one];
  const worthKeeping = ZOO.test(key) && other.anims?.length > 0;
  return { v: kept, spare: worthKeeping ? other : null };
}

export function createCloudSave({ read, write, keys, remote, loadMeta, saveMeta, spareName = (name) => name, now = Date.now }) {
  const blank = () => ({ uid: null, rev: {}, t: {}, at: {}, dirty: {}, base: {} });
  let meta = { ...blank(), ...loadMeta() };
  const keep = () => saveMeta(meta);
  const isDirty = (key) => !!meta.dirty[key] || (!(key in meta.rev) && read(key) != null);
  const pending = () => union(keys(), Object.keys(meta.dirty)).filter((key) => GAME_KEY.test(key) && read(key) != null && isDirty(key));

  const accept = (key, value, changed) => {
    if (read(key) === value) return;
    write(key, value);
    changed.push(key);
  };

  const keepSpares = (spares, changed) => {
    if (!spares.length) return;
    let slots = parse(read("free-slots")) || [];
    for (const { id, save } of spares) {
      const base = id.slice(0, 24);
      let copy = 2;
      while (slots.some((slot) => slot.id === base + "-" + copy)) copy++;
      const spareId = base + "-" + copy;
      const name = slots.find((slot) => slot.id === id)?.name || id;
      slots = [...slots, { id: spareId, name: spareName(name) }];
      accept("s-free-" + spareId, JSON.stringify({ ...save, zoo: spareId }), changed);
      meta.dirty["s-free-" + spareId] = 1;
    }
    accept("free-slots", JSON.stringify(slots), changed);
    meta.dirty["free-slots"] = 1;
  };

  const absorb = (docs) => {
    if (!docs.length && Object.keys(meta.rev).length) {
      meta = blank();
      keep();
      throw Object.assign(new Error("account erased"), { code: "auth/user-not-found" });
    }
    const changed = [];
    const spares = [];
    const seen = new Set();
    for (const { key, v, rev, t } of docs) {
      if (!GAME_KEY.test(key) || typeof v !== "string") continue;
      seen.add(key);
      const value = read(key);
      const base = meta.rev[key];
      if (value === v) delete meta.dirty[key];
      else if (value == null || !isDirty(key)) accept(key, v, changed);
      else if (base !== rev) {
        const mine = { v: value, t: meta.t[key] || 0, known: base !== undefined, syncedAt: meta.at[key] || 0 };
        const result = settle(key, mine, { v, t }, meta.base[key]);
        accept(key, result.v, changed);
        if (result.spare) spares.push({ id: ZOO.exec(key)[1], save: result.spare });
        if (result.v === v) delete meta.dirty[key];
        else meta.dirty[key] = 1;
      }
      meta.rev[key] = rev;
      if (SINCE[key]) meta.base[key] = v;
      if (!meta.dirty[key]) {
        meta.t[key] = t;
        meta.at[key] = t;
      }
    }
    for (const key of Object.keys(meta.rev)) if (!seen.has(key)) delete meta.rev[key];
    keepSpares(spares, changed);
    keep();
    return changed;
  };

  const batches = () => {
    const groups = [];
    let size = Infinity;
    for (const key of pending()) {
      const v = read(key);
      if (v.length > MAX_VALUE) continue;
      if (size + v.length > BATCH_CHARS) {
        groups.push([]);
        size = 0;
      }
      size += v.length;
      groups.at(-1).push({ key, v, rev: (meta.rev[key] || 0) + 1, t: meta.t[key] || now() });
    }
    return groups;
  };

  const send = async () => {
    for (const group of batches()) {
      await remote.push(group);
      for (const { key, v, rev, t } of group) {
        meta.rev[key] = rev;
        meta.at[key] = t;
        if (SINCE[key]) meta.base[key] = v;
        if (read(key) === v) delete meta.dirty[key];
      }
      keep();
    }
  };

  const clash = (docs, key) => {
    const doc = docs.find((one) => one.key === key);
    return !!doc && isDirty(key) && meta.rev[key] !== doc.rev && read(key) !== doc.v;
  };

  let queue = Promise.resolve();
  const inTurn = (job) => (queue = queue.then(job, job));

  return {
    get uid() {
      return meta.uid;
    },
    touch(key) {
      if (!GAME_KEY.test(key)) return;
      meta.t[key] = now();
      meta.dirty[key] = 1;
      keep();
    },
    pending,
    tooBig: () => pending().filter((key) => read(key).length > MAX_VALUE),
    bind(uid) {
      if (meta.uid === uid) return;
      meta = { ...blank(), t: meta.uid ? {} : meta.t, uid };
      keep();
    },
    release() {
      meta = blank();
      keep();
    },
    pull: () => inTurn(async () => absorb(await remote.list())),
    push: (playing, onChange = () => {}) =>
      inTurn(async () => {
        try {
          await send();
          return {};
        } catch (error) {
          if (!error.stale) throw error;
          const docs = await remote.list();
          if (playing && clash(docs, playing)) return { parked: true };
          const before = JSON.stringify(meta.rev);
          const changed = absorb(docs);
          if (before === JSON.stringify(meta.rev)) throw error;
          onChange(changed);
          await send();
          return {};
        }
      }),
  };
}
