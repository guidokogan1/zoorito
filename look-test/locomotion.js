import { CLIMBABLE_MAX_FENCE } from "./movement.js";

const NEIGHBORS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
const COST = { path: 1, land: 1.25, water: 1.6 };
const CROSS_COST = { gate: 0, hop: 2.5, climb: 4 };

export const cellKey = (c, r) => c + "," + r;

export function crossingKind(move, fenceHeight) {
  if (move.fence === "jump" && move.jumpH >= fenceHeight) return "hop";
  if (move.fence === "climb" && fenceHeight <= CLIMBABLE_MAX_FENCE) return "climb";
  return null;
}

function penIndex(pens) {
  const byCell = new Map();
  for (const pen of pens) {
    for (let c = pen.c0; c < pen.c0 + pen.w; c++) {
      for (let r = pen.r0; r < pen.r0 + pen.h; r++) byCell.set(cellKey(c, r), pen);
    }
  }
  return byCell;
}

function isGateEdge(pen, gateOf, inside, outside) {
  return [].concat(gateOf(pen)).some(
    (gate) => gate.inside[0] === inside[0] && gate.inside[1] === inside[1] && gate.outside[0] === outside[0] && gate.outside[1] === outside[1],
  );
}

function edgeCrossing({ from, to, byCell, gateOf, fenceHeightOf, move }) {
  const fromPen = byCell.get(cellKey(from[0], from[1])) || null;
  const toPen = byCell.get(cellKey(to[0], to[1])) || null;
  if (fromPen === toPen) return { ok: true, kind: null, height: 0 };
  if (toPen && !move.entersPens) return { ok: false };
  const leaving = fromPen && !toPen ? fromPen : null;
  const entering = toPen && !fromPen ? toPen : null;
  const height = Math.max(fromPen ? fenceHeightOf(fromPen) : 0, toPen ? fenceHeightOf(toPen) : 0);
  if (leaving && isGateEdge(leaving, gateOf, from, to)) return { ok: true, kind: "gate", height: 0 };
  if (entering && isGateEdge(entering, gateOf, to, from)) return { ok: true, kind: "gate", height: 0 };
  const kind = crossingKind(move, height);
  return kind ? { ok: true, kind, height } : { ok: false };
}

export function findRoute({ start, goals, bounds, pens, gateOf, fenceHeightOf, isPath, isWater, isBlocked, move }) {
  const byCell = penIndex(pens);
  const goalSet = new Set(goals.map(([c, r]) => cellKey(c, r)));
  const startKey = cellKey(start[0], start[1]);
  const best = new Map([[startKey, 0]]);
  const came = new Map();
  const open = [[0, start[0], start[1]]];
  while (open.length) {
    let pick = 0;
    for (let i = 1; i < open.length; i++) if (open[i][0] < open[pick][0]) pick = i;
    const [cost, c, r] = open.splice(pick, 1)[0];
    const key = cellKey(c, r);
    if (cost > best.get(key)) continue;
    if (goalSet.has(key)) return rebuild(came, key, start);
    for (const [dc, dr] of NEIGHBORS) {
      const nc = c + dc;
      const nr = r + dr;
      if (nc < bounds.c0 || nr < bounds.r0 || nc >= bounds.c1 || nr >= bounds.r1) continue;
      if (isBlocked(nc, nr)) continue;
      const wet = isWater(nc, nr);
      if (wet && !move.swim) continue;
      const crossing = edgeCrossing({ from: [c, r], to: [nc, nr], byCell, gateOf, fenceHeightOf, move });
      if (!crossing.ok) continue;
      const terrain = wet ? COST.water : isPath(nc, nr) ? COST.path : COST.land;
      const next = cost + terrain + (crossing.kind ? CROSS_COST[crossing.kind] : 0);
      const nk = cellKey(nc, nr);
      if (next < (best.get(nk) ?? Infinity)) {
        best.set(nk, next);
        came.set(nk, { from: key, kind: crossing.kind, height: crossing.height });
        open.push([next, nc, nr]);
      }
    }
  }
  return null;
}

function rebuild(came, endKey, start) {
  const steps = [];
  let key = endKey;
  while (came.has(key)) {
    const [c, r] = key.split(",").map(Number);
    const { from, kind, height } = came.get(key);
    steps.push({ c, r, kind, height });
    key = from;
  }
  steps.reverse();
  return [{ c: start[0], r: start[1], kind: null, height: 0 }, ...steps];
}
