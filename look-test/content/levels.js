import { strings } from "./strings.js";
import { stagesOf } from "./stages.js";
import { besideGoal, bothGoal, calmGoal, climbGoal, comfyGoal, cozyGoal, ditchGoal, dryGoal, feedKindGoal, feedingGoal, guestsGoal, handGoal, hiddenGoal, iceGoal, islandGoal, machinesGoal, openGoal, orchardGoal, paradeGoal, photoGoal, quietGoal, reedsGoal, seenGoal, shelterGoal, sheltered, shownGoal, strollingGoal, topGoal, treesGoal, tripsGoal, unlitGoal, unseenGoal, wharfGoal, wildGoal } from "./goals.js";
import { SP, goodAreaM2, needM2 } from "../animal-catalog.js";
import { tilesFor } from "../scale.js";
import { gives } from "../fixed-cells.js";
import { MAX_STEPS } from "../height-rules.js";
// Presupuesto inclusivo. El texto puede cambiar sin alterar la condición de victoria.
function budgetGoal(budget) {
  return { budget, t: "Gasta $" + budget.toLocaleString("es-AR") + " o menos", ok: (state) => (state.settled ?? state.spent) <= budget * (1 + 0.1 * (state.ease || 0)) };
}

const room = (herd) => tilesFor(needM2(herd)) + " casillas";
const cell = (c, r) => c + "," + r;
const grass = () => "pasto";

function pen(S, id, c0, r0, w, h, floor) {
  S.encs.push({ id, c0, r0, w, h });
  if (floor) for (let c = 0; c < w; c++) for (let r = 0; r < h; r++) S.terr[cell(c0 + c, r0 + r)] = floor(c, r, w, h);
}

function herd(S, sp, n, enc) {
  for (let i = 0; i < n; i++) S.anims.push({ id: ++S.nid, sp, enc });
}

function avenue(S, W, H, to, skin = "arena") {
  for (const c of [W / 2 - 1, W / 2]) for (let r = to; r < H; r++) S.paths[cell(c, r)] = skin;
}

function lane(S, from, to, r, skin = "arena") {
  for (let c = from; c <= to; c++) S.paths[cell(c, r)] = skin;
}

function tapirRoad(S) {
  avenue(S, 14, 10, 5);
  lane(S, 4, 5, 5);
}
function rhinoRoad(S) {
  avenue(S, 14, 10, 1);
  lane(S, 8, 12, 6);
}

function lookoutRoad(S) {
  avenue(S, 14, 9, 1);
  lane(S, 0, 12, 4);
}

function care(S, c0, r0, w, h, items) {
  const spots = [[c0, r0], [c0 + w - 1, r0 + h - 1], [c0 + w - 1, r0], [c0, r0 + h - 1]];
  items.forEach((t, i) => S.objs.push({ t, c: spots[i][0], r: spots[i][1] }));
}

function dig(S, ...legs) {
  S.deco ??= [];
  for (const [c0, r0, c1 = c0, r1 = r0] of legs) for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) S.deco.push({ t: "canal", c, r });
}

const garden = (S, items) => {
  S.deco ??= [];
  for (const [t, c, r] of items) S.deco.push({ t, c, r });
};

const grove = (S, t, ...spots) => {
  S.deco ??= [];
  for (const [c, r] of spots) S.deco.push({ t, c, r, wild: true });
};

const sided = (left, right, share) => (c, r, w) => (c < Math.round(w * share) ? left : right);

const easeShare = (S) => 1 - 0.15 * (S.ease || 0);

function crowdGoal(n, game) {
  const need = (S) => Math.ceil(n * easeShare(S));
  return {
    asks: "crowd",
    n,
    t: n + " visitantes a la vez",
    ok: (S) => game.crowd >= need(S),
    prog: (S) => (game.crowd >= need(S) ? n : Math.min(n - 1, game.crowd)) + "/" + n,
  };
}

function salesGoal(n, price) {
  return { asks: "people", ticket: price, t: n + " familias pagan $" + price, ok: (S) => (S.paid || 0) >= n, prog: (S) => Math.min(n, S.paid || 0) + "/" + n };
}

function fedGoal(t, game) {
  const served = (S) => ["agua", "comida"].filter((thing) => S.encs.some((pen) => game.objs(S, pen.id, thing) > 0)).length;
  return { asks: "fed", t, ok: (S) => served(S) >= 2, prog: (S) => served(S) + "/2" };
}

function wellGoal(n, game, min = 7, each = Infinity) {
  const count = () => {
    const bySpecies = {};
    for (const g of game.groupsCache) if (g.mood === "feliz" && g.score >= min) bySpecies[g.k] = Math.min(each, (bySpecies[g.k] || 0) + g.cnt);
    return Object.values(bySpecies).reduce((t, cnt) => t + cnt, 0);
  };
  return { asks: "well", n, min, each, t: each < n ? n + " animales nota " + min + ", hasta " + each + " por especie" : n + " animales con nota " + min + " o más", ok: () => count() >= n, prog: () => Math.min(n, count()) + "/" + n };
}

function happyGoal(t, wants, game) {
  const total = Object.values(wants).reduce((a, b) => a + b, 0);
  return {
    t,
    wants,
    ok: (S) => Object.entries(wants).every(([sp, n]) => game.happy(S, sp) >= n),
    prog: (S) => Object.entries(wants).reduce((a, [sp, n]) => a + Math.min(n, game.happy(S, sp)), 0) + "/" + total,
    parts: Object.keys(wants).length > 1 ? (S) => Object.entries(wants).map(([sp, need]) => ({ sp, need, have: Math.min(need, game.happy(S, sp)) })) : null,
  };
}

export const adornments = (S, game) => new Set((S.deco || []).map((d) => d.t).filter((t) => !game.DECO[t]?.svc)).size;

function beautyGoal(n, game, { kinds = 0 } = {}) {
  const varied = (S) => adornments(S, game) >= kinds;
  return {
    asks: "beauty",
    n,
    ...(kinds ? { kinds } : {}),
    t: "Belleza " + n + (kinds ? " con " + kinds + " adornos distintos" : ""),
    ok: (S) => game.belCache >= n && varied(S),
    prog: (S) => (varied(S) ? game.belCache : Math.min(n - 1, game.belCache)) + "/" + n,
  };
}

const ROLE_FIELDS = { keeper: "keepers", cleaner: "cleaners" };

function staffGoal(t, roles) {
  const hired = (S) => roles.filter((role) => (S[ROLE_FIELDS[role]] || 0) > 0).length;
  return { asks: "staff", roles, n: roles.length, t, ok: (S) => hired(S) >= roles.length, prog: (S) => hired(S) + "/" + roles.length };
}

const listed = (words) => words.slice(0, -1).join(", ") + (words.length > 1 ? " y " : "") + words.at(-1);

function heightGoal(n, sp, game) {
  const up = () => game.stepsFor(sp);
  return { asks: "height", n, sp, t: n + " escalones en el corral de " + (SP[sp].art === "una" ? "las " : "los ") + SP[sp].pl.toLowerCase(), ok: () => up() >= n, prog: () => Math.min(n, up()) + "/" + n };
}

function birthGoal(kinds, game) {
  const born = () => kinds.filter((sp) => game.births[sp]).length;
  return { asks: "births", kinds, n: kinds.length, t: (kinds.length > 1 ? "Crías de " : "Una cría de ") + listed(kinds.map((sp) => SP[sp].name.toLowerCase())), ok: () => born() >= kinds.length, prog: () => born() + "/" + kinds.length };
}

function lightGoal(share, game) {
  const lit = () => Math.round(game.litShare * 100);
  return { asks: "light", t: share + "% iluminado sin molestar a nadie", ok: () => lit() >= share && !game.dazzled, prog: () => lit() + "%/" + share + "%" };
}

function speciesGoal(n, game) {
  const count = (S) => [...new Set(S.anims.map((a) => a.sp))].filter((sp) => game.happy(S, sp) >= 1).length;
  return { asks: "species", n, t: n + " especies felices", ok: (S) => count(S) >= n, prog: (S) => Math.min(n, count(S)) + "/" + n };
}

const guidedUntil = (count, list) => list.map((level, i) => (i < count ? level : { ...level, hints: level.steps || [], steps: [] }));
const KEEP_ONCE_LEARNED = ["camino"];
const keepLearned = (list) => {
  const learned = new Set();
  return list.map((level) => {
    const tools = [...level.tools];
    for (const k of learned) if (!tools.includes(k) && tools.includes("recinto")) tools.splice(tools.indexOf("borrar") < 0 ? tools.length : tools.indexOf("borrar"), 0, k);
    for (const k of KEEP_ONCE_LEARNED) if (level.tools.includes(k)) learned.add(k);
    return { ...level, tools };
  });
};

const stands = (S, t) => (S.deco || []).some((d) => d.t === t);
const areaOf = ({ encs: [pen] }) => (pen ? pen.w * pen.h : 0);
const handFed = (S) => Object.keys(S.fed?.mine || {}).length;
const carrotsGiven = (S) => Object.values(S.fed?.mine || {}).reduce((sum, n) => sum + n, 0);
const carrotsGoal = (n) => ({ asks: "hand", carrots: n, n: 1, t: "Dales de comer en la mano " + n + " veces", ok: (S) => carrotsGiven(S) >= n, prog: (S) => Math.min(n, carrotsGiven(S)) + "/" + n });
const sea = (w, h, door, shore = 1) => [
  { kind: "laguna", at: [[-16, -14, 46, 14 - shore], [-16, h + shore, 46, 14], [-16, -shore, 16 - shore, h + 2 * shore], [w + shore, -shore, 14, h + 2 * shore]] },
  { kind: "puente", at: [[door, h, 2, 14]] },
];
const islandRoad = (S) => {
  avenue(S, 16, 11, 1);
  lane(S, 0, 15, 5);
};
const koalaRoad = (S) => {
  avenue(S, 16, 11, 2);
  lane(S, 0, 15, 7);
};
const LAGOON = [{ kind: "laguna", at: [[9, 3, 4, 3]] }];

const lotBox = (S) => {
  const cells = Object.keys(S.landCells || {}).map((at) => at.split(",").map(Number));
  return cells.length ? [Math.min(...cells.map(([c]) => c)), Math.min(...cells.map(([, r]) => r)), 4, 3] : null;
};

const onShore = (pen) => !!gives({ fixed: LAGOON }, pen).water;
const shoreGoal = () => ({
  onShore,
  asks: "shore",
  t: "Un corral que bebe de la laguna",
  ok: (S) => S.encs.some((pen) => S.anims.some((one) => one.enc === pen.id) && onShore(pen)),
});

const peakGoal = (sp, game) => ({
  asks: "height",
  sp,
  n: MAX_STEPS,
  t: "Una " + SP[sp].name.toLowerCase() + " feliz en lo más alto",
  ok: (S) => game.happy(S, sp) > 0 && game.peakFor(sp) >= MAX_STEPS,
  prog: () => game.peakFor(sp) + "/" + MAX_STEPS,
});

const PRICE_SLACK = 2;
const fairEnough = (S, game) => S.price == null || S.price <= game.fairPrice + PRICE_SLACK;
const ownPriceGoal = (share, game) => ({
  asks: "people",
  t: share + "% de visitantes contentos",
  ok: () => game.satCache >= share,
  prog: () => game.satCache + "%/" + share + "%",
});

const raise = (S, c0, r0, w, h) => {
  S.hgt ??= {};
  for (let c = c0; c < c0 + w; c++) for (let r = r0; r < r0 + h; r++) S.hgt[c + "," + r] = 1;
};

const PEN_STEP = "Toca su burbuja para ver qué les falta.";

const ISLANDERS = ["a:cocodrilo", "a:tortuga", "a:komodo", "a:avestruz", "a:flamenco", "a:pinguino", "a:pony", "a:llama", "a:canguro", "a:lemur", "a:mapache", "a:nessie", "a:pandarojo", "a:koala", "a:gallina", "a:conejo", "a:puma", "a:suricata", "a:hormiguero", "a:puercoespin", "a:pavoreal", "a:lobomarino", "a:ibice", "a:irbis", "a:okapi", "a:pangolin", "a:lince"];
const WORLD_GIFTS = new Set(["oveja", "burro", "camello", "cebra", "gacela", "carpincho", "ciervopantano", "reno", "bisonte", "jaguar"]);
const mainland = (k) => !ISLANDERS.includes(k);

// El orden identifica las partidas guardadas. Consultar el estado al jugar, nunca al registrar.
export function createLevels(ALL, game) {
  const levels = keepLearned(guidedUntil(10, [
    {
      key: "primercorral",
      closed: true,
      rev: 5,
      name: "Primer corral",
      W: 10,
      H: 8,
      money: 1000,
      wx: "sol",
      events: [],
      tools: ["p:pasto", "o:agua", "o:comida", "a:caballo", "borrar"],
      edit: false,
      news: `Dos caballos necesitan ${room({ caballo: 2 })} con pasto, agua y comida.`,
      start: (S) => {
        avenue(S, 10, 8, 5);
        pen(S, 1, 3, 2, 3, 3);
        herd(S, "caballo", 1, 1);
      },
      goals: [
        fedGoal("Agua y comida para tu caballo", game),
        happyGoal("2 caballos felices", { caballo: 2 }, game),
        handGoal(1),
      ],
      steps: [
        { t: "Tu caballo tiene sed.", tool: "o:agua", pen: 1, keep: true, done: (S) => game.objs(S, 1, "agua") >= 1 },
        { t: "También tiene hambre.", tool: "o:comida", pen: 1, keep: true, done: (S) => game.objs(S, 1, "comida") >= 1 },
        { t: "Le gusta pisar pasto.", tool: "p:pasto", pen: 1, keep: true, done: (S) => game.frac(S, 1, "pasto") >= 0.6 },
        { t: "Que sean dos caballos.", tool: "a:caballo", pen: 1, keep: true, done: (S) => game.count(S, "caballo") >= 2 },
        { t: "Mira qué les falta.", look: "caballo", fix: true, keep: true, done: (S) => game.happy(S, "caballo") >= 2 },
        { t: "Dales alimento en la mano.", point: "walk", done: (S) => handFed(S) > 0 },
      ],
    },
    {
      key: "alpacasdemontana",
      closed: true,
      rev: 4,
      name: "Un suelo a su medida",
      W: 10,
      H: 8,
      money: 700,
      wx: "sol",
      events: [],
      tools: ["p:pasto", "p:roca", "o:agua", "o:comida", "a:alpaca", "borrar"],
      edit: false,
      news: "Cada especie pide su suelo.",
      start: (S) => {
        avenue(S, 10, 8, 5);
        pen(S, 1, 3, 2, 3, 3, () => "roca");
        care(S, 3, 2, 3, 3, ["agua", "comida"]);
        herd(S, "alpaca", 3, 1);
      },
      goals: [
        happyGoal("4 alpacas felices", { alpaca: 4 }, game),
        budgetGoal(480),
        photoGoal("alpaca"),
      ],
      steps: [
        { t: "Están tristes: mira por qué.", look: 1, done: (S) => !!S.did?.sheet },
        { t: "Todo es roca: falta pasto.", tool: "p:pasto", pen: 1, rows: 2, keep: true, done: (S) => game.frac(S, 1, "pasto") >= 0.4 },
        { t: "Mira cuánto puedes gastar.", point: "spend", hold: 5000 },
        { t: "Compra la cuarta alpaca.", tool: "a:alpaca", pen: 1, keep: true, done: (S) => game.count(S, "alpaca") >= 4 },
        { t: "Mira qué les falta.", look: "alpaca", fix: true, keep: true, done: (S) => game.happy(S, "alpaca") >= 4 },
        { t: "¡Una foto de recuerdo!", point: "camera", done: (S) => !!S.shots?.alpaca },
      ],
    },
    {
      key: "necesitanlugar",
      closed: true,
      rev: 5,
      name: "Les falta espacio",
      W: 12,
      H: 9,
      money: 900,
      wx: "sol",
      tools: ["p:pasto", "o:agua", "o:comida", "a:oveja", "borrar"],
      edit: true,
      events: [],
      news: `Cuatro ovejas necesitan ${room({ oveja: 4 })} y el corral tiene 6. Agrándalo.`,
      start: (S) => {
        avenue(S, 12, 9, 5);
        pen(S, 1, 5, 3, 3, 2, grass);
        care(S, 5, 3, 3, 2, ["agua", "comida", "agua"]);
        herd(S, "oveja", 4, 1);
      },
      goals: [
        happyGoal("4 ovejas felices", { oveja: 4 }, game),
        budgetGoal(90),
        carrotsGoal(4),
      ],
      steps: [
        { t: "Están muy apretadas.", look: 1, done: (S) => !!S.did?.sheet || areaOf(S) >= 7 },
        { t: "Dales más espacio.", grow: 1, keep: true, done: (S) => areaOf(S) >= 7 },
        { t: "¿Te pasaste? Deshaz aquí.", point: "undo", done: (S) => !!S.did?.undo || areaOf(S) <= 9 },
        { t: "Mira qué les falta.", look: "oveja", fix: true, keep: true, done: (S) => game.happy(S, "oveja") >= 4 },
        { t: "Dales de comer cuatro veces.", point: "walk", done: (S) => carrotsGiven(S) >= 4 },
      ],
    },
    {
      key: "abrirlaspuertas",
      roadFirst: true,
      rev: 8,
      name: "Abrir las puertas",
      W: 12,
      H: 9,
      money: 1100,
      wx: "sol",
      events: [],
      tools: ["camino", "d:zanahorias", "d:puesto", "o:agua", "o:comida", "a:oveja", "borrar"],
      edit: false,
      news: "La gente camina por los caminos y les da de comer a tus animales.",
      start: (S) => {
        pen(S, 1, 2, 2, 4, 3, grass);
        care(S, 2, 2, 4, 3, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
        pen(S, 2, 8, 1, 4, 3, grass);
        care(S, 8, 1, 4, 3, ["agua", "comida", "agua"]);
        herd(S, "oveja", 4, 2);
        lane(S, 5, 6, 8);
      },
      goals: [
        { asks: "road", t: "Un camino a los dos corrales", ok: (S) => game.reachEnc(S) >= 2, prog: (S) => Math.min(2, game.reachEnc(S)) + "/2" },
        feedingGoal(8),
        crowdGoal(40, game),
      ],
      steps: [
        { t: "Un camino a los caballos.", tool: "camino", legs: [[[5, 7], [5, 5]]], keep: true, done: (S) => game.reachEnc(S) >= 1 },
        { t: "Ahora, hasta las ovejas.", tool: "camino", legs: [[[5, 5], [9, 5]], [[9, 5], [9, 4]]], show: 2, keep: true, done: (S) => game.reachEnc(S) >= 2 },
        { t: "Pon un puesto de alimento.", tool: "d:zanahorias", teaches: "zanahorias", keep: true, done: (S) => stands(S, "zanahorias") },
        { t: "La gente también come.", tool: "d:puesto", keep: true, done: (S) => stands(S, "puesto") },
        { t: "Dos ovejas más: más gente.", tool: "a:oveja", pen: "oveja", keep: true, done: (S) => game.count(S, "oveja") >= 6 },
        { t: "Seis comen y beben más.", look: "oveja", fix: true, keep: true, done: (S) => game.happy(S, "oveja") >= game.count(S, "oveja") },
        { t: "Acelera y mira cómo llegan.", point: "speed", hold: 12000, done: (S) => !!S.did?.speed },
      ],
    },
    {
      key: "tupropiocorral",
      rev: 6,
      name: "Tu propio corral",
      W: 12,
      H: 9,
      money: 1200,
      wx: "sol",
      tools: ["recinto", "p:tierra", "p:pasto", "o:agua", "o:comida", "a:cerdo", "borrar"],
      edit: true,
      events: [],
      news: `Tres cerdos necesitan ${room({ cerdo: 3 })} y tierra para revolcarse.`,
      start: (S) => {
        pen(S, 1, 1, 1, 4, 3, grass);
        care(S, 1, 1, 4, 3, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
        avenue(S, 12, 9, 5);
        lane(S, 3, 5, 4);
        S.deco.push({ t: "tronco", c: 7, r: 2, wild: true });
      },
      goals: [
        happyGoal("3 cerdos felices", { cerdo: 3 }, game),
        budgetGoal(950),
        { asks: "road", t: "La gente llega hasta los cerdos", ok: (S) => game.count(S, "cerdo") > 0 && game.reachEnc(S) >= 2 },
      ],
      steps: [
        { t: "Quita ese tronco viejo.", tool: "borrar", cell: [7, 2], done: (S) => S.encs.length > 1 || !stands(S, "tronco") },
        { t: "Dibuja un corral: arrastra.", tool: "recinto", box: [7, 1, 4, 3], keep: true, done: (S) => S.encs.length > 1 },
        { t: "Aquí vivirán 3 cerdos.", tool: "a:cerdo", pen: "new", keep: true, done: (S) => game.count(S, "cerdo") >= 3 },
        { t: "Mira qué les falta.", look: "cerdo", fix: true, keep: true, done: (S) => game.happy(S, "cerdo") >= 3 },
        { t: "Ahora, un camino hasta aquí.", tool: "camino", road: "cerdo", keep: true, done: (S) => game.reachEnc(S) >= 2 },
      ],
    },
    {
      key: "burrosyciervos",
      rev: 5,
      name: "Cada uno en su casa",
      W: 12,
      H: 9,
      money: 2100,
      wx: "sol",
      events: [],
      tools: ["recinto", "p:pasto", "p:tierra", "o:agua", "o:comida", "a:burro", "a:ciervo", "d:arbol", "d:arbusto", "d:flores", "borrar"],
      edit: true,
      news: `Cada especie en su corral: ${room({ burro: 2 })} los burros y ${tilesFor(needM2({ ciervo: 2 }))} los ciervos.`,
      start: (S) => {
        avenue(S, 12, 9, 5);
        pen(S, 1, 2, 5, 3, 3);
      },
      goals: [
        happyGoal("2 burros y 2 ciervos felices", { burro: 2, ciervo: 2 }, game),
        shelterGoal("ciervo"),
        beautyGoal(75, game, { kinds: 3 }),
      ],
      steps: [
        { t: "Entran dos burros.", tool: "a:burro", pen: 1, keep: true, done: (S) => game.count(S, "burro") >= 2 },
        { t: "Mira qué les falta.", look: "burro", fix: true, keep: true, done: (S) => game.happy(S, "burro") >= 2 },
        { t: "Los ciervos van aparte.", tool: "recinto", box: [7, 5, 3, 3], keep: true, done: (S) => S.encs.length > 1 },
        { t: "Entran dos ciervos.", tool: "a:ciervo", pen: "new", keep: true, done: (S) => game.count(S, "ciervo") >= 2 },
        { t: "Primero, agua y comida.", look: "ciervo", fix: true, done: (S) => game.objs(S, S.encs.at(-1)?.id, "agua") >= 1 && game.objs(S, S.encs.at(-1)?.id, "comida") >= 1 },
        { t: "Son tímidos: un escondite.", tool: "d:arbusto", pen: "ciervo", keep: true, done: (S) => sheltered(S, "ciervo") },
        { t: "Mira qué les falta.", look: "ciervo", fix: true, keep: true, done: (S) => game.happy(S, "ciervo") >= 2 },
        { t: "Un zoo bello atrae gente.", tool: "d:flores", keep: true, done: (S) => stands(S, "flores") },
        { t: "Ahora, otro adorno: árboles.", tool: "d:arbol", keep: true, done: (S) => stands(S, "arbol") },
        { t: "Más adornos, hasta 75.", tool: "d:arbusto", tab: true, done: () => game.belCache >= 75 },
      ],
    },
    {
      key: "ellobo",
      rev: 4,
      name: "El lobo",
      hard: true,
      alone: true,
      W: 12,
      H: 8,
      land: { mw: 20, mh: 12 },
      outerPath: "arena",
      money: 2000,
      wx: "sol",
      events: [],
      tools: ["recinto", "p:pasto", "p:roca", "o:agua", "o:comida", "a:lobo", "d:arbol", "d:arbusto", "borrar"],
      edit: true,
      news: `Son cazadores: ${room({ lobo: 2 })} para ellos solos.`,
      start: (S) => {
        pen(S, 1, 0, 0, 5, 3, grass);
        care(S, 0, 0, 5, 3, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
        herd(S, "lobo", 1, 1);
        pen(S, 2, 7, 0, 4, 3, sided("tierra", "pasto", 0.25));
        care(S, 7, 0, 4, 3, ["agua", "comida"]);
        herd(S, "burro", 2, 2);
        pen(S, 3, 1, 4, 4, 3, grass);
        care(S, 1, 4, 4, 3, ["agua", "comida"]);
        herd(S, "oveja", 3, 3);
        pen(S, 4, 7, 4, 4, 3, sided("roca", "pasto", 0.4));
        care(S, 7, 4, 4, 3, ["agua", "comida"]);
        herd(S, "alpaca", 3, 4);
        avenue(S, 12, 8, 0);
      },
      goals: [
        happyGoal("2 lobos felices, sin asustar a los caballos", { lobo: 2, caballo: 2 }, game),
        budgetGoal(1450),
        photoGoal("lobo"),
      ],
      steps: [
        { t: "Sin lugar: compra terreno.", point: "land", keep: true, done: (S) => (S.bought || 0) > 0 || S.encs.length > 4 },
        { t: "Hazle casa: 9 casillas.", tool: "recinto", box: lotBox, keep: true, done: (S) => S.encs.slice(4).some(({ w, h }) => w * h >= 9) },
        { t: "Llévalo a su corral.", point: "move", sp: "lobo", beast: "lobo", keep: true, done: (S) => !S.anims.some((a) => a.sp === "lobo" && a.enc === 1) },
        { t: "Está solo: trae otro lobo.", tool: "a:lobo", pen: "lobo", keep: true, done: (S) => game.count(S, "lobo") >= 2 },
        { t: "Ahora, cuida a los lobos.", look: "lobo", fix: true, keep: true, done: (S) => game.happy(S, "lobo") >= 2 && game.happy(S, "caballo") >= 2 },
        { t: "Una foto para la clase.", point: "camera", done: (S) => !!S.shots?.lobo },
      ],
    },
    {
      key: "lalaguna",
      rev: 5,
      name: "La laguna",
      W: 14,
      H: 10,
      money: 1900,
      wx: "sol",
      events: [],
      fixed: LAGOON,
      tools: ["recinto", "p:pasto", "p:tierra", "p:roca", "p:agua", "h:subir", "h:bajar", "o:comida", "a:cabra", "a:burro", "borrar"],
      edit: true,
      news: "Un corral pegado a la laguna no necesita bebedero.",
      start: (S) => {
        pen(S, 1, 1, 2, 4, 3, sided("roca", "pasto", 0.35));
        S.objs.push({ t: "comida", c: 4, r: 4 }, { t: "comida", c: 1, r: 4 });
        herd(S, "cabra", 3, 1);
        lane(S, 5, 5, 3);
        avenue(S, 14, 10, 2);
      },
      goals: [
        happyGoal("4 cabras y 2 burros felices", { cabra: 4, burro: 2 }, game),
        shoreGoal(),
        peakGoal("cabra", game),
      ],
      steps: [
        { t: "Un corral en la orilla.", tool: "recinto", box: [9, 6, 4, 3], keep: true, done: (S) => S.encs.some(onShore) },
        { t: "Entran dos burros.", tool: "a:burro", pen: "new", keep: true, done: (S) => game.count(S, "burro") >= 2 },
        { t: "Beben solos. ¿Y la comida?", look: "burro", fix: true, keep: true, done: (S) => game.happy(S, "burro") >= 2 },
        { t: "Aquí no llega: pinta agua.", tool: "p:agua", cells: [[3, 2], [4, 2]], keep: true, done: (S) => game.frac(S, 1, "agua") > 0 },
        { t: "Las cabras quieren trepar.", tool: "h:subir", pen: 1, cells: [[3, 3]], teaches: "subir", keep: true, done: (S) => game.stepsFor("cabra") >= 1 },
        { t: "Falta una: trae otra cabra.", tool: "a:cabra", pen: "cabra", keep: true, done: (S) => game.count(S, "cabra") >= 4 },
        { t: "Mira qué les falta.", look: "cabra", fix: true, keep: true, done: (S) => game.happy(S, "cabra") >= 4 },
        { t: "Más alto: dos escalones.", tool: "h:subir", pen: 1, cells: [[3, 3]], keep: true, done: (S) => game.peakFor("cabra") >= 3 },
      ],
    },
    {
      key: "diadevisitas",
      rev: 6,
      name: "Día de visitas",
      W: 14,
      H: 10,
      money: 1500,
      wx: "sol",
      events: [],
      tix: true,
      tools: ["camino", "d:puesto", "d:bebidas", "d:banos", "d:banco", "d:flores", "d:arbol", "d:arbusto", "borrar"],
      edit: true,
      waitsFor: 30,
      guests: 2,
      news: "Sin comida, bebidas y baños, la gente se queja y viene menos.",
      start: (S) => {
        pen(S, 1, 2, 1, 4, 3, grass);
        pen(S, 2, 8, 1, 4, 3, sided("roca", "pasto", 0.4));
        pen(S, 3, 2, 5, 4, 3, (c, r) => ((c + r) % 4 === 0 ? "tierra" : "pasto"));
        care(S, 2, 1, 4, 3, ["agua", "comida"]);
        care(S, 8, 1, 4, 3, ["agua", "comida"]);
        care(S, 2, 5, 4, 3, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
        herd(S, "alpaca", 3, 2);
        herd(S, "burro", 2, 3);
        avenue(S, 14, 10, 1);
        S.price = 34;
        S.fame = 1;
      },
      goals: [
        {
          asks: "service",
          svc: ["comida", "bebida", "bano"],
          t: "Comida, bebidas y baños",
          ok: () => game.svcHave("comida") && game.svcHave("bebida") && game.svcHave("bano"),
        },
        crowdGoal(45, game),
        ownPriceGoal(70, game),
      ],
      steps: [
        { t: "Escucha a la gente.", point: "visitors", done: (S) => !!S.did?.visitors },
        { t: "La entrada es cara: bájala.", point: "cheaper", teaches: "entrada", done: (S) => fairEnough(S, game) },
        { t: "Vendrá más gente, y con sed.", tool: "d:bebidas", keep: true, done: () => game.svcHave("bebida") },
        { t: "También tiene hambre.", tool: "d:puesto", keep: true, done: () => game.svcHave("comida") },
        { t: "Y no encuentra baño.", tool: "d:banos", keep: true, done: () => game.svcHave("bano") },
        { t: "Y quiere sentarse.", tool: "d:banco", keep: true, done: (S) => stands(S, "banco") },
        { t: "Más bello, viene más gente.", tool: "d:flores", keep: true, done: (S) => stands(S, "flores") },
      ],
    },
    {
      key: "granapertura",
      rev: 6,
      name: "El gran domingo",
      boss: true,
      starGate: 9,
      hard: true,
      W: 16,
      H: 11,
      land: { mw: 24, mh: 15 },
      outerPath: "arena",
      money: 2300,
      wx: "sol",
      tools: [
        "recinto",
        "camino",
        "c:piedra",
        "p:pasto",
        "p:tierra",
        "p:roca",
        "p:agua",
        "o:agua",
        "o:comida",
        "a:caballo",
        "a:burro",
        "a:alpaca",
        "a:ciervo",
        "a:cerdo",
        "a:lobo",
        "d:puesto",
        "d:bebidas",
        "d:banos",
        "d:zanahorias",
        "d:arbol",
        "d:arbusto",
        "d:flores",
        "d:banco",
        "borrar",
      ],
      edit: true,
      events: ["escuela", "lluvia", "escape", "donacion"],
      eventGap: 50,
      waitsFor: 30,
      news: "Desde hoy hay lluvia y fugas.",
      start: (S) => {
        pen(S, 1, 3, 1, 4, 3, grass);
        pen(S, 2, 9, 1, 4, 3, sided("roca", "pasto", 0.4));
        care(S, 3, 1, 4, 3, ["agua", "comida"]);
        care(S, 9, 1, 4, 3, ["agua", "comida"]);
        for (const one of S.objs) one.f = 0;
        herd(S, "caballo", 2, 1);
        herd(S, "alpaca", 3, 2);
        avenue(S, 16, 11, 1);
      },
      goals: [
        {
          asks: "happy",
          n: 9,
          kinds: 3,
          t: "9 animales felices de 3 especies",
          ok: () => game.happyAll() >= 9 && game.spHappy() >= 3,
          prog: () => Math.min(9, game.happyAll()) + "/9",
        },
        staffGoal("Un cuidador y un limpiador", ["keeper", "cleaner"]),
        crowdGoal(45, game),
      ],
      steps: [
        { t: "Todo se vació. Pide ayuda.", point: "keeper", keep: true, done: (S) => (S.keepers || 0) > 0 },
        { t: "Limpio, nadie enferma.", point: "cleaner", keep: true, done: (S) => (S.cleaners || 0) > 0 },
        { t: "Haz casa para cuatro cerdos.", tool: "recinto", box: [3, 6, 4, 3], keep: true, done: (S) => S.encs.length > 2 },
        { t: "Ahora, trae los cuatro.", tool: "a:cerdo", pen: "new", keep: true, done: (S) => game.count(S, "cerdo") >= 4 },
        { t: "Mira qué les falta.", look: "cerdo", fix: true, keep: true, done: (S) => game.happy(S, "cerdo") >= 4 },
        { t: "Desde aquí, el zoo es tuyo.", hold: 6000 },
      ],
    },
    {
      key: "elpozo",
      moment: { act: "drink", sp: ["camello"] },
      rev: 3,
      fixed: [
        { kind: "laguna", at: [[1, 2, 2, 2]] },
      ],
      name: "El pozo",
      W: 12,
      H: 9,
      money: 1450,
      wx: "calor",
      tools: ["recinto", "camino", "p:arena", "p:roca", "o:agua", "o:comida", "a:camello", "d:arbusto", "d:piedra", "d:arbol", "borrar"],
      edit: true,
      limits: { agua: 1, laguna: 0 },
      events: ["hambre", "donacion"],
      eventGap: 75,
      news: "Con sed no caminan. Con poco lugar, tampoco.",
      start: (S) => {
        pen(S, 1, 7, 1, 4, 3, sided("arena", "roca", 0.6));
        care(S, 7, 1, 4, 3, ["agua", "comida"]);
        herd(S, "camello", 2, 1);
        avenue(S, 12, 9, 4);
        lane(S, 7, 11, 4);
      },
      goals: [
        happyGoal("3 camellos felices", { camello: 3 }, game),
        budgetGoal(1150),
        photoGoal("camello"),
      ],
    },
    {
      key: "cabrasalsol",
      rev: 3,
      fixed: [
        { kind: "risco", at: [[0, 0, 3, 1], [0, -2, 4, 2], [-2, -2, 2, 4]] },
      ],
      scene: ["cabra", "camello", "sombra"],
      name: "Cabras al sol",
      W: 12,
      H: 9,
      money: 1700,
      wx: "calor",
      tools: ["recinto", "p:roca", "p:pasto", "p:arena", "o:agua", "o:comida", "o:sombra", "a:cabra", "d:arbusto", "d:piedra", "d:flores", "d:banco", "d:arbol", "borrar"],
      edit: true,
      limits: { agua: 2, laguna: 0 },
      events: ["hambre", "escuela"],
      eventGap: 70,
      news: "Las cabras quieren sombra y roca.",
      start: (S) => {
        pen(S, 1, 1, 1, 11, 6, sided("arena", "roca", 0.7));
        care(S, 1, 1, 11, 6, ["agua", "comida"]);
        garden(S, [["arbol", 10, 1], ["arbusto", 4, 5]]);
        herd(S, "camello", 3, 1);
        avenue(S, 12, 9, 7);
      },
      goals: [
        happyGoal("4 cabras y 3 camellos felices", { cabra: 4, camello: 3 }, game),
        budgetGoal(1350),
        beautyGoal(60, game),
      ],
    },
    {
      key: "sed",
      rev: 2,
      fixed: [
        { kind: "risco", at: [[9, 0, 5, 4], [10, -2, 6, 2], [14, 0, 2, 3]] },
      ],
      scene: ["fuente", "zorro", "cabra"],
      name: "Sed",
      W: 14,
      H: 10,
      money: 3700,
      wx: "calor",
      tools: [
        "recinto",
        "camino",
        "p:arena",
        "p:roca",
        "p:pasto",
        "p:tierra",
        "o:agua",
        "o:comida",
        "o:sombra",
        "a:camello",
        "a:cabra",
        "a:zorro",
        "a:burro",
        "d:arbusto",
        "d:piedra",
        "d:arbol",
        "borrar",
      ],
      edit: true,
      limits: { agua: 2, laguna: 0 },
      events: ["hambre", "donacion", "escuela"],
      eventGap: 70,
      news: "El pozo da para dos bebederos.",
      start: (S) => {
        garden(S, [["fuente", 8, 2], ["fuente", 11, 4]]);
        avenue(S, 14, 10, 3);
        lane(S, 1, 5, 5);
      },
      goals: [
        { asks: "happy", n: 8, t: "8 animales felices", ok: () => game.happyAll() >= 8, prog: () => Math.min(8, game.happyAll()) + "/8" },
        budgetGoal(3250),
        photoGoal("zorro"),
      ],
    },
    {
      key: "eloasis",
      moment: { act: "drink", sp: ["camello", "cabra", "zorro"] },
      rev: 4,
      fixed: [
        { kind: "laguna", at: [[3, 5, 3, 4]] },
        { kind: "bosque", at: [[4, 9, 2, 1]] },
      ],
      name: "El oasis",
      W: 14,
      H: 10,
      money: 3200,
      wx: "calor",
      tools: [
        "recinto",
        "camino",
        "p:arena",
        "p:roca",
        "p:pasto",
        "p:agua",
        "o:comida",
        "o:sombra",
        "a:camello",
        "a:cabra",
        "a:zorro",
        "d:arbusto",
        "d:piedra",
        "d:flores",
        "d:banco",
        "d:arbol",
        "borrar",
      ],
      edit: true,
      limits: { agua: 0, laguna: 1 },
      events: ["hambre", "donacion", "escuela"],
      eventGap: 70,
      news: "Puedes pintar agua en una casilla, no más.",
      start: (S) => {
        pen(S, 1, 1, 1, 5, 4, sided("roca", "pasto", 0.4));
        pen(S, 2, 8, 1, 4, 3, () => "arena");
        pen(S, 3, 8, 6, 3, 3);
        avenue(S, 14, 10, 1);
      },
      goals: [
        happyGoal("2 camellos, 3 cabras y 2 zorros felices", { camello: 2, cabra: 3, zorro: 2 }, game),
        beautyGoal(40, game),
        feedingGoal(8),
      ],
    },
    {
      key: "gransequia",
      finale: "lluvia",
      parched: true,
      rev: 3,
      view: 1,
      fixed: [
        { kind: "laguna", at: [[13, -2, 5, 7], [14, -4, 3, 2]] },
      ],
      name: "La gran sequía",
      boss: true,
      starGate: 10,
      hard: true,
      W: 16,
      H: 11,
      money: 3800,
      wx: "calor",
      tools: [
        "recinto",
        "camino",
        "c:piedra",
        "p:arena",
        "p:roca",
        "p:pasto",
        "p:tierra",
        "p:agua",
        "o:agua",
        "o:comida",
        "o:sombra",
        "a:camello",
        "a:cabra",
        "a:zorro",
        "a:burro",
        "d:puesto",
        "d:bebidas",
        "d:arbusto",
        "d:piedra",
        "d:banco",
        "d:arbol",
        "borrar",
      ],
      edit: true,
      cast: ["camello", "cabra", "zorro"],
      limits: { agua: 2, laguna: 2 },
      events: ["hambre", "escape", "inspector", "viral"],
      eventGap: 60,
      news: "La laguna da de beber al corral que la toca.",
      start: (S) => {
        pen(S, 1, 5, 2, 7, 4, sided("arena", "roca", 0.75));
        care(S, 5, 2, 7, 4, ["agua", "comida"]);
        herd(S, "camello", 3, 1);
        avenue(S, 16, 11, 6);
        lane(S, 2, 12, 6);
      },
      goals: [
        { asks: "happy", n: 12, t: "12 animales felices", ok: () => game.happyAll() >= 12, prog: () => Math.min(12, game.happyAll()) + "/12" },
        feedingGoal(20),
        crowdGoal(64, game),
      ],
    },
    {
      key: "lamanada",
      moment: { act: "run", sp: ["cebra", "gacela"] },
      rev: 3,
      fixed: [
        { kind: "rio", at: [[-16, 6, 46, 2]] },
        { kind: "puente", at: [[6, 6, 2, 2]] },
      ],
      name: "La manada",
      W: 14,
      H: 11,
      money: 4100,
      wx: "sol",
      tools: ["recinto", "camino", "p:pasto", "p:arena", "o:agua", "o:comida", "a:cebra", "a:gacela", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      events: ["escape", "lluvia", "escuela", "cria", "donacion"],
      eventGap: 65,
      news: "Comparten corral, si caben. El río da de beber.",
      start: (S) => {
        pen(S, 1, 1, 1, 4, 4, sided("pasto", "arena", 0.7));
        care(S, 1, 1, 4, 4, ["agua", "comida"]);
        herd(S, "cebra", 2, 1);
        pen(S, 2, 9, 8, 3, 3, grass);
        avenue(S, 14, 11, 5);
        lane(S, 1, 12, 5);
        lane(S, 8, 8, 9);
      },
      goals: [
        happyGoal("5 cebras y 3 gacelas felices", { cebra: 5, gacela: 3 }, game),
        budgetGoal(3450),
        handGoal(2),
      ],
    },
    {
      key: "cuelloslargos",
      moment: { act: "browse", sp: ["jirafa"] },
      rev: 2,
      view: 1,
      fixed: [
        { kind: "bosque", at: [[0, -1, 16, 2], [-1, 1, 5, 2], [12, 1, 5, 2], [-1, 3, 2, 3]] },
      ],
      scene: ["jirafa", "cebra", "flores"],
      name: "Cuellos largos",
      W: 16,
      H: 11,
      money: 6200,
      wx: "sol",
      tools: ["recinto", "camino", "p:pasto", "p:arena", "p:tierra", "o:agua", "o:comida", "a:cebra", "a:jirafa", "a:nu", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      events: ["escape", "lluvia", "escuela", "cria", "donacion"],
      eventGap: 65,
      news: "Viven juntos, pero sus casillas se suman.",
      start: (S) => {
        pen(S, 1, 6, 3, 4, 4, sided("pasto", "arena", 0.7));
        care(S, 6, 3, 4, 4, ["agua", "comida"]);
        herd(S, "cebra", 3, 1);
        garden(S, [["flores", 5, 3], ["flores", 5, 5], ["flores", 10, 4], ["flores", 10, 6], ["flores", 7, 2], ["flores", 9, 2], ["flores", 6, 7], ["flores", 9, 7]]);
        avenue(S, 16, 11, 7);
      },
      goals: [
        happyGoal("3 cebras, 3 jirafas y 3 ñus felices", { cebra: 3, jirafa: 3, nu: 3 }, game),
        budgetGoal(5200),
        beautyGoal(65, game),
      ],
    },
    {
      key: "masterreno",
      moment: { act: "drink", sp: ["elefante"] },
      rev: 3,
      view: 1,
      name: "Más terreno",
      hard: true,
      W: 12,
      H: 9,
      land: { mw: 20, mh: 13 },
      landGuide: true,
      outerPath: "arena",
      money: 5600,
      wx: "sol",
      events: ["escape", "lluvia", "escuela", "cria", "donacion"],
      eventGap: 65,
      tools: ["recinto", "camino", "c:piedra", "p:roca", "p:pasto", "p:tierra", "p:agua", "o:agua", "o:comida", "a:elefante", "d:arbol", "borrar"],
      edit: true,
      news: "Caballos y burros pueden vivir juntos.",
      start: (S) => {
        const pens = [
          [1, 1, 4, 3, "caballo", 2],
          [7, 1, 4, 3, "burro", 2],
          [1, 5, 4, 3, "alpaca", 2],
          [7, 5, 4, 4, "cabra", 3],
        ];
        pens.forEach(([c0, r0, w, h, sp, n], i) => {
          pen(S, i + 1, c0, r0, w, h, sp === "cabra" ? sided("roca", "pasto", 0.5) : sp === "alpaca" ? sided("roca", "pasto", 0.35) : grass);
          care(S, c0, r0, w, h, ["agua", "comida"]);
          herd(S, sp, n, i + 1);
        });
        avenue(S, 12, 9, 1);
      },
      goals: [
        happyGoal("2 elefantes felices", { elefante: 2 }, game),
        budgetGoal(4700),
        photoGoal("elefante"),
      ],
    },
    {
      key: "elcazador",
      moment: { act: "drink", sp: ["leon", "cebra"] },
      rev: 5,
      fixed: [{ kind: "laguna", at: [[14, 5, 5, 5]] }],
      scene: ["leon", "cebra"],
      name: "El cazador",
      W: 16,
      H: 11,
      money: 3700,
      wx: "sol",
      events: ["escape", "lluvia", "escuela", "cria", "donacion"],
      eventGap: 65,
      limits: { agua: 1 },
      tools: ["recinto", "p:roca", "p:pasto", "p:arena", "p:tierra", "o:agua", "o:comida", "a:leon", "a:cebra", "d:arbol", "d:arbusto", "borrar"],
      edit: true,
      news: `Un corral propio, de ${room({ leon: 2 })}.`,
      start: (S) => {
        pen(S, 1, 5, 2, 6, 4, sided("arena", "pasto", 0.5));
        care(S, 5, 2, 6, 4, ["agua", "comida"]);
        herd(S, "cebra", 3, 1);
        garden(S, [["arbol", 2, 2], ["arbol", 13, 3], ["arbol", 3, 7]]);
        avenue(S, 16, 11, 6);
        lane(S, 9, 9, 8);
      },
      goals: [
        happyGoal("2 leones felices, sin asustar a las cebras", { leon: 2, cebra: 3 }, game),
        budgetGoal(3000),
        crowdGoal(40, game),
      ],
    },
    {
      key: "reydelasabana",
      moment: { act: "rest", sp: ["leon"] },
      rev: 5,
      fixed: [{ kind: "risco", at: [[8, -2, 5, 6]] }],
      name: "El rey de la sabana",
      boss: true,
      starGate: 10,
      hard: true,
      W: 18,
      H: 12,
      money: 3600,
      wx: "calor",
      tools: [
        "recinto",
        "camino",
        "c:piedra",
        "p:roca",
        "p:pasto",
        "p:arena",
        "p:tierra",
        "p:agua",
        "o:agua",
        "o:comida",
        "o:sombra",
        "o:juguete",
        "a:cebra",
        "a:jirafa",
        "a:leon",
        "a:elefante",
        "a:cabra",
        "a:burro",
        "d:puesto",
        "d:bebidas",
        "d:banos",
        "d:arbol",
        "d:arbusto",
        "d:flores",
        "d:banco",
        "borrar",
      ],
      edit: true,
      events: ["escape", "inspector", "hambre", "viral", "apagon"],
      eventGap: 40,
      cast: ["leon", "cebra", "jirafa"],
      news: "Con calor, todos buscan la sombra de la roca.",
      start: (S) => {
        pen(S, 1, 0, 0, 7, 5, sided("pasto", "arena", 0.7));
        care(S, 0, 0, 7, 5, ["agua", "comida"]);
        herd(S, "cebra", 3, 1);
        pen(S, 2, 13, 7, 4, 3, sided("arena", "pasto", 0.7));
        care(S, 13, 7, 4, 3, ["agua", "comida", "sombra"]);
        herd(S, "leon", 2, 2);
        pen(S, 3, 13, 1, 3, 3, grass);
        avenue(S, 18, 12, 5);
        lane(S, 2, 7, 5);
        lane(S, 10, 12, 8);
      },
      goals: [
        {
          asks: "happy",
          n: 12,
          kinds: 4,
          t: "12 animales felices de 4 especies",
          ok: () => game.happyAll() >= 12 && game.spHappy() >= 4,
          prog: () => Math.min(12, game.happyAll()) + "/12",
        },
        feedingGoal(15),
        crowdGoal(70, game),
      ],
    },
    {
      key: "elrio",
      rev: 1,
      fixed: [{ kind: "rio", at: [[0, -14, 2, 40]] }],
      flood: [16],
      name: "Hipopótamos",
      W: 14,
      H: 11,
      money: 900,
      wx: "sol",
      events: ["escuela", "cria"],
      eventGap: 60,
      tools: ["recinto", "camino", "p:pasto", "p:tierra", "o:comida", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Llama al río: entra donde el suelo es bajo.",
      start: (S) => {
        pen(S, 1, 4, 1, 3, 3, grass);
        care(S, 4, 1, 3, 3, ["comida"]);
        herd(S, "hipopotamo", 2, 1);
        avenue(S, 14, 11, 7);
      },
      goals: [
        happyGoal("2 hipopótamos felices", { hipopotamo: 2 }, game),
        budgetGoal(420),
        wharfGoal(game),
      ],
      steps: [
        { t: "Los hipopótamos necesitan río. Acerca su corral a la orilla: lo azul claro es hasta donde llega el agua.", done: (S) => S.encs.some((e) => e.c0 < 4) },
        { t: "Toca <b>Llamar al río</b> y mira por dónde entra.", done: (S) => !!S.tide?.n },
        { t: "Haz un camino hasta ellos: el camino es alto y el agua no lo cruza.", done: () => false },
      ],
    },
    {
      key: "temporadadelluvias",
      rev: 1,
      fixed: [{ kind: "rio", at: [[0, -14, 2, 40]] }],
      flood: [28],
      name: "Temporada de lluvias",
      W: 14,
      H: 11,
      money: 1100,
      wx: "sol",
      tools: ["recinto", "camino", "p:pasto", "p:tierra", "h:subir", "h:bajar", "o:agua", "o:comida", "d:puesto", "d:bebidas", "d:banos", "d:arbol", "d:flores", "d:banco", "borrar"],
      edit: true,
      events: ["escuela"],
      eventGap: 45,
      news: "Lo azul claro se va a mojar. Lo alto, no.",
      start: (S) => {
        pen(S, 1, 2, 4, 4, 3, sided("agua", "pasto", 0.5));
        care(S, 2, 4, 4, 3, ["comida"]);
        herd(S, "hipopotamo", 2, 1);
        pen(S, 2, 3, 0, 3, 3, grass);
        care(S, 3, 0, 3, 3, ["agua", "comida"]);
        herd(S, "ciervo", 2, 2);
        pen(S, 3, 3, 8, 3, 3, sided("pasto", "tierra", 0.6));
        care(S, 3, 8, 3, 3, ["agua", "comida"]);
        herd(S, "burro", 2, 3);
        avenue(S, 14, 11, 4);
        for (const r of [2, 3]) lane(S, 6, 6, r);
      },
      goals: [
        dryGoal(happyGoal("Ciervos y burros a salvo con el río arriba", { ciervo: 2, burro: 2 }, game)),
        budgetGoal(480),
        islandGoal("ciervo", 3, game),
      ],
      steps: [
        { t: "Llega más agua que antes. Lo azul claro muestra quién se va a mojar.", done: (S) => !!S.tide?.n },
        { t: "Puedes subir el suelo con <b>Subir</b> o mover el corral lejos. Una isla rodeada de agua vale una estrella.", done: () => false },
      ],
    },
    {
      key: "eloso",
      rev: 2,
      fixed: [{ kind: "rio", at: [[0, -14, 2, 40]] }, { kind: "bosque", at: [[9, 6, 2, 2], [12, 7, 2, 2]] }],
      flood: [20],
      name: "El oso",
      W: 14,
      H: 11,
      money: 900,
      wx: "sol",
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:tierra", "d:zanja", "o:agua", "o:comida", "d:pino", "d:arbol", "d:arbusto", "d:piedra", "borrar"],
      edit: true,
      events: ["escuela", "cria"],
      eventGap: 60,
      news: "Si levantas un lugar, el agua se va a otro.",
      start: (S) => {
        pen(S, 1, 2, 3, 4, 4, sided("roca", "pasto", 0.4));
        care(S, 2, 3, 4, 4, ["comida"]);
        herd(S, "oso", 1, 1);
        pen(S, 2, 3, 0, 3, 3, grass);
        care(S, 3, 0, 3, 3, ["agua", "comida"]);
        herd(S, "ciervo", 2, 2);
        raise(S, 3, 0, 3, 3);
        pen(S, 3, 3, 8, 3, 3, sided("pasto", "tierra", 0.6));
        care(S, 3, 8, 3, 3, ["agua", "comida"]);
        herd(S, "burro", 2, 3);
        raise(S, 3, 8, 3, 3);
        pen(S, 4, 9, 1, 5, 4, sided("pasto", "tierra", 0.6));
        care(S, 9, 1, 5, 4, ["agua", "comida"]);
        herd(S, "cebra", 3, 4);
        avenue(S, 14, 11, 1);
        lane(S, 8, 8, 3);
      },
      goals: [
        dryGoal(happyGoal("Oso, ciervos y burros a salvo con el río arriba", { oso: 1, ciervo: 2, burro: 2 }, game)),
        ditchGoal(2, game),
        photoGoal("oso"),
      ],
      steps: [
        { t: "Subiste a los ciervos y a los burros, y el agua buscó otro lugar: el oso.", done: (S) => !!S.tide?.n },
        { t: "No queda tierra para subir al oso. Haz <b>zanjas</b> cerca de la orilla: cada una se traga 3 casillas de río.", done: () => false },
      ],
    },
    {
      key: "eltigre",
      rev: 3,
      fixed: [
        { kind: "rio", at: [[4, -14, 2, 40]] },
        { kind: "puente", at: [[4, 5, 2, 1]] },
        { kind: "bosque", at: [[0, 0, 4, 2], [0, 2, 1, 9], [1, 5, 2, 6], [3, 6, 1, 5]] },
      ],
      flood: [14],
      swim: { sp: "tigre", shore: 6 },
      name: "El tigre",
      W: 16,
      H: 11,
      money: 1100,
      wx: "sol",
      tools: ["recinto", "camino", "p:pasto", "p:tierra", "d:zanja", "o:agua", "o:comida", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      events: ["cria"],
      eventGap: 60,
      news: "Con el río arriba, el tigre cruza a nado.",
      start: (S) => {
        pen(S, 1, 1, 2, 3, 3, grass);
        care(S, 1, 2, 3, 3, ["comida"]);
        herd(S, "tigre", 1, 1);
        pen(S, 2, 6, 1, 3, 3, grass);
        care(S, 6, 1, 3, 3, ["agua", "comida"]);
        herd(S, "ciervo", 3, 2);
        lane(S, 3, 9, 5);
        lane(S, 7, 7, 4);
        avenue(S, 16, 11, 5);
      },
      goals: [
        happyGoal("Un tigre y 3 ciervos felices", { tigre: 1, ciervo: 3 }, game),
        budgetGoal(620),
        photoGoal("tigre"),
      ],
      steps: [
        { t: "Al tigre no le alcanza el corral, y del otro lado solo hay bosque. No cruza por el puente, pero sabe nadar.", done: (S) => S.encs.length > 2 },
        { t: "Hazle un corral vacío en esta orilla y llama al río. Sale donde haya más agua.", done: () => false },
      ],
    },
    {
      key: "granrio",
      rev: 2,
      fixed: [{ kind: "rio", at: [[0, -14, 2, 40]] }],
      flood: [30, 65, 110],
      name: "El gran río",
      boss: true,
      starGate: 10,
      hard: true,
      W: 18,
      H: 12,
      money: 7000,
      wx: "sol",
      tools: ["recinto", "camino", "c:piedra", "p:pasto", "p:tierra", "p:roca", "h:subir", "h:bajar", "d:zanja", "o:agua", "o:comida", "a:oso", "a:tigre", "a:elefante", "d:puesto", "d:bebidas", "d:banos", "d:arbol", "d:pino", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      events: ["escuela", "hambre", "inspector"],
      eventGap: 45,
      news: "Cada vez que llamas al río, trae más agua.",
      start: (S) => {
        pen(S, 1, 2, 1, 4, 4, sided("agua", "pasto", 0.5));
        care(S, 2, 1, 4, 4, ["comida"]);
        herd(S, "hipopotamo", 2, 1);
        avenue(S, 18, 12, 5);
        lane(S, 5, 7, 5);
      },
      goals: [
        dryGoal(happyGoal("2 hipopótamos, un oso, un tigre y 2 elefantes felices en la tercera crecida", { hipopotamo: 2, oso: 1, tigre: 1, elefante: 2 }, game), { ring: 3 }),
        beautyGoal(70, game),
        crowdGoal(34, game),
      ],
      steps: [
        { t: "Llegan un oso, un tigre y dos elefantes. El río crece tres veces: lo azul claro muestra la próxima.", done: (S) => S.encs.length > 1 },
        { t: "No hace falta salvar todo el terreno: donde se inunda, después crecen flores y sube la belleza.", done: () => false },
      ],
    },
    {
      key: "losbabuinos",
      rev: 1,
      name: "Los babuinos",
      W: 14,
      H: 10,
      money: 900,
      wx: "sol",
      events: ["escape"],
      eventGap: 35,
      restless: "mono",
      tools: ["recinto", "p:pasto", "p:roca", "p:arena", "p:agua", "h:subir", "h:bajar", "o:agua", "o:comida", "o:juguete", "d:arbol", "d:piedra", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Se escapan porque se aburren.",
      start: (S) => {
        avenue(S, 14, 10, 1);
        pen(S, 1, 2, 3, 4, 3, sided("roca", "arena", 0.5));
        care(S, 2, 3, 4, 3, ["agua", "comida", "agua", "comida"]);
        garden(S, [["arbol", 5, 4]]);
        herd(S, "mono", 4, 1);
      },
      moment: { act: "run", sp: ["mono"] },
      goals: [happyGoal("4 babuinos felices", { mono: 4 }, game), budgetGoal(480), beautyGoal(55, game)],
      steps: [
        { t: "Los babuinos se aburren. Quieren <b>tres cosas distintas</b>: un juguete, un árbol, una piedra, una loma o un charco.", done: () => false },
        { t: "Lo que está pegado a la valla les sirve de escalera. Ponlo en el medio.", done: () => false },
      ],
    },
    {
      key: "elrinoceronte",
      rev: 3,
      name: "El rinoceronte",
      W: 14,
      H: 10,
      money: 1100,
      wx: "sol",
      gaze: { rinoceronte: 4 },
      tools: ["recinto", "camino", "p:tierra", "p:pasto", "p:agua", "o:agua", "o:comida", "a:rinoceronte", "d:arbol", "d:arbusto", "d:piedra", "d:zanahorias", "borrar"],
      edit: true,
      events: ["viral", "influencer", "cria"],
      eventGap: 60,
      news: "Cada casilla de camino es una mirada.",
      start: (S) => {
        pen(S, 1, 8, 1, 5, 5, sided("tierra", "pasto", 0.6));
        care(S, 8, 1, 5, 5, ["agua", "comida"]);
        herd(S, "rinoceronte", 1, 1);
        pen(S, 2, 3, 6, 3, 3, grass);
        care(S, 3, 6, 3, 3, ["agua", "comida"]);
        herd(S, "oveja", 3, 2);
        rhinoRoad(S);
      },
      road: rhinoRoad,
      moment: { act: "rest", sp: ["rinoceronte"] },
      goals: [shownGoal("rinoceronte", game), budgetGoal(420), feedingGoal(5)],
      steps: [
        { t: "El rinoceronte tiene lugar, agua y comida. Lo que lo cansa es <b>tanta gente mirando</b>.", done: () => false },
        { t: "La gente mira lo que tiene más cerca. Un arbusto en medio también tapa.", done: () => false },
      ],
    },
    {
      key: "loquedicelagente",
      rev: 2,
      name: "Lo que dice la gente",
      W: 14,
      H: 10,
      money: 1400,
      wx: "sol",
      events: ["viral", "influencer", "inspector", "cria"],
      eventGap: 60,
      tix: true,
      gaze: { rinoceronte: 4 },
      tools: ["camino", "c:piedra", "c:ladrillo", "d:puesto", "d:bebidas", "d:banos", "d:banco", "d:farol", "d:flores", "d:arbusto", "d:arbol", "d:fuente", "borrar"],
      edit: true,
      cast: ["oveja", "caballo", "rinoceronte"],
      news: "Más cara la entrada, menos miradas.",
      start: (S) => {
        pen(S, 1, 2, 1, 4, 3, grass);
        pen(S, 2, 8, 0, 3, 3, grass);
        pen(S, 3, 3, 5, 3, 3, sided("roca", "pasto", 0.4));
        pen(S, 4, 8, 4, 5, 5, sided("tierra", "pasto", 0.6));
        care(S, 2, 1, 4, 3, ["agua", "comida"]);
        care(S, 8, 0, 3, 3, ["agua", "comida", "comida"]);
        care(S, 3, 5, 3, 3, ["agua", "comida", "comida"]);
        care(S, 8, 4, 5, 5, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
        herd(S, "oveja", 3, 2);
        herd(S, "cabra", 3, 3);
        herd(S, "rinoceronte", 1, 4);
        avenue(S, 14, 10, 1);
      },
      moment: { act: "rest", sp: ["rinoceronte"] },
      goals: [
        { asks: "people", t: "70% de visitantes contentos", ok: () => game.satCache >= 70, prog: () => game.satCache + "%/70%" },
        salesGoal(8, 28),
        crowdGoal(52, game),
      ],
      steps: [
        {
          t: "Desde ahora la gente paga entrada. Toca <b>Zoo</b> y <b>Visitantes</b>, y mira qué dice.",
          done: (S) => !!S.sawPeople,
        },
        { t: "Resuelve lo que más se repite en las quejas.", done: () => game.satCache >= 70 },
        { t: "Toca tu dinero, arriba, y prueba subir la entrada: con menos gente, el rinoceronte descansa.", done: () => false },
      ],
    },
    {
      key: "elciervoreal",
      rev: 1,
      name: "El ciervo real",
      W: 14,
      H: 10,
      money: 2200,
      wx: "sol",
      tix: true,
      gaze: { real: 0 },
      tools: ["recinto", "camino", "c:piedra", "p:roca", "p:pasto", "o:agua", "o:comida", "o:juguete", "a:real", "a:alpaca", "a:ciervo", "d:arbol", "d:pino", "d:arbusto", "d:flores", "d:banco", "d:farol", "d:fuente", "borrar"],
      edit: true,
      events: ["viral", "influencer", "inspector"],
      eventGap: 60,
      news: "Al que nadie ve, nadie le paga.",
      start: (S) => {
        pen(S, 1, 2, 1, 4, 3, grass);
        care(S, 2, 1, 4, 3, ["agua", "comida"]);
        herd(S, "ciervo", 2, 1);
        pen(S, 2, 8, 1, 4, 3, sided("roca", "pasto", 0.4));
        care(S, 8, 1, 4, 3, ["agua", "comida"]);
        herd(S, "alpaca", 3, 2);
        avenue(S, 14, 10, 1);
        lane(S, 0, 13, 5);
        S.gift = "real";
      },
      moment: { act: "rest", sp: ["real"] },
      goals: [comfyGoal("Ciervo real con nota 9 y sin miradas", ["real"], 1, game, 9), hiddenGoal("real", 20, game), photoGoal("real")],
      steps: [
        {
          t: "El <b>ciervo real</b> llega agotado: no quiere que lo mire nadie. Toca <b>Ubicar</b> y hazle un corral de pasto.",
          done: (S) => S.anims.some((a) => a.sp === "real"),
        },
        { t: "Escondido no trae dinero: que los demás sí se vean.", done: () => false },
      ],
    },
    {
      key: "elpanda",
      rev: 2,
      name: "El panda",
      boss: true,
      upkeep: 0.16,
      starGate: 10,
      hard: true,
      W: 16,
      H: 11,
      land: { mw: 24, mh: 17 },
      outerPath: "arena",
      money: 7500,
      wx: "sol",
      eventGap: 40,
      tix: true,
      gaze: { panda: 3 },
      tools: ALL.filter((k) => k !== "a:real" && mainland(k)),
      edit: true,
      cast: ["panda", "elefante", "leon"],
      news: "Que lo vean poco, y a los demás mucho.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      moment: { act: "rest", sp: ["panda"] },
      goals: [
        seenGoal("Panda con nota 10 y a la vista", "panda", game, 10),
        { asks: "happy", n: 20, t: "20 animales felices", ok: () => game.happyAll() >= 20, prog: () => Math.min(20, game.happyAll()) + "/20" },
        crowdGoal(130, game),
      ],
      steps: [
        {
          t: "El panda es tímido, caro y quiere árboles cerca. Decide primero dónde va el camino.",
          done: (S) => S.encs.length > 0,
        },
        { t: "La gente viene por lo que ve: junto al camino, los demás.", done: () => false },
      ],
    },
    {
      key: "loscarpinchos",
      rev: 1,
      name: "Los capibaras",
      W: 14,
      H: 10,
      money: 900,
      wx: "sol",
      events: ["escuela", "cria"],
      eventGap: 60,
      tools: ["recinto", "camino", "p:pasto", "p:tierra", "o:comida", "d:canal", "a:carpincho", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      fixed: [{ kind: "laguna", at: [[0, 1, 2, 2]] }],
      marsh: { dry: 13 },
      news: "El manantial da agua para 13 casillas.",
      start: (S) => {
        avenue(S, 14, 10, 5);
        lane(S, 8, 12, 5);
        pen(S, 1, 9, 1, 4, 4, grass);
        S.objs.push({ t: "comida", c: 12, r: 4 });
        herd(S, "carpincho", 4, 1);
      },
      goals: [happyGoal("4 capibaras felices", { carpincho: 4 }, game), photoGoal("carpincho"), beautyGoal(40, game)],
      steps: [{ t: "Cava un <b>canal</b> del manantial al corral.", tool: "d:canal", done: (S) => game.happy(S, "carpincho") >= 4 }],
    },
    {
      key: "patasenelagua",
      rev: 2,
      name: "Patas en el agua",
      W: 14,
      H: 10,
      money: 1500,
      wx: "sol",
      events: ["escuela", "cria"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:tierra", "o:comida", "d:canal", "a:carpincho", "a:ciervopantano", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      fixed: [{ kind: "laguna", at: [[0, 1, 2, 2]] }, { kind: "juncal", at: [[0, 8, 2, 2]] }],
      marsh: { dry: 20 },
      news: "Los capibaras se quedaron con casi toda el agua.",
      start: (S) => {
        avenue(S, 14, 10, 5);
        lane(S, 8, 12, 5);
        pen(S, 1, 9, 1, 4, 4, grass);
        dig(S, [2, 2, 8, 2], [9, 1, 11, 3]);
        S.objs.push({ t: "comida", c: 12, r: 4 });
        herd(S, "carpincho", 4, 1);
        pen(S, 2, 2, 6, 4, 3, grass);
        S.objs.push({ t: "comida", c: 5, r: 6 });
        herd(S, "ciervopantano", 3, 2);
      },
      goals: [happyGoal("3 ciervos y 4 capibaras felices", { ciervopantano: 3, carpincho: 4 }, game), reedsGoal(game), crowdGoal(32, game)],
      steps: [{ t: "El agua que llevas a un lado falta en el otro.", done: () => false }],
    },
    {
      key: "eltapir",
      rev: 1,
      name: "El tapir",
      W: 14,
      H: 10,
      money: 1500,
      wx: "sol",
      events: ["escuela", "cria"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:tierra", "o:comida", "d:canal", "a:tapir", "d:arbol", "d:arbusto", "d:pino", "d:flores", "borrar"],
      edit: true,
      gaze: { tapir: 0 },
      road: tapirRoad,
      fixed: [{ kind: "laguna", at: [[1, 7, 2, 2]] }],
      marsh: { dry: 18 },
      news: "No quiere que lo miren, y sin agua no vive.",
      start: (S) => {
        tapirRoad(S);
        pen(S, 1, 0, 3, 4, 3, grass);
        dig(S, [1, 6], [1, 4, 2, 5], [0, 4, 0, 5], [3, 5]);
        S.objs.push({ t: "comida", c: 3, r: 3 });
        herd(S, "carpincho", 4, 1);
      },
      goals: [happyGoal("Un tapir feliz, lejos de las miradas", { tapir: 1 }, game), budgetGoal(1450), photoGoal("tapir")],
      steps: [{ t: "Lejos de la gente no hay agua. Cerca del agua hay gente.", done: () => false }],
    },
    {
      key: "losquenosemojan",
      rev: 3,
      name: "Los que no se mojan",
      W: 14,
      H: 10,
      money: 1500,
      wx: "sol",
      events: ["escuela", "cria", "inspector"],
      eventGap: 50,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:tierra", "h:subir", "h:bajar", "o:agua", "o:comida", "d:canal", "a:cabra", "a:carpincho", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "borrar"],
      edit: true,
      fixed: [{ kind: "laguna", at: [[0, 0, 2, 2]] }],
      marsh: { dry: 9, rain: 78 },
      news: "Lo azul se inunda cuando llueve.",
      start: (S) => {
        avenue(S, 14, 10, 5);
        lane(S, 3, 12, 5);
        pen(S, 1, 3, 1, 4, 4, grass);
        S.objs.push({ t: "comida", c: 6, r: 4 });
        herd(S, "carpincho", 4, 1);
        pen(S, 2, 9, 1, 4, 4, sided("roca", "pasto", 0.5));
        care(S, 9, 1, 4, 4, ["agua", "comida"]);
        herd(S, "cabra", 4, 2);
      },
      goals: [
        dryGoal(happyGoal("4 cabras secas y felices con lluvia", { cabra: 4 }, game)),
        calmGoal(happyGoal("4 capibaras con agua cuando no llueve", { carpincho: 4 }, game)),
        beautyGoal(50, game),
      ],
      steps: [{ t: "Con lluvia sobra agua; sin lluvia falta.", done: () => false }],
    },
    {
      key: "elgranestero",
      rev: 2,
      name: "El gran humedal",
      boss: true,
      upkeep: 0.05,
      starGate: 10,
      hard: true,
      W: 16,
      H: 11,
      land: { mw: 22, mh: 15 },
      outerPath: "arena",
      money: 6750,
      wx: "sol",
      events: ["escuela", "cria", "inspector"],
      eventGap: 45,
      tools: ["recinto", "camino", "p:pasto", "p:tierra", "p:roca", "h:subir", "h:bajar", "o:agua", "o:comida", "o:juguete", "d:canal", "a:carpincho", "a:ciervopantano", "a:tapir", "a:cabra", "a:hipopotamo", "d:arbol", "d:arbusto", "d:pino", "d:flores", "d:banco", "d:farol", "d:puesto", "d:bebidas", "d:banos", "borrar"],
      edit: true,
      fixed: [{ kind: "laguna", at: [[0, 4, 2, 2]] }, { kind: "juncal", at: [[14, 0, 2, 2]] }],
      marsh: { dry: 36, rain: 76 },
      news: "Primero la lluvia, después la seca.",
      start: (S) => {
        avenue(S, 16, 11, 6);
        lane(S, 2, 13, 6);
      },
      goals: [
        bothGoal(happyGoal("4 capibaras, 3 ciervos, un tapir y 4 cabras felices con lluvia y sin ella", { carpincho: 4, ciervopantano: 3, tapir: 1, cabra: 4 }, game)),
        reedsGoal(game),
        crowdGoal(62, game),
      ],
      steps: [{ t: "Una sola agua para todos. Dibuja los canales antes de gastar.", done: (S) => S.encs.length > 0 }],
    },
    {
      key: "losrenos",
      rev: 1,
      cast: ["reno"],
      name: "Los renos",
      W: 14,
      H: 10,
      money: 1500,
      wx: "sol",
      events: ["escuela", "cria", "viral"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:tierra", "p:agua", "o:agua", "o:comida", "d:toldo", "d:pino", "d:piedra", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      fixed: [{ kind: "rio", at: [[4, -14, 2, 15], [4, 4, 2, 22], [0, 5, 4, 5]] }],
      thaw: { heat: [2], ice: [[0, 0, 4, 5], [4, 1, 2, 3]] },
      news: "El hielo es el puente. Con calor, se va.",
      start: (S) => {
        avenue(S, 14, 10, 6);
        lane(S, 8, 12, 6);
        pen(S, 1, 0, 1, 4, 3);
        S.objs.push({ t: "agua", c: 0, r: 1 }, { t: "comida", c: 0, r: 3 });
        herd(S, "reno", 4, 1);
      },
      goals: [dryGoal(happyGoal("4 renos felices tras el deshielo", { reno: 4 }, game)), iceGoal(14, game), beautyGoal(45, game)],
      steps: [{ t: "En el hielo no crece pasto. Del otro lado, sí.", done: () => false }],
    },
    {
      key: "lamanadaylobos",
      rev: 2,
      name: "La manada y los lobos",
      W: 16,
      H: 11,
      money: 1300,
      wx: "sol",
      events: ["escuela", "cria", "viral"],
      eventGap: 50,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:tierra", "p:agua", "h:subir", "h:bajar", "o:agua", "o:comida", "d:toldo", "d:pino", "d:piedra", "d:arbusto", "borrar"],
      edit: true,
      fixed: [{ kind: "rio", at: [[7, -14, 2, 15]] }],
      thaw: { heat: [5], ice: [[7, 1, 2, 4]] },
      prowl: { sp: "lobo", prey: ["reno"], reach: 7 },
      news: "Helado, el río deja de separar.",
      start: (S) => {
        avenue(S, 16, 11, 6);
        lane(S, 2, 13, 6);
        pen(S, 1, 2, 2, 4, 4, sided("pasto", "roca", 0.6));
        care(S, 2, 2, 4, 4, ["agua", "comida"]);
        herd(S, "reno", 4, 1);
        pen(S, 2, 10, 2, 4, 4, sided("pasto", "roca", 0.6));
        care(S, 10, 2, 4, 4, ["agua", "comida"]);
        herd(S, "lobo", 2, 2);
      },
      goals: [
        calmGoal(happyGoal("4 renos y 2 lobos felices con el río helado", { reno: 4, lobo: 2 }, game)),
        crowdGoal(30, game),
        photoGoal("lobo"),
      ],
      steps: [{ t: "Sin agua en medio, separa a los lobos de otra manera.", done: () => false }],
    },
    {
      key: "elosopolar",
      rev: 1,
      name: "El oso polar",
      W: 16,
      H: 11,
      money: 3600,
      wx: "sol",
      events: ["escuela", "viral", "influencer"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:roca", "p:pasto", "p:tierra", "h:subir", "h:bajar", "o:comida", "a:osopolar", "d:toldo", "d:pino", "d:piedra", "d:banco", "d:farol", "borrar"],
      edit: true,
      fixed: [{ kind: "rio", at: [[0, 0, 2, 11]] }],
      thaw: { heat: [2, 4], ice: [[2, 0, 4, 11]] },
      news: "El hielo de la orilla es el primero en irse.",
      start: (S) => {
        avenue(S, 16, 11, 7);
      },
      goals: [
        dryGoal(happyGoal("Un oso polar feliz en el segundo deshielo", { osopolar: 1 }, game), { ring: 2 }),
        budgetGoal(3400),
        photoGoal("osopolar"),
      ],
      steps: [{ t: "El primer deshielo no es el último. Construye para el segundo.", tool: "recinto", done: (S) => S.encs.length > 0 }],
    },
    {
      key: "oladecalor",
      rev: 2,
      cast: ["reno", "osopolar"],
      name: "Ola de calor",
      W: 16,
      H: 11,
      money: 900,
      wx: "calor",
      events: ["calor", "escuela", "cria", "inspector"],
      eventGap: 45,
      tools: ["recinto", "camino", "p:agua", "p:roca", "p:pasto", "p:tierra", "o:agua", "o:comida", "o:sombra", "d:toldo", "d:pino", "d:piedra", "d:fuente", "borrar"],
      edit: true,
      fixed: [{ kind: "rio", at: [[0, -14, 16, 15]] }],
      thaw: { heat: [4], ice: [[0, 1, 16, 4]] },
      news: "Una sombra refresca y también guarda hielo.",
      start: (S) => {
        avenue(S, 16, 11, 7);
        lane(S, 1, 14, 7);
        pen(S, 1, 2, 3, 5, 4, sided("roca", "pasto", 0));
        for (let c = 2; c < 7; c++) for (const [r, floor] of [[3, "roca"], [4, "roca"], [5, "pasto"], [6, "pasto"]]) S.terr[cell(c, r)] = floor;
        S.objs.push({ t: "agua", c: 2, r: 6 }, { t: "comida", c: 6, r: 6 });
        herd(S, "reno", 4, 1);
        pen(S, 2, 9, 1, 5, 6);
        for (let c = 9; c < 14; c++) for (let r = 1; r < 7; r++) S.terr[cell(c, r)] = r < 3 ? "agua" : "roca";
        S.objs.push({ t: "comida", c: 13, r: 6 });
        herd(S, "osopolar", 1, 2);
      },
      goals: [
        dryGoal(happyGoal("4 renos y un oso polar felices en plena ola", { reno: 4, osopolar: 1 }, game)),
        iceGoal(16, game),
        budgetGoal(700),
      ],
      steps: [{ t: "No alcanza para todo. Elige dónde pones cada sombra.", done: () => false }],
    },
    {
      key: "laexpedicion",
      rev: 2,
      name: "La expedición",
      boss: true,
      upkeep: 0.05,
      starGate: 10,
      hard: true,
      W: 16,
      H: 11,
      land: { mw: 24, mh: 17 },
      outerPath: "arena",
      money: 9000,
      wx: "sol",
      events: ["escuela", "cria", "viral", "inspector"],
      eventGap: 40,
      tools: ["recinto", "camino", "p:agua", "p:roca", "p:pasto", "p:tierra", "h:subir", "h:bajar", "o:agua", "o:comida", "o:sombra", "d:toldo", "a:reno", "a:osopolar", "a:lobo", "a:bisonte", "d:pino", "d:arbol", "d:piedra", "d:banco", "d:farol", "d:fuente", "d:puesto", "d:bebidas", "d:banos", "borrar"],
      edit: true,
      fixed: [{ kind: "rio", at: [[0, 0, 2, 11]] }],
      thaw: { heat: [2, 4], ice: [[2, 0, 4, 11]] },
      prowl: { sp: "lobo", prey: ["reno"], reach: 7 },
      news: "Cuentan dos veces, cada una con menos hielo.",
      start: (S) => {
        avenue(S, 16, 11, 6);
        lane(S, 8, 14, 6);
      },
      goals: [
        dryGoal(happyGoal("Un oso polar, 4 renos, 2 lobos y 3 bisontes felices en el segundo deshielo", { osopolar: 1, reno: 4, lobo: 2, bisonte: 3 }, game), { ring: 2 }),
        iceGoal(15, game, { ring: 2 }),
        crowdGoal(66, game),
      ],
      steps: [{ t: "Con menos hielo también se vive bien. Mira el segundo deshielo antes de gastar.", done: (S) => S.encs.length > 0 }],
    },
    {
      key: "eljaguar",
      rev: 1,
      name: "El jaguar",
      W: 14,
      H: 10,
      money: 2800,
      wx: "calor",
      jungle: {},
      machines: [{ id: 0, at: [3, 0, 3, 2], turn: 0, shade: [2, 2, 3, 3], leaves: { part: 1 } }],
      events: ["escuela", "viral"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "o:agua", "o:comida", "a:jaguar", "d:brote", "d:ceiba", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "La única sombra que queda es de una máquina.",
      start: (S) => {
        avenue(S, 14, 10, 5);
        lane(S, 2, 5, 5);
        grove(S, "tronco", [0, 7], [9, 1], [12, 3], [4, 8], [11, 8]);
      },
      goals: [
        happyGoal("Un jaguar feliz a la sombra", { jaguar: 1 }, game),
        budgetGoal(2650),
        treesGoal(6),
      ],
      steps: [
        { t: "El jaguar necesita sombra en la mitad de su corral.", tool: "recinto", done: (S) => S.encs.length > 0 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "losgorilas",
      rev: 1,
      name: "Los gorilas",
      W: 14,
      H: 10,
      money: 6200,
      wx: "calor",
      jungle: { eats: ["gorila"] },
      events: ["escuela", "viral", "influencer"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:tierra", "o:agua", "o:comida", "o:juguete", "a:gorila", "d:brote", "d:ceiba", "d:arbusto", "d:flores", "borrar"],
      edit: true,
      news: "Cada gorila deja un árbol sin hojas.",
      start: (S) => {
        pen(S, 1, 1, 1, 4, 3, sided("pasto", "agua", 0.75));
        care(S, 1, 1, 4, 3, ["comida"]);
        herd(S, "jaguar", 1, 1);
        grove(S, "ceiba", [1, 2], [5, 1], [5, 2], [5, 3], [7, 2], [9, 3], [11, 2], [11, 4]);
        avenue(S, 14, 10, 4);
        lane(S, 3, 5, 4);
      },
      goals: [
        happyGoal("3 gorilas felices", { gorila: 3 }, game),
        besideGoal("jaguar", { gorila: 3 }, "El jaguar no pierde su sombra", game),
        photoGoal("gorila"),
      ],
      steps: [
        { t: "Los gorilas comen hojas: uno por árbol, dentro del corral.", tool: "recinto", done: (S) => game.count(S, "gorila") >= 3 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "escapistas",
      rev: 2,
      name: "Escapistas",
      W: 16,
      H: 11,
      money: 1800,
      wx: "calor",
      jungle: { climbs: ["mono", "lemur"] },
      events: ["escape", "escuela", "escape", "viral"],
      eventGap: 35,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:arena", "p:agua", "o:agua", "o:comida", "o:juguete", "a:mono", "d:brote", "d:ceiba", "d:arbusto", "d:piedra", "borrar"],
      edit: true,
      news: "Se escapan por las ramas que tocan la valla.",
      start: (S) => {
        pen(S, 1, 2, 1, 4, 4, sided("pasto", "agua", 0.75));
        care(S, 2, 1, 4, 4, ["comida"]);
        herd(S, "jaguar", 1, 1);
        pen(S, 2, 7, 1, 3, 3, sided("roca", "arena", 0.67));
        care(S, 7, 1, 3, 3, ["comida", "comida", "agua", "juguete"]);
        herd(S, "mono", 5, 2);
        grove(S, "ceiba", [6, 1], [6, 2], [6, 3], [3, 2], [10, 2], [13, 3], [4, 8]);
        grove(S, "brote", [12, 6], [10, 9], [5, 7], [14, 8]);
        avenue(S, 16, 11, 4);
        lane(S, 3, 6, 5);
      },
      goals: [
        happyGoal("5 babuinos felices", { mono: 5 }, game),
        besideGoal("jaguar", { mono: 5 }, "El jaguar no pierde su sombra", game),
        treesGoal(7, { big: true, alongside: { mono: 5 }, game }),
      ],
      steps: [
        { t: "Un árbol en el centro del corral da sombra y no toca la valla.", done: () => false },
      ],
    },
    {
      key: "lasombradelaselva",
      rev: 1,
      name: "La sombra de la selva",
      W: 16,
      H: 11,
      money: 3300,
      wx: "calor",
      jungle: {},
      sun: { tapir: "morning", tigre: "afternoon" },
      events: ["escuela", "viral"],
      eventGap: 45,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "o:agua", "o:comida", "a:tigre", "a:tapir", "d:brote", "d:ceiba", "d:arbusto", "d:flores", "d:fuente", "borrar"],
      edit: true,
      news: "La sombra gira: a la izquierda y a la derecha.",
      start: (S) => {
        grove(S, "ceiba", [7, 1], [7, 4]);
        avenue(S, 16, 11, 5);
        lane(S, 4, 6, 5);
      },
      goals: [
        bothGoal(happyGoal("Un tigre y un tapir con su sombra", { tigre: 1, tapir: 1 }, game)),
        budgetGoal(3250),
        beautyGoal(60, game),
      ],
      steps: [
        { t: "El tapir sale de mañana y el tigre, de tarde. Quien duerme no necesita sombra.", done: (S) => S.encs.length > 1 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "corazondelaselva",
      rev: 2,
      name: "Corazón de la selva",
      boss: true,
      upkeep: 0.09,
      starGate: 10,
      hard: true,
      W: 16,
      H: 11,
      land: { mw: 24, mh: 17 },
      outerPath: "arena",
      money: 13500,
      wx: "calor",
      jungle: { eats: ["gorila"], climbs: ["mono"] },
      machines: [
        { id: 0, at: [1, 1, 3, 2], turn: Math.PI, shade: [0, 3, 3, 2], leaves: { crowd: 18 } },
        { id: 1, at: [12, 1, 3, 2], turn: Math.PI, shade: [11, 3, 3, 2], leaves: { crowd: 34 } },
        { id: 2, at: [12, 7, 3, 2], turn: Math.PI, shade: [11, 9, 3, 2], leaves: { crowd: 50 } },
      ],
      events: ["escape", "escuela", "cria", "viral", "inspector"],
      eventGap: 40,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "p:roca", "p:arena", "o:agua", "o:comida", "o:juguete", "a:jaguar", "a:tigre", "a:gorila", "a:tapir", "a:mono", "d:brote", "d:ceiba", "d:arbusto", "d:flores", "d:fuente", "d:banco", "d:farol", "d:puesto", "d:bebidas", "d:banos", "d:mirador", "borrar"],
      edit: true,
      news: "Si la gente las ve, las máquinas se van.",
      start: (S) => {
        grove(S, "ceiba", [4, 5], [6, 3], [9, 3], [10, 6], [3, 8]);
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("Un jaguar, un tigre, 3 gorilas, un tapir y 4 babuinos felices", { jaguar: 1, tigre: 1, gorila: 3, tapir: 1, mono: 4 }, game),
        machinesGoal(3),
        crowdGoal(62, game),
      ],
      steps: [
        { t: "Cada especie en su corral, con media sombra. Planea antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Toca cada corral y mira qué le falta para estar mejor.", done: () => false },
      ],
    },
    {
      key: "todoslosmundos",
      rev: 1,
      name: "Todos los mundos",
      W: 16,
      H: 11,
      money: 7600,
      wx: "sol",
      tix: true,
      gifts: {
        oveja: ["rosa", "Estas comían de tu mano, ¿te acuerdas?"],
        burro: ["tomas", "Mis alumnos eligieron el nombre de cada uno."],
        camello: ["samir", "Ya no tienen sed. Ahora quieren viajar."],
        cebra: ["amara", "Crecieron en tu sabana. Te conocen."],
        gacela: ["amara", "Todavía corren cuando ven un león."],
        carpincho: ["ramona", "Vienen con las patas secas, por fin."],
        ciervopantano: ["ramona", "Este salió del barro gracias a ti."],
        reno: ["nils", "Cruzaron medio mundo para verte."],
        bisonte: ["nils", "Son grandes. Buenos, pero grandes."],
        jaguar: ["iara", "Es el que dormía bajo tu árbol."],
      },
      events: ["escape", "escuela", "viral", "influencer", "cria"],
      eventGap: 50,
      tools: ALL.filter((k) => mainland(k) && (!k.startsWith("a:") || WORLD_GIFTS.has(k.slice(2)))),
      edit: true,
      news: "Diez especies quieren venir y entran seis.",
      cast: ["carpincho", "reno", "jaguar"],
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        speciesGoal(6, game),
        budgetGoal(7000),
        beautyGoal(60, game),
      ],
      steps: [{ t: "Elige seis. Las que no entren te esperan más adelante.", done: () => false }],
    },
    {
      key: "laentradacara",
      rev: 1,
      name: "La entrada cara",
      W: 16,
      H: 11,
      money: 1900,
      wx: "sol",
      tix: true,
      quiet: true,
      gaze: {},
      events: ["escuela", "viral", "influencer", "inspector"],
      eventGap: 50,
      tools: ["recinto", "camino", "c:piedra", "c:ladrillo", "c:madera", "p:pasto", "p:roca", "p:arena", "o:agua", "o:comida", "a:cebra", "d:arbusto", "d:puesto", "d:bebidas", "d:banos", "d:banco", "d:farol", "d:flores", "d:arbol", "d:fuente", "borrar"],
      edit: true,
      cast: ["reno", "carpincho", "cebra"],
      news: "Quien paga caro quiere ver todo.",
      start: (S) => {
        pen(S, 1, 3, 1, 4, 4, sided("agua", "pasto", 0.4));
        care(S, 3, 1, 4, 4, ["comida", "comida"]);
        herd(S, "carpincho", 4, 1);
        pen(S, 2, 9, 1, 4, 4, sided("pasto", "roca", 0.6));
        care(S, 9, 1, 4, 4, ["agua", "agua", "comida", "comida"]);
        herd(S, "reno", 4, 2);
        pen(S, 3, 3, 6, 4, 4, grass);
        care(S, 3, 6, 4, 4, ["agua", "comida"]);
        herd(S, "cebra", 3, 3);
        avenue(S, 16, 11, 1);
      },
      goals: [
        salesGoal(10, 30),
        quietGoal(4, game),
        crowdGoal(55, game),
      ],
      steps: [{ t: "Sube la entrada poco a poco y deja un corral donde nadie mire.", done: () => false }],
    },
    {
      key: "findesemanalargo",
      rev: 1,
      name: "Fin de semana largo",
      W: 16,
      H: 11,
      money: 1500,
      wx: "sol",
      tix: true,
      jam: true,
      events: ["escuela", "viral", "influencer"],
      eventGap: 45,
      tools: ["recinto", "camino", "c:piedra", "c:ladrillo", "p:pasto", "p:agua", "p:arena", "o:agua", "o:comida", "a:cebra", "d:puesto", "d:bebidas", "d:banos", "d:banco", "d:farol", "d:flores", "d:arbol", "d:fuente", "borrar"],
      edit: true,
      cast: ["cebra", "carpincho", "burro"],
      news: "Por un camino angosto no pasa tanta gente.",
      start: (S) => {
        pen(S, 1, 3, 1, 4, 4, sided("agua", "pasto", 0.4));
        care(S, 3, 1, 4, 4, ["comida", "comida"]);
        herd(S, "carpincho", 4, 1);
        pen(S, 2, 8, 1, 4, 4, sided("pasto", "arena", 0.6));
        care(S, 8, 1, 4, 4, ["agua", "comida"]);
        herd(S, "cebra", 3, 2);
        pen(S, 3, 9, 6, 3, 3, grass);
        care(S, 9, 6, 3, 3, ["agua", "comida"]);
        herd(S, "burro", 2, 3);
        for (let r = 1; r < 9; r++) S.paths[cell(7, r)] = "arena";
        S.paths[cell(8, 6)] = "arena";
        avenue(S, 16, 11, 9);
        garden(S, [["puesto", 6, 6], ["bebidas", 6, 5], ["banos", 6, 7], ["banco", 6, 9]]);
      },
      goals: [
        { asks: "people", t: "75% de visitantes contentos", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
        budgetGoal(500),
        crowdGoal(44, game),
      ],
      steps: [{ t: "Todos se quejan por lo mismo. Busca la causa antes de gastar.", done: () => false }],
    },
    {
      key: "lagranapertura",
      rev: 2,
      name: "La gran inauguración",
      W: 18,
      H: 12,
      money: 5000,
      wx: "sol",
      tix: true,
      guests: { pens: [5, 6], from: ["alpaca", "bisonte", "camello", "gacela", "ciervopantano", "jaguar"] },
      events: ["escape", "escuela", "viral", "influencer", "cria", "inspector"],
      eventGap: 45,
      tools: ALL.filter((k) => k !== "a:real" && mainland(k)),
      edit: true,
      cast: ["cebra", "carpincho", "reno"],
      news: "Volvieron dos de las que no eligiste.",
      start: (S) => {
        pen(S, 1, 4, 1, 4, 4, sided("agua", "pasto", 0.4));
        care(S, 4, 1, 4, 4, ["comida", "comida"]);
        herd(S, "carpincho", 4, 1);
        pen(S, 2, 10, 1, 5, 4, sided("pasto", "arena", 0.6));
        care(S, 10, 1, 5, 4, ["agua", "agua", "comida"]);
        herd(S, "cebra", 3, 2);
        pen(S, 3, 4, 5, 4, 3, grass);
        care(S, 4, 5, 4, 3, ["agua", "agua", "comida"]);
        herd(S, "oveja", 4, 3);
        pen(S, 4, 10, 5, 4, 4, sided("pasto", "roca", 0.6));
        care(S, 10, 5, 4, 4, ["agua", "agua", "comida", "comida"]);
        herd(S, "reno", 4, 4);
        pen(S, 5, 5, 9, 3, 3);
        pen(S, 6, 10, 9, 3, 3);
        avenue(S, 18, 12, 1);
      },
      goals: [
        guestsGoal(game, [5, 6]),
        budgetGoal(3500),
        crowdGoal(125, game),
      ],
      steps: [{ t: "Hay dos especies en la puerta. Busca con quién pueden vivir.", done: () => false }],
    },
    {
      key: "elzoomasgrande",
      rev: 3,
      name: "El zoo más grande",
      boss: true,
      upkeep: 0.4,
      starGate: 10,
      hard: true,
      attention: 7,
      finale: "afuera",
      W: 16,
      H: 11,
      land: { mw: 26, mh: 19 },
      outerPath: "arena",
      money: 15000,
      wx: "sol",
      eventGap: 35,
      tix: true,
      tools: ALL.filter((k) => k !== "a:real" && mainland(k)),
      edit: true,
      cast: ["elefante", "panda", "jaguar"],
      news: "Con más de 7 corrales, todos bajan de nota.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        wellGoal(30, game, 7, 5),
        ownPriceGoal(85, game),
        crowdGoal(190, game),
      ],
      steps: [
        { t: "Siete corrales rinden mejor que diez. Piensa quién puede vivir con quién.", done: (S) => S.encs.length > 0 },
        { t: "Ya puede pasar de todo.", done: () => false },
      ],
    },
    {
      key: "latortugacentenaria",
      rev: 2,
      name: "Tortugas centenarias",
      W: 16,
      H: 11,
      fixed: [...sea(16, 11, 7), { kind: "laguna", at: [[11, 4, 3, 3]] }, { kind: "bosque", at: [[1, 1, 2, 2], [14, 9, 2, 2]] }],
      boat: { room: 5 },
      soil: [{ t: "arena", at: [[10, 3, 1, 5], [11, 7, 3, 1], [3, 7, 2, 3]] }, { t: "pasto", at: [[8, 2, 2, 4], [11, 8, 3, 2]] }],
      money: 3000,
      wx: "sol",
      events: ["escuela", "viral"],
      eventGap: 60,
      tools: ["recinto", "camino", "p:pasto", "p:arena", "p:roca", "o:agua", "o:comida", "o:sombra", "a:tortuga", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Cada animal o cosa gasta una caja del barco.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("3 tortugas gigantes felices", { tortuga: 3 }, game),
        tripsGoal(2, game),
        beautyGoal(30, game),
      ],
      steps: [
        { t: "Trae <b>3 tortugas</b>. Lo que la isla ya tiene no gasta cajas.", tool: "recinto", done: (S) => game.count(S, "tortuga") >= 3 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "pataslargas",
      rev: 2,
      name: "Patas largas",
      W: 16,
      H: 11,
      boat: { room: 3 },
      fixed: [...sea(16, 11, 7), { kind: "laguna", at: [[5, 0, 2, 11]] }, { kind: "puente", at: [[5, 6, 2, 1]] }],
      soil: [{ t: "arena", at: [[0, 2, 2, 4], [0, 8, 2, 3]] }, { t: "pasto", at: [[2, 2, 3, 4], [2, 8, 3, 3]] }],
      money: 5600,
      wx: "sol",
      events: ["escuela", "viral"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:arena", "p:agua", "o:agua", "o:comida", "a:flamenco", "a:avestruz", "a:tortuga", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Los flamencos vuelan: no gastan cajas.",
      start: (S) => {
        avenue(S, 16, 11, 6);
        lane(S, 0, 6, 6);
        pen(S, 1, 0, 2, 4, 4, sided("arena", "pasto", 0.5));
        care(S, 0, 2, 4, 4, ["agua", "comida"]);
        herd(S, "tortuga", 2, 1);
      },
      goals: [
        happyGoal("6 flamencos y 2 avestruces felices", { flamenco: 6, avestruz: 2 }, game),
        tripsGoal(3, game),
        photoGoal("flamenco"),
      ],
      steps: [
        { t: "Los avestruces corren en arena y pasto. ¿Quién está en ese lugar?", done: (S) => S.encs.length > 1 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "lacolonia",
      rev: 2,
      name: "La colonia",
      W: 16,
      H: 11,
      boat: { room: 5 },
      fixed: [...sea(16, 11, 7), { kind: "bosque", at: [[12, 1, 3, 4]] }],
      soil: [{ t: "roca", at: [[9, 1, 3, 4]] }, { t: "pasto", at: [[1, 6, 3, 4]] }, { t: "arena", at: [[4, 6, 1, 4]] }],
      money: 3200,
      wx: "calor",
      events: ["calor", "escuela", "viral"],
      eventGap: 45,
      tools: ["recinto", "camino", "p:agua", "p:roca", "p:arena", "o:agua", "o:comida", "o:sombra", "a:pinguino", "a:flamenco", "d:piedra", "d:arbusto", "d:fuente", "borrar"],
      edit: true,
      news: "Algo que se va también deja una caja libre.",
      start: (S) => {
        avenue(S, 16, 11, 3);
        pen(S, 1, 9, 1, 3, 4, sided("pasto", "arena", 0.6));
        care(S, 9, 1, 3, 4, ["agua", "comida", "sombra"]);
        herd(S, "tortuga", 2, 1);
      },
      goals: [
        happyGoal("4 pingüinos felices", { pinguino: 4 }, game),
        tripsGoal(1, game),
        crowdGoal(26, game),
      ],
      steps: [
        { t: "Hace calor y hay cinco cajas para <b>4 pingüinos</b>. La roca junto a los árboles da sombra.", done: (S) => game.count(S, "pinguino") >= 4 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "solyescamas",
      name: "Sol y escamas",
      W: 16,
      H: 11,
      rev: 2,
      boat: { room: 5 },
      gaze: {},
      road: islandRoad,
      fixed: [...sea(16, 11, 7), { kind: "bosque", at: [[9, 0, 1, 4], [10, 3, 5, 1]] }],
      soil: [{ t: "arena", at: [[10, 0, 5, 3], [12, 8, 4, 3]] }],
      money: 4000,
      wx: "sol",
      events: ["escape", "escuela", "viral", "inspector"],
      eventGap: 45,
      tools: ["recinto", "camino", "p:agua", "p:arena", "p:tierra", "p:pasto", "o:agua", "o:comida", "a:cocodrilo", "a:komodo", "a:tortuga", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Cazan mejor si nadie los mira.",
      start: (S) => {
        islandRoad(S);
        pen(S, 1, 10, 0, 4, 3, sided("pasto", "arena", 0.6));
        care(S, 10, 0, 4, 3, ["agua", "comida"]);
        herd(S, "tortuga", 2, 1);
      },
      goals: [
        happyGoal("Un cocodrilo y un dragón de Komodo felices", { cocodrilo: 1, komodo: 1 }, game),
        tripsGoal(2, game),
        unseenGoal(["cocodrilo", "komodo"], 2, "Nadie mira al cocodrilo ni al dragón", game),
      ],
      steps: [
        { t: "El cocodrilo quiere agua y arena; el dragón, tierra y arena. Aparte de las tortugas.", done: (S) => S.encs.length > 2 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "elfaro",
      rev: 2,
      name: "El faro",
      boss: true,
      upkeep: 0.16,
      starGate: 10,
      hard: true,
      W: 20,
      H: 14,
      boat: { room: 10, last: 4 },
      fixed: [...sea(20, 14, 9), { kind: "laguna", at: [[3, 5, 4, 3]] }, { kind: "bosque", at: [[13, 1, 2, 4], [1, 12, 3, 2]] }],
      soil: [{ t: "arena", at: [[1, 1, 3, 4], [12, 8, 3, 5], [3, 8, 4, 1]] }, { t: "pasto", at: [[4, 1, 3, 4], [15, 8, 3, 5], [3, 9, 4, 2]] }, { t: "roca", at: [[15, 1, 3, 4]] }],
      money: 17500,
      wx: "calor",
      tix: true,
      events: ["calor", "escape", "escuela", "viral", "inspector"],
      eventGap: 40,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:arena", "p:roca", "p:tierra", "o:agua", "o:comida", "o:sombra", "a:tortuga", "a:flamenco", "a:avestruz", "a:pinguino", "a:cocodrilo", "a:komodo", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:fuente", "d:banco", "d:farol", "d:zanahorias", "d:puesto", "d:bebidas", "d:banos", "borrar"],
      edit: true,
      news: "Diez cajas por viaje. Lo de la isla no gasta.",
      start: (S) => {
        avenue(S, 20, 14, 6);
        lane(S, 7, 18, 6);
        lane(S, 1, 8, 11);
      },
      goals: [
        happyGoal("3 tortugas, 6 flamencos, 2 avestruces, 4 pingüinos, un cocodrilo y un Komodo felices", { tortuga: 3, flamenco: 6, avestruz: 2, pinguino: 4, cocodrilo: 1, komodo: 1 }, game),
        feedingGoal(20),
        crowdGoal(88, game),
      ],
      steps: [
        { t: "Son seis corrales y solo cuarenta cajas. Mira qué tiene cada rincón de la isla.", done: (S) => S.encs.length > 0 },
        { t: "Toca cada corral y mira qué le falta para estar mejor.", done: () => false },
      ],
    },
    {
      key: "lunallena",
      name: "Luna llena",
      night: true,
      W: 16,
      H: 11,
      rev: 2,
      dim: { dark: ["mapache", "zorro"], bright: ["lemur"] },
      money: 2600,
      wx: "sol",
      events: ["escuela", "viral"],
      eventGap: 60,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "o:agua", "o:comida", "a:mapache", "d:farol", "d:arbol", "o:juguete", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Comen de noche: quieren medio corral a oscuras.",
      start: (S) => {
        avenue(S, 16, 11, 4);
        lane(S, 9, 13, 4);
        lane(S, 9, 13, 8);
        pen(S, 1, 9, 5, 4, 3);
        herd(S, "mapache", 3, 1);
      },
      goals: [
        happyGoal("3 mapaches felices", { mapache: 3 }, game),
        lightGoal(80, game),
        photoGoal("mapache"),
      ],
      steps: [
        { t: "Son ellos: tres <b>mapaches</b>. Dales de comer a oscuras.", done: (S) => game.happy(S, "mapache") >= 3 },
        { t: "Ahora <b>faroles</b> para la gente. Un árbol tapa la luz.", tool: "d:farol", done: () => game.litShare >= 0.8 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "elpandarojo",
      name: "El panda rojo",
      night: true,
      W: 16,
      H: 11,
      rev: 2,
      dim: { dark: ["pandarojo", "mapache", "koala"], bright: ["lemur"] },
      money: 3600,
      wx: "sol",
      events: ["escuela", "viral", "inspector"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:agua", "o:agua", "o:comida", "o:juguete", "a:pandarojo", "a:mapache", "d:farol", "d:faroColor", "d:arbol", "d:arbusto", "h:subir", "h:bajar", "d:flores", "d:fuente", "d:banco", "borrar"],
      edit: true,
      news: "La luz no pasa por un árbol ni por una loma.",
      start: (S) => {
        avenue(S, 16, 11, 3);
        lane(S, 9, 14, 6);
        pen(S, 1, 9, 3, 4, 3);
        herd(S, "pandarojo", 2, 1);
        S.deco = [{ c: 9, r: 2, t: "faroColor" }, { c: 12, r: 2, t: "faroColor" }, { c: 13, r: 5, t: "faroColor" }];
      },
      goals: [
        happyGoal("2 pandas rojos felices", { pandarojo: 2 }, game),
        lightGoal(90, game),
        beautyGoal(60, game),
      ],
      steps: [
        { t: "Tanta fiesta no los deja dormir. Dales medio corral a oscuras.", done: (S) => game.happy(S, "pandarojo") >= 2 },
        { t: "Sin luz no viene nadie: el camino también cuenta.", done: () => false },
      ],
    },
    {
      key: "lasiestadelkoala",
      rev: 2,
      name: "La siesta del koala",
      night: true,
      W: 16,
      H: 11,
      dim: { dark: ["koala", "mapache", "zorro"] },
      gaze: {},
      asleep: ["koala"],
      road: koalaRoad,
      money: 4300,
      wx: "sol",
      events: ["escuela", "viral", "hambre"],
      eventGap: 45,
      tools: ["recinto", "camino", "p:pasto", "p:tierra", "p:agua", "p:roca", "o:agua", "o:comida", "o:juguete", "a:mapache", "d:farol", "d:faroColor", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Dormidos no se mueven. Lo demás, sí.",
      start: (S) => {
        koalaRoad(S);
        pen(S, 1, 10, 2, 3, 4, grass);
        care(S, 10, 2, 3, 4, ["agua", "comida"]);
        herd(S, "koala", 3, 1);
      },
      goals: [
        happyGoal("3 koalas y 3 mapaches felices", { koala: 3, mapache: 3 }, game),
        unseenGoal(["koala"], 3, "3 koalas sin que nadie los mire", game),
        crowdGoal(36, game),
      ],
      steps: [
        { t: "Duermen al lado del único camino. Que nadie los mire, y sin mucha luz.", done: () => game.quietOf("koala") >= 3 },
        { t: "Los mapaches van aparte, también a oscuras.", done: (S) => game.count(S, "mapache") >= 3 },
      ],
    },
    {
      key: "nochedefaroles",
      name: "Noche de faroles",
      night: true,
      W: 16,
      H: 11,
      rev: 2,
      dim: { dark: ["zorro", "mapache", "koala"], bright: ["lemur"] },
      money: 5200,
      wx: "sol",
      tix: true,
      events: ["escuela", "viral", "inspector", "escape"],
      eventGap: 45,
      tools: ["recinto", "camino", "c:piedra", "c:ladrillo", "p:pasto", "p:roca", "p:tierra", "p:agua", "o:agua", "o:comida", "o:juguete", "a:lemur", "a:zorro", "a:mapache", "d:farol", "d:faroColor", "d:puesto", "d:bebidas", "d:banos", "d:banco", "d:arbol", "d:arbusto", "d:flores", "d:fuente", "borrar"],
      edit: true,
      news: "Un árbol entre los dos separa luz y sombra.",
      start: (S) => {
        avenue(S, 16, 11, 1);
        lane(S, 0, 15, 5);
        pen(S, 1, 9, 2, 3, 3, grass);
        care(S, 9, 2, 3, 3, ["agua", "comida"]);
        herd(S, "zorro", 2, 1);
      },
      goals: [
        happyGoal("5 lémures y 2 zorros felices", { lemur: 5, zorro: 2 }, game),
        lightGoal(95, game),
        { asks: "people", t: "75% de visitantes contentos", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
      ],
      steps: [
        { t: "Cinco <b>lémures</b> con luz, y los zorros a oscuras.", done: (S) => game.count(S, "lemur") >= 5 },
        { t: "La gente pide luz en el camino, comida, bebida y baño.", done: () => false },
      ],
    },
    {
      key: "lagrannoche",
      rev: 2,
      name: "La gran noche",
      night: true,
      boss: true,
      upkeep: 0.4,
      starGate: 10,
      hard: true,
      W: 16,
      H: 11,
      land: { mw: 24, mh: 17 },
      outerPath: "arena",
      dim: { dark: ["mapache", "pandarojo", "koala", "zorro"], bright: ["lemur"] },
      torches: true,
      finale: "faroles",
      money: 13000,
      wx: "sol",
      tix: true,
      events: ["escape", "escuela", "viral", "inspector", "hambre"],
      eventGap: 40,
      tools: ["recinto", "camino", "c:piedra", "c:ladrillo", "p:pasto", "p:agua", "p:tierra", "p:roca", "o:agua", "o:comida", "o:juguete", "a:mapache", "a:pandarojo", "a:koala", "a:lemur", "a:zorro", "a:lobo", "d:farol", "d:faroColor", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:fuente", "d:banco", "d:puesto", "d:bebidas", "d:banos", "borrar"],
      edit: true,
      cast: ["pandarojo", "koala", "lobo"],
      news: "La gente trae linternas: cada camino alumbra.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("3 mapaches, 2 pandas rojos, 3 koalas, 5 lémures, 2 zorros y 3 lobos felices", { mapache: 3, pandarojo: 2, koala: 3, lemur: 5, zorro: 2, lobo: 3 }, game),
        unlitGoal(3, game),
        crowdGoal(140, game),
      ],
      steps: [
        { t: "Seis corrales. El camino alumbra a los de al lado: piensa quién va cerca y quién lejos.", done: (S) => S.encs.length > 0 },
        { t: "Toca cada corral y mira qué le falta para estar mejor.", done: () => false },
      ],
    },
    {
      key: "paraarriba",
      rev: 2,
      name: "Hacia arriba",
      W: 14,
      H: 9,
      relief: [{ up: 1, at: [[0, 0, 5, 3]] }, { up: 2, at: [[2, 0, 1, 1]] }],
      soil: [{ t: "roca", at: [[0, 0, 5, 3]] }],
      money: 900,
      wx: "sol",
      events: ["escuela", "viral"],
      eventGap: 60,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:agua", "h:subir", "h:bajar", "o:agua", "o:comida", "a:ibice", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "La roca alta ya tiene escalones.",
      start: (S) => {
        avenue(S, 14, 9, 4);
        lane(S, 1, 12, 4);
        pen(S, 1, 9, 1, 3, 3, sided("roca", "pasto", 0.67));
        care(S, 9, 1, 3, 3, ["agua", "comida"]);
        herd(S, "ibice", 3, 1);
      },
      goals: [
        heightGoal(15, "ibice", game),
        happyGoal("3 íbices felices", { ibice: 3 }, game),
        photoGoal("ibice"),
      ],
      steps: [
        { t: "Los <b>íbices</b> miran la pared de roca. Múdalos ahí, o sube el suelo donde están.", tool: "h:subir", done: () => game.stepsFor("ibice") >= 15 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "lacima",
      rev: 2,
      name: "El dueño de la cima",
      W: 14,
      H: 9,
      relief: [{ up: 1, at: [[1, 0, 4, 3]] }, { up: 3, at: [[2, 0, 2, 2]] }],
      soil: [{ t: "roca", at: [[1, 0, 4, 3]] }],
      money: 2600,
      wx: "sol",
      events: ["escuela", "viral", "inspector"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:agua", "h:subir", "h:bajar", "o:agua", "o:comida", "o:juguete", "a:irbis", "a:alpaca", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:fuente", "d:banco", "borrar"],
      edit: true,
      news: "El leopardo vive solo, en lo más alto.",
      start: (S) => {
        avenue(S, 14, 9, 3);
        lane(S, 1, 12, 3);
        pen(S, 1, 1, 0, 4, 3);
        for (const c of [1, 2, 3]) S.terr[cell(c, 2)] = "pasto";
        care(S, 1, 0, 4, 3, ["agua", "comida"]);
        herd(S, "ibice", 3, 1);
      },
      goals: [
        topGoal("irbis", "El leopardo, cómodo y más alto que nadie", game),
        happyGoal("3 íbices felices", { ibice: 3 }, game),
        beautyGoal(50, game),
      ],
      steps: [
        { t: "Solo hay una cima y la tienen los íbices. Múdalos, o baja su roca y levanta otra para el <b>leopardo</b>.", tool: "recinto", done: (S) => game.count(S, "irbis") >= 1 },
        { t: "3 escalones valen una casilla más.", tool: "h:subir", done: () => false },
      ],
    },
    {
      key: "vecinosapretados",
      rev: 2,
      name: "Vecinos apretados",
      packed: true,
      W: 12,
      H: 9,
      fixed: [{ kind: "risco", at: [[0, 0, 12, 1], [0, 1, 1, 8], [11, 1, 1, 8], [1, 4, 4, 1], [7, 4, 4, 1], [1, 5, 1, 4], [2, 8, 3, 1], [7, 7, 4, 2]] }],
      money: 900,
      wx: "sol",
      events: ["escuela", "viral", "hambre"],
      eventGap: 45,
      tools: ["camino", "p:pasto", "p:roca", "p:tierra", "h:subir", "h:bajar", "o:agua", "o:comida", "o:juguete", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      cast: ["alpaca", "llama", "cabra"],
      news: "3 escalones valen una casilla.",
      start: (S) => {
        avenue(S, 12, 9, 1);
        pen(S, 1, 1, 1, 4, 2, sided("roca", "pasto", 0.5));
        pen(S, 2, 7, 1, 4, 2, sided("pasto", "roca", 0.5));
        pen(S, 3, 2, 5, 3, 2, sided("roca", "pasto", 0.34));
        garden(S, [1, 2, 3, 4, 7, 8, 9, 10].map((c) => ["arbol", c, 3]).concat([2, 3, 4].map((c) => ["flores", c, 7])));
        herd(S, "alpaca", 3, 1);
        herd(S, "llama", 3, 2);
        herd(S, "cabra", 5, 3);
        care(S, 1, 1, 4, 2, ["agua", "comida"]);
        care(S, 7, 1, 4, 2, ["agua", "comida"]);
        care(S, 2, 5, 3, 2, ["agua", "comida", "comida"]);
      },
      goals: [
        happyGoal("3 alpacas, 3 llamas y 5 cabras felices", { alpaca: 3, llama: 3, cabra: 5 }, game),
        budgetGoal(500),
        beautyGoal(90, game),
      ],
      steps: [
        { t: "Nadie se va y alrededor todo es roca. <b>Sube</b>: 3 escalones valen una casilla.", tool: "h:subir", done: () => game.stepsUp >= 9 },
        { t: "¿O quitas los árboles para agrandar? Después faltará belleza.", done: () => false },
      ],
    },
    {
      key: "elmirador",
      rev: 2,
      name: "El mirador",
      W: 14,
      H: 9,
      gaze: { irbis: 0 },
      ledge: true,
      road: lookoutRoad,
      relief: [{ up: 1, at: [[0, 0, 5, 3]] }, { up: 2, at: [[1, 0, 3, 1]] }],
      soil: [{ t: "roca", at: [[0, 0, 5, 3]] }],
      money: 3900,
      wx: "sol",
      tix: true,
      events: ["escuela", "viral", "inspector", "escape"],
      eventGap: 45,
      tools: ["recinto", "camino", "c:piedra", "c:madera", "p:pasto", "p:roca", "p:agua", "h:subir", "h:bajar", "o:agua", "o:comida", "o:juguete", "a:ibice", "a:irbis", "d:puesto", "d:bebidas", "d:banos", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:fuente", "d:banco", "borrar"],
      edit: true,
      cast: ["ibice", "irbis"],
      news: "Un borde de 2 escalones tapa las miradas.",
      start: (S) => {
        lookoutRoad(S);
        pen(S, 1, 8, 1, 4, 3, sided("roca", "pasto", 0.5));
        care(S, 8, 1, 4, 3, ["agua", "comida"]);
        herd(S, "irbis", 1, 1);
      },
      goals: [
        happyGoal("El leopardo feliz, sin que lo miren", { irbis: 1 }, game),
        seenGoal("Los íbices con nota 9, a la vista de todos", "ibice", game, 9),
        { asks: "people", t: "75% de visitantes contentos", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
      ],
      steps: [
        { t: "Todos miran al <b>leopardo</b>. Si el borde es alto, desde abajo no lo ven.", tool: "h:subir", done: (S) => game.happy(S, "irbis") >= 1 },
        { t: "Los íbices sí quieren público: ponlos donde se vean.", done: () => false },
      ],
    },
    {
      key: "lacumbre",
      rev: 2,
      name: "La cumbre",
      boss: true,
      finale: "cumbre",
      upkeep: 0.4,
      starGate: 10,
      hard: true,
      W: 16,
      H: 11,
      land: { mw: 24, mh: 17 },
      outerPath: "arena",
      relief: [{ up: 1, at: [[0, 2, 5, 1], [11, 0, 5, 3]] }, { up: 2, at: [[2, 0, 1, 2], [4, 0, 1, 1]] }, { up: 3, at: [[0, 0, 2, 2], [12, 0, 2, 2]] }],
      soil: [{ t: "roca", at: [[0, 2, 5, 1], [0, 0, 3, 2], [4, 0, 1, 1], [11, 0, 5, 3]] }],
      summit: [3, 0],
      money: 12500,
      wx: "sol",
      tix: true,
      events: ["escape", "escuela", "cria", "viral", "inspector", "hambre"],
      eventGap: 40,
      tools: ["recinto", "camino", "c:piedra", "c:madera", "p:pasto", "p:agua", "p:tierra", "p:roca", "h:subir", "h:bajar", "o:agua", "o:comida", "o:juguete", "a:ibice", "a:irbis", "a:alpaca", "a:cabra", "a:puma", "a:pandarojo", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:fuente", "d:banco", "d:puesto", "d:bebidas", "d:banos", "borrar"],
      edit: true,
      cast: ["ibice", "irbis", "puma"],
      news: "Rosa descansa en un banco cada 6 casillas.",
      start: (S) => {
        avenue(S, 16, 11, 3);
        garden(S, [["mirador", 3, 0]]);
      },
      goals: [
        happyGoal("3 íbices, 1 leopardo de las nieves, 3 alpacas, 5 cabras, 1 puma y 2 pandas rojos felices", { ibice: 3, irbis: 1, alpaca: 3, cabra: 5, puma: 1, pandarojo: 2 }, game),
        climbGoal(game),
        crowdGoal(120, game),
      ],
      steps: [
        { t: "El <b>mirador</b> está entre los picos. Haz un camino hasta ahí, con bancos para Rosa.", tool: "camino", done: () => game.climb.joined },
        { t: "¿Terreno nuevo o lomas? El terreno se paga por segundo; los escalones, una sola vez.", done: () => false },
      ],
    },
    {
      key: "elpangolin",
      rev: 2,
      name: "Hecho una bola",
      loud: true,
      W: 14,
      H: 9,
      money: 700,
      wx: "sol",
      events: ["escuela", "viral", "hambre"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:tierra", "o:agua", "o:comida", "a:pangolin", "d:arbol", "d:arbusto", "d:flores", "d:tronco", "d:banco", "borrar"],
      edit: true,
      news: "Caminos y puestos hacen ruido.",
      start: (S) => {
        avenue(S, 14, 9, 5);
        lane(S, 4, 9, 5);
        lane(S, 4, 9, 1);
        for (const c of [4, 9]) for (let r = 1; r < 6; r++) S.paths[cell(c, r)] = "arena";
        pen(S, 1, 5, 2, 4, 3, sided("tierra", "pasto", 0.5));
        care(S, 5, 2, 4, 3, ["agua", "comida"]);
        garden(S, [["arbusto", 6, 3], ["puesto", 3, 3]]);
        herd(S, "pangolin", 2, 1);
      },
      goals: [
        cozyGoal("pangolin", 2, game),
        budgetGoal(300),
        crowdGoal(20, game),
      ],
      steps: [
        { t: "No les falta nada: les sobra <b>ruido</b>. Los lados con ruido se pintan de rojo.", tool: "borrar", done: (S) => game.happy(S, "pangolin") >= 2 },
        { t: "Deja un lado con camino, para que los visiten.", done: () => false },
      ],
    },
    {
      key: "elokapi",
      rev: 2,
      name: "El caballo rayado",
      wild: 2,
      W: 14,
      H: 9,
      fixed: [{ kind: "laguna", at: [[1, 0, 4, 2]] }, { kind: "bosque", at: [[0, 3, 1, 3]] }],
      money: 800,
      wx: "sol",
      events: ["escuela", "viral", "inspector"],
      eventGap: 50,
      tools: ["recinto", "camino", "p:pasto", "p:arena", "p:tierra", "p:agua", "o:agua", "o:comida", "a:okapi", "a:cebra", "a:pangolin", "d:arbol", "d:arbusto", "d:flores", "d:fuente", "d:banco", "borrar"],
      edit: true,
      news: "Dos árboles dan de comer como un comedero.",
      start: (S) => {
        avenue(S, 14, 9, 3);
        lane(S, 8, 12, 6);
        pen(S, 1, 9, 2, 4, 4, sided("pasto", "tierra", 0.75));
        care(S, 9, 2, 4, 4, ["agua", "comida"]);
        garden(S, [["arbusto", 10, 3]]);
        herd(S, "okapi", 2, 1);
      },
      goals: [
        wildGoal("okapi", 2, game),
        budgetGoal(350),
        photoGoal("okapi"),
      ],
      steps: [
        { t: "Los <b>okapis</b> comen hojas. Dales árboles y quita el comedero.", tool: "d:arbol", done: (S) => game.fedWild("okapi") >= 2 },
        { t: "Con agua cerca tampoco necesitan bebedero.", done: () => false },
      ],
    },
    {
      key: "ellince",
      rev: 2,
      name: "El lince vuelve",
      gaze: {},
      W: 14,
      H: 10,
      money: 1500,
      wx: "sol",
      tix: true,
      events: ["escuela", "viral", "inspector", "escape"],
      eventGap: 45,
      tools: ["recinto", "camino", "c:piedra", "c:madera", "p:pasto", "p:roca", "p:tierra", "o:agua", "o:comida", "a:lince", "a:conejo", "a:okapi", "d:puesto", "d:bebidas", "d:banos", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:fuente", "d:banco", "borrar"],
      edit: true,
      news: "Dos linces con nota 10 tienen una cría.",
      start: (S) => {
        avenue(S, 14, 10, 1);
        lane(S, 8, 12, 4);
        pen(S, 1, 8, 1, 4, 3, sided("pasto", "roca", 0.5));
        care(S, 8, 1, 4, 3, ["agua", "comida"]);
        herd(S, "lince", 2, 1);
        pen(S, 2, 8, 5, 4, 3, grass);
        care(S, 8, 5, 4, 3, ["agua", "agua"]);
        herd(S, "conejo", 4, 2);
      },
      goals: [
        happyGoal("4 conejos felices", { conejo: 4 }, game),
        birthGoal(["lince"], game),
        unseenGoal(["lince"], 2, "Nadie mira a los linces", game),
      ],
      steps: [
        { t: "Los linces quieren que los dejen solos: lejos del camino y de los conejos.", done: () => game.quietOf("lince") >= 2 },
        { t: "Para que nazca una cría hacen falta <b>dos adultos juntos</b> con nota 10.", done: () => false },
      ],
    },
    {
      key: "silencio",
      rev: 2,
      name: "Silencio, por favor",
      W: 14,
      H: 10,
      money: 500,
      wx: "sol",
      tix: true,
      events: ["escuela", "viral", "hambre", "inspector"],
      eventGap: 45,
      tools: ["camino", "d:puesto", "d:bebidas", "d:banos", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: false,
      loud: true,
      news: "Quita ruido, pero deja por dónde pasar.",
      start: (S) => {
        avenue(S, 14, 10, 1);
        lane(S, 0, 13, 5);
        for (let r = 1; r < 5; r++) for (const c of [0, 5]) S.paths[cell(c, r)] = "arena";
        for (let r = 1; r < 5; r++) S.paths[cell(11, r)] = "arena";
        for (let r = 6; r < 10; r++) S.paths[cell(5, r)] = "arena";
        pen(S, 1, 1, 1, 4, 4, sided("pasto", "tierra", 0.5));
        pen(S, 2, 8, 1, 3, 4, sided("tierra", "pasto", 0.67));
        pen(S, 3, 1, 6, 4, 4, sided("pasto", "roca", 0.75));
        herd(S, "okapi", 2, 1);
        herd(S, "pangolin", 2, 2);
        herd(S, "lince", 2, 3);
        care(S, 1, 1, 4, 4, ["agua", "comida"]);
        care(S, 8, 1, 3, 4, ["agua", "comida"]);
        care(S, 1, 6, 4, 4, ["agua", "comida"]);
        garden(S, [["arbol", 2, 2], ["arbusto", 3, 3], ["arbusto", 9, 2], ["arbusto", 2, 8], ["arbol", 3, 7], ["arbol", 2, 7], ["arbol", 3, 2], ["puesto", 12, 2], ["bebidas", 0, 7], ["banos", 2, 0], ["puesto", 9, 0], ["banco", 12, 4]]);
      },
      goals: [
        wellGoal(6, game, 9),
        { asks: "people", t: "75% de visitantes contentos", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
        crowdGoal(40, game),
      ],
      steps: [
        { t: "Toca un corral: los lados con ruido se pintan de rojo. Aquí se gana con <b>Quitar</b>.", tool: "borrar", done: () => false },
        { t: "La gente también extraña lo que quitas: pon un puesto lejos de los corrales.", done: () => false },
      ],
    },
    {
      key: "elrefugio",
      rev: 2,
      name: "La nueva vida",
      boss: true,
      finale: "caballos",
      upkeep: 0.4,
      starGate: 10,
      hard: true,
      release: ["okapi", "pangolin", "lince"],
      W: 16,
      H: 11,
      land: { mw: 24, mh: 17 },
      outerPath: "arena",
      money: 14000,
      wx: "sol",
      tix: true,
      events: ["escape", "escuela", "viral", "inspector", "hambre"],
      eventGap: 40,
      tools: ["recinto", "camino", "c:piedra", "c:madera", "p:pasto", "p:agua", "p:tierra", "p:roca", "h:subir", "h:bajar", "o:agua", "o:comida", "o:juguete", "a:okapi", "a:pangolin", "a:lince", "a:gorila", "a:pandarojo", "a:conejo", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:fuente", "d:banco", "d:puesto", "d:bebidas", "d:banos", "borrar"],
      edit: true,
      cast: ["okapi", "pangolin", "lince"],
      news: "Con una cría, la familia ya puede irse.",
      start: (S) => {
        avenue(S, 16, 11, 4);
        pen(S, 1, 9, 7, 4, 3, grass);
        care(S, 9, 7, 4, 3, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
      },
      goals: [
        birthGoal(["okapi", "pangolin", "lince"], game),
        crowdGoal(60, game),
        openGoal(["okapi", "pangolin", "lince"]),
      ],
      steps: [
        { t: "Tres parejas en silencio. Con nota 10 nace una cría.", done: () => false },
        { t: "Toca su corral y ábreles la puerta. Antes, que los conozca la gente.", done: () => false },
      ],
    },
    {
      key: "laszanahorias",
      rev: 2,
      after: "granapertura",
      place: "Huerta 1",
      pin: 1,
      name: "Una bolsa de alimento",
      W: 18,
      H: 11,
      money: 2600,
      wx: "sol",
      oneStand: true,
      fixed: [{ kind: "huerta", at: [[14, 0, 4, 2]] }],
      tools: ["recinto", "camino", "c:piedra", "p:pasto", "p:tierra", "o:agua", "o:comida", "o:juguete", "a:conejo", "a:burro", "a:oveja", "d:zanahorias", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      cast: ["burro", "conejo"],
      events: ["escuela", "donacion"],
      eventGap: 60,
      news: "La gente le da al corral más cerca del puesto.",
      start: (S) => {
        pen(S, 1, 4, 5, 4, 4, sided("tierra", "pasto", 0.5));
        care(S, 4, 5, 4, 4, ["agua", "comida"]);
        herd(S, "lobo", 2, 1);
        pen(S, 2, 10, 5, 4, 3, grass);
        care(S, 10, 5, 4, 3, ["agua", "comida"]);
        herd(S, "oveja", 3, 2);
        pen(S, 3, 0, 0, 4, 4, sided("pasto", "tierra", 0.5));
        care(S, 0, 0, 4, 4, ["agua", "comida"]);
        herd(S, "burro", 2, 3);
        avenue(S, 18, 11, 4);
        lane(S, 0, 14, 4);
        garden(S, [["zanahorias", 10, 8]]);
      },
      goals: [
        feedKindGoal("burro", 6),
        happyGoal("4 conejos felices", { conejo: 4 }, game),
        handGoal(3),
      ],
      steps: [],
    },
    {
      key: "losquepasean",
      rev: 2,
      after: "laszanahorias",
      place: "Huerta 2",
      pin: 2,
      name: "Salir a pasear",
      W: 14,
      H: 11,
      money: 2400,
      wx: "sol",
      fixed: [{ kind: "huerta", at: [[0, 0, 4, 3]] }],
      tools: ["recinto", "camino", "c:piedra", "p:pasto", "p:tierra", "o:agua", "o:comida", "o:juguete", "a:gallina", "a:conejo", "a:oveja", "d:zanahorias", "d:arbol", "d:arbusto", "d:flores", "d:banco", "d:fuente", "borrar"],
      edit: true,
      cast: ["gallina", "conejo"],
      events: ["escuela", "donacion"],
      eventGap: 60,
      news: "Salen hasta 3 de cada especie, si están felices.",
      start: (S) => {
        pen(S, 1, 8, 6, 4, 3, sided("tierra", "pasto", 0.34));
        care(S, 8, 6, 4, 3, ["agua", "comida"]);
        herd(S, "gallina", 3, 1);
        avenue(S, 14, 11, 5);
        lane(S, 3, 11, 5);
      },
      goals: [
        orchardGoal(game),
        strollingGoal(4, game),
        paradeGoal(3, game),
      ],
      steps: [],
    },
  ]));
  for (const level of levels) level.stages = stagesOf(level, game);
  return levels;
}
