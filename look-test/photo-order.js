export function photoOrder(beasts) {
  const pens = [];
  const kinds = [];
  const spot = (list, item) => (list.includes(item) ? list.indexOf(item) : list.push(item) - 1);
  return beasts
    .map((beast) => ({ beast, pen: spot(pens, beast.enc), kind: spot(kinds, beast.sp) }))
    .sort((a, b) => a.pen - b.pen || a.kind - b.kind || !!b.beast.baby - !!a.beast.baby)
    .map(({ beast }) => beast);
}
