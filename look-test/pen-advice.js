import { strings } from "./content/strings.js";
import { TILE_M2 } from "./scale.js";

const say = strings.advice;
const FLOORS = ["pasto", "arena", "agua", "roca", "tierra"];
const TOOLS_FOR = {
  trees: ["d:arbol", "d:pino"],
  browse: ["d:arbol", "d:pino"],
  cover: ["d:arbusto", "d:arbol", "d:pino"],
  toys: ["o:juguete"],
  toy: ["o:juguete"],
  shore: ["p:agua"],
  mud: ["p:tierra", "p:agua"],
  area: ["grow"],
  run: ["grow"],
};
const toolsFor = (kind) => (FLOORS.includes(kind) ? ["p:" + kind] : TOOLS_FOR[kind] || []);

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

export const outOfReach = (goals, canUse) =>
  goals.some(({ kind, ok }) => {
    const tools = ok || !kind ? [] : toolsFor(kind).filter((tool) => tool !== "grow");
    return tools.length > 0 && !tools.some(canUse);
  });

export function adviceOf(group, canUse) {
  if (!group || group.P?.length || group.score >= 10) return null;
  const lacks = lacksOf(group.next);
  if (!lacks.length) return null;
  const tool = lacks.flatMap(({ kind }) => toolsFor(kind)).find(canUse) || null;
  return { to: group.score + 1, text: listed(lacks.map(lackText)), tool, doable: lacks.every(({ kind }) => !toolsFor(kind).length || toolsFor(kind).some(canUse)) };
}

export function closestTo(groups, min, canUse) {
  return groups
    .filter((group) => group.score < min)
    .map((group) => ({ group, advice: adviceOf(group, canUse) }))
    .sort((a, b) => !!b.advice?.doable - !!a.advice?.doable || !!b.advice?.tool - !!a.advice?.tool || b.group.score - a.group.score || b.group.cnt - a.group.cnt)[0] || null;
}
