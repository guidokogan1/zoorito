const hash = (n) => {
  const h = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return h - Math.floor(h);
};
const frac = (n) => n - Math.floor(n);
const ramp = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function shag({ masses, axis, strands = 22, tiers = 4, height = 0.05, edge = () => 1 }) {
  const [[ax, ay], [bx, by]] = axis;
  const long = Math.hypot(bx - ax, by - ay);
  const [ux, uy] = [(bx - ax) / long, (by - ay) / long];

  const cover = (x, y, z) => {
    let best = 9;
    for (const [[cx, cy], [rx, ry, rz]] of masses) best = Math.min(best, Math.hypot((x - cx) / rx, (y - cy) / ry, z / rz));
    return ramp(1.5, 1.14, best) * edge(x, y, z);
  };

  const tuft = (x, y, z) => {
    const [dx, dy] = [x - ax, y - ay];
    const along = dx * ux + dy * uy;
    const around = Math.atan2(Math.abs(z), dx * -uy + dy * ux);
    const flow = along + 0.05 * Math.sin(around * 5 + 1.3);
    let top = 0;
    for (let layer = 0; layer < 3; layer++) {
      const u = (around / Math.PI) * (strands / 2) + layer / 3 + 0.35 * Math.sin(flow * 11 + layer * 2.1);
      const id = Math.floor(u);
      const t = frac(flow * tiers + hash(id * 3.1 + layer * 17.3));
      const across = Math.abs(u - id - 0.5) * 2;
      const wide = t < 0.55 ? 0.72 + 0.5 * t : Math.max(0.02, 1 - ((t - 0.55) / 0.45) ** 1.7);
      const round = Math.max(0, 1 - (across / wide) ** 2);
      top = Math.max(top, Math.sqrt(round) * (0.25 + 0.75 * t) * (0.8 + 0.2 * hash(id + layer * 5)));
    }
    return top;
  };

  return { cover, tuft, relief: (x, y, z) => {
    const keep = cover(x, y, z);
    return keep > 0.01 ? -keep * height * tuft(x, y, z) : 0;
  } };
}
