import { strings } from "./content/strings.js";
import { GROUP_MIN, SP } from "./animal-catalog.js";
import { LINE_MAX } from "./goal-help.js";

const say = strings.afford;
export const WAIT_S = 300;

const short = (line) => [...line].length <= LINE_MAX;
const lower = (word) => word.replace(/^./, (letter) => letter.toLowerCase());
const namesOf = (name) => [lower(name), lower(name).split(" ")[0]];
const firstFit = (lines) => lines.find(short) || lines.at(-1);

const COST = {
  care: ({ move }, prices) => prices.tool("o:" + move.item),
  tool: ({ move, next }, prices) => (move.tool === "recinto" ? prices.pen(next) : prices.tool(move.tool)),
  grow: ({ move }, prices) => prices.grow(move.pen),
  land: (_, prices) => prices.land(),
  tab: ({ move }, prices) => prices.cheapest(move.tab, move.need),
  road: ({ move }) => move.cost,
  go: ({ move }, prices) => (move.act.startsWith("k:") ? prices.tool(move.act.slice(2)) : move.act.startsWith("tab:") ? prices.cheapest(move.act.slice(4)) : 0),
};
export const costOf = (step, prices) => COST[step.move?.kind]?.(step, prices) || 0;

function keepOf(sp, goals) {
  const named = goals.map((goal) => {
    if (goal.wants?.[sp]) return goal.wants[sp];
    if (Array.isArray(goal.kinds) && goal.kinds.includes(sp)) return Math.max(goal.n || 0, 2);
    if (goal.sp === sp) return GROUP_MIN[sp] || 1;
    if (goal.out === sp) return Infinity;
    return goal.snap === sp ? 1 : 0;
  });
  const most = Math.max(0, ...named);
  return most ? Math.max(most, GROUP_MIN[sp] || 1) : 0;
}

export function spareAnimals(groups, goals, refundOf, residents = {}) {
  const total = groups.reduce((sum, { cnt }) => sum + cnt, 0);
  const kinds = new Set(groups.map(({ k }) => k)).size;
  const crowdFloor = Math.max(0, ...goals.map((goal) => (goal.asks === "happy" || (goal.asks === "well" && !goal.kinds) ? goal.n || 0 : 0)));
  const kindFloor = Math.max(0, ...goals.map((goal) => (goal.asks === "species" ? goal.n || 0 : goal.asks === "happy" ? goal.kinds || 0 : 0)));
  const draws = goals.some(({ asks }) => asks === "crowd" || asks === "people");
  return groups
    .filter((group) => !SP[group.k].star && (!draws || group.P.length))
    .map((group) => {
      const owned = groups.filter(({ k }) => k === group.k).reduce((sum, { cnt }) => sum + cnt, 0);
      const last = kinds <= kindFloor ? 1 : 0;
      const n = Math.min(group.cnt, owned - Math.max(keepOf(group.k, goals), last, residents[group.k] || 0), total - crowdFloor);
      return { kind: "sellAnimal", sp: group.k, pen: group.e, n, back: refundOf(group) };
    })
    .filter(({ n, back }) => n > 0 && back > 0)
    .sort((a, b) => b.back - a.back);
}

function sellStep(spare) {
  const { sp, pen, kind } = spare;
  if (kind === "sellAnimal") return { text: firstFit(namesOf(SP[sp].name).flatMap((name) => [say.spare(SP[sp].art + " " + name), say.extra(SP[sp].art + " " + name)])), move: { kind, sp, pen, label: say.move } };
  if (kind === "sellPen") return { text: say.spare(say.pen), move: { kind, pen, label: say.remove } };
  return { text: say.decor, move: { kind: "tool", tool: "borrar", label: say.sell } };
}

export function payable({ steps, money, perSecond = 0, undo = null, spares = [], patient = false, won = false, fallback }) {
  const [first] = steps;
  if (!first || first.cost <= money) return first?.help || null;
  const lack = Math.ceil(first.cost - money);
  const wait = perSecond > 0 && lack / perSecond <= WAIT_S ? { ...first.help, lack } : null;
  if (undo) return { text: firstFit([...namesOf(SP[undo].pl).map(say.unasked), say.unaskedShort]), move: { kind: "undo", label: say.undo } };
  if (patient && wait) return wait;
  const worth = spares.reduce((sum, { n = 1, back }) => sum + n * back, 0);
  if (money + worth >= first.cost) return sellStep(spares[0]);
  if (wait) return wait;
  const other = steps.find(({ cost }) => cost <= money);
  if (other) return other.help;
  return won ? { ...first.help, lack } : fallback === "zoos" ? { text: say.over, move: { kind: "zoos", label: say.zoos } } : { text: say.over, move: { kind: "restart", label: say.restart } };
}
