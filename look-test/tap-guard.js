export const GUARD_MS = 400;
const SAME_SPOT = 40;

export function createTapGuard({ now = () => performance.now() } = {}) {
  let last = null;
  let closed = null;
  let held = false;
  return {
    down(x, y) {
      held = !!closed && now() - closed.at < GUARD_MS && Math.hypot(x - closed.x, y - closed.y) < SAME_SPOT;
      if (!held) last = { x, y, at: now() };
      return held;
    },
    arm() {
      if (last && now() - last.at < GUARD_MS) closed = { ...last, at: now() };
    },
    get held() {
      return held;
    },
  };
}
