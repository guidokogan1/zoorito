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
