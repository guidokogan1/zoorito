import { SP } from "./animal-catalog.js";
import { PREDATION } from "./fieldguide.js";

export function getsAlong(a, b) {
  if (a === b) return true;
  const [one, other] = [SP[a], SP[b]];
  if (!one || !other || one.predator || other.predator) return false;
  if (PREDATION[a]?.includes(b) || PREDATION[b]?.includes(a)) return false;
  return one.hab === other.hab || !!one.star || !!other.star;
}

export const companionsOf = (sp, offered) => offered.filter((other) => other !== sp && !SP[other]?.star && getsAlong(sp, other));

export const clashIn = (sp, residents) => residents.find((other) => !getsAlong(sp, other)) || null;

export function headcount(anims) {
  const all = {}, grown = {};
  for (const { sp, baby } of anims) {
    all[sp] = (all[sp] || 0) + 1;
    if (!baby) grown[sp] = (grown[sp] || 0) + 1;
  }
  return { all, needs: Object.fromEntries(Object.entries(all).map(([sp, total]) => [sp, grown[sp] || total])) };
}
