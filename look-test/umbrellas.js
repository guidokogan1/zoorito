export const UMBRELLA_PRICE = 15;
export const SALE_EVERY = 1.4;
export const RAIN_CROWD = 0.5;
export const RAIN_CROWD_STAND = 0.75;

const forgetful = (i) => (i * 0.618) % 1 < 0.5;

export function createUmbrellas() {
  const bought = new Set();
  let wait = 0;
  const has = (i, sold) => !sold || bought.has(i) || !forgetful(i);
  return {
    has,
    tick(dt, { raining, sold, stands, visitors }) {
      for (const i of bought) if (!visitors.some((v) => v.i === i)) bought.delete(i);
      if (!raining || !stands.length) {
        wait = 0;
        return null;
      }
      wait += dt * Math.min(2, stands.length);
      if (wait < SALE_EVERY) return null;
      let best = null;
      for (const { i, x, z } of visitors) {
        if (has(i, sold)) continue;
        for (const stand of stands) {
          const far = Math.hypot(stand.x - x, stand.z - z);
          if (!best || far < best.far) best = { i, stand, far };
        }
      }
      if (!best) return null;
      wait = 0;
      bought.add(best.i);
      return best;
    },
  };
}
