const RISE = 0.42;
const LEAVE = 0.2;
const SPREAD = 0.45;
const OVERSHOOT = 1.4;
const SLIDE = 13;
const FALL = 0.5;
const LANDING = 0.4;
const DROP = 0.9;
const GROW = 0.45;
const GROW_FROM = 0.25;

const clamp01 = (t) => Math.min(1, Math.max(0, t));

export const springUp = (t) => {
  const k = clamp01(t) - 1;
  return 1 + (OVERSHOOT + 1) * k ** 3 + OVERSHOOT * k ** 2;
};

export const sinkDown = (t) => 1 - clamp01(t) ** 2;

export function landing(seconds) {
  const t = clamp01(seconds / LANDING);
  if (t < FALL) {
    const u = t / FALL;
    return { lift: DROP * (1 - u * u), wide: 0.7 + 0.3 * u, tall: 0.7 + 0.3 * u, landed: false, over: false };
  }
  const u = (t - FALL) / (1 - FALL);
  const squash = Math.sin(u * Math.PI * 1.5) * (1 - u) * 0.24;
  return { lift: 0, wide: 1 + squash * 0.6, tall: 1 - squash, landed: true, over: t >= 1 };
}

export function growing(seconds) {
  const t = clamp01(seconds / GROW);
  const size = GROW_FROM + (1 - GROW_FROM) * (1 - (1 - t) ** 3);
  return { lift: 0, wide: size, tall: size, landed: t > 0.3, over: t >= 1 };
}

export function waveDelays(spots, [ox, oz], spread = SPREAD) {
  const far = spots.map(([x, z]) => Math.hypot(x - ox, z - oz));
  const nearest = Math.min(...far);
  const longest = Math.max(...far.map((d) => d - nearest), 1);
  const total = spread * Math.min(1, longest / 8);
  return far.map((d) => ((d - nearest) / longest) * total);
}

export function createArrivals({ rise = RISE, spread = SPREAD, lateness = 0 } = {}) {
  let known = new Map();
  let clock = 0;
  const leaving = new Map();
  const off = (item) => item.at.reduce((far, v, i) => Math.max(far, Math.abs(v - item.to[i])), 0);

  return {
    settle(items) {
      known = new Map(items.map((item) => [item.key, { ...item, at: [...item.to], born: -Infinity }]));
      leaving.clear();
    },
    update(items, origin) {
      const next = new Map();
      const fresh = [];
      for (const item of items) {
        const was = known.get(item.key);
        const kept = { ...item, at: was ? was.at : [...(item.from || item.to)], born: was ? was.born : 0 };
        if (!was) fresh.push(kept);
        next.set(item.key, kept);
        leaving.delete(item.key);
      }
      for (const [key, was] of known) if (!next.has(key)) leaving.set(key, { ...was, gone: clock });
      if (fresh.length) {
        const delays = waveDelays(fresh.map((item) => item.spot), origin || fresh[0].spot, spread);
        fresh.forEach((item, i) => (item.born = clock + lateness + delays[i]));
      }
      known = next;
    },
    step(dt) {
      clock += dt;
      const ease = 1 - Math.exp(-dt * SLIDE);
      for (const item of known.values()) {
        if (clock < item.born) continue;
        if (off(item) < 0.004) item.at = [...item.to];
        else item.at = item.at.map((v, i) => v + (item.to[i] - v) * ease);
      }
      for (const [key, was] of leaving) if (clock - was.gone >= LEAVE) leaving.delete(key);
    },
    get busy() {
      if (leaving.size) return true;
      for (const item of known.values()) if (clock < item.born + rise || off(item) > 0) return true;
      return false;
    },
    grown(key) {
      const item = known.get(key);
      if (!item || clock >= item.born + rise) return 1;
      return clock < item.born ? 0 : springUp((clock - item.born) / rise);
    },
    offset(key) {
      const item = known.get(key);
      return item ? item.at.map((v, i) => v - item.to[i]) : [0, 0];
    },
    shown() {
      const now = [...known.values()].map((item) => ({ ...item, grown: this.grown(item.key) }));
      const gone = [...leaving.values()].map((was) => ({ ...was, grown: sinkDown((clock - was.gone) / LEAVE) }));
      return [...now, ...gone];
    },
  };
}
