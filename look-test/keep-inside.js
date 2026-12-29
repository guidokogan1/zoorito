const walk = (from, to, owns) => {
  const step = Math.sign(to - from);
  let last = from;
  while (last !== to && owns(last + step)) last += step;
  return last;
};

const rowInside = (c0, c1, r, owns) => {
  for (let c = Math.min(c0, c1); c <= Math.max(c0, c1); c++) if (!owns(c, r)) return false;
  return true;
};

export function keepInside([c0, r0], [c1, r1], owns) {
  const c = walk(c0, c1, (at) => owns(at, r0));
  const step = Math.sign(r1 - r0);
  let r = r0;
  while (r !== r1 && rowInside(c0, c, r + step, owns)) r += step;
  return [c, r];
}
