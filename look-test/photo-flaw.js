const SEEN_SHARE = 0.5;
const LEAST_TALL = 0.14;

export function flawOf({ seen, face = true, tall, away, dark }) {
  if (dark) return "dark";
  if (seen < SEEN_SHARE || !face) return "hidden";
  if (tall < LEAST_TALL) return "far";
  return away ? "behind" : "";
}
