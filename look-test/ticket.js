const CHEAP_PULL = 0.3;
const DEAR_PUSH = 0.8;
const FEW = 0.25;
const FEW_AT = 1 + (1 - FEW) / DEAR_PUSH;

export function demand(price, fair) {
  const ratio = price / Math.max(1, fair);
  if (ratio <= 1) return 1 + CHEAP_PULL * (1 - ratio);
  if (ratio <= FEW_AT) return 1 - DEAR_PUSH * (ratio - 1);
  return FEW * (FEW_AT / ratio) ** 2;
}
