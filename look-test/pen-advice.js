import { strings } from "./content/strings.js";
import { MAX_STEPS } from "./height-rules.js";
import { TILE_M2 } from "./scale.js";

const say = strings.advice;
const FLOORS = ["pasto", "arena", "agua", "roca", "tierra"];
const TOOLS_FOR = {
  trees: ["d:arbol", "d:pino", "d:ceiba"],
  browse: ["d:arbol", "d:pino", "d:ceiba"],
  cover: ["d:arbusto", "d:arbol", "d:pino", "d:ceiba"],
  toys: ["o:juguete"],
  toy: ["o:juguete"],
  shore: ["p:agua"],
  mud: ["p:agua"],
  area: ["grow"],
  run: ["grow"],
  altura: ["h:subir"],
  peak: ["h:subir"],
  calm: ["borrar"],
  gaze: ["d:arbusto", "borrar"],
  fun: ["o:juguete", "d:arbol", "d:piedra", "h:subir"],
};
const toolsFor = (kind, group) => (kind === "area" && group?.climbs ? (group.boxed ? ["h:subir"] : ["grow", "h:subir"]) : FLOORS.includes(kind) ? ["p:" + kind] : TOOLS_FOR[kind] || []);

function missingOf({ kind, value = 0, target = 0, missing }) {
  if (missing != null) return missing;
  const lack = Math.max(0, target - value);
  return Math.max(1, FLOORS.includes(kind) || kind === "area" ? Math.ceil(lack / TILE_M2 - 1e-9) : Math.ceil(lack));
}

export function lacksOf(goals) {
  const lacks = [];
  for (const goal of goals) {
    if (goal.ok || !goal.kind) continue;
    const twin = lacks.find((lack) => lack.kind === goal.kind);
    const n = missingOf(goal);
    if (twin) twin.n = Math.max(twin.n, n);
    else lacks.push({ kind: goal.kind, n, joined: !!goal.joined });
  }
  return lacks;
}

export const lackText = ({ kind, n, joined }) => (FLOORS.includes(kind) ? say.floor(kind, n, joined) : say[kind](n));

const listed = (words) => words.slice(0, -1).join(", ") + (words.length > 1 ? " y " : "") + words.at(-1);

const upwards = (lacks, { climbs, boxed }, canUse) => {
  const space = climbs && (boxed || !canUse("grow")) && lacks.find(({ kind }) => kind === "area");
  if (!space) return lacks;
  const steps = Math.max(space.n * MAX_STEPS, ...lacks.filter(({ kind }) => kind === "altura").map(({ n }) => n));
  return [{ kind: "climb", n: steps }, ...lacks.filter(({ kind }) => kind !== "area" && kind !== "altura")];
};

export const outOfReach = (goals, canUse) =>
  goals.some(({ kind, ok }) => {
    const tools = ok || !kind ? [] : toolsFor(kind).filter((tool) => tool !== "grow");
    return tools.length > 0 && !tools.some(canUse);
  });

export function wholePlan({ terr, floors, tiles, target }) {
  if (tiles >= target) return null;
  const short = Object.entries(terr).map(([kind, share]) => [kind, Math.ceil(share * target - 1e-9)]).filter(([kind, n]) => (floors[kind] || 0) < n);
  return { area: target, grow: target - tiles, floors: short };
}

const GOOD = 8;
export function adviceOf(group, canUse) {
  if (!group || group.P?.length || group.score >= 10) return null;
  const { plan } = group;
  if (plan && group.score < GOOD) return { to: GOOD, text: say.whole(plan.area, plan.floors), lack: { kind: "area", n: plan.grow, joined: false }, tool: "grow", doable: true };
  const lacks = lacksOf(group.next);
  if (!lacks.length) return null;
  const tool = lacks.flatMap(({ kind }) => toolsFor(kind, group)).find(canUse) || null;
  const steps = upwards(lacks, group, canUse);
  const lack = steps.find(({ kind }) => (kind === "climb" ? tool === "h:subir" : toolsFor(kind, group).includes(tool))) || steps[0];
  return { to: group.reach || group.score + 1, text: listed(steps.map(lackText)), lack, tool, doable: lacks.every(({ kind }) => !toolsFor(kind, group).length || toolsFor(kind, group).some(canUse)) };
}

export function closestTo(groups, min, canUse) {
  return groups
    .filter((group) => group.score < min)
    .map((group) => ({ group, advice: adviceOf(group, canUse) }))
    .sort((a, b) => !!b.advice?.doable - !!a.advice?.doable || !!b.advice?.tool - !!a.advice?.tool || b.group.score - a.group.score || b.group.cnt - a.group.cnt)[0] || null;
}
