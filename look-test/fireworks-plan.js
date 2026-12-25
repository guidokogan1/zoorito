export const SHOW_SECONDS = 4.8;
export const SHELLS = 11;
export const RISE = 0.55;
export const LIFE = 1.7;
const COLORS = ["#ffc23d", "#ff7fb0", "#7fd4ff", "#a4e86a", "#fff0cf", "#ff9a4a"];

export function planShow(random = Math.random) {
  return Array.from({ length: SHELLS }, (_, i) => {
    const finale = i >= SHELLS - 4;
    const turn = (i * 0.618034 + random() * 0.12) % 1;
    return {
      at: finale ? 2.05 + (i - SHELLS + 4) * 0.12 : i * 0.27 + random() * 0.08,
      x: (turn - 0.5) * 1.5,
      y: 0.12 + random() * 0.56,
      size: (finale ? 0.72 : 0.54) * (0.85 + random() * 0.3),
      color: COLORS[i % COLORS.length],
      ring: i % 4 === 2,
    };
  });
}
