const key = (c, r) => c + "," + r;
const parse = (k) => k.split(",").map(Number);
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function penSite({ c0, r0, w, h, owned, penAt, blockerAt, isPath }) {
  const paths = [];
  for (let c = c0; c < c0 + w; c++)
    for (let r = r0; r < r0 + h; r++) {
      if (!owned(c, r)) return { ok: false, reason: "land", paths: [] };
      if (penAt(c, r)) return { ok: false, reason: "pen", paths: [] };
      if (blockerAt(c, r)) return { ok: false, reason: "thing", paths: [] };
      if (isPath(c, r)) paths.push([c, r]);
    }
  return { ok: true, reason: null, paths };
}

export function reaches(start, isWalk, isAnchor, limit = 20000) {
  const [sc, sr] = start;
  if (!isWalk(sc, sr)) return false;
  const seen = new Set([key(sc, sr)]);
  const queue = [start];
  for (let i = 0; i < queue.length && seen.size <= limit; i++) {
    const [c, r] = queue[i];
    if (isAnchor(c, r)) return true;
    for (const [dc, dr] of STEPS) {
      const k = key(c + dc, r + dr);
      if (seen.has(k) || !isWalk(c + dc, r + dr)) continue;
      seen.add(k);
      queue.push([c + dc, r + dr]);
    }
  }
  return false;
}

const PAVE = 400;
const BEND = 1;

function route(starts, walk, isEnd, canPave, limit) {
  const cost = new Map();
  const prev = new Map();
  const buckets = new Map([[0, []], [PAVE, []]]);
  for (const start of starts) {
    const first = key(...start) + ",-1";
    cost.set(first, walk(...start) ? 0 : PAVE);
    buckets.get(cost.get(first)).push(first);
  }
  let pending = starts.length;
  for (let at = 0; pending; at++) {
    const bucket = buckets.get(at);
    if (!bucket) continue;
    for (let i = 0; i < bucket.length; i++) {
      pending--;
      const state = bucket[i];
      if (cost.get(state) !== at) continue;
      const [c, r, heading] = parse(state);
      if (isEnd(c, r)) {
        const cells = [];
        for (let k = state; k; k = prev.get(k)) cells.push(parse(k).slice(0, 2));
        return cells;
      }
      for (let turn = 0; turn < STEPS.length; turn++) {
        const [nc, nr] = [c + STEPS[turn][0], r + STEPS[turn][1]];
        const paved = walk(nc, nr);
        if (!paved && !canPave(nc, nr)) continue;
        const total = at + (paved ? 0 : PAVE + (heading >= 0 && heading !== turn ? BEND : 0));
        const next = key(nc, nr) + "," + turn;
        if (cost.has(next) && cost.get(next) <= total) continue;
        if (cost.size > limit * STEPS.length) return null;
        cost.set(next, total);
        prev.set(next, state);
        if (!buckets.has(total)) buckets.set(total, []);
        buckets.get(total).push(next);
        pending++;
      }
    }
    buckets.delete(at);
  }
  return null;
}

export const shortestLink = ({ starts, isWalk, isEnd, canPave, limit = 20000 }) => route(starts, isWalk, isEnd, canPave, limit);

export function reconnect({ seeds, isWalk, isAnchor, canPave, limit = 20000 }) {
  const added = new Set();
  const walk = (c, r) => isWalk(c, r) || added.has(key(c, r));
  for (const seed of seeds) {
    const found = route([seed], walk, (c, r) => walk(c, r) && isAnchor(c, r), canPave, limit);
    if (!found) return { ok: false, add: [] };
    for (const cell of found) if (!walk(...cell)) added.add(key(...cell));
  }
  return { ok: true, add: [...added].map(parse) };
}
