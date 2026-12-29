import { SP } from "./animal-catalog.js";
import { CLASH } from "./goal-help.js";

const asks = (goal, sp) => !!goal.wants?.[sp] || [goal.sp, goal.snap, goal.out].includes(sp) || (Array.isArray(goal.kinds) && goal.kinds.includes(sp));
const wantsVariety = (goal) => goal.asks === "species" || typeof goal.kinds === "number";

export function strayIn(pen, { groups, goals, residents = {} }) {
  if (!goals.length || goals.some(wantsVariety)) return null;
  const here = groups.filter(({ e }) => e === pen);
  const stray = here.filter(({ k, P }) => !SP[k].star && !residents[k] && !goals.some((goal) => asks(goal, k)) && P.some(({ k: problem }) => CLASH.has(problem)));
  return here.length > stray.length && stray.length ? stray[0].k : null;
}
