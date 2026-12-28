const MARGIN = 46;
const SPEED = 520;

const pull = (at, low, high) => (at < low + MARGIN ? (low + MARGIN - at) / MARGIN : at > high - MARGIN ? (high - MARGIN - at) / MARGIN : 0);
const clamp = (value) => Math.max(-1, Math.min(1, value));

export function edgePan({ x, y }, view, dt) {
  const dx = clamp(pull(x, view.left, view.right)) * SPEED * dt;
  const dy = clamp(pull(y, view.top, view.bottom)) * SPEED * dt;
  return dx || dy ? { dx, dy } : null;
}
