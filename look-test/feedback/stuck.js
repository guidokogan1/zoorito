export const REFUSALS = 6;
export const QUIET_SECONDS = 200;

export function createStuckWatch({ refusals = REFUSALS, quiet = QUIET_SECONDS, told = [], remember = () => {} } = {}) {
  const offered = new Set(told);
  let at = {};
  let still = 0;
  let missedAt = 0;

  return {
    see({ level, progress, built = "", missed, seconds, free, waits = false }) {
      const moved = level !== at.level || progress !== at.progress;
      if (moved) missedAt = missed;
      still = moved || built !== at.built ? 0 : still + seconds;
      at = { level, progress, built };
      const why = missed - missedAt >= refusals ? "refusals" : !waits && still >= quiet ? "quiet" : null;
      if (!why || !free || offered.has(level)) return null;
      offered.add(level);
      remember([...offered]);
      return why;
    },
  };
}
