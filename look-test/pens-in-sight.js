const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const cellsOf = (paths) => Object.keys(paths).map((cell) => cell.split(",").map(Number));

export function walkable(paths, isDoor) {
  const cells = cellsOf(paths);
  const queue = cells.filter(([c, r]) => isDoor(c, r + 1));
  const reached = new Set(queue.map(String));
  while (queue.length) {
    const [c, r] = queue.pop();
    for (const [a, b] of NEXT) {
      const next = [c + a, r + b];
      if (!paths[String(next)] || reached.has(String(next))) continue;
      reached.add(String(next));
      queue.push(next);
    }
  }
  return reached;
}

export function pensInSight({ paths, encs }, isDoor) {
  const reached = walkable(paths || {}, isDoor);
  const beside = ({ c0, r0, w, h }) => {
    for (let c = c0; c < c0 + w; c++) if (reached.has(c + "," + (r0 - 1)) || reached.has(c + "," + (r0 + h))) return true;
    for (let r = r0; r < r0 + h; r++) if (reached.has(c0 - 1 + "," + r) || reached.has(c0 + w + "," + r)) return true;
    return false;
  };
  return new Set(encs.filter(beside).map((pen) => pen.id));
}
