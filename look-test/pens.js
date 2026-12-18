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

export function defaultGate(pen, isPath) {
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
  return { side: "S", i: Math.floor((pen.w - 1) / 2) };
}

export function resolveGate(pen, isPath) {
  return isValidGate(pen, pen.gate) ? pen.gate : defaultGate(pen, isPath);
}

export function fenceRuns(pen, gate) {
  const runs = [];
  for (const side of SIDES) {
    const length = sideLength(pen, side);
    if (gate && gate.side === side) {
      if (gate.i > 0) runs.push({ side, from: 0, to: gate.i });
      if (gate.i + 1 < length) runs.push({ side, from: gate.i + 1, to: length });
    } else {
      runs.push({ side, from: 0, to: length });
    }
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
