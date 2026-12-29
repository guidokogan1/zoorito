import { fitsRect } from "./land.js";

const cellsOf = (lots) => lots.flatMap((lot) => lot.free);

export function usefulLots(lots, cells, isFree, tiles) {
  const open = lots.filter(({ state }) => state === "buy");
  const mine = new Set(cells.map(String));
  const roomWith = (...bought) => {
    const added = new Set(cellsOf(bought).map(String));
    return fitsRect([...cells, ...cellsOf(bought)], (c, r) => added.has(`${c},${r}`) || (mine.has(`${c},${r}`) && isFree(c, r)), tiles);
  };
  const alone = open.filter((lot) => roomWith(lot));
  if (alone.length) return alone.map(({ id }) => id);
  return open.filter((lot) => open.some((other) => other !== lot && roomWith(lot, other))).map(({ id }) => id);
}
