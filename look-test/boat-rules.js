const FLIERS = ["flamenco"];
const LOADED = new Set(["pasto", "arena", "roca"]);
const key = (c, r) => c + "," + r;
const holds = ([c0, r0, w, h], c, r) => c >= c0 && r >= r0 && c < c0 + w && r < r0 + h;
export const SAIL_MS = 2600;

export const soilAt = (level, c, r) => level?.soil?.find(({ at }) => at.some((area) => holds(area, c, r)))?.t || null;

export const floorLoad = (level, c, r, floor) => +(LOADED.has(floor) && soilAt(level, c, r) !== floor);

export function cargoOf(level, state) {
  const flies = level.boat.flies || FLIERS;
  const floors = Object.entries(state.terr || {}).reduce((sum, [k, floor]) => sum + floorLoad(level, ...k.split(",").map(Number), floor), 0);
  const animals = (state.anims || []).filter(({ sp, baby }) => !baby && !flies.includes(sp)).length;
  return floors + animals + (state.objs || []).length + (state.deco || []).length - (state.ashore || 0);
}

export const tripsFor = (cargo, room) => Math.max(1, Math.ceil(cargo / room));

export function boatOf(level, state) {
  const { room, last = Infinity } = level.boat;
  const cargo = cargoOf(level, state);
  const sent = state.trips || 1;
  return { room, last, flies: level.boat.flies || FLIERS, cargo, sent, free: sent * room - cargo, trips: tripsFor(cargo, room), canSail: sent < last };
}

export function layGround(level, pens, terr) {
  if (!level?.soil) return;
  for (const { c0, r0, w, h } of pens)
    for (let c = c0; c < c0 + w; c++)
      for (let r = r0; r < r0 + h; r++) {
        const floor = terr[key(c, r)] === undefined && soilAt(level, c, r);
        if (floor) terr[key(c, r)] = floor;
      }
}
