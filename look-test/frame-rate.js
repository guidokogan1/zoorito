export const SMOOTH = 60;
export const CALM = 30;
export const STILL = 15;
const HANDS_OFF = { phone: 1.5, desk: 20 };
const EARLY = 0.65;

export function frameRate({ phone, idle, moving = false, frozen = false, covered = false }) {
  if (covered) return CALM;
  if (moving || idle < HANDS_OFF.phone) return SMOOTH;
  if (frozen) return STILL;
  return idle < (phone ? HANDS_OFF.phone : HANDS_OFF.desk) ? SMOOTH : CALM;
}

export function createFrameGate() {
  let last = -Infinity;
  return {
    opens(now, rate) {
      if (now - last < EARLY / rate) return false;
      last = now;
      return true;
    },
  };
}
