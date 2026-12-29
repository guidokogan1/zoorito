const TRIANGLE = "triangle";
const SINE = "sine";

const spread = (random, low, high) => low + random() * (high - low);

export const place = (random = Math.random) => {
  const pitch = spread(random, 0.94, 1.07);
  return [
    [190 * pitch, 0.12, SINE, 0.13, 0],
    [1100 * pitch, 0.09, TRIANGLE, 0.09, 0],
  ];
};

export const remove = (random = Math.random) => {
  const pitch = spread(random, 0.96, 1.04);
  return [
    [880 * pitch, 0.09, TRIANGLE, 0.08, 0],
    [587 * pitch, 0.13, TRIANGLE, 0.09, 0.06],
  ];
};

export const build = (tiles, random = Math.random) =>
  Array.from({ length: Math.min(7, 3 + Math.round(tiles / 10)) }, (_, i) => {
    const pitch = spread(random, 0.96, 1.04);
    return [
      [(150 + i * 14) * pitch, 0.07, TRIANGLE, 0.07, i * 0.055],
      [(950 + i * 70) * pitch, 0.06, TRIANGLE, 0.075, i * 0.055],
    ];
  }).flat();

export const step = (level) => [
  [150 + level * 62, 0.13, SINE, 0.12, 0],
  [900 + level * 90, 0.09, TRIANGLE, 0.085, 0.01],
];

export const paint = (random = Math.random) => [[spread(random, 720, 880), 0.07, TRIANGLE, 0.1, 0]];

export const coin = (random = Math.random) => {
  const pitch = spread(random, 0.98, 1.02);
  return [
    [988 * pitch, 0.07, TRIANGLE, 0.09, 0],
    [1319 * pitch, 0.24, TRIANGLE, 0.11, 0.06],
    [2637 * pitch, 0.12, SINE, 0.025, 0.06],
  ];
};

export const caught = () => [
  [523, 0.1, TRIANGLE, 0.1, 0],
  [698, 0.1, TRIANGLE, 0.1, 0.08],
  [1047, 0.22, TRIANGLE, 0.11, 0.16],
];

export const fight = (random = Math.random) => {
  const pitch = spread(random, 0.94, 1.06);
  return [
    [640 * pitch, 0.07, TRIANGLE, 0.07, 0],
    [540 * pitch, 0.07, TRIANGLE, 0.07, 0.07],
    [640 * pitch, 0.09, TRIANGLE, 0.06, 0.15],
  ];
};

export const win = () => [523, 659, 784, 1047].map((pitch, i) => [pitch, i === 3 ? 0.6 : 0.28, TRIANGLE, 0.2, i * 0.12]);

export const REST = { least: 12, most: 18 };
export const restSeconds = (random = Math.random) => spread(random, REST.least, REST.most);

const LEVELS_PER_WORLD = 5;
export const trackFor = (level) => (level === "free" || Math.floor(level / LEVELS_PER_WORLD) % 2 ? "alternativo" : "principal");

export const sessionType = (musicOn) => (musicOn ? "playback" : "ambient");
