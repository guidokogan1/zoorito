export const LAMPS = new Set(["farol", "faroColor", "farolPapel"]);
export const LAMP_REACH = 3.2;
export const LIT_ENOUGH = 0.7;
const DARK_CROWD = 0.4;
const NIGHT_OPENS = 1260;
const NIGHT_LASTS = 420;
const DAY = 1440;

export const nightMinute = (gameSeconds = 0) => (NIGHT_OPENS + ((gameSeconds * 4) % NIGHT_LASTS)) % DAY;

export const nightNumber = (gameSeconds = 0) => 1 + Math.floor((gameSeconds * 4) / NIGHT_LASTS);

export const lampsOf = (deco) => (deco || []).filter((d) => LAMPS.has(d.t));

export const isLit = (c, r, lamps) => lamps.some((l) => Math.hypot(l.c - c, l.r - r) <= LAMP_REACH);

export function litShare(paths, deco) {
  const cells = Object.keys(paths || {});
  if (!cells.length) return 0;
  const lamps = lampsOf(deco);
  return cells.filter((k) => isLit(...k.split(",").map(Number), lamps)).length / cells.length;
}

export const nightCrowd = (share) => DARK_CROWD + (1.1 - DARK_CROWD) * share;
