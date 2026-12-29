export const MAX_STEPS = 3;
export const CLIMBERS = new Set(["puma", "lemur", "mapache", "pandarojo", "koala", "llama", "cabra", "alpaca", "mono", "leon", "tigre", "panda", "oso", "ibice", "irbis", "lince"]);

const cellsOf = (e) => {
  const cells = [];
  for (let c = e.c0; c < e.c0 + e.w; c++) for (let r = e.r0; r < e.r0 + e.h; r++) cells.push([c, r]);
  return cells;
};

export const stepsIn = (e, height) => cellsOf(e).reduce((total, [c, r]) => total + height(c, r), 0);

export const stepsFor = (sp, { encs, anims }, height) =>
  encs.filter((e) => anims.some((a) => a.enc === e.id && a.sp === sp)).reduce((total, e) => total + stepsIn(e, height), 0);

export const peakIn = (e, height) => cellsOf(e).reduce((top, [c, r]) => Math.max(top, height(c, r)), 0);

export const summitCells = (e, height) => {
  const top = peakIn(e, height);
  return cellsOf(e).filter(([c, r]) => height(c, r) === top);
};

export const allClimb = (species) => species.length > 0 && species.every((sp) => CLIMBERS.has(sp));

export const extraRoom = (e, height, species) => (allClimb(species) ? Math.floor(stepsIn(e, height) / MAX_STEPS) : 0);

export const roomIn = (e, height, species) => e.w * e.h + extraRoom(e, height, species);
