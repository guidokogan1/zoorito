export const DAY_MINUTES = 1440;
export const OPEN_MINUTE = 540;
export const NIGHT_DEPTH = 0.7;

const KEYS = [
  [0, { noche: 1 }],
  [300, { noche: 1 }],
  [390, { tarde: 0.55 }],
  [480, {}],
  [1020, {}],
  [1110, { tarde: 1 }],
  [1200, { noche: 1 }],
  [DAY_MINUTES, { noche: 1 }],
];

const PHASES = [
  [0, "noche"],
  [300, "madrugada"],
  [420, "mañana"],
  [660, "mediodía"],
  [900, "tarde"],
  [1080, "atardecer"],
  [1230, "noche"],
];

export const PHASE_ICON = { madrugada: "amanecer", mañana: "sol", mediodía: "sol", tarde: "sol", atardecer: "amanecer", noche: "luna" };

const wrap = (minute) => ((minute % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;

export const clockMinute = (gameSeconds = 0) => wrap(OPEN_MINUTE + gameSeconds * 4);

export function phaseOf(minute) {
  const at = wrap(minute);
  let name = PHASES[0][1];
  for (const [start, phase] of PHASES) if (at >= start) name = phase;
  return name;
}

const depth = (looks) => {
  const out = { dia: 1, tarde: 0, noche: 0 };
  for (const [name, weight] of Object.entries(looks)) {
    const share = name === "noche" ? weight * NIGHT_DEPTH : weight;
    out[name] += share;
    out.dia -= share;
  }
  return out;
};

const ease = (t) => t * t * (3 - 2 * t);

export function skyMix(minute) {
  const at = wrap(minute);
  let i = 0;
  while (i < KEYS.length - 2 && at >= KEYS[i + 1][0]) i++;
  const [from, a] = KEYS[i];
  const [to, b] = KEYS[i + 1];
  const t = ease(Math.min(1, Math.max(0, (at - from) / (to - from))));
  const da = depth(a);
  const db = depth(b);
  return Object.fromEntries(Object.keys(da).map((name) => [name, da[name] + (db[name] - da[name]) * t]));
}
