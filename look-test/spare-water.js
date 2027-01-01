export function spareWater(pen, encs, terr, animals) {
  const pools = encs
    .filter(({ id }) => id !== pen.id)
    .map((other) => ({
      pen: other,
      lived: animals.some(({ enc }) => enc === other.id),
      cells: Object.keys(terr)
        .filter((at) => terr[at] === "agua")
        .map((at) => at.split(",").map(Number))
        .filter(([c, r]) => c >= other.c0 && c < other.c0 + other.w && r >= other.r0 && r < other.r0 + other.h),
    }))
    .filter(({ cells }) => cells.length);
  const spare = pools.find(({ lived }) => !lived) || pools.sort((a, b) => b.cells.length - a.cells.length)[0];
  if (!spare) return null;
  return { pen: spare.pen, cells: spare.lived && spare.cells.length > 1 ? spare.cells.slice(1) : spare.cells };
}

export function spareCanal(dug, without) {
  return dug
    .map((at) => ({ at, ...without(at) }))
    .filter(({ free, ok }) => ok && free > 0)
    .sort((a, b) => b.free - a.free)[0]?.at;
}

export function idleBowl(pen, encs, objs, animals, needFor) {
  const inside = (e) => ({ c, r }) => c >= e.c0 && c < e.c0 + e.w && r >= e.r0 && r < e.r0 + e.h;
  const spare = encs
    .filter(({ id }) => id !== pen.id)
    .map((other) => {
      const counts = {};
      for (const { enc, sp } of animals) if (enc === other.id) counts[sp] = (counts[sp] || 0) + 1;
      const bowls = objs.filter((o) => o.t === "agua" && inside(other)(o));
      return { bowls, extra: bowls.length - needFor(counts) };
    })
    .filter(({ extra }) => extra > 0)
    .sort((a, b) => b.extra - a.extra)[0];
  return spare?.bowls[0] || null;
}
