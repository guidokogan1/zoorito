import { SP, needM2 } from "./animal-catalog.js";
import { clashIn } from "./company.js";
import { CLASH } from "./goal-help.js";

const asks = (goal, sp) => !!goal.wants?.[sp] || [goal.sp, goal.snap, goal.out].includes(sp) || (Array.isArray(goal.kinds) && goal.kinds.includes(sp));
const wantsVariety = (goal) => goal.asks === "species" || typeof goal.kinds === "number" || (goal.asks === "happy" && !goal.wants && !goal.sp);

export function strayIn(pen, { groups, goals, residents = {} }) {
  if (!goals.length || goals.some(wantsVariety)) return null;
  const here = groups.filter(({ e }) => e === pen);
  const stray = here.filter(({ k, P }) => !SP[k].star && !residents[k] && !goals.some((goal) => asks(goal, k)) && P.some(({ k: problem }) => CLASH.has(problem)));
  return here.length > stray.length && stray.length ? stray[0].k : null;
}

export function partingIn(pen, { groups, pens, areaOf, roomFor }) {
  const at = (home) => groups.filter(({ e }) => e === home);
  const leaving = at(pen).filter(({ P }) => P.some(({ k }) => CLASH.has(k))).sort((a, b) => a.cnt - b.cnt);
  const homes = leaving.flatMap(({ k, cnt }) =>
    pens
      .filter((home) => home !== pen && !clashIn(k, at(home).map((other) => other.k)))
      .map((home) => ({ sp: k, empty: !at(home).length, roomy: needM2(Object.fromEntries([...at(home).map((other) => [other.k, other.cnt]), [k, cnt + (at(home).find((other) => other.k === k)?.cnt || 0)]])) <= areaOf(home) })),
  );
  const ready = homes.find((home) => home.roomy) || homes.find((home) => home.empty);
  if (ready) return { sp: ready.sp };
  if (leaving.some(({ k, cnt }) => roomFor({ [k]: cnt }))) return { build: true };
  return homes[0] ? { sp: homes[0].sp } : null;
}
