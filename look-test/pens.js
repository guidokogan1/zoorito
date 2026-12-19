import { LARGE_PEN_M2, m2Of } from "./scale.js";

export const SIDES = Object.freeze(["N", "E", "S", "W"]);

export const sideLength = (pen, side) => (side === "N" || side === "S" ? pen.w : pen.h);

export function gateCells(pen, gate) {
  const { side, i } = gate;
  const { c0, r0, w, h } = pen;
  if (side === "N") return { inside: [c0 + i, r0], outside: [c0 + i, r0 - 1] };
  if (side === "S") return { inside: [c0 + i, r0 + h - 1], outside: [c0 + i, r0 + h] };
  if (side === "W") return { inside: [c0, r0 + i], outside: [c0 - 1, r0 + i] };
  return { inside: [c0 + w - 1, r0 + i], outside: [c0 + w, r0 + i] };
}

export function isValidGate(pen, gate) {
  return (
    !!gate &&
    SIDES.includes(gate.side) &&
    Number.isInteger(gate.i) &&
    gate.i >= 0 &&
    gate.i < sideLength(pen, gate.side)
  );
}

export function defaultGate(pen, isPath, distance) {
  const candidates = [];
  for (const side of ["S", "E", "W", "N"]) {
    const length = sideLength(pen, side);
    const middle = Math.floor((length - 1) / 2);
    const order = Array.from({ length }, (_, i) => i).sort(
      (a, b) => Math.abs(a - middle) - Math.abs(b - middle) || a - b,
    );
    for (const i of order) {
      const gate = { side, i };
      const [c, r] = gateCells(pen, gate).outside;
      if (isPath(c, r)) candidates.push(gate);
    }
  }
  if (candidates.length) return candidates[0];
  const nearest = distance && closestGate(pen, distance);
  return nearest || { side: "S", i: Math.floor((pen.w - 1) / 2) };
}

function closestGate(pen, distance) {
  let best = null;
  for (const side of ["S", "E", "W", "N"]) {
    for (let i = 0; i < sideLength(pen, side); i++) {
      const gate = { side, i };
      const [c, r] = gateCells(pen, gate).outside;
      const d = distance(c, r);
      if (Number.isFinite(d) && (!best || d < best.d)) best = { gate, d };
    }
  }
  return best && best.gate;
}

export function resolveGate(pen, isPath, distance) {
  return isValidGate(pen, pen.gate) ? pen.gate : defaultGate(pen, isPath, distance);
}

const insideKey = (pen, gate) => gateCells(pen, gate).inside.join(",");

export function penGates(pen) {
  return [pen.gate, pen.gate2].filter((gate) => isValidGate(pen, gate));
}

export function gateSlots(pen, canUse) {
  const taken = new Set(penGates(pen).map((gate) => insideKey(pen, gate)));
  const slots = [];
  for (const side of SIDES) {
    for (let i = 0; i < sideLength(pen, side); i++) {
      const gate = { side, i };
      if (taken.has(insideKey(pen, gate))) continue;
      const [c, r] = gateCells(pen, gate).outside;
      if (canUse(c, r)) slots.push(gate);
    }
  }
  return slots;
}

export const isLargePen = (pen) => m2Of(pen.w * pen.h) >= LARGE_PEN_M2;

export const canAddGate = (pen) => isLargePen(pen) && !isValidGate(pen, pen.gate2);

export function fitSecondGate(pen) {
  const gate = pen.gate2;
  if (!gate || !SIDES.includes(gate.side) || !Number.isInteger(gate.i)) return null;
  const fitted = { side: gate.side, i: Math.max(0, Math.min(gate.i, sideLength(pen, gate.side) - 1)) };
  if (!isValidGate(pen, pen.gate) || insideKey(pen, fitted) !== insideKey(pen, pen.gate)) return fitted;
  return gateSlots({ ...pen, gate2: null }, () => true)[0] || null;
}

export function fenceRuns(pen, gates) {
  const list = [].concat(gates || []);
  const runs = [];
  for (const side of SIDES) {
    const length = sideLength(pen, side);
    const cuts = list.filter((gate) => gate.side === side).map((gate) => gate.i).sort((a, b) => a - b);
    let from = 0;
    for (const i of cuts) {
      if (i > from) runs.push({ side, from, to: i });
      from = i + 1;
    }
    if (from < length) runs.push({ side, from, to: length });
  }
  return runs;
}

export function runEndpoints(pen, run, tile, half) {
  const { c0, r0, w, h } = pen;
  const x0 = (c0 - half.w) * tile;
  const x1 = (c0 + w - half.w) * tile;
  const z0 = (r0 - half.h) * tile;
  const z1 = (r0 + h - half.h) * tile;
  if (run.side === "N") return [x0 + run.from * tile, z0, x0 + run.to * tile, z0];
  if (run.side === "S") return [x0 + run.from * tile, z1, x0 + run.to * tile, z1];
  if (run.side === "W") return [x0, z0 + run.from * tile, x0, z0 + run.to * tile];
  return [x1, z0 + run.from * tile, x1, z0 + run.to * tile];
}
