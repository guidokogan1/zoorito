import { MAX_VALUE } from "./cloud-save.js";

export const KEPT = 10;
export const EVERY = 10 * 60_000;
export const BIN = "borrados";
const SAME_MOMENT = 60_000;

const newest = (one, two) => two.t - one.t;

const slotFor = (shelf) => {
  const taken = new Set(shelf.map((one) => one.slot));
  for (let slot = 0; slot < KEPT; slot++) if (!taken.has(slot)) return slot;
  return [...shelf].sort(newest).at(-1).slot;
};

export function createVersions({ remote, loadQueue, saveQueue, now = Date.now }) {
  const shelves = new Map();
  let queue = loadQueue() || [];
  let line = Promise.resolve();
  const inTurn = (job) => (line = line.then(job, job));

  const shelfOf = async (ring) => {
    if (!shelves.has(ring)) shelves.set(ring, (await remote.list(ring)).sort(newest));
    return shelves.get(ring);
  };

  const store = async ({ ring, name, v, t }) => {
    const shelf = await shelfOf(ring);
    if (shelf[0]?.v === v) return;
    const sameMoment = ring !== BIN && shelf[0] && t - shelf[0].t < SAME_MOMENT;
    const slot = sameMoment ? shelf[0].slot : slotFor(shelf);
    const entry = { ring, slot, name, v, t };
    await remote.put(entry);
    shelves.set(ring, [entry, ...shelf.filter((one) => one.slot !== slot)].sort(newest));
  };

  const drain = async () => {
    while (queue.length) {
      const [first] = queue;
      await store(first);
      queue = queue.filter((one) => one !== first);
      saveQueue(queue);
    }
  };

  const fits = (v) => typeof v === "string" && v.length <= MAX_VALUE;

  return {
    offer: ({ ring, name, v }) =>
      inTurn(async () => {
        await drain();
        if (!fits(v)) return;
        const [last] = await shelfOf(ring);
        if (last && now() - last.t < EVERY) return;
        shelves.delete(ring);
        await store({ ring, name, v, t: now() });
      }),
    keep({ ring, name, v }) {
      if (!fits(v)) return Promise.resolve();
      queue = [...queue, { ring, name, v, t: now() }].slice(-KEPT);
      saveQueue(queue);
      return inTurn(drain);
    },
    list: (ring) =>
      inTurn(async () => {
        await drain();
        shelves.delete(ring);
        return [...(await shelfOf(ring))];
      }),
    drop: (ring) =>
      inTurn(async () => {
        const shelf = await shelfOf(ring);
        if (shelf.length) await remote.drop(shelf);
        shelves.set(ring, []);
      }),
    forget() {
      shelves.clear();
      queue = [];
      saveQueue(queue);
    },
  };
}

const sameDay = (one, two) => one.toDateString() === two.toDateString();

export function momentText(t, today = new Date()) {
  const date = new Date(t);
  const hour = date.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false });
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (sameDay(date, today)) return "Hoy, " + hour;
  if (sameDay(date, yesterday)) return "Ayer, " + hour;
  return date.toLocaleDateString("es-AR", { day: "numeric", month: "long" }) + ", " + hour;
}
