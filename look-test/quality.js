export const TIERS = {
  alta: { samples: 14, ratio: 2, pixels: 4.6e6, shadowEvery: 2 },
  media: { samples: 8, ratio: 2, pixels: 2.8e6, shadowEvery: 2 },
  simple: { samples: 0, ratio: 2, pixels: 2.2e6, shadowEvery: 3 },
  minima: { samples: 0, ratio: 1.5, pixels: 1.1e6, shadowEvery: 4 },
};
export const ORDER = Object.keys(TIERS);
export const MAP_RATIOS = [3, 2.5, 2];
const MAP_PIXELS = 3.2e6;
const SLOW_FRAME = 1 / 27;
const CRAWLING = 1 / 20;
const HICCUP = 0.4;
const WINDOW = 80;
const WINDOW_SECONDS = 2.5;
const SLOW_WINDOWS = 2;

export const pixelRatioFor = (tier, width, height, device) => Math.min(device, TIERS[tier].ratio, Math.sqrt(TIERS[tier].pixels / (width * height)));
export const mapRatioFor = (step, width, height, device) => Math.min(device, MAP_RATIOS[step], Math.sqrt(MAP_PIXELS / (width * height)));

export function startTier({ saved = null, phone = false, today }) {
  const best = phone ? "media" : "alta";
  const [tier, day] = (saved || "").split("@");
  if (!ORDER.includes(tier)) return best;
  const usable = Math.max(ORDER.indexOf(best), ORDER.indexOf(tier) - (day === today ? 0 : 1));
  return ORDER[day ? usable : ORDER.indexOf(best)];
}
export const savedTier = (tier, today) => tier + "@" + today;

export function createPacer() {
  let clock = 0;
  let frames = 0;
  let slowWindows = 0;
  let last = null;
  return {
    rest() {
      last = null;
    },
    restart() {
      clock = frames = slowWindows = 0;
    },
    stepsDown(now) {
      const took = last === null ? 0 : Math.min(HICCUP, now - last);
      last = now;
      if (!took) return 0;
      clock += took;
      if (++frames < WINDOW && clock < WINDOW_SECONDS) return 0;
      const slowness = clock / frames;
      clock = frames = 0;
      slowWindows = slowness > SLOW_FRAME ? slowWindows + 1 : 0;
      if (slowWindows < SLOW_WINDOWS) return 0;
      slowWindows = 0;
      return slowness > CRAWLING ? 2 : 1;
    },
  };
}
