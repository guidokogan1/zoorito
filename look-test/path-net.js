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

function route(start, walk, isAnchor, canPave, limit) {
  const first = key(...start);
  const cost = new Map([[first, walk(...start) ? 0 : 1]]);
  const prev = new Map();
  let now = [first];
  let next = [];
  while (now.length || next.length) {
    if (!now.length) {
      now = next;
      next = [];
    }
    const k = now.pop();
    const [c, r] = parse(k);
    if (walk(c, r) && isAnchor(c, r)) return { goal: k, prev };
    const base = cost.get(k);
    for (const [dc, dr] of STEPS) {
      const nc = c + dc, nr = r + dr, nk = key(nc, nr);
      const step = walk(nc, nr) ? 0 : canPave(nc, nr) ? 1 : -1;
      if (step < 0) continue;
      const total = base + step;
      if (cost.has(nk) && cost.get(nk) <= total) continue;
      if (cost.size > limit) return null;
      cost.set(nk, total);
      prev.set(nk, k);
      (step ? next : now).push(nk);
    }
  }
  return null;
}

export function reconnect({ seeds, isWalk, isAnchor, canPave, limit = 20000 }) {
  const added = new Set();
  const walk = (c, r) => isWalk(c, r) || added.has(key(c, r));
  for (const seed of seeds) {
    const found = route(seed, walk, isAnchor, canPave, limit);
    if (!found) return { ok: false, add: [] };
    for (let k = found.goal; k; k = found.prev.get(k)) if (!walk(...parse(k))) added.add(k);
  }
  return { ok: true, add: [...added].map(parse) };
}
