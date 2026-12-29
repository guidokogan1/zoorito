const TAP_SLOP = { mouse: 8, touch: 14 };

export const slopFor = (kind) => (kind === "mouse" ? TAP_SLOP.mouse : TAP_SLOP.touch);

export const farthest = (before, from, at) => Math.max(before, Math.hypot(at.x - from.x, at.y - from.y));
