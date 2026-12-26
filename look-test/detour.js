const LOOK_AHEAD = 5;
const AIR = 0.12;
const COMMIT = Math.PI;

const clearOf = (x, z, own, blocks) => blocks.every((b) => Math.hypot(b.x - x, b.z - z) > (b.r + own) * 0.92);

function firstInTheWay({ x, z }, [ux, uz], far, own, blocks) {
  let first = null;
  for (const b of blocks) {
    const [dx, dz] = [b.x - x, b.z - z];
    const along = dx * ux + dz * uz;
    const across = dx * uz - dz * ux;
    const need = b.r + own;
    if (along < 0.05 || along - need > Math.min(far, LOOK_AHEAD) || Math.abs(across) >= need) continue;
    if (!first || along < first.along) first = { b, along, across, need };
  }
  return first;
}

export function detour(mover, goal, own, blocks, fits = () => true) {
  const [gx, gz] = [goal[0] - mover.x, goal[1] - mover.z];
  const far = Math.hypot(gx, gz);
  if (far < 1e-4) return { to: goal };
  const hit = firstInTheWay(mover, [gx / far, gz / far], far, own, blocks);
  if (!hit) return { to: goal };
  if (!clearOf(...goal, own * 0.6, [hit.b]) && hit.along < hit.need + 0.2) return { arrived: true };
  const mates = blocks.filter((b) => b.id === hit.b.id);
  const route = (side) => {
    let best = null;
    for (const m of mates) {
      const [dx, dz] = [m.x - mover.x, m.z - mover.z];
      const span = Math.hypot(dx, dz) || 1e-4;
      const need = m.r + own + AIR;
      const swing = Math.asin(Math.min(1, need / Math.max(need, span)));
      const angle = Math.atan2(dx, dz) + side * swing;
      const turn = Math.atan2(Math.sin(angle - Math.atan2(gx, gz)), Math.cos(angle - Math.atan2(gx, gz)));
      if (!best || side * turn > side * best.turn) best = { turn, angle, reach: Math.max(0.7, Math.sqrt(Math.max(0, span * span - need * need))) };
    }
    const to = [mover.x + Math.sin(best.angle) * best.reach, mover.z + Math.cos(best.angle) * best.reach];
    return { to, side, cost: Math.abs(best.turn) - (mover.side === side && mover.around === hit.b.id ? COMMIT : 0), open: fits(...to) && Math.abs(best.turn) < 2.4 };
  };
  const ways = [route(1), route(-1)].filter((w) => w.open).sort((a, b) => a.cost - b.cost);
  if (!ways.length) return { blocked: true };
  return { to: ways[0].to, side: ways[0].side, around: hit.b.id };
}
