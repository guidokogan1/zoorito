const TINY = 300;
const LEAST_SIDE = 7;
const MOST_SIDE = 40;

function boundsOf(position) {
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < position.length; i++) {
    const axis = i % 3;
    if (position[i] < low[axis]) low[axis] = position[i];
    if (position[i] > high[axis]) high[axis] = position[i];
  }
  return { low, widest: Math.max(high[0] - low[0], high[1] - low[1], high[2] - low[2]) };
}

function standIns(position, wanted) {
  const { low, widest } = boundsOf(position);
  const cells = wanted < 1 ? Math.min(MOST_SIDE, Math.max(LEAST_SIDE, Math.ceil(widest / wanted))) : wanted;
  const size = widest / cells || 1;
  const side = cells + 1;
  const best = new Int32Array(side ** 3).fill(-1);
  const offs = new Float32Array(side ** 3).fill(Infinity);
  const boxOf = new Int32Array(position.length / 3);
  for (let v = 0; v < boxOf.length; v++) {
    const x = (position[v * 3] - low[0]) / size;
    const y = (position[v * 3 + 1] - low[1]) / size;
    const z = (position[v * 3 + 2] - low[2]) / size;
    const [bx, by, bz] = [Math.floor(x), Math.floor(y), Math.floor(z)];
    const box = (bx * side + by) * side + bz;
    const off = (x - bx - 0.5) ** 2 + (y - by - 0.5) ** 2 + (z - bz - 0.5) ** 2;
    boxOf[v] = box;
    if (off < offs[box]) [offs[box], best[box]] = [off, v];
  }
  return boxOf.map((box) => best[box]);
}

function faceKey(p, q, s, many) {
  const least = Math.min(p, q, s);
  if (least === p) return (p * many + q) * many + s;
  if (least === q) return (q * many + s) * many + p;
  return (s * many + p) * many + q;
}

export function coarseIndex(position, index, cells) {
  const count = index ? index.length : position.length / 3;
  const many = position.length / 3;
  const stand = standIns(position, cells);
  const at = index ? (i) => stand[index[i]] : (i) => stand[i];
  const drawn = new Set();
  const out = [];
  for (let i = 0; i + 2 < count; i += 3) {
    const [p, q, s] = [at(i), at(i + 1), at(i + 2)];
    if (p === q || q === s || p === s) continue;
    const key = faceKey(p, q, s, many);
    if (drawn.has(key)) continue;
    drawn.add(key);
    out.push(p, q, s);
  }
  return out;
}

export const worthCoarse = (triangles) => triangles > TINY;
