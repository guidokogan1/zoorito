export const GUARD_MS = 400;
export const STEP_MS = 180;
const SAME_SPOT = 40;

export function createTapGuard({ now = () => performance.now() } = {}) {
  let last = null;
  let closed = null;
  let held = false;
  return {
    down(x, y) {
      held = !!closed && now() - closed.at < closed.lasts && Math.hypot(x - closed.x, y - closed.y) < SAME_SPOT;
      if (!held) last = { x, y, at: now() };
      return held;
    },
    arm(lasts = GUARD_MS) {
      if (last && now() - last.at < GUARD_MS) closed = { ...last, at: now(), lasts };
    },
    get held() {
      return held;
    },
  };
}
