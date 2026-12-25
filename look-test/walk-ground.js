const AROUND = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const key = (c, r) => c + "," + r;

export function routeOnFoot(from, goals, canStand, limit = 4000) {
  const wanted = new Set(goals.map(([c, r]) => key(c, r)));
  if (!wanted.size) return null;
  const came = new Map([[key(...from), null]]);
  const queue = [from];
  for (let i = 0; i < queue.length && i < limit; i++) {
    const [c, r] = queue[i];
    if (wanted.has(key(c, r))) {
      const steps = [];
      for (let at = [c, r]; at; at = came.get(key(...at))) steps.unshift(at);
      return steps;
    }
    for (const [dc, dr] of AROUND) {
      const next = [c + dc, r + dr];
      if (came.has(key(...next)) || !canStand(...next)) continue;
      if (dc && dr && !(canStand(c + dc, r) && canStand(c, r + dr))) continue;
      came.set(key(...next), [c, r]);
      queue.push(next);
    }
  }
  return null;
}

export function edgeOf(pen) {
  const out = [];
  for (let c = pen.c0; c < pen.c0 + pen.w; c++) out.push([c, pen.r0 - 1], [c, pen.r0 + pen.h]);
  for (let r = pen.r0; r < pen.r0 + pen.h; r++) out.push([pen.c0 - 1, r], [pen.c0 + pen.w, r]);
  return out;
}

export function lookoutsOf(pen, canStand, onPath) {
  const free = edgeOf(pen).filter(([c, r]) => canStand(c, r));
  const paved = free.filter(([c, r]) => onPath(c, r));
  return paved.length ? paved : free;
}

export function viewpoints(spots, farFrom, ideal, slack = 1.5) {
  const off = spots.map((spot) => Math.abs(farFrom(spot) - ideal));
  const best = Math.min(...off);
  return spots.filter((_, i) => off[i] <= best + slack);
}

export function slide([x, z], [dx, dz], fits) {
  if (fits(x + dx, z + dz)) return [x + dx, z + dz];
  if (fits(x + dx, z)) return [x + dx, z];
  if (fits(x, z + dz)) return [x, z + dz];
  return [x, z];
}

export const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
