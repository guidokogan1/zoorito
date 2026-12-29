const MARGIN = 46;
const SPEED = 520;
const SLACK = 24;

const pull = (at, from, low, high) => {
  const [first, last] = [Math.min(low + MARGIN, from - SLACK), Math.max(high - MARGIN, from + SLACK)];
  return at < first ? (first - at) / MARGIN : at > last ? (last - at) / MARGIN : 0;
};
const clamp = (value) => Math.max(-1, Math.min(1, value));

export function edgePan({ x, y }, view, dt, from = { x: (view.left + view.right) / 2, y: (view.top + view.bottom) / 2 }) {
  const dx = clamp(pull(x, from.x, view.left, view.right)) * SPEED * dt;
  const dy = clamp(pull(y, from.y, view.top, view.bottom)) * SPEED * dt;
  return dx || dy ? { dx, dy } : null;
}
