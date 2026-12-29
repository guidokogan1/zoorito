import { SP } from "./animal-catalog.js";

export const mainFloor = (id) => Object.entries(SP[id].terr).sort((a, b) => b[1] - a[1])[0];

export function extendFloor(had, extra) {
  const dry = had.filter((kind) => kind !== "agua");
  const count = {};
  for (const kind of dry) count[kind] = (count[kind] || 0) + 1;
  const share = Object.fromEntries(Object.entries(count).map(([kind, n]) => [kind, n / dry.length]));
  const owed = (kind) => share[kind] * (dry.length + extra) - count[kind];
  return Array.from({ length: extra }, () => {
    const next = Object.keys(count).sort((a, b) => owed(b) - owed(a))[0] || "tierra";
    count[next] = (count[next] || 0) + 1;
    return next;
  });
}

export function floorMissing(id, floors, tiles) {
  const [kind, share] = mainFloor(id);
  return { kind, missing: Math.max(0, Math.ceil(share * tiles - (floors[kind] || 0) - 1e-6)) };
}
