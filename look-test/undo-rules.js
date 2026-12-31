const BUILT = ["encs", "terr", "objs", "deco", "paths", "hgt", "anims", "landCells", "outerRemoved", "W", "H", "bought", "gifts", "spent", "got", "won", "overB", "nearB", "failed", "failInfo"];

const spotOf = ({ t, c, r }) => [t, c, r].join();

export function rewind(then, now) {
  const lived = Object.fromEntries(Object.entries(now).filter(([field]) => !BUILT.includes(field)));
  const built = Object.fromEntries(BUILT.filter((field) => field in then).map((field) => [field, then[field]]));
  const since = (field) => (now[field] || 0) - (then[field] || 0);
  const animals = new Map(now.anims.map((animal) => [animal.id, animal]));
  const things = new Map(now.objs.map((thing) => [spotOf(thing), thing]));
  return {
    ...lived,
    ...built,
    got: Array.from({ length: Math.max(then.got?.length || 0, now.got?.length || 0) }, (_, i) => !!(then.got?.[i] || now.got?.[i])),
    won: then.won || now.won,
    money: then.money + since("earned") - since("run") - since("fined"),
    anims: then.anims.map((animal) => ({ ...animal, ...animals.get(animal.id), enc: animal.enc })),
    objs: then.objs.map((thing) => ({ ...thing, ...things.get(spotOf(thing)) })),
  };
}
