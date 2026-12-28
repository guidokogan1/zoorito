export const visitorCount = (inside, drawn, popular) => (popular <= drawn ? inside : Math.round((inside * popular) / drawn));

export const arrivalGap = (roll, inside, want) => roll * Math.max(0.3, Math.min(1, 1.25 - (want - inside) / Math.max(1, want)));
