export const visitorCount = (inside, drawn, popular) => (popular <= drawn ? inside : Math.round((inside * popular) / drawn));

export const arrivalGap = (roll, inside, want) => roll * Math.max(0.3, Math.min(1, 1 - (2 * (want - inside)) / Math.max(1, want)));

export const roomFor = (inside, coming, want) => inside < want + 4 && inside + coming < want + 14;
