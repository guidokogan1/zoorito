export const MAX_STEPS = 60;
export const KINDS = ["level", "tool", "put", "take", "move", "resize", "paint", "refused", "open", "hint", "goal", "won", "lost", "said", "error", "undo", "speed"];

const LONGEST = 90;
const SAME_WITHIN = 4;
const SERIOUS = ["warn", "bad", "error"];
const ADDS_UP = ["put", "take", "paint"];
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/g;

export function plain(words, { names = [], longest = LONGEST } = {}) {
  let text = String(words ?? "").replace(EMAIL, "…");
  for (const name of names) if (name) text = text.replaceAll(name, "Mi zoo");
  text = text.replace(/[<>"`]/g, "").replace(/\s+/g, " ").trim();
  return text.length > longest ? text.slice(0, longest - 1) + "…" : text;
}

const place = (reason) => String(reason ?? "").replace(/\bhttps?:\/\/[^\s)]*\/([^\s/?#)]+)[^\s):]*/g, "$1");

export function createFlight({ now = () => performance.now(), max = MAX_STEPS, names = () => [], where = () => null } = {}) {
  let steps = [];
  let turn = null;
  let before = () => {};
  let refusals = 0;
  let hushed = false;
  const seconds = () => Math.max(0, Math.round(now() / 1000));

  const add = (kind, words = "", { cell = null, why = "", count = 1 } = {}) => {
    const step = { t: seconds(), k: kind, w: plain(words, { names: names() }) };
    if (why) step.q = plain(why, { names: names() });
    if (cell) [step.c, step.r] = cell;
    if (count > 1) step.n = count;
    const last = steps.at(-1);
    const same = last && last.k === step.k && last.w === step.w && (last.q || "") === (step.q || "");
    if (same && !ADDS_UP.includes(kind) && kind !== "refused") {
      if (step.t - last.t > SAME_WITHIN) steps.push(step);
    } else if (same && step.t - last.t <= SAME_WITHIN) {
      last.n = (last.n || 1) + count;
      last.t = step.t;
    } else steps.push(step);
    if (steps.length > max) steps = steps.slice(-max);
  };

  const close = () => {
    if (!turn) return;
    const { missed, said } = turn;
    turn = null;
    if (missed && (missed.tool || said)) {
      refusals++;
      add("refused", missed.tool, { cell: missed.cell, why: said?.text });
    } else if (said && SERIOUS.includes(said.status)) add("said", said.text);
  };
  const thisTurn = () => {
    if (!turn) {
      turn = {};
      queueMicrotask(close);
    }
    return turn;
  };
  const note = (kind, words, more) => {
    if (hushed) return;
    before();
    close();
    add(kind, words, more);
  };

  return {
    note,
    add,
    hush(job) {
      hushed = true;
      try {
        return job();
      } finally {
        hushed = false;
      }
    },
    catchUp(look) {
      before = look;
    },
    missed(tool = "") {
      before();
      thisTurn().missed = { tool, cell: where() };
    },
    said(text, status = "info") {
      thisTurn().said = { text, status };
    },
    listenTo(toast) {
      const show = toast.show;
      toast.show = (text, options) => {
        this.said(text, options?.status);
        return show(text, options);
      };
    },
    broke(reason, at = "") {
      note("error", place(reason) + (at ? " · " + place(at) : ""));
    },
    steps() {
      before();
      close();
      return steps.map((step) => ({ ...step }));
    },
    get refusals() {
      return refusals;
    },
  };
}
