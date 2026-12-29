import { CATS, catIndex, unlocked } from "./content/freeplay.js";
import { freeTexts } from "./content/free-texts.js";
import { isTree } from "./content/greens.js";
import { companionsOf, getsAlong } from "./company.js";
import { SOLO, SP } from "./animal-catalog.js";
import { LINE_MAX, helpFor, repair } from "./goal-help.js";

const say = freeTexts.tasks;
export const PROUD = 8;
export const FAME = 15;
export const NEAR = 6;
export const GROVE = 6;
const HILL = 3;
const GROVE_REACH = 4;

export const ZONES = {
  forest: ["ciervo", "zorro", "mapache", "lobo", "oso", "puma", "bisonte"],
  savanna: ["cebra", "gacela", "nu", "jirafa", "leon", "guepardo", "elefante", "rinoceronte", "avestruz"],
  desert: ["camello", "suricata", "tortuga"],
  jungle: ["mono", "lemur", "gorila", "tigre", "jaguar", "komodo"],
  ice: ["osopolar", "pinguino", "reno", "lobomarino"],
  swamp: ["carpincho", "tapir", "ciervopantano", "flamenco", "cocodrilo", "hipopotamo"],
};

const apart = (a, b) => Math.max(a.c0 - (b.c0 + b.w), b.c0 - (a.c0 + a.w), a.r0 - (b.r0 + b.h), b.r0 - (a.r0 + a.h));

function neighbourhoods(homes) {
  const left = [...homes];
  const out = [];
  while (left.length) {
    const area = [left.shift()];
    for (const home of area)
      for (let i = left.length - 1; i >= 0; i--) if (apart(home.pen, left[i].pen) <= NEAR) area.push(...left.splice(i, 1));
    out.push(area);
  }
  return out;
}

const kindsIn = (area) => new Set(area.map(({ sp }) => sp)).size;
const happyIn = (area) => kindsIn(area.filter(({ group }) => group.mood === "feliz"));

export function bestZone(groups) {
  const areas = Object.entries(ZONES).flatMap(([zone, kinds]) =>
    neighbourhoods(groups.filter(({ k }) => kinds.includes(k)).map((group) => ({ sp: group.k, pen: group.e, group }))).map((area) => ({ zone, area, kinds: kindsIn(area), happy: happyIn(area) })),
  );
  return areas.sort((a, b) => b.happy - a.happy || b.kinds - a.kinds || b.area.length - a.area.length)[0] || { zone: "forest", area: [], kinds: 0, happy: 0 };
}

export function bestGrove(deco, penAt) {
  const wild = deco.filter((item) => !penAt(item.c, item.r));
  const trees = new Set(wild.filter((item) => isTree(item.t)).map(({ c, r }) => c + "," + r));
  const benches = new Set(wild.filter((item) => item.t === "banco").map(({ c, r }) => c + "," + r));
  let best = { trees: 0, bench: false, worth: 0 };
  for (const cell of trees) {
    const [c, r] = cell.split(",").map(Number);
    let count = 0, bench = false;
    for (let a = c - GROVE_REACH; a <= c + GROVE_REACH; a++)
      for (let b = r - GROVE_REACH; b <= r + GROVE_REACH; b++) {
        count += trees.has(a + "," + b);
        bench ||= benches.has(a + "," + b);
      }
    const worth = Math.min(count, GROVE) + bench;
    if (worth > best.worth) best = { trees: count, bench, worth, at: [c, r] };
    if (worth > GROVE) break;
  }
  return best;
}

const svcs = ["comida", "bebida", "bano"];

export function mixes(groups) {
  const pens = new Map();
  for (const group of groups) pens.set(group.e, [...(pens.get(group.e) || []), group]);
  const homes = [...pens].map(([pen, herd]) => ({ pen, herd, happy: kindsIn(herd.filter(({ mood }) => mood === "feliz").map(({ k }) => ({ sp: k }))) }));
  return homes.sort((a, b) => b.happy - a.happy || b.herd.length - a.herd.length);
}
export const bestMix = (groups) => mixes(groups)[0] || { pen: null, herd: [], happy: 0 };

const unshot = (zoo) => zoo.groups.filter(({ k }) => !zoo.shots[k]).sort((a, b) => a.P.length - b.P.length);
const joining = (sp, herd) => {
  const [who, home] = [zooName(sp), zooName(herd)];
  const line = say.join(who, home);
  return line.length <= LINE_MAX ? line : say.joinAny;
};

const well = (groups) => groups.filter(({ mood }) => mood === "feliz");
const zooName = (sp) => (SP[sp].art === "una" ? "las " : "los ") + SP[sp].pl.toLowerCase();
const moreKinds = (zoo) => helpFor({ asks: "species", n: zoo.kinds + 1 }, zoo);
const tool = (id, pen) => ({ kind: "tool", tool: id, pen });

export const wellFor = (group, n, zoo) => helpFor({ asks: "well", kinds: [group.k], n, min: PROUD }, Object.assign(Object.create(zoo), { groups: [group] }));

const TASKS_BY_STEP = [
  { id: "variety", icon: "feliz", need: 3, have: (zoo) => new Set(well(zoo.groups).map(({ k }) => k)).size, help: (zoo) => helpFor({ asks: "species", n: 3 }, zoo) },
  {
    id: "cub",
    icon: "heart",
    need: PROUD,
    have: (zoo) => zoo.pairOf()?.score || 0,
    done: (zoo) => zoo.pairOf()?.score >= PROUD && zoo.pairOf().room,
    help(zoo) {
      const pair = zoo.pairOf();
      if (!pair) return { text: say.noPair, move: { kind: "tab", tab: "animales" } };
      const [first] = pair.lacks || [];
      if (pair.score >= PROUD && first) {
        const fix = repair({ ...pair, k: first.k, P: [first.lack] }, zoo);
        return { ...fix, text: say.forCub[first.lack.k] || fix.text };
      }
      return wellFor(pair, 2, zoo);
    },
  },
  {
    id: "zone",
    icon: "pino",
    need: 3,
    have: (zoo) => bestZone(zoo.groups).happy,
    help(zoo) {
      const { zone, area } = bestZone(zoo.groups);
      const kinds = ZONES[zone].filter((sp) => zoo.canUse("a:" + sp));
      const sad = area.find(({ group }) => group.P.length);
      if (sad) return helpFor({ wants: { [sad.sp]: 1 } }, zoo);
      const here = new Set(area.map(({ sp }) => sp));
      const lonely = zoo.groups.find(({ k }) => ZONES[zone].includes(k) && !here.has(k));
      if (lonely) return { text: say.closer(zone), move: { kind: "pen", pen: lonely.e } };
      const next = kinds.find((sp) => !here.has(sp));
      return next ? { ...helpFor({ wants: { [next]: 2 } }, zoo), focus: next } : { text: say.closer(zone), move: { kind: "tab", tab: "animales" } };
    },
  },
  {
    id: "grove",
    icon: "arbol",
    need: GROVE,
    have: (zoo) => zoo.groveOf().trees,
    done: (zoo) => zoo.groveOf().trees >= GROVE && zoo.groveOf().bench,
    help(zoo) {
      const { trees, at } = zoo.groveOf();
      if (trees >= GROVE) return { text: say.bench, move: { ...tool("d:banco"), at } };
      return !trees ? { text: say.wildLot, move: { kind: "land", label: say.seeLots } } : { text: say.trees(GROVE - trees), move: { ...tool("d:pino"), at } };
    },
  },
  { id: "comfort", icon: "puesto", need: svcs.length, have: (zoo) => svcs.filter(zoo.served).length, help: (zoo) => helpFor({ asks: "service", svc: svcs }, zoo) },
  {
    id: "friends",
    icon: "heart",
    need: 3,
    have: (zoo) => bestMix(zoo.groups).happy,
    help(zoo) {
      const social = zoo.groups.filter(({ k }) => !SOLO.has(k) && companionsOf(k, zoo.offered).length > 1);
      const homes = mixes(social);
      const sad = homes[0]?.herd.find(({ P }) => P.length);
      if (sad) return repair(sad, zoo);
      for (const { pen, herd } of homes) {
        const next = zoo.offered.find((sp) => !SOLO.has(sp) && herd.every(({ k }) => k !== sp && getsAlong(sp, k)) && zoo.joins(pen, sp));
        if (next) return { text: joining(next, herd[0].k), move: tool("a:" + next, pen) };
      }
      return moreKinds(zoo);
    },
  },
  {
    id: "hill",
    icon: "subir",
    need: HILL,
    have: (zoo) => zoo.stepsFor("cabra"),
    help: (zoo) => helpFor({ asks: "height", sp: "cabra", n: HILL }, zoo),
  },
  {
    id: "photos",
    icon: "foto",
    need: 3,
    have: (zoo) => Object.keys(zoo.shots).length,
    help(zoo) {
      const [next] = unshot(zoo);
      return next ? { ...helpFor({ asks: "photo", snap: next.k }, zoo), focus: next.k } : moreKinds(zoo);
    },
  },
];
export const TASKS = TASKS_BY_STEP.map(({ id }) => id);

const byId = (id) => TASKS_BY_STEP.find((task) => task.id === id);

export function settleTasks(S) {
  S.asks = [...new Set([...(Array.isArray(S.asks) ? S.asks : []), ...TASKS.slice(0, catIndex(S.renown))])];
}

const waitsForSpecies = (id, step) => id === "zone" && !Object.values(ZONES).some((kinds) => kinds.filter((sp) => unlocked(sp, step)).length >= 3);

export function taskOf(S) {
  const step = catIndex(S.renown);
  return TASKS.find((id) => !S.asks?.includes(id) && !waitsForSpecies(id, step)) || null;
}

const owes = (S) => {
  const id = TASKS[catIndex(S.renown)];
  return !!id && !S.asks?.includes(id);
};

export const fameCeiling = (S) => (owes(S) ? CATS[catIndex(S.renown) + 1].at - 1 : Infinity);
export const fameWaits = (S) => owes(S) && S.renown >= fameCeiling(S);

export function earnFame(S, gained) {
  const before = catIndex(S.renown);
  const total = (S.renown || 0) + (S.fameKept || 0) + gained;
  S.renown = Math.min(total, fameCeiling(S));
  if (catIndex(S.renown) > before) S.renown = Math.min(S.renown, fameCeiling(S));
  S.fameKept = total - S.renown;
  const after = catIndex(S.renown);
  return after > before ? after : null;
}

export function taskNow(S, zoo) {
  const id = taskOf(S);
  if (!id) return null;
  const task = byId(id);
  const counted = Math.min(task.need, Math.floor(task.have(zoo)));
  const done = task.done ? task.done(zoo) : counted >= task.need;
  const short = !done && counted >= task.need;
  return { id, ...(id === "zone" ? { zone: bestZone(zoo.groups).zone } : {}), icon: task.icon, have: short ? 0 : counted, need: short ? 1 : task.need, done, help: () => task.help(zoo) };
}

export function finishTask(S, id) {
  S.asks = [...S.asks, id];
}
