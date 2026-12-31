const SLACK = 4;
const BIGGEST_FAMILY = 4;

export const visitorCount = (inside, drawn, popular) =>
  popular <= drawn ? inside : Math.min(Math.round(popular) + SLACK + BIGGEST_FAMILY, Math.round((inside * popular) / drawn));

export const arrivalGap = (roll, inside, want) => roll * Math.max(0.3, Math.min(1, 1 - (2 * (want - inside)) / Math.max(1, want)));

export const roomFor = (inside, coming, want) => inside < want + SLACK && inside + coming < want + 14;

const PER_CELL = 1.25;
const FEWEST = 14;
const EASE = 0.5;

export const drawnFor = (cells, most) => Math.max(FEWEST, Math.min(most, Math.round(cells * PER_CELL)));

export const easeDrawn = (now, target, inside, dt) => (inside ? now + Math.max(-EASE * dt, Math.min(EASE * dt, target - now)) : target);
