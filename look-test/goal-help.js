import { strings } from "./content/strings.js";
import { careFixes } from "./content/care.js";
import { GROUP_MIN, SP } from "./animal-catalog.js";
import { waitingPen } from "./content/goals.js";
import { closestTo } from "./pen-advice.js";
import { likesCarrots } from "./feeding.js";
import { canStroll, PER_HERD } from "./stroll.js";

const say = strings.help;
const CARE = { comida: "comida", bebedero: "agua" };
export const CREW_FOR = { reponer: "keeper", reponerA: "keeper", sucio: "cleaner", enfermo: "vet" };
export const HUNGER = ["bebedero", "comida", "reponerA", "reponer"];
export const starving = ({ P }) => P.some(({ k, brief }) => HUNGER.includes(k) && !brief);
export const onlyHunger = (group) => ({ ...group, P: group.P.filter(({ k }) => HUNGER.includes(k)) });
const BRING = new Set(["compania"]);
export const CLASH = new Set(["mezcla", "miedo", "solo"]);
const DIRE = new Set(["enfermo", "laguna"]);
const urgency = (problem) => {
  if (CLASH.has(problem.k)) return 4;
  if (DIRE.has(problem.k)) return 3;
  if (starving({ P: [problem] })) return 2;
  return BRING.has(problem.k) ? 0 : 1;
};
export const clashFirst = (problems) => [...problems].sort((a, b) => urgency(b) - urgency(a));
const SVC_TOOL = { comida: "d:puesto", bebida: "d:bebidas", bano: "d:banos" };

export const LINE_MAX = 28;
export const LABEL_MAX = 16;
const fit = (...lines) => lines.find((line) => [...line].length <= LINE_MAX) || lines.at(-1);
const capital = (word) => word[0].toUpperCase() + word.slice(1);
const holds = ([c0, r0, w, h], pen) => pen.c0 < c0 + w + 1 && pen.r0 < r0 + h + 1 && c0 - 1 < pen.c0 + pen.w && r0 - 1 < pen.r0 + pen.h;
const nameOf = (sp, n) => (n > 1 ? SP[sp].pl : SP[sp].name).replace(/^./, (letter) => letter.toLowerCase());
const nickOf = (sp, n) => nameOf(sp, n).split(" ")[0];
const named = (sp, n, line) => fit(line(nameOf(sp, n)), line(nickOf(sp, n)));
const toolMove = (tool, pen) => ({ kind: "tool", tool, pen });

export function fixFor(group, canUse) {
  const problem = group.P[0];
  const pen = group.e;
  if (CLASH.has(problem.k)) return group.alone && canUse("recinto") ? toolMove("recinto") : { kind: "pen", pen };
  if (CARE[problem.k] && canUse("o:" + CARE[problem.k])) return { kind: "care", item: CARE[problem.k], pen };
  if (problem.k === "bebedero" && canUse("p:agua")) return toolMove("p:agua", pen);
  if (problem.k === "piso" && canUse("p:" + problem.floor)) return toolMove("p:" + problem.floor, pen);
  if (problem.k === "space" && group.climbs && (group.boxed || !canUse("grow"))) return toolMove("h:subir", pen);
  if (problem.k === "space" && group.fenced) return { ...toolMove("borrar", pen), label: say.clearFence };
  if (problem.k === "space" && group.walled) return group.alone && canUse("recinto") ? toolMove("recinto") : { kind: "pen", pen };
  if (problem.k === "space" && canUse("grow")) return { kind: "grow", pen };
  if (problem.k === "mojado") return canUse("d:zanja") ? toolMove("d:zanja") : canUse("d:toldo") ? toolMove("d:toldo") : canUse("h:subir") ? toolMove("h:subir", pen) : { kind: "movePen", pen };
  if (problem.k === "seco") return canUse("d:canal") ? toolMove("d:canal") : canUse("p:agua") ? toolMove("p:agua") : { kind: "movePen", pen };
  if (problem.k === "acecho") return { kind: "movePen", pen };
  if (problem.k === "miradas") return canUse("d:arbusto") ? { ...toolMove("d:arbusto"), label: say.hide } : canUse("borrar") ? toolMove("borrar") : { kind: "money", label: say.lift };
  if (problem.k === "escalera" || problem.k === "ramas") return toolMove("borrar", pen);
  if (problem.k === "claro") return canUse("d:arbol") ? { ...toolMove("d:arbol"), label: say.plant } : { kind: "movePen", pen };
  if (problem.k === "oscuro") return canUse("d:farol") ? toolMove("d:farol") : { kind: "movePen", pen };
  if ((problem.k === "sombra" || problem.k === "hojas") && canUse("d:ceiba")) return { ...toolMove("d:ceiba"), label: say.plant };
  if (problem.k === "aburrido") return canUse("o:juguete") ? toolMove("o:juguete", pen) : { kind: "pen", pen };
  if (problem.k === "ruido" && canUse("borrar")) return { ...toolMove("borrar", pen), label: say.hush };
  if (CREW_FOR[problem.k]) return { kind: "staff", role: CREW_FOR[problem.k] };
  if (BRING.has(problem.k) && canUse("a:" + group.k)) return toolMove("a:" + group.k, pen);
  const tool = careFixes[problem.k];
  return tool && canUse(tool) ? toolMove(tool, pen) : { kind: "pen", pen };
}

const clashes = ({ P }) => P.some(({ k }) => CLASH.has(k));
const unhappy = (world, only) => world.groups.filter((group) => group.P.length && (!only || only.includes(group.k))).sort((a, b) => clashes(b) - clashes(a) || b.cnt - a.cnt)[0];
const dry = (group, world) => group.P[0].k === "bebedero" && world.drinkers === 0 && !(world.canUse("p:agua") && world.puddles > 0);
const share = (group, world) => (world.lakeside ? { text: say.toLake, move: { kind: "movePen", pen: group.e, label: strings.move.button } } : world.canUse("p:agua") && world.canUse("borrar") ? { text: say.drained, busyText: say.drainHere, move: { ...toolMove("borrar", world.pool?.(group.e)?.pen), label: say.drain }, cells: world.pool?.(group.e)?.cells } : { text: say.dry, move: { kind: "pen", pen: group.e } });
const stateOf = (sp, problem) => (problem.k === "piso" ? say.floor[problem.floor] : say.state[problem.k === "miedo" && SP[sp].predator ? "solo" : problem.k]);
const part = (pen, { sp, build }, canUse) => (sp ? { kind: "move", pen, sp, label: strings.move.button } : build && canUse("recinto") ? toolMove("recinto") : null);
const sendBack = (pen, sp, n) => ({ text: named(sp, n, (name) => say.stray(n, name)), move: { kind: "sellAnimal", sp, pen, label: strings.afford.move } });
const PLAY = [["juguete", "o:juguete"], ["arbol", "d:arbol"], ["piedra", "d:piedra"], ["loma", "h:subir"]];
function playMove(pen, world) {
  const { found } = world.funLeft(pen);
  const next = PLAY.find(([kind, tool]) => !found.includes(kind) && world.canUse(tool));
  return next ? toolMove(next[1], pen) : { kind: "pen", pen };
}
function shield(group, world) {
  const rim = world.gaze.rimFor?.(group.e) || [];
  if (rim.length) return { text: say.rim, move: toolMove("h:subir", group.e), cells: rim };
  const spot = world.gaze.screenFor(group.e);
  const lack = spot && world.gaze.screensFor?.(group.e);
  const hides = lack ? [...[say.screens, say.screensShort].flatMap((line) => [nameOf(group.k, group.cnt), nickOf(group.k, group.cnt)].map((name) => line(lack, name))), named(group.k, group.cnt, say.screenOf)] : [named(group.k, group.cnt, say.screenOf)];
  if (spot && world.canUse("d:arbusto")) return { text: fit(...hides), move: { ...toolMove("d:arbusto"), label: say.hide }, cells: [spot] };
  if (world.gaze.shy?.(group.k)) return { text: say.hidden, move: { kind: "movePen", pen: group.e, label: strings.move.button } };
  if (world.canUse("borrar") && !world.gaze.roadStays) return { text: say.reroute, move: toolMove("borrar"), cells: world.gaze.lookers?.(group.e), clearing: true };
  return { text: say.dearer, move: { kind: "money", label: say.lift } };
}
const shadeFor = (group, world) => {
  const spot = world.jungle.spot(group.e);
  const taken = !spot && world.jungle.inTheWay(group.e);
  if (taken) return { text: say.clearCentre, move: { ...toolMove("borrar"), label: say.clearOut }, cells: [taken], clearing: true };
  return spot ? { text: say.cooler, move: { ...toolMove("d:ceiba"), label: say.plant }, cells: [spot] } : { text: say.toShade, move: { kind: "movePen", pen: group.e, label: strings.move.button } };
};
const darken = (pen, world) => {
  const spot = world.light.screen(pen);
  const lampFirst = world.canUse("borrar") && world.light.lampFirst?.(pen);
  if (spot && !lampFirst && world.canUse("d:arbol")) return { text: say.trees4light, move: { ...toolMove("d:arbol"), label: say.plant }, cells: [spot] };
  const lamp = world.light.lampOn(pen);
  if (lamp && world.canUse("borrar")) return { text: say.lampOff, move: toolMove("borrar"), cells: [[lamp.c, lamp.r]], clearing: true };
  return { text: lamp ? say.toDark : say.offRoad, move: { kind: "movePen", pen, label: strings.move.button } };
};
const lighten = (pen, world) => {
  const spot = world.light.toLight(pen);
  const who = world.groups.find(({ e }) => e === pen);
  const text = who ? named(who.k, who.cnt, say.lampOf) : say.lampFor;
  return spot && world.canUse("d:farol") ? { text, move: toolMove("d:farol"), cells: [spot] } : { text, move: { kind: "movePen", pen, label: strings.move.button } };
};
const shore = (group, world) => ({ text: tide(world).to, move: world.flood?.nearer(group.e) ? canGrow(group, world) : { kind: "movePen", pen: group.e, label: strings.move.button } });
const rings = (group, world) => {
  const { flood } = world;
  if (flood?.soaks(group.e) && !flood.up) return ringBell(world);
  if (flood?.later(group.e)) return flood.up ? onceMore(world) : ringBell(world);
  return shore(group, world);
};
const bareIce = (group, world) => group.P.some(({ k, floor }) => k === "piso" && floor === "pasto") && world.flood?.onIce?.(group.e);
function feedWild(group, world) {
  const lack = world.wildLack(group);
  if (lack === "trees") return { text: say.fewTrees(world.treesShort(group)), move: { ...toolMove("d:arbol"), label: say.plant } };
  return lack === "pond" ? { text: say.pond, move: toolMove("p:agua", group.e) } : null;
}
export function repair(group, world) {
  const help = mend(group, world);
  const floor = group.P[0]?.k === "piso" && help?.move?.tool?.startsWith("p:") && !help.cells && help.move.tool.slice(2);
  const cells = floor && world.paintSpots?.(group, floor, Math.max(1, Math.ceil(group.P[0].left || 1)));
  return cells?.length ? { ...help, cells } : help;
}
function mend(group, world) {
  const alone = world.wild && SP[group.k].browse && HUNGER.includes(group.P[0].k) && feedWild(group, world);
  if (alone) return alone;
  if (bareIce(group, world)) return { text: say.noGrass, move: { kind: "movePen", pen: group.e, label: strings.move.button } };
  const tight = world.boat && !group.P.some(({ k }) => CLASH.has(k)) && group.P.findIndex(({ k }) => k === "space");
  if (tight > 0) return repair({ ...group, P: [group.P[tight], ...group.P.filter((_, i) => i !== tight)] }, world);
  const problem = group.P.find(({ k }) => CLASH.has(k)) || group.P[0];
  if (problem.k === "sombra" && world.boat && world.woods?.length && !world.woods.some((at) => holds(at, group.e))) return { text: say.underTrees, move: { kind: "movePen", pen: group.e, label: strings.move.button } };
  if (problem.hired && world.swamped?.(problem.k)) return { text: say.moreCrew[problem.k], move: { kind: "staff", role: CREW_FOR[problem.k] } };
  if (problem.hired) return { text: say.coming[problem.k], move: null };
  if (problem.k === "bebedero" && world.boat && world.canUse("p:agua")) return { text: say.freePool, move: toolMove("p:agua", group.e) };
  if (problem.k === "bebedero" && world.bowlFor?.(group.e)) return { text: say.bowlSpare, move: { kind: "care", item: "agua", pen: group.e, moved: true, label: say.bring } };
  if (dry(group, world)) return share(group, world);
  if (problem.k === "seco" && world.canUse("d:canal")) return digTo(group.e, world);
  if (problem.k === "seco" && world.canUse("p:agua")) return { text: say.pool, move: toolMove("p:agua") };
  if (problem.k === "seco") return rings(group, world);
  if (problem.k === "piso" && problem.floor !== "agua" && world.flood?.up && world.flood.kind !== "rio" && world.flood.wetIn(group.e) && world.canUse("h:subir")) return { text: say.sunk, move: toolMove("h:subir", group.e) };
  if (problem.k === "piso" && world.flood?.up && world.flood.wetIn(group.e) && tide(world).first) return { text: tide(world).first, move: { kind: "river", label: tide(world).backNow } };
  if (problem.k === "acecho") return { text: say.apart, move: { kind: "movePen", pen: group.e, label: strings.move.button } };
  if (problem.k === "miradas") return shield(group, world);
  if (problem.k === "claro" && world.light) return darken(group.e, world);
  if (problem.k === "oscuro" && world.light) return lighten(group.e, world);
  if (problem.k === "escalera") return { text: say.ladder, move: toolMove("borrar", group.e), cells: world.ladders(group.e) };
  if (problem.k === "ramas" && world.jungle && world.jungle.big - world.jungle.branches(group.e).length < world.jungle.keeps) return { text: say.branchesNear, move: { kind: "movePen", pen: group.e, label: strings.move.button } };
  if (problem.k === "ramas" && world.jungle) return { text: say.branches, move: { ...toolMove("borrar"), label: say.prune }, cells: world.jungle.branches(group.e), clearing: true };
  if (problem.k === "sombra" && world.jungle) return shadeFor(group, world);
  if (problem.k === "hojas") return { text: say.leaves(problem.left || 1), move: { ...toolMove("d:ceiba", group.e), label: say.plant } };
  if (problem.k === "aburrido") return { text: say.fun(problem.left || 1), move: playMove(group.e, world) };
  const stray = CLASH.has(problem.k) && world.stray?.(group.e);
  if (stray) return sendBack(group.e, stray, world.count(stray));
  if (group.full && CARE[problem.k] && world.canUse("borrar")) return { text: say.full, move: { ...toolMove("borrar", group.e), label: say.clearFence } };
  const paintIt = problem.k === "bebedero" && world.drinkers === 0;
  const pinned = problem.k === "space" && !group.climbs && ((group.fenced && say.fenced) || (group.walled && (group.alone ? say.walledAlone : say.walled)));
  const parting = CLASH.has(problem.k) && world.parting?.(group.e);
  const text = pinned || say.scene[problem.k] || named(group.k, group.cnt, (name) => capital(name) + " " + stateOf(group.k, problem));
  const jam = pinned === say.fenced ? world.jamOf?.(group.e) || [] : [];
  if (jam.length) return { text: say.jammed(jam.length), move: fixFor(group, world.canUse), cells: jam, clearing: true };
  return { text, busyText: parting?.sp && say.dropHere, move: (parting && part(group.e, parting, world.canUse)) || (paintIt && toolMove("p:agua", group.e)) || fixFor(group, world.canUse) };
}

const showOff = (world, sp) => ({ text: say.show, move: { kind: "road", only: world.penOf(sp), label: say.tools.camino } });
const tide = (world) => say.tides[world.flood?.kind || "rio"];
const ringBell = (world, text = tide(world).ready) => ({ text, move: { kind: "river", label: tide(world).call } });
const letItGo = (world) => ({ text: tide(world).back, move: { kind: "river", label: tide(world).backNow } });
const onceMore = (world) => ({ ...letItGo(world), text: tide(world).more });
function digTo(pen, world) {
  const cells = world.flood.digFor(pen);
  if (cells.length && world.flood.free > 0) return { text: say.dig, move: { ...toolMove("d:canal"), label: say.digHere }, cells };
  const spare = world.flood.spareDitch?.(pen);
  return { text: spare ? say.spareDitch : say.noWater, ...(spare && { cells: [spare] }), move: world.canUse("borrar") ? { ...toolMove("borrar"), label: say.fill } : null };
}
const canGrow = (group, world) => (world.canUse("grow") ? { kind: "grow", pen: group.e } : { kind: "movePen", pen: group.e });

function bring(world, wanted) {
  const [[sp, n]] = wanted;
  const herd = (name) => n + " " + name;
  const homeless = !wanted.some(([one]) => world.fits(one));
  if (homeless && world.landFor?.(wanted)) return { text: fit(say.needLand(n, nameOf(sp, n)), say.needLand(n, nickOf(sp, n)), say.noRoom), move: { kind: "land" } };
  if (world.canUse("recinto") && !world.pens) return { text: fit(say.penFor(herd(nameOf(sp, n))), say.pen1), move: toolMove("recinto"), next: wanted };
  if (world.canUse("recinto") && homeless) return { text: fit(say.penFor(herd(nameOf(sp, n))), say.penFor(herd(nickOf(sp, n))), say.otherPen), move: toolMove("recinto"), next: wanted };
  const next = wanted.find(([one]) => world.fits(one) && world.canUse("a:" + one));
  const [who, many] = next || wanted[0];
  return { text: named(who, many, (name) => say.missing(many, name)), move: next ? toolMove("a:" + who) : null };
}
function moreAnimals(world, text, need) {
  if (!world.pens && world.canUse("recinto")) return { text: say.firstPen, move: toolMove("recinto"), next: "any" };
  return { text, move: world.hasTab("animales") ? { kind: "tab", tab: "animales", ...(need ? { need } : {}) } : null };
}
const decorate = (world, text) => ({ text, move: world.hasTab("deco") ? { kind: "tab", tab: "deco" } : null });
const lamps = (world) => {
  const move = world.canUse("d:farol") ? toolMove("d:farol") : null;
  const spot = move && world.light?.toRoad();
  return spot ? { text: say.lampRoad, move, cells: [spot] } : { text: say.lamps, move };
};

function lackLine(group, { kind, n }) {
  const what = (say.brief[kind] || ((count) => say.brief.floor(kind, count)))(n);
  const lines = [nameOf(group.k, group.cnt), nickOf(group.k, group.cnt)].map((name) => say.lack(capital(name), what));
  return fit(...lines, (/^\d/.test(what) && n > 1 ? "Faltan " : "Falta ") + what);
}

const STAND = "d:zanahorias";
const SPOTS_SHOWN = 4;
const answers = (act, world) => !!act && (!act.startsWith("tab:") || world.hasTab(act.slice(4)));
const crowdFor = (world, line) => (world.crowd < 12 && world.hasTab("deco") ? decorate(world, say.fewPeople) : { text: line, move: null });

function aimStand(hungry, goal, world) {
  if (!hungry) return goal.sp ? bring(world, [[goal.sp, 1]]) : crowdFor(world, say.buying);
  if (world.oneStand.feeds === hungry.e) return crowdFor(world, named(hungry.k, hungry.cnt, say.fedSoon));
  const spots = world.oneStand.spots(hungry.e);
  if (!spots.length) return { text: named(hungry.k, hungry.cnt, say.farFromRoad), move: { kind: "road", only: hungry.e, label: say.tools.camino } };
  return { text: world.stands ? named(hungry.k, hungry.cnt, say.standNear) : say.stand, move: toolMove(STAND), ...(goal.sp ? { cells: spots.slice(0, SPOTS_SHOWN) } : {}) };
}

const helpers = {
  wants(goal, world) {
    const swimmer = world.flood?.crossing && goal.wants[world.flood.crossing];
    if (swimmer) return world.flood.landing ? (world.flood.up ? { text: say.crossing, move: null } : ringBell(world)) : { text: say.swimHere, move: { ...toolMove("recinto"), at: world.flood.bank } };
    const sad = unhappy(world, Object.keys(goal.wants));
    if (sad) return repair(sad, world);
    const lack = Object.entries(goal.wants).map(([sp, n]) => [sp, n - world.count(sp)]).filter(([, n]) => n > 0);
    if (lack.length) return bring(world, lack);
    const shy = goal.watched && Object.keys(goal.wants).find((sp) => (world.gaze?.looks(sp) || 0) < goal.watched);
    return shy ? showOff(world, shy) : { text: say.almost, move: null };
  },
  dry(goal, world) {
    const sad = unhappy(world, Object.keys(goal.wants));
    if (sad) return repair(sad, world);
    const lack = Object.entries(goal.wants).map(([sp, n]) => [sp, n - world.count(sp)]).filter(([, n]) => n > 0);
    if (lack.length) return bring(world, lack);
    const { flood } = world;
    if (flood.up && flood.n < goal.ring) return onceMore(world);
    const soaked = world.groups.find((group) => goal.wants[group.k] && flood.swamps(group));
    if (soaked) return { text: named(soaked.k, soaked.cnt, (name) => capital(name) + " " + say.state.mojado), move: fixFor({ ...soaked, P: [{ k: "mojado" }] }, world.canUse) };
    return flood.up ? { text: say.almost, move: null } : ringBell(world);
  },
  calm(goal, world) {
    return world.flood.up ? letItGo(world) : helpers.wants(goal, world);
  },
  both(goal, world) {
    if (!world.flood.proof) return helpers.dry({ ...goal, ring: 1 }, world);
    return world.flood.up ? letItGo(world) : helpers.wants(goal, world);
  },
  quiet(goal, world) {
    const sad = unhappy(world, goal.kinds);
    if (sad) return repair(sad, world);
    const absent = goal.kinds?.find((sp) => !world.groups.some(({ k }) => k === sp));
    if (absent) return bring(world, [[absent, 1]]);
    const next = world.leastSeen?.(goal.kinds);
    return next ? { ...shield(next, world), text: say.quiet } : moreAnimals(world, say.pleaseAnimals);
  },
  unlit(goal, world) {
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    const next = world.light?.brightest();
    return next ? { ...darken(next.e, world), text: say.unlit } : moreAnimals(world, say.pleaseAnimals);
  },
  guests(goal, world) {
    const waiting = world.groups.find(({ k, e }) => world.guests?.[k] && waitingPen(world.guests, goal.doorPens, k) === e.id);
    if (waiting && !world.welcome?.(waiting.k)) return { text: named(waiting.k, waiting.cnt, (name) => say.homeless(capital(name))), move: toolMove("recinto"), next: [[waiting.k, waiting.cnt]] };
    if (waiting) return { text: named(waiting.k, waiting.cnt, (name) => say.homeless(capital(name))), move: { kind: "move", pen: waiting.e, sp: waiting.k, label: strings.move.button } };
    const sad = unhappy(world);
    if (sad && !world.guests?.[sad.k]) return repair(sad, world);
    return helpers.wants({ wants: world.guests || {} }, world);
  },
  trees(goal, world) {
    const sad = goal.with && unhappy(world, Object.keys(goal.with));
    if (sad) return repair(sad, world);
    const lack = goal.n - (goal.big ? world.jungle.big : world.jungle.trees);
    if (lack > 0) return { text: goal.big ? say.bigTrees(lack) : say.trees(lack), move: { ...toolMove(goal.big ? "d:ceiba" : "d:brote"), label: say.plant } };
    return goal.with ? helpers.wants({ wants: goal.with }, world) : { text: say.almost, move: null };
  },
  machines(goal, world) {
    if (world.total && world.jungle.unseen) return { text: say.machine, move: { kind: "road", only: world.jungle.unseen, label: say.tools.camino } };
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    return (world.beauty < 60 ? decorate : moreAnimals)(world, say.machines(world.jungle.nextCrowd));
  },
  reeds(goal, world) {
    const help = digTo(world.flood.reeds, world);
    return help.cells ? { ...help, text: say.reeds } : help;
  },
  ice(goal, world) {
    if (world.flood.up && world.flood.n < goal.ring) return onceMore(world);
    if (world.flood.iceLeft >= goal.n && world.flood.up) return { text: say.almost, move: null };
    const spot = !world.flood.up && world.canUse("d:toldo") && world.flood.shadeSpot();
    if (spot && world.flood.iceAfter(goal.ring) < goal.n) return { text: say.shade, move: toolMove("d:toldo"), cells: [spot] };
    return world.flood.up ? letItGo(world) : ringBell(world);
  },
  ditch(goal, world) {
    const extra = world.flood.ditches - goal.n;
    if (extra > 0) return { text: say.ditches(extra), move: world.canUse("borrar") ? toolMove("borrar") : null };
    const wants = Object.fromEntries(world.groups.map(({ k, cnt }) => [k, cnt]));
    return helpers.dry({ wants, ring: 1 }, world);
  },
  bloom(goal, world) {
    if (world.flood.up) return letItGo(world);
    return { text: say.bloom, move: world.canUse("borrar") ? toolMove("borrar") : null, cells: null };
  },
  island(goal, world) {
    const help = helpers.dry({ wants: { [goal.sp]: 1 }, ring: 1 }, world);
    const home = world.groups.find(({ k }) => k === goal.sp);
    return home && world.flood.up && help.text === say.almost ? { text: say.island, move: { kind: "movePen", pen: home.e, label: strings.move.button } } : help;
  },
  wharf(goal, world) {
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    return world.flood.up ? { text: say.wharf, move: toolMove("camino") } : ringBell(world);
  },
  fed(goal, world) {
    const group = world.groups.find(({ P }) => P.some(({ k }) => CARE[k]));
    return group ? repair({ ...group, P: group.P.filter(({ k }) => CARE[k]) }, world) : { text: say.almost, move: null };
  },
  renew(goal, world) {
    const left = world.count(goal.out);
    return left ? { text: named(goal.out, left, (name) => say.goodbye(left, name)), move: { kind: "pen", pen: world.penOf(goal.out) } } : helpers.wants(goal, world);
  },
  happy(goal, world) {
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    const lack = goal.n - world.total;
    const kinds = (goal.kinds || 0) - world.kinds;
    if (kinds > 0) return moreAnimals(world, say.newKinds(kinds), "kinds");
    return lack > 0 ? moreAnimals(world, say.more(lack)) : { text: say.almost, move: null };
  },
  species(goal, world) {
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    return moreAnimals(world, say.newKinds(Math.max(1, goal.n - world.kinds)), "kinds");
  },
  well(goal, world) {
    const groups = world.groups.filter((group) => !goal.kinds || goal.kinds.includes(group.k));
    if (!groups.length) return goal.kinds ? bring(world, [[goal.kinds[0], goal.n]]) : moreAnimals(world, say.firstAnimals);
    if (goal.seen && !groups[0].P.length && groups[0].score >= goal.min && !world.gaze?.looks(goal.kinds[0])) return showOff(world, goal.kinds[0]);
    const near = closestTo(groups, goal.min, world.canUse);
    if (goal.each < goal.n && !near) return moreAnimals(world, say.newKinds(1), "kinds");
    const lack = goal.kinds ? goal.n - world.count(goal.kinds[0]) : goal.n - world.total;
    if (!near) return goal.kinds && lack > 0 ? bring(world, [[goal.kinds[0], lack]]) : moreAnimals(world, say.moreWell(goal.min));
    const { group, advice } = near;
    if (group.P.length) return repair(group, world);
    const move = !advice?.tool ? { kind: "pen", pen: group.e } : advice.tool === "grow" ? { kind: "grow", pen: group.e } : { ...toolMove(advice.tool, group.e), ...(advice.tool === "borrar" ? { label: say.hush } : {}) };
    const spot = advice?.tool === "d:arbol" && world.light?.plant?.(group);
    const painted = advice?.tool?.startsWith("p:") && world.paintSpots?.(group, advice.tool.slice(2), advice.lack.n);
    const cells = spot ? [spot] : painted || null;
    return { text: advice ? lackLine(group, advice.lack) : say.moreWell(goal.min), move, ...(cells?.length && { cells }) };
  },
  top(goal, world) {
    if (!goal.snug()) return helpers.well(goal, world);
    const rival = world.rival(goal.sp);
    return rival ? { text: named(rival.k, rival.cnt, say.asHigh), move: { kind: "movePen", pen: rival.e, label: strings.move.button } } : { text: say.almost, move: null };
  },
  climb(goal, world) {
    if (!world.climb.joined) return { text: say.trail, move: { ...toolMove("camino"), label: say.drawRoad }, cells: world.trail?.() };
    if (!world.climb.tired) return { text: say.almost, move: null };
    const spot = world.benchSpot(world.climb.tired);
    return { text: say.rest, move: { ...toolMove("d:banco"), label: say.put("banco") }, ...(spot && { cells: [spot] }) };
  },
  wild(goal, world) {
    const home = world.groups.find(({ k }) => k === goal.sp);
    if (!home) return bring(world, [[goal.sp, goal.n]]);
    const sick = home.P.filter(({ k }) => !HUNGER.includes(k));
    if (sick.length) return repair({ ...home, P: sick }, world);
    const need = feedWild(home, world);
    if (need) return need;
    if (world.bowlsIn(home.e)) return { text: say.bowls, move: { ...toolMove("borrar"), label: say.clearBowl } };
    return { text: say.almost, move: null };
  },
  open(goal, world) {
    const next = goal.kinds.find((sp) => world.born(sp) && !world.freed(sp));
    if (!next) return helpers.births(goal, world);
    return { text: named(next, 2, say.ready), move: { kind: "pen", pen: world.groups.find(({ k }) => k === next)?.e, label: say.openDoor } };
  },
  births(goal, world) {
    const sp = goal.kinds.find((kind) => !world.born(kind));
    if (!sp) return { text: say.almost, move: null };
    const sad = unhappy(world, [sp]);
    if (sad) return repair(sad, world);
    const lack = 2 - world.count(sp);
    if (lack > 0) return bring(world, [[sp, lack]]);
    const homes = world.groups.filter((group) => group.k === sp);
    if (!homes.some((group) => group.cnt > 1)) return { text: named(sp, 2, say.pair), move: { kind: "pen", pen: homes[0].e } };
    return helpers.well({ kinds: [sp], n: 2, min: 10 }, world);
  },
  crowd(goal, world) {
    if (!world.total) return moreAnimals(world, say.firstAnimals);
    if (world.crowd >= goal.n) return { text: say.crowdComing(world.inside, goal.n), move: null };
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    if (world.night && world.lit < 0.9 && (!world.light || world.light.toRoad())) return lamps(world);
    if (world.price > world.fair) return { text: say.dear(world.price), move: { kind: "money", label: say.lower } };
    const unseen = world.gaze && world.groups.find((group) => world.gaze.unseen(group));
    if (unseen) return { text: named(unseen.k, unseen.cnt, say.unseen), move: { kind: "road", only: unseen.e, label: say.tools.camino } };
    const loud = world.complaints?.find(({ tip, act }) => tip && answers(act, world));
    if (loud) return { text: loud.tip, move: { kind: "go", act: loud.act } };
    if (world.beauty < 60 && world.hasTab("deco")) return decorate(world, say.crowdDecor);
    if (world.raining) return { text: say.crowdRain, move: null };
    if (world.hasTab("animales")) return moreAnimals(world, say.crowdAnimals);
    return decorate(world, say.crowdDecor);
  },
  feeding(goal, world) {
    const eaters = world.groups.filter(({ k }) => likesCarrots(k));
    const sad = unhappy(world, world.oneStand && eaters.filter(({ k }) => (goal.sp ? k === goal.sp : !world.fed?.by?.[k])).map(({ k }) => k));
    if (sad) return repair(sad, world);
    if (eaters.length < (goal.every || 1)) return moreAnimals(world, say.eaters);
    if (world.oneStand) return aimStand(goal.sp ? eaters.find(({ k }) => k === goal.sp) : eaters.find(({ k }) => !world.fed?.by?.[k]), goal, world);
    if (!world.stands && world.canUse(STAND)) return { text: world.fed?.n ? say.standMore : say.stand, move: toolMove(STAND) };
    const unfed = goal.every && eaters.find(({ k }) => !world.fed?.by?.[k]);
    if (unfed && !world.inSight?.(unfed.e)) return { text: named(unfed.k, unfed.cnt, say.unfed), move: { kind: "road", only: unfed.e, label: say.tools.camino } };
    return crowdFor(world, unfed ? named(unfed.k, unfed.cnt, say.fedSoon) : say.buying);
  },
  hand(goal, world) {
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    const eaters = world.groups.filter(({ k }) => likesCarrots(k));
    const next = eaters.find(({ k }) => goal.carrots || !world.fed?.mine?.[k]);
    if (!next || eaters.length < goal.n) return moreAnimals(world, say.eaters);
    return { text: named(next.k, next.cnt, say.byHand), move: { kind: "walk" } };
  },
  strolling(goal, world) {
    const herds = world.groups.filter(({ k }) => canStroll(k));
    const sad = unhappy(world, herds.map(({ k }) => k));
    if (sad) return repair(sad, world);
    if (herds.reduce((sum, { cnt }) => sum + Math.min(PER_HERD, cnt), 0) < (goal.n || 1)) return moreAnimals(world, say.strollers);
    const inside = herds.find((herd) => !herd.P.length && !world.strolls?.(herd));
    if (inside) return { text: named(inside.k, inside.cnt, say.letOut), move: { kind: "pen", pen: inside.e, stroll: inside.k } };
    return { text: world.raining ? say.drying : say.leaving, move: null };
  },
  orchard(goal, world) {
    const herds = world.groups.filter(({ k }) => canStroll(k));
    const sad = unhappy(world, herds.map(({ k }) => k));
    if (sad) return repair(sad, world);
    if (!herds.length) return moreAnimals(world, say.strollers);
    if (!herds.some((herd) => world.strolls?.(herd))) return { text: named(herds[0].k, herds[0].cnt, say.letOut), move: { kind: "pen", pen: herds[0].e, stroll: herds[0].k } };
    const gaps = world.gaps?.() || [];
    return { text: say.gaps(gaps.length), move: toolMove("d:arbusto"), cells: gaps };
  },
  neighbours(goal, world) {
    const apart = Object.entries(goal.wants).every(([sp, n]) => world.count(sp) >= n) && !goal.near();
    if (!apart) return helpers.wants(goal, world);
    const [near, pen] = goal.pair.map(world.penOf);
    const cells = world.spotBeside?.(pen, near);
    return { text: say.neighbours, move: { kind: "movePen", pen, near: cells && near, label: strings.move.button }, ...(cells && { cells }) };
  },
  parade(goal, world) {
    return world.strolling >= goal.n ? { text: say.parade, move: { kind: "walk" } } : helpers.strolling(goal, world);
  },
  brought(goal, world) {
    return world.strolling >= goal.n ? { text: say.rosa, move: { kind: "walk" } } : helpers.strolling(goal, world);
  },
  met(goal, world) {
    return world.strolling ? crowdFor(world, say.watching) : helpers.strolling({ n: 1 }, world);
  },
  staff: () => ({ text: say.team, move: { kind: "staff" } }),
  beauty: (goal, world) => goal.kinds > world.adorned ? { text: say.adorn(goal.kinds - world.adorned), move: world.newDeco?.() ? toolMove(world.newDeco()) : decorate(world, "").move } : decorate(world, say.beauty),
  light(goal, world) {
    const dazzled = world.light && world.groups.find(({ P }) => P.some(({ k }) => k === "claro"));
    return dazzled ? darken(dazzled.e, world) : lamps(world);
  },
  height(goal, world) {
    const home = world.groups.find((group) => group.k === goal.sp);
    if (!home) return bring(world, [[goal.sp, GROUP_MIN[goal.sp] || 1]]);
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    return { text: say.height(Math.max(1, goal.n - world.stepsFor(goal.sp))), move: toolMove("h:subir", home.e) };
  },
  budget(goal, world) {
    if (goal.trips) return world.boat?.over ? { text: say.overload, move: world.canUse("borrar") ? toolMove("borrar") : null } : world.broken ? helpFor(world.broken, world) : null;
    if (world.spent > world.cap) return { text: say.overspent(world.money(world.spent - world.cap)), short: say.sell, move: world.canUse("borrar") ? toolMove("borrar") : null };
    return world.broken ? helpFor(world.broken, world) : null;
  },
  photo(goal, world) {
    const sad = unhappy(world, [goal.snap]);
    const calm = world.groups.some((group) => group.k === goal.snap && !group.P.length);
    if (calm) return { text: named(goal.snap, 1, say.photo), move: { kind: "camera" } };
    return sad ? repair(sad, world) : bring(world, [[goal.snap, 1]]);
  },
  service(goal, world) {
    const lack = goal.svc.filter((kind) => !world.served(kind));
    const tool = lack.map((kind) => SVC_TOOL[kind]).find(world.canUse);
    if (tool && world.standRoom?.() === false) return { text: say.noStandRoom, move: world.canUse("camino") ? toolMove("camino") : null };
    return { text: say.svc[lack.find((kind) => world.canUse(SVC_TOOL[kind])) || lack[0]] || say.almost, move: tool ? toolMove(tool) : null };
  },
  shown(goal, world) {
    const sad = unhappy(world, [goal.sp]);
    if (sad) return repair(sad, world);
    if (!world.gaze?.looks(goal.sp)) return showOff(world, goal.sp);
    return goal.n ? helpers.crowd({ n: goal.n }, world) : { text: say.almost, move: null };
  },
  hidden(goal, world) {
    const home = world.groups.find((group) => group.k === goal.sp);
    if (!home) return bring(world, [[goal.sp, 1]]);
    if (world.gaze?.looks(goal.sp)) return { ...shield(home, world), text: say.hidden };
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    const unseen = world.groups.find((group) => group.k !== goal.sp && world.gaze?.unseen(group));
    if (unseen) return { text: named(unseen.k, unseen.cnt, say.unseen), move: { kind: "road", only: unseen.e, label: say.tools.camino } };
    return moreAnimals(world, say.earn);
  },
  shelter(goal, world) {
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    const home = world.groups.find((group) => group.k === goal.sp);
    if (!home) return bring(world, [[goal.sp, GROUP_MIN[goal.sp] || 1]]);
    return { text: say.shelter, move: toolMove("d:arbusto", home.e) };
  },
  shore(goal, world) {
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    const guest = world.vacant?.some(goal.onShore) && world.groups.at(-1);
    if (guest) return { text: say.toShore, move: { kind: "move", pen: guest.e, sp: guest.k, label: strings.move.button } };
    return { text: say.shore, move: world.canUse("recinto") ? toolMove("recinto") : null };
  },
  road: () => ({ text: say.road, move: toolMove("camino") }),
  people(goal, world) {
    if (goal.ticket && world.price < goal.ticket) return { text: say.raise(world.price), move: { kind: "money", label: say.lift } };
    const sad = unhappy(world);
    if (sad) return repair(sad, world);
    if (goal.ticket && world.price > world.fair) return decorate(world, say.pleaseDecor);
    if (world.polled < world.quorum)
      return world.crowd < world.quorum ? (world.hasTab("animales") ? moreAnimals : decorate)(world, say.fewPeople) : { text: say.opinions(world.polled, world.quorum), move: null };
    const loud = world.complaints.find(({ tip }) => tip);
    if (loud?.dear) return { text: loud.t, move: { kind: "money", label: say.lower } };
    if (loud) return { text: loud.tip, move: answers(loud.act, world) ? { kind: "go", act: loud.act } : { kind: "visitors" } };
    return world.hasTab("deco") && (world.beauty < 85 || !world.hasTab("animales")) ? decorate(world, say.pleaseDecor) : moreAnimals(world, say.pleaseAnimals);
  },
};

const URGENT = new Set(["comida", "bebedero", "enfermo", "miedo", "mezcla"]);
const ABOUT_CARE = new Set(["wants", "happy", "well", "top"]);
const SCENERY = new Set(["trees", "machines", "beauty", "light", "service", "road", "staff", "reeds", "ice", "climb"]);

export function firstZoo(world) {
  if (!world.pens) return { text: strings.coach.freePen, move: toolMove("recinto"), next: "any" };
  if (!world.total) return { text: say.firstAnimals, move: { kind: "tab", tab: "animales", pen: world.emptyPen } };
  for (const need of HUNGER) {
    const group = world.groups.find(({ P }) => P.some(({ k }) => k === need));
    const fix = group && repair({ ...group, P: group.P.filter(({ k }) => k === need) }, world);
    if (fix?.move) return fix;
  }
  if (!world.reached) return world.road?.() || { text: say.road, move: toolMove("camino") };
  const sad = unhappy(world);
  return sad ? repair(sad, world) : null;
}

export const helpKind = (goal) => (goal.budget ? "budget" : goal.asks || (goal.wants ? "wants" : null));
const needsBox = (move) => move?.kind === "care" || (move?.kind === "tab" && move.tab === "deco") || (move?.kind === "tool" && /^(a:|o:|d:|p:(?!agua|tierra))/.test(move.tool));
export const helpFor = (goal, world) => byBoat(helpWith(goal, world), world);
export function byBoat(help, world) {
  if (!world.boat || world.boat.free > 0 || !needsBox(help?.move) || world.boat.flies?.some((sp) => help.move.tool === "a:" + sp)) return help;
  if (!world.boat.canSail) return { text: say.boatGone, move: world.canUse("borrar") ? toolMove("borrar") : null };
  return { text: say.boatEmpty, move: { kind: "boat", label: strings.boat.again } };
}
function helpWith(goal, world) {
  const kind = helpKind(goal);
  const hurt = SCENERY.has(kind) && world.groups.find((group) => !group.P[0]?.hired && URGENT.has(group.P[0]?.k));
  const rescue = hurt && repair(hurt, world);
  if (world.jam && (kind === "people" || kind === "crowd")) return { text: world.jam.length ? say.jam : say.jamLoop, move: { ...toolMove("camino"), label: world.jam.length ? say.widen : say.drawRoad }, ...(world.jam.length && { cells: world.jam }) };
  if (rescue && (rescue.move.kind !== "pen" || CLASH.has(hurt.P[0].k))) return rescue;
  if (ABOUT_CARE.has(kind) && world.soiled && !world.groups.some((group) => group.P.length || group.next?.some((step) => step.kind === "calm" && !step.ok))) return { text: say.soiled, move: { kind: "staff", role: "cleaner" } };
  return helpers[kind] ? helpers[kind](goal, world) : null;
}

const FILLER = new Set(["un", "una", "de", "en", "el", "la", "los", "las", "tu", "tus", "al", "del", "mas", "con", "para"]);
const rootsOf = (text) =>
  (text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").match(/[a-z]{2,}/g) || []).filter((word) => !FILLER.has(word)).map((word) => word.slice(0, 5).replace(/s$/, ""));
export const repeats = (label, line) => rootsOf(label).some((root) => rootsOf(line).includes(root));

const putLabel = (tool, toolName) => say.tools[tool] || (tool.startsWith("p:") ? say.paint : say.put)(toolName(tool));
function fullLabel(move, toolName) {
  if (move.label) return move.label;
  if (move.kind === "care") return say.put(say.care[move.item]);
  if (move.kind === "tool") return move.tool.startsWith("a:") ? say.fetch(nameOf(move.tool.slice(2), 1)) : putLabel(move.tool, toolName);
  if (move.kind === "go" && move.act.startsWith("road")) return say.tools.camino;
  if (move.kind === "go") return move.act.startsWith("enc:") ? say.pen : move.act.startsWith("tab:") ? say.tab[move.act.slice(4)] || say.go : putLabel(move.act.slice(2), toolName);
  if (move.kind === "tab") return say.tab[move.tab];
  if (move.kind === "movePen") return strings.move.button;
  return say[move.kind];
}
export function moveLabel(move, toolName, line = "") {
  if (!move) return "";
  const label = fullLabel(move, toolName);
  return label.length > LABEL_MAX || repeats(label, line) ? label.split(" ")[0] : label;
}

const GOAL_ICON = { crowd: "gente", people: "gente", beauty: "flores", light: "farol", staff: "escoba", service: "puesto", road: "camino", photo: "foto", budget: "coin", height: "subir", dry: "agua", bloom: "flores", ditch: "zanja", calm: "agua", both: "agua", reeds: "agua", ice: "sombra", trees: "arbol", machines: "gente", quiet: "arbusto", unlit: "farol", guests: "heart", neighbours: "heart", island: "agua", wharf: "camino", births: "heart", open: "heart", wild: "arbol", climb: "camino", top: "subir", shelter: "arbusto", shore: "agua", fed: "comida", feeding: "zanahorias", hand: "zanahorias", brought: "heart", strolling: "camino", orchard: "arbusto", parade: "heart", met: "gente", well: "star", happy: "feliz", species: "catalogo" };
export function goalIcon(goal, count = () => 0) {
  const kind = helpKind(goal);
  if (goal.ticket) return "coin";
  if (goal.trips) return "barco";
  if (goal.wants) return (Object.entries(goal.wants).find(([sp, n]) => count(sp) < n) || Object.entries(goal.wants)[0])[0];
  return GOAL_ICON[kind] || "star";
}
export const shortProgress = (progress) => String(progress || "").replace(/[%\s]/g, "") + (/%/.test(progress || "") ? "%" : "");
