export const RAIN_SECONDS = 45;
export const RAINBOW = { rise: 3, hold: 14, fade: 5 };
const FILL = 14;
const DRY = 55;
const FLASH = 0.75;

const clamp = (value) => Math.min(1, Math.max(0, value));
const bump = (at, start, peak, end) => (at <= start || at >= end ? 0 : at < peak ? (at - start) / (peak - start) : (end - at) / (end - peak));

export const wetter = (wet, raining, dt) => clamp(wet + (raining ? dt / FILL : -dt / DRY));

export const flashAt = (since) => (since < 0 || since > FLASH ? 0 : Math.max(bump(since, 0, 0.05, 0.2) * 0.7, bump(since, 0.24, 0.3, FLASH)));

export const planStrikes = (random = Math.random) =>
  [7, 20, 33].map((start) => ({ at: start + random() * 6, delay: 0.5 + random() * 0.9 }));

export function rainbowAt(since) {
  const { rise, hold, fade } = RAINBOW;
  if (since < 0 || since > rise + hold + fade) return 0;
  return clamp(Math.min(since / rise, (rise + hold + fade - since) / fade));
}

export function boltPath(random = Math.random, joints = 18) {
  const trunk = [[0, 1]];
  let x = 0;
  for (let i = 1; i <= joints; i++) {
    x += (random() - 0.5) * 0.13;
    trunk.push([x * (1 - (i / joints) * 0.35), 1 - i / joints]);
  }
  const fork = (from) => {
    const way = random() < 0.5 ? -1 : 1;
    const branch = [trunk[from]];
    for (let i = 1; i < 6; i++) {
      const [px, py] = branch[i - 1];
      branch.push([px + way * (0.02 + random() * 0.05), py - 0.02 - random() * 0.04]);
    }
    return branch;
  };
  return { trunk, forks: [fork(4), fork(8), fork(11)] };
}
