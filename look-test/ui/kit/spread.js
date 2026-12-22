export function spread(items, { width, height, gap = 4, passes = 4, bounds } = {}) {
  const stepX = width + gap;
  const stepY = height + gap;
  for (let pass = 0; pass < passes; pass++) {
    let moved = false;
    for (let i = 1; i < items.length; i++) {
      const mover = items[i];
      for (let j = 0; j < i; j++) {
        const fixed = items[j];
        const dx = mover.x - fixed.x;
        const dy = mover.y - fixed.y;
        const overlapX = stepX - Math.abs(dx);
        const overlapY = stepY - Math.abs(dy);
        if (overlapX <= 0 || overlapY <= 0) continue;
        const nextX = mover.x + (dx < 0 ? -overlapX : overlapX);
        const nextY = mover.y + (dy > 0 ? overlapY : -overlapY);
        const fitsX = !bounds || (nextX >= bounds.left && nextX <= bounds.right);
        const fitsY = !bounds || (nextY >= bounds.top && nextY <= bounds.bottom);
        if (fitsX && (overlapX < overlapY || !fitsY)) mover.x = nextX;
        else if (fitsY) mover.y = nextY;
        else mover.y = fixed.y + (dy > 0 ? -stepY : stepY);
        moved = true;
      }
      if (bounds) {
        mover.x = Math.max(bounds.left, Math.min(bounds.right, mover.x));
        mover.y = Math.max(bounds.top, Math.min(bounds.bottom, mover.y));
      }
    }
    if (!moved) break;
  }
  return items;
}
