const FEW = 30;
const FIRST = 0;
const STEP_MS = 14;
const FRAME_SHARE = 0.6;
const LEAST = 2;
const MOST = 24;

const nearestFirst = (pens, spot, at) => {
  const far = (pen) => {
    const [x, z] = at(pen);
    return (x - spot.x) ** 2 + (z - spot.z) ** 2;
  };
  return pens.map((pen) => [far(pen), pen]).sort((a, b) => a[0] - b[0]).map(([, pen]) => pen);
};

export function createWakeUp({ at, few = FEW, first = FIRST }) {
  let asleep = new Set();
  let batch = LEAST;
  return {
    get busy() {
      return asleep.size > 0;
    },
    awake: (pen) => !asleep.has(pen.id),
    begin(pens, spot) {
      batch = LEAST;
      const late = pens.length > few ? nearestFirst(pens, spot, at).slice(first) : [];
      asleep = new Set(late.map((pen) => pen.id));
    },
    next(pens, spot) {
      const waiting = nearestFirst(pens.filter((pen) => asleep.has(pen.id)), spot, at);
      asleep = new Set(waiting.slice(batch).map((pen) => pen.id));
    },
    took(ms, frame = 0) {
      const wanted = Math.max(STEP_MS, frame * FRAME_SHARE);
      batch = Math.round(Math.max(LEAST, Math.min(MOST, batch * 2, (batch * wanted) / Math.max(1, ms))));
    },
  };
}
