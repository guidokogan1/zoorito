import { strings } from "./content/strings.js";
import { careFixes } from "./content/care.js";
import { GROUP_MIN, SP } from "./animal-catalog.js";
import { closestTo } from "./pen-advice.js";
import { getsAlong } from "./company.js";

const say = strings.help;
const CARE = { comida: "comida", bebedero: "agua" };
const STAFF = new Set(["enfermo", "sucio", "reponer", "reponerA"]);
const BRING = new Set(["compania"]);
export const CLASH = new Set(["mezcla", "miedo", "solo"]);
export const clashFirst = (problems) => [...problems].sort((a, b) => CLASH.has(b.k) - CLASH.has(a.k));
const together = (a, b) => a === b || (SP[a].hab === SP[b].hab && getsAlong(a, b) && !SP[a].predator && !SP[b].predator && !SP[a].star && !SP[b].star);
const SVC_TOOL = { comida: "d:puesto", bebida: "d:bebidas", bano: "d:banos" };

const capital = (word) => word[0].toUpperCase() + word.slice(1);
const nameOf = (sp, n) => (n > 1 ? SP[sp].pl : SP[sp].name).replace(/^./, (letter) => letter.toLowerCase());
const listed = (words) => words.slice(0, -1).join(", ") + (words.length > 1 ? " y " : "") + words.at(-1);
const toolMove = (tool, pen) => ({ kind: "tool", tool, pen });

export function fixFor(group, canUse) {
  const problem = group.P[0];
  const pen = group.e;
  if (CLASH.has(problem.k)) return group.alone && canUse("recinto") ? toolMove("recinto") : { kind: "pen", pen };
  if (CARE[problem.k] && canUse("o:" + CARE[problem.k])) return { kind: "care", item: CARE[problem.k], pen };
  if (problem.k === "bebedero" && canUse("p:agua")) return toolMove("p:agua", pen);
  if (problem.k === "piso" && canUse("p:" + problem.floor)) return toolMove("p:" + problem.floor, pen);
  if (problem.k === "space" && group.climbs && (group.boxed || !canUse("grow"))) return toolMove("h:subir", pen);
  if (problem.k === "space" && canUse("grow")) return { kind: "grow", pen };
  if (problem.k === "ruido" && canUse("borrar")) return { ...toolMove("borrar", pen), label: say.hush };
  if (STAFF.has(problem.k)) return { kind: "staff" };
  if (BRING.has(problem.k) && canUse("a:" + group.k)) return toolMove("a:" + group.k, pen);
  const tool = careFixes[problem.k];
  return tool && canUse(tool) ? toolMove(tool, pen) : { kind: "pen", pen };
}

const unhappy = (world, only) => world.groups.filter((group) => group.P.length && (!only || only.includes(group.k))).sort((a, b) => CLASH.has(b.P[0].k) - CLASH.has(a.P[0].k) || b.cnt - a.cnt)[0];
const dry = (group, world) => group.P[0].k === "bebedero" && world.drinkers === 0 && !(world.canUse("p:agua") && world.puddles > 0);
const share = (group, world) => {
  const name = capital(nameOf(group.k, group.cnt));
  return world.canUse("p:agua") && world.canUse("borrar") ? { text: say.drained(name), move: { ...toolMove("borrar"), label: say.drain } } : { text: say.dry(name), move: { kind: "pen", pen: group.e } };
};
const repair = (group, world) => dry(group, world) ? share(group, world) : ({ text: say.problem(capital(nameOf(group.k, group.cnt)), group.P[0].txt), move: fixFor(group, world.canUse) });

function bring(world, wanted) {
  const what = listed(wanted.map(([sp, n]) => n + " " + nameOf(sp, n)));
  if (what && !wanted.some(([sp]) => world.fits(sp)) && world.landFor?.(wanted)) return { text: say.needLand(what), move: { kind: "land" } };
  if (world.canUse("recinto") && what && !world.pens) return { text: say.penFor(listed(wanted.filter(([sp]) => together(sp, wanted[0][0])).map(([sp, n]) => n + " " + nameOf(sp, n)))), move: toolMove("recinto") };
  if (world.canUse("recinto") && what && !wanted.some(([sp]) => world.fits(sp))) return { text: say.ownPen(what), move: toolMove("recinto") };
  const tool = wanted.filter(([sp]) => world.fits(sp)).map(([sp]) => "a:" + sp).find(world.canUse);
  return { text: say.bring(what), move: tool ? toolMove(tool) : null };
}
function moreAnimals(world, text, need) {
  if (!world.pens && world.canUse("recinto")) return { text: say.firstPen, move: toolMove("recinto") };
  return { text, move: world.hasTab("animales") ? { kind: "tab", tab: "animales", ...(need ? { need } : {}) } : null };
}
const decorate = (world, text) => ({ text, move: world.hasTab("deco") ? { kind: "tab", tab: "deco" } : null });
export const beautyFor = (people, { crowd, beauty }) => Math.min(100, Math.max(beauty + 1, Math.ceil(((0.6 + beauty * 0.008) * people / Math.max(1, crowd) - 0.6) / 0.008)));
const lamps = (world) => ({ text: say.lamps(Math.round(world.lit * 100)), move: world.canUse("d:farol") ? toolMove("d:farol") : null });

const helpers = {
  wants(goal, world) {
    const sad = unhappy(world, Object.keys(goal.wants));
    if (sad) return repair(sad, world);
    const lack = Object.entries(goal.wants).map(([sp, n]) => [sp, n - world.count(sp)]).filter(([, n]) => n > 0);
    return lack.length ? bring(world, lack) : { text: say.almost, move: null };
  },
  renew(goal, world) {
    const left = world.count(goal.out);
    return left ? { text: say.goodbye(left, nameOf(goal.out, left)), move: { kind: "pen", pen: world.penOf(goal.out) } } : helpers.wants(goal, world);
  },
  happy(goal, world) {
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    const lack = goal.n - world.total;
    const kinds = (goal.kinds || 0) - world.kinds;
    if (lack > 0) return moreAnimals(world, kinds > 0 ? say.moreKinds(lack, kinds) : say.more(lack), kinds > 0 && "kinds");
    return kinds > 0 ? moreAnimals(world, say.newKinds(kinds), "kinds") : { text: say.almost, move: null };
  },
  species(goal, world) {
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    return moreAnimals(world, say.newKinds(Math.max(1, goal.n - world.kinds)), "kinds");
  },
  well(goal, world) {
    const groups = world.groups.filter((group) => !goal.kinds || goal.kinds.includes(group.k));
    if (!groups.length) return goal.kinds ? bring(world, [[goal.kinds[0], goal.n]]) : moreAnimals(world, say.firstAnimals);
    const near = closestTo(groups, goal.min, world.canUse);
    const lack = goal.kinds ? goal.n - world.count(goal.kinds[0]) : goal.n - world.total;
    if (!near) return goal.kinds && lack > 0 ? bring(world, [[goal.kinds[0], lack]]) : moreAnimals(world, say.moreWell(goal.min));
    const { group, advice } = near;
    if (group.P.length) return repair(group, world);
    const move = !advice?.tool ? { kind: "pen", pen: group.e } : advice.tool === "grow" ? { kind: "grow", pen: group.e } : { ...toolMove(advice.tool, group.e), ...(advice.tool === "borrar" ? { label: say.hush } : {}) };
    return { text: advice ? say.score(capital(nameOf(group.k, group.cnt)), group.score, advice.to, advice.text) : say.moreWell(goal.min), move };
  },
  births(goal, world) {
    const sp = goal.kinds.find((kind) => !world.born(kind));
    if (!sp) return { text: say.almost, move: null };
    const sad = unhappy(world, [sp]);
    if (sad) return repair(sad, world);
    const lack = 2 - world.count(sp);
    if (lack > 0) return bring(world, [[sp, lack]]);
    const homes = world.groups.filter((group) => group.k === sp);
    if (!homes.some((group) => group.cnt > 1)) return { text: say.pair(nameOf(sp, 2)), move: { kind: "pen", pen: homes[0].e } };
    return helpers.well({ kinds: [sp], n: 2, min: 10 }, world);
  },
  crowd(goal, world) {
    if (!world.total) return moreAnimals(world, say.firstAnimals);
    if (world.crowd >= goal.n) return { text: say.crowdComing(world.inside, goal.n), move: null };
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    if (world.night && world.lit < 0.9) return lamps(world);
    if (world.price > world.fair) return { text: say.dear(world.price), move: { kind: "visitors" } };
    if (world.beauty < 60 && world.hasTab("deco")) return decorate(world, say.crowdDecor(world.beauty));
    if (world.raining) return { text: say.crowdRain, move: null };
    if (world.hasTab("animales")) return moreAnimals(world, say.crowdAnimals);
    return decorate(world, say.crowdBeauty(world.beauty, beautyFor(goal.n, world)));
  },
  staff: () => ({ text: say.team, move: { kind: "staff" } }),
  beauty: (goal, world) => goal.kinds > world.adorned ? decorate(world, say.adorn(goal.kinds - world.adorned)) : decorate(world, say.beauty(Math.max(1, goal.n - world.beauty))),
  light: (goal, world) => lamps(world),
  height(goal, world) {
    const home = world.groups.find((group) => group.k === goal.sp);
    if (!home) return bring(world, [[goal.sp, GROUP_MIN[goal.sp] || 1]]);
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    return { text: say.height(Math.max(1, goal.n - world.stepsFor(goal.sp)), nameOf(goal.sp, 2)), move: toolMove("h:subir", home.e) };
  },
  budget(goal, world) {
    if (world.spent > world.cap) return { text: say.overspent(world.money(world.spent - world.cap)), short: say.sell, move: world.canUse("borrar") ? toolMove("borrar") : null };
    return world.broken ? helpFor(world.broken, world) : null;
  },
  photo(goal, world) {
    const sad = unhappy(world, [goal.snap]);
    const calm = world.groups.some((group) => group.k === goal.snap && !group.P.length);
    if (calm) return { text: say.photo(nameOf(goal.snap, 1)), move: { kind: "camera" } };
    return sad ? repair(sad, world) : bring(world, [[goal.snap, 1]]);
  },
  service(goal, world) {
    const lack = goal.svc.filter((kind) => !world.served(kind));
    const tool = lack.map((kind) => SVC_TOOL[kind]).find(world.canUse);
    return { text: say.service(listed(lack.map((kind) => say.svc[kind]))), move: tool ? toolMove(tool) : null };
  },
  road: () => ({ text: say.road, move: toolMove("camino") }),
  people(goal, world) {
    if (goal.ticket && world.price < goal.ticket) return { text: say.raise(world.price, goal.ticket), move: { kind: "visitors" } };
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    const loud = world.complaints.find(({ tip }) => tip);
    if (loud) return { text: say.complaint(loud.t, loud.tip), move: loud.act && (!loud.act.startsWith("tab:") || world.hasTab(loud.act.slice(4))) ? { kind: "go", act: loud.act } : { kind: "visitors" } };
    return world.hasTab("deco") && (world.beauty < 85 || !world.hasTab("animales")) ? decorate(world, say.pleaseDecor) : moreAnimals(world, say.pleaseAnimals);
  },
};

export const helpKind = (goal) => (goal.budget ? "budget" : goal.asks || (goal.wants ? "wants" : null));
export function helpFor(goal, world) {
  const helper = helpers[helpKind(goal)];
  return helper ? helper(goal, world) : null;
}

const putLabel = (tool, toolName) => say.tools[tool] || say.put(toolName(tool));
export function moveLabel(move, toolName) {
  if (!move) return "";
  if (move.label) return move.label;
  if (move.kind === "care") return say.put(strings.help.care[move.item]);
  if (move.kind === "tool") return move.tool.startsWith("a:") ? say.fetch(nameOf(move.tool.slice(2), 1)) : putLabel(move.tool, toolName);
  if (move.kind === "go") return move.act.startsWith("enc:") ? say.pen : move.act.startsWith("tab:") ? say.tab[move.act.slice(4)] || say.go : putLabel(move.act.slice(2), toolName);
  if (move.kind === "tab") return say.tab[move.tab];
  return say[move.kind];
}
