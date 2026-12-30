export const WORLD_SIZE = 5;
export const isSide = (levels, i) => !!levels[i]?.after;
export const beforeOf = (levels, i) => (isSide(levels, i) ? levels.findIndex(({ key }) => key === levels[i].after) : i - 1);
export const nextOf = (levels, i) => (levels[i + 1] && beforeOf(levels, i + 1) === i ? i + 1 : null);
export const lastMain = (levels) => levels.findLastIndex((_, i) => !isSide(levels, i));
export const depthOf = (levels, i) => (isSide(levels, i) ? depthOf(levels, beforeOf(levels, i)) : i);
export const numberOf = (levels, i) => levels[i]?.place || i + 1;

export function metBefore(levels, i) {
  if (!isSide(levels, i)) return levels.slice(0, i).filter((_, j) => !isSide(levels, j));
  const before = beforeOf(levels, i);
  return [...metBefore(levels, before), levels[before]];
}

export function mapOrder(chapters) {
  const main = chapters.flatMap(({ beside }, i) => (beside === undefined ? [i] : []));
  return main.flatMap((i) => [i, ...chapters.flatMap((chapter, k) => (chapter.beside === i ? [k] : []))]);
}
