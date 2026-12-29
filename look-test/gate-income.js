export const GATE_BASE = 3;

export const gateIncome = (earned, food) => Math.max(earned, food + GATE_BASE);

export const shortOf = (price, money) => Math.max(0, Math.ceil(price - money));

export const fineFor = (fine, money) => Math.max(0, Math.min(fine, Math.floor(money / 2)));
