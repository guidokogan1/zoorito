import { SP } from "./animal-catalog.js";

export const mainFloor = (id) => Object.entries(SP[id].terr).sort((a, b) => b[1] - a[1])[0];

export function floorMissing(id, floors, tiles) {
  const [kind, share] = mainFloor(id);
  return { kind, missing: Math.max(0, Math.ceil(share * tiles - (floors[kind] || 0) - 1e-6)) };
}
