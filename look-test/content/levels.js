import { strings } from "./strings.js";
import { stagesOf } from "./stages.js";
import { photoGoal, comfyGoal, cozyGoal, feedingGoal, handGoal, strollingGoal, lookedAtGoal, shelterGoal, sheltered } from "./goals.js";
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

function care(S, c0, r0, w, h, items) {
  const spots = [[c0, r0], [c0 + w - 1, r0 + h - 1], [c0 + w - 1, r0], [c0, r0 + h - 1]];
  items.forEach((t, i) => S.objs.push({ t, c: spots[i][0], r: spots[i][1] }));
}

const garden = (S, items) => {
  S.deco ??= [];
  for (const [t, c, r] of items) S.deco.push({ t, c, r });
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

function wellGoal(n, game, min = 7) {
  const count = () => game.groupsCache.filter((g) => g.mood === "feliz" && g.score >= min).reduce((t, g) => t + g.cnt, 0);
  return { asks: "well", n, min, t: n + " animales con nota " + min + " o más", ok: () => count() >= n, prog: () => Math.min(n, count()) + "/" + n };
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
  return { asks: "light", t: share + "% del camino iluminado", ok: () => lit() >= share, prog: () => lit() + "%/" + share + "%" };
}

function speciesGoal(n, game) {
  const count = (S) => [...new Set(S.anims.map((a) => a.sp))].filter((sp) => game.happy(S, sp) >= 1).length;
  return { asks: "species", n, t: n + " especies felices", ok: (S) => count(S) >= n, prog: (S) => Math.min(n, count(S)) + "/" + n };
}

const guidedUntil = (count, list) => list.map((level, i) => (i < count ? level : { ...level, hints: level.steps, steps: [] }));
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

const PEN_STEP = "Toca su burbuja para ver qué les falta.";

const ISLANDERS = ["a:cocodrilo", "a:tortuga", "a:komodo", "a:avestruz", "a:flamenco", "a:pinguino", "a:pony", "a:llama", "a:canguro", "a:lemur", "a:mapache", "a:nessie", "a:pandarojo", "a:koala", "a:gallina", "a:conejo", "a:puma", "a:suricata", "a:hormiguero", "a:puercoespin", "a:pavoreal", "a:lobomarino", "a:ibice", "a:irbis", "a:okapi", "a:pangolin", "a:lince"];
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
      rev: 7,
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
        { t: "Arrastra: hay dos corrales.", point: "pan", hold: 12000, done: (S) => !!(S.did?.pan || S.did?.zoom) },
        { t: "Quieren entrar: un camino.", tool: "camino", legs: [[[5, 7], [5, 5]]], keep: true, done: (S) => game.reachEnc(S) >= 1 },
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
      rev: 2,
      fixed: [
        { kind: "laguna", at: [[1, 2, 2, 2]] },
      ],
      name: "El pozo",
      W: 12,
      H: 9,
      money: 1150,
      wx: "calor",
      tools: ["recinto", "camino", "p:arena", "p:roca", "o:agua", "o:comida", "a:camello", "d:arbusto", "d:piedra", "d:arbol", "borrar"],
      edit: true,
      limits: { agua: 1, laguna: 0 },
      events: ["hambre", "donacion"],
      eventGap: 75,
      news: "Un bebedero, y un pozo que no se seca.",
      start: (S) => {
        pen(S, 1, 7, 1, 5, 3, sided("arena", "roca", 0.6));
        care(S, 7, 1, 5, 3, ["agua", "comida"]);
        herd(S, "camello", 2, 1);
        avenue(S, 12, 9, 4);
        lane(S, 7, 11, 4);
      },
      goals: [
        happyGoal("3 camellos felices", { camello: 3 }, game),
        budgetGoal(1150),
        photoGoal("camello"),
      ],
      steps: [
        { t: "Dos camellos ya tienen agua y comida. Trae el <b>tercero</b>.", tool: "a:camello", done: (S) => game.count(S, "camello") >= 3 },
        {
          t: `Quieren más espacio: ${tilesFor(goodAreaM2("camello", 3))} casillas. Agranda su corral, o dibuja otro <b>junto al pozo</b>.`,
          done: (S) => S.encs.some((e) => e.w * e.h >= tilesFor(goodAreaM2("camello", 3))),
        },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "cabrasalsol",
      rev: 1,
      fixed: [
        { kind: "risco", at: [[0, 0, 3, 1], [0, -2, 4, 2], [-2, -2, 2, 4]] },
      ],
      scene: ["cabra", "camello", "sombra"],
      name: "Cabras al sol",
      W: 12,
      H: 9,
      money: 1300,
      wx: "calor",
      tools: ["recinto", "p:roca", "p:pasto", "p:arena", "o:agua", "o:comida", "o:sombra", "a:cabra", "d:arbusto", "d:piedra", "d:flores", "d:banco", "d:arbol", "borrar"],
      edit: true,
      limits: { agua: 2, laguna: 0 },
      events: ["hambre", "escuela"],
      eventGap: 70,
      news: "Quieren sombra y roca. Queda un bebedero.",
      start: (S) => {
        pen(S, 1, 3, 0, 9, 7, sided("arena", "roca", 0.7));
        care(S, 3, 0, 9, 7, ["agua", "comida"]);
        garden(S, [["arbol", 10, 1], ["arbusto", 4, 5]]);
        herd(S, "camello", 3, 1);
        avenue(S, 12, 9, 7);
      },
      goals: [
        happyGoal("4 cabras y 3 camellos felices", { cabra: 4, camello: 3 }, game),
        budgetGoal(1350),
        beautyGoal(30, game),
      ],
      steps: [
        {
          t: `Las cabras son de granja: no viven con los camellos. Dibújales un <b>corral aparte</b> de ${room({ cabra: 4 })}. ¿Falta sitio? Reduce el de los camellos.`,
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        {
          t: "Trae <b>4 cabras</b>. Beben la mitad que un burro: un bebedero alcanza para seis.",
          done: (S) => game.count(S, "cabra") >= 4,
        },
        { t: "Con este sol quieren <b>sombra</b>, y roca para trepar.", tool: "o:sombra", done: () => false },
      ],
    },
    {
      key: "sed",
      rev: 1,
      fixed: [
        { kind: "risco", at: [[9, 0, 5, 4], [10, -2, 6, 2], [14, 0, 2, 3]] },
      ],
      scene: ["fuente", "zorro", "cabra"],
      name: "Sed",
      W: 14,
      H: 10,
      money: 2950,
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
      news: "Dos bebederos. Junto al risco siempre hay sombra.",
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
      steps: [
        {
          t: "El pozo da para <b>dos bebederos</b>. Uno alcanza para 3 burros, 6 cabras o zorros, o 12 camellos. Piensa a quién traes.",
          done: (S) => S.encs.length > 0,
        },
        {
          t: `Los <b>zorros</b> son pequeños y viven aparte: ${room({ zorro: 2 })} les alcanzan.`,
          done: (S) => game.count(S, "zorro") >= 2,
        },
        { t: "Llega a ocho animales felices.", done: () => false },
      ],
    },
    {
      key: "eloasis",
      rev: 2,
      fixed: [
        { kind: "laguna", at: [[2, 5, 3, 4]] },
        { kind: "bosque", at: [[1, 6, 1, 1], [5, 6, 1, 1], [1, 8, 1, 1], [5, 8, 1, 1]] },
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
      limits: { agua: 0, laguna: 2 },
      events: ["hambre", "donacion", "escuela"],
      eventGap: 70,
      news: "El corral que toca la laguna ya tiene agua.",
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
      steps: [
        {
          t: "No hay bebederos. El corral que toca la <b>laguna</b> ya bebe: para los otros, dos casillas de agua.",
          done: (S) => S.encs.length > 0,
        },
        {
          t: "Camellos, cabras y zorros no conviven: son tres corrales, y los que no tocan la laguna necesitan <b>una casilla de agua</b>.",
          tool: "p:agua",
          done: (S) => Object.values(S.terr).includes("agua"),
        },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "gransequia",
      rev: 2,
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
      steps: [
        {
          t: "Nivel complejo del desierto. Los camellos ya usan un bebedero: te queda <b>uno</b>. El corral que toca la <b>laguna</b> bebe gratis.",
          done: (S) => S.encs.length > 1,
        },
        { t: "Llega a doce animales felices. El hambre y las fugas no avisan.", done: () => game.happyAll() >= 12 },
        { t: "Toca cada corral y mira qué le falta para estar mejor.", done: () => false },
      ],
    },
    {
      key: "lamanada",
      rev: 2,
      fixed: [
        { kind: "rio", at: [[-16, 6, 46, 2]] },
        { kind: "puente", at: [[6, 6, 2, 2]] },
      ],
      name: "La manada",
      W: 14,
      H: 11,
      money: 3500,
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
      steps: [
        {
          t: "Llegaste a la <b>sabana</b>. Toca la burbuja de las cebras: están solas. Viven en <b>manada</b>: trae tres más.",
          done: (S) => game.count(S, "cebra") >= 5,
        },
        { t: "Las <b>gacelas</b> pueden ir con ellas, y el espacio se suma. O hazles un corral aparte.", done: () => false },
      ],
    },
    {
      key: "cuelloslargos",
      rev: 1,
      view: 1,
      fixed: [
        { kind: "bosque", at: [[0, -1, 16, 2], [-1, 1, 5, 2], [12, 1, 5, 2], [-1, 3, 2, 3]] },
      ],
      scene: ["jirafa", "cebra", "flores"],
      name: "Cuellos largos",
      W: 16,
      H: 11,
      money: 5300,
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
        beautyGoal(55, game),
      ],
      steps: [
        {
          t: "Las tres especies comparten corral y el espacio se suma: 14, 14 y 14. <b>Agrándalo</b>, o haz otro corral.",
          done: (S) => S.encs.reduce((tiles, e) => tiles + e.w * e.h, 0) >= 42,
        },
        {
          t: "Trae <b>3 jirafas</b>. Comen hojas: un <b>árbol</b> en el corral, o el bosque al lado.",
          done: (S) => game.count(S, "jirafa") >= 3,
        },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "masterreno",
      rev: 1,
      view: 1,
      name: "Más terreno",
      hard: true,
      W: 12,
      H: 9,
      land: { mw: 20, mh: 13 },
      landGuide: true,
      outerPath: "arena",
      money: 4400,
      wx: "sol",
      events: ["escape", "lluvia", "escuela", "cria", "donacion"],
      eventGap: 65,
      tools: ["recinto", "camino", "c:piedra", "p:roca", "p:pasto", "p:tierra", "p:agua", "o:agua", "o:comida", "a:elefante", "d:arbol", "borrar"],
      edit: true,
      news: `Piden ${room({ elefante: 2 })}: compra terreno.`,
      start: (S) => {
        const pens = [
          [1, 1, 4, 3, "caballo", 2],
          [7, 1, 4, 3, "burro", 2],
          [1, 5, 4, 3, "alpaca", 2],
          [7, 5, 4, 4, "cabra", 3],
        ];
        pens.forEach(([c0, r0, w, h, sp, n], i) => {
          pen(S, i + 1, c0, r0, w, h, sp === "alpaca" || sp === "cabra" ? sided("roca", "pasto", 0.35) : grass);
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
      steps: [
        {
          mobile: `Los elefantes necesitan ${room({ elefante: 2 })} y aquí no caben. Compra dos lotes pegados en <b>Terreno</b>, o junta corrales.`,
          t: `Los elefantes necesitan ${room({ elefante: 2 })} y aquí no caben. Compra dos lotes pegados en <b>Construir</b> › <b>Terreno</b>, o une corrales.`,
          done: (S) => (S.bought || 0) >= 28 || S.encs.some((e) => e.w * e.h >= 28),
        },
        {
          t: `Dibuja un <b>corral</b> de ${room({ elefante: 2 })} y trae <b>2 elefantes</b>.`,
          done: (S) => game.count(S, "elefante") >= 2,
        },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "elcazador",
      rev: 3,
      fixed: [{ kind: "laguna", at: [[14, 5, 5, 5]] }],
      scene: ["leon", "cebra"],
      name: "El cazador",
      W: 16,
      H: 11,
      money: 3000,
      wx: "sol",
      events: ["escape", "lluvia", "escuela", "cria", "donacion"],
      eventGap: 65,
      tools: ["recinto", "p:roca", "p:pasto", "p:arena", "p:tierra", "o:agua", "o:comida", "a:leon", "a:cebra", "d:arbol", "d:arbusto", "borrar"],
      edit: true,
      news: `Cazan: ${room({ leon: 2 })}, aparte de las cebras.`,
      start: (S) => {
        pen(S, 1, 5, 2, 6, 4, sided("arena", "pasto", 0.5));
        care(S, 5, 2, 6, 4, ["agua", "comida"]);
        herd(S, "cebra", 3, 1);
        pen(S, 2, 10, 6, 4, 4, grass);
        garden(S, [["arbol", 2, 2], ["arbol", 13, 3], ["arbol", 3, 7]]);
        avenue(S, 16, 11, 6);
        lane(S, 9, 9, 8);
      },
      goals: [
        happyGoal("2 leones felices, sin asustar a las cebras", { leon: 2, cebra: 3 }, game),
        budgetGoal(3000),
        crowdGoal(40, game),
      ],
      steps: [
        {
          t: `Los leones cazan: no viven con las cebras. Dibuja un corral aparte de al menos ${room({ leon: 2 })}.`,
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        { t: "Trae <b>2 leones</b> a ese corral.", done: (S) => game.count(S, "leon") >= 2 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "reydelasabana",
      rev: 3,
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
      news: "Los leones se escapan.",
      start: (S) => {
        pen(S, 1, 1, 0, 7, 5, sided("pasto", "arena", 0.7));
        care(S, 1, 0, 7, 5, ["agua", "comida"]);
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
        feedingGoal(25),
        crowdGoal(70, game),
      ],
      steps: [
        {
          t: "Nivel complejo de la sabana: cebras y leones ya están. Trae dos especies más hasta tener doce animales felices.",
          done: () => game.spHappy() >= 4,
        },
        { t: "Si un león se escapa, atrápalo rápido: las cebras se asustan.", done: () => game.happyAll() >= 12 },
        { t: "Toca cada corral y mira qué le falta para estar mejor.", done: () => false },
      ],
    },
    {
      key: "elrio",
      name: "Hipopótamos",
      W: 14,
      H: 10,
      money: 2400,
      wx: "calor",
      events: ["lluvia", "escuela", "cria"],
      eventGap: 60,
      tools: ["recinto", "p:pasto", "p:agua", "p:tierra", "o:comida", "o:sombra", "a:hipopotamo", "d:arbol", "d:arbusto", "d:flores", "d:banco", "d:fuente", "borrar"],
      edit: true,
      news: `${room({ hipopotamo: 2 })}, mucha agua y sombra.`,
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        happyGoal("2 hipopótamos felices", { hipopotamo: 2 }, game),
        budgetGoal(2600),
        beautyGoal(55, game),
      ],
      steps: [
        {
          t: `Los hipopótamos quieren un río: dibuja un corral de al menos ${room({ hipopotamo: 2 })} y pinta mucha <b>agua</b> dentro.`,
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        { t: "Trae <b>2 hipopótamos</b> y dales sombra: hace calor.", done: (S) => game.count(S, "hipopotamo") >= 2 },
        { t: "Decora alrededor para que el zoo quede bonito.", done: () => false },
      ],
    },
    {
      key: "temporadadelluvias",
      name: "Temporada de lluvias",
      W: 16,
      H: 11,
      money: 1500,
      wx: "sol",
      tools: ["camino", "c:piedra", "c:ladrillo", "c:madera", "d:puesto", "d:bebidas", "d:banos", "d:banco", "d:farol", "d:flores", "d:arbol", "d:fuente", "borrar"],
      edit: true,
      events: ["lluvia", "escuela"],
      eventGap: 35,
      news: "Con lluvia viene la mitad de la gente.",
      start: (S) => {
        pen(S, 1, 3, 1, 4, 4, sided("agua", "pasto", 0.5));
        care(S, 3, 1, 4, 4, ["comida"]);
        herd(S, "hipopotamo", 2, 1);
        pen(S, 2, 9, 1, 4, 4, grass);
        care(S, 9, 1, 4, 4, ["agua", "comida"]);
        herd(S, "ciervo", 2, 2);
        pen(S, 3, 3, 6, 4, 4, sided("pasto", "tierra", 0.6));
        care(S, 3, 6, 4, 4, ["agua", "comida"]);
        herd(S, "burro", 2, 3);
        avenue(S, 16, 11, 1);
      },
      goals: [
        crowdGoal(38, game),
        beautyGoal(60, game),
        {
          asks: "service",
          svc: ["comida", "bebida", "bano"],
          t: "Comida, bebidas y baños",
          ok: () => game.svcHave("comida") && game.svcHave("bebida") && game.svcHave("bano"),
        },
      ],
      steps: [
        {
          t: "En el río llueve seguido, y con lluvia viene la mitad de la gente. Para que vengan igual: servicios, caminos bonitos y decoración.",
          done: (S) => (S.deco || []).some((d) => game.DECO[d.t].svc),
        },
        { t: "Toca la <b>belleza</b> arriba para ver qué falta.", done: () => false },
      ],
    },
    {
      key: "eloso",
      rev: 1,
      name: "El oso",
      W: 16,
      H: 11,
      money: 2100,
      wx: "sol",
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:agua", "p:tierra", "o:agua", "o:comida", "a:oso", "d:pino", "d:arbol", "d:arbusto", "d:piedra", "borrar"],
      edit: true,
      events: ["lluvia", "escuela", "cria"],
      eventGap: 60,
      news: `Vive solo: ${room({ oso: 1 })}, pasto, roca y agua.`,
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("Un oso feliz", { oso: 1 }, game),
        budgetGoal(2000),
        photoGoal("oso"),
      ],
      steps: [
        {
          t: `El oso es grande y caro: un error cuesta mucho. Necesita <b>${room({ oso: 1 })}</b> para él solo. Dibuja el corral antes de traerlo.`,
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        { t: "Trae el <b>oso</b>. Le gusta nadar: un poco de agua lo pone contento.", done: (S) => game.count(S, "oso") >= 1 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "eltigre",
      rev: 2,
      fixed: [
        { kind: "rio", at: [[3, -14, 2, 38]] },
        { kind: "puente", at: [[3, 5, 2, 1]] },
        { kind: "bosque", at: [[5, 0, 1, 4]] },
      ],
      name: "El tigre",
      W: 14,
      H: 10,
      money: 1600,
      wx: "sol",
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "o:agua", "o:comida", "a:tigre", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      events: ["escape", "lluvia", "cria"],
      eventGap: 45,
      news: "Junto al río no hace falta bebedero.",
      start: (S) => {
        lane(S, 3, 5, 5);
        avenue(S, 14, 10, 5);
      },
      goals: [
        happyGoal("Un tigre feliz", { tigre: 1 }, game),
        budgetGoal(1750),
        beautyGoal(45, game),
      ],
      steps: [
        {
          t: `El tigre vive solo: corral de ${room({ tigre: 1 })} con algo de <b>agua</b> para nadar.`,
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        { t: "Trae el <b>tigre</b>.", done: (S) => game.count(S, "tigre") >= 1 },
        { t: "Si se escapa, toca el aviso y atrápalo antes de que asuste a la gente.", done: () => false },
      ],
    },
    {
      key: "granrio",
      rev: 1,
      name: "El gran río",
      boss: true,
      starGate: 10,
      hard: true,
      W: 18,
      H: 12,
      money: 6500,
      wx: "sol",
      tools: [
        "recinto",
        "camino",
        "c:piedra",
        "p:pasto",
        "p:agua",
        "p:tierra",
        "p:roca",
        "o:agua",
        "o:comida",
        "a:hipopotamo",
        "a:oso",
        "a:tigre",
        "a:elefante",
        "d:puesto",
        "d:bebidas",
        "d:banos",
        "d:arbol",
        "d:pino",
        "d:arbusto",
        "d:flores",
        "d:banco",
        "borrar",
      ],
      edit: true,
      events: ["lluvia", "escape", "hambre", "inspector"],
      eventGap: 40,
      news: "Un corral por especie y el dinero justo.",
      start: (S) => {
        pen(S, 1, 4, 1, 4, 4, sided("agua", "pasto", 0.5));
        care(S, 4, 1, 4, 4, ["comida"]);
        herd(S, "hipopotamo", 2, 1);
        avenue(S, 18, 12, 1);
      },
      goals: [
        happyGoal("2 hipopótamos, un oso, un tigre y 2 elefantes felices", { hipopotamo: 2, oso: 1, tigre: 1, elefante: 2 }, game),
        feedingGoal(15),
        crowdGoal(34, game),
      ],
      steps: [
        {
          t: "Nivel complejo del río: un oso, un tigre y dos elefantes, cada uno en su corral. Cuenta las casillas antes de dibujar: no sobra espacio ni dinero.",
          done: (S) => S.encs.length > 1,
        },
        { t: "Cuando estén todos, mejora los corrales y agrega belleza para que venga más gente.", done: () => false },
      ],
    },
    {
      key: "losbabuinos",
      name: "Los babuinos",
      W: 14,
      H: 10,
      money: 2200,
      wx: "sol",
      events: ["escape", "viral", "influencer", "cria"],
      eventGap: 60,
      tools: ["recinto", "p:pasto", "p:roca", "p:arena", "o:agua", "o:comida", "o:juguete", "a:mono", "d:arbol", "d:piedra", "d:flores", "borrar"],
      edit: true,
      news: "Corral propio con roca, arena y un juguete.",
      start: (S) => {
        avenue(S, 14, 10, 1);
        pen(S, 1, 3, 1, 3, 3, grass);
        care(S, 3, 1, 3, 3, ["agua", "comida"]);
        herd(S, "oveja", 2, 1);
      },
      goals: [
        happyGoal("4 babuinos felices", { mono: 4 }, game),
        budgetGoal(2150),
        beautyGoal(45, game),
      ],
      steps: [
        {
          t: "Los babuinos no conviven con nadie: dibújales un corral propio. El más pequeño alcanza.",
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        {
          t: "Trae <b>4 babuinos</b>. Quieren rocas, arena y un <b>juguete</b>.",
          done: (S) => game.count(S, "mono") >= 4,
        },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "elrinoceronte",
      rev: 1,
      name: "El rinoceronte",
      W: 14,
      H: 10,
      money: 2000,
      wx: "sol",
      tools: ["recinto", "camino", "p:tierra", "p:pasto", "p:agua", "o:agua", "o:comida", "a:rinoceronte", "d:arbol", "d:arbusto", "d:piedra", "borrar"],
      edit: true,
      events: ["escape", "viral", "influencer", "cria"],
      eventGap: 60,
      news: `${room({ rinoceronte: 1 })} y mucha tierra.`,
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        happyGoal("Un rinoceronte feliz", { rinoceronte: 1 }, game),
        budgetGoal(2000),
        feedingGoal(6),
      ],
      steps: [
        {
          t: `El rinoceronte necesita <b>${room({ rinoceronte: 1 })}</b> y mucha <b>tierra</b>. Cuesta mucho: planea el corral antes de comprar.`,
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        { t: "Trae el <b>rinoceronte</b>.", done: (S) => game.count(S, "rinoceronte") >= 1 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "loquedicelagente",
      name: "Lo que dice la gente",
      W: 14,
      H: 10,
      money: 1400,
      wx: "sol",
      events: ["escape", "viral", "influencer", "inspector", "cria"],
      eventGap: 60,
      tix: true,
      tools: ["camino", "c:piedra", "c:ladrillo", "d:puesto", "d:bebidas", "d:banos", "d:banco", "d:farol", "d:flores", "d:arbol", "d:fuente", "borrar"],
      edit: true,
      cast: ["oveja", "caballo", "cabra"],
      news: "La gente paga entrada, y opina.",
      start: (S) => {
        pen(S, 1, 2, 1, 4, 3, grass);
        pen(S, 2, 8, 1, 3, 3, grass);
        pen(S, 3, 3, 5, 3, 3, sided("roca", "pasto", 0.4));
        care(S, 2, 1, 4, 3, ["agua", "comida"]);
        care(S, 8, 1, 3, 3, ["agua", "comida", "comida"]);
        care(S, 3, 5, 3, 3, ["agua", "comida", "comida"]);
        herd(S, "caballo", 2, 1);
        herd(S, "oveja", 3, 2);
        herd(S, "cabra", 3, 3);
        avenue(S, 14, 10, 1);
      },
      goals: [
        { asks: "people", t: "70% de visitantes contentos", ok: () => game.satCache >= 70, prog: () => game.satCache + "%/70%" },
        salesGoal(8, 20),
        crowdGoal(52, game),
      ],
      steps: [
        {
          t: "Desde ahora la gente paga entrada. Toca <b>Zoo</b> y <b>Visitantes</b>, y mira qué dice.",
          done: (S) => !!S.sawPeople,
        },
        { t: "Resuelve lo que más se repite en las quejas.", done: () => game.satCache >= 70 },
        { t: "Toca tu dinero, arriba, y prueba subir la entrada.", done: () => false },
      ],
    },
    {
      key: "elciervoreal",
      name: "El ciervo real",
      W: 14,
      H: 10,
      money: 2200,
      wx: "sol",
      tix: true,
      tools: ["recinto", "camino", "c:piedra", "p:roca", "p:pasto", "o:agua", "o:comida", "o:juguete", "a:real", "d:arbol", "d:pino", "d:arbusto", "d:flores", "d:banco", "d:farol", "d:fuente", "borrar"],
      edit: true,
      events: ["escape", "viral", "influencer", "inspector"],
      eventGap: 60,
      news: `${room({ real: 1 })} para él solo y belleza 70.`,
      start: (S) => {
        pen(S, 1, 2, 1, 4, 3, grass);
        care(S, 2, 1, 4, 3, ["agua", "comida"]);
        herd(S, "ciervo", 2, 1);
        pen(S, 2, 8, 1, 4, 3, sided("roca", "pasto", 0.4));
        care(S, 8, 1, 4, 3, ["agua", "comida"]);
        herd(S, "alpaca", 3, 2);
        avenue(S, 14, 10, 1);
        S.gift = "real";
      },
      goals: [
        happyGoal("El ciervo real feliz", { real: 1 }, game),
        beautyGoal(70, game),
        photoGoal("real"),
      ],
      steps: [
        {
          t: `El <b>ciervo real</b> está esperando. Vive solo y quiere ${room({ real: 1 })} de pasto: toca <b>Ubicar</b> y hazle un corral nuevo.`,
          done: (S) => S.anims.some((a) => a.sp === "real"),
        },
        { t: "Es exigente: sube la <b>belleza</b> del zoo.", done: () => game.belCache >= 70 },
        { t: "Toca cada corral y mira qué le falta para estar mejor.", done: () => false },
      ],
    },
    {
      key: "elpanda",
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
      tools: ALL.filter((k) => k !== "a:real" && mainland(k)),
      edit: true,
      cast: ["panda", "elefante", "leon"],
      news: "Un corral grande cuesta más por segundo.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        comfyGoal("Panda con nota 10: pasto, 12 casillas y 4 árboles", ["panda"], 1, game, 10),
        { asks: "happy", n: 20, t: "20 animales felices", ok: () => game.happyAll() >= 20, prog: () => Math.min(20, game.happyAll()) + "/20" },
        crowdGoal(130, game),
      ],
      steps: [
        {
          t: "Nivel complejo: el panda es tímido, caro y quiere árboles cerca. Planea antes de gastar, y haz un zoo grande alrededor.",
          done: (S) => S.encs.length > 0,
        },
        { t: "Llega a veinte animales felices: ya puede pasar de todo.", done: () => false },
      ],
    },
    {
      key: "loscarpinchos",
      name: "Los capibaras",
      W: 14,
      H: 10,
      money: 1600,
      wx: "sol",
      events: ["lluvia", "escuela", "cria"],
      eventGap: 60,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "o:comida", "a:carpincho", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Viven en grupo y en el agua.",
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        happyGoal("4 capibaras felices", { carpincho: 4 }, game),
        budgetGoal(1800),
        beautyGoal(40, game),
      ],
      steps: [
        { t: "Dibuja un corral y pinta una <b>laguna</b> dentro: ahí beben y nadan.", tool: "recinto", done: (S) => S.encs.length > 0 },
        { t: "Trae <b>4 capibaras</b>.", done: (S) => game.count(S, "carpincho") >= 4 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "patasenelagua",
      rev: 1,
      name: "Patas en el agua",
      W: 14,
      H: 10,
      money: 2600,
      wx: "sol",
      events: ["lluvia", "escuela", "cria"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "o:comida", "a:carpincho", "a:ciervopantano", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Puede vivir con los capibaras, si caben.",
      start: (S) => {
        avenue(S, 14, 10, 1);
        pen(S, 1, 2, 1, 4, 4, sided("agua", "pasto", 0.4));
        care(S, 2, 1, 4, 4, ["comida"]);
        herd(S, "carpincho", 3, 1);
      },
      goals: [
        happyGoal("3 ciervos de los pantanos felices", { ciervopantano: 3 }, game),
        shelterGoal("ciervopantano"),
        crowdGoal(32, game),
      ],
      steps: [
        { t: "Los ciervos de los pantanos necesitan un corral con <b>agua</b> y pasto. Pueden vivir con los capibaras si el corral alcanza.", done: (S) => game.count(S, "ciervopantano") >= 1 },
        { t: "Trae <b>3</b> y dales espacio, agua y pasto para que estén cómodos.", done: () => false },
      ],
    },
    {
      key: "eltapir",
      name: "El tapir",
      W: 14,
      H: 10,
      money: 1500,
      wx: "sol",
      events: ["lluvia", "escuela", "escape"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "o:comida", "a:tapir", "d:arbol", "d:arbusto", "d:pino", "d:flores", "borrar"],
      edit: true,
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        comfyGoal("Tapir con nota 10: 17 casillas, agua, tierra y 2 árboles", ["tapir"], 1, game, 10),
        budgetGoal(1450),
        photoGoal("tapir"),
      ],
      steps: [
        { t: "El tapir vive solo. Hazle un corral con <b>agua</b>, <b>tierra</b> y algún <b>árbol</b>.", tool: "recinto", done: (S) => S.encs.length > 0 },
        { t: "Mira su ficha: la nota dice qué le falta.", done: () => false },
      ],
    },
    {
      key: "losquenosemojan",
      rev: 1,
      name: "Los que no se mojan",
      W: 14,
      H: 10,
      money: 1700,
      wx: "sol",
      events: ["lluvia", "escuela", "cria", "inspector"],
      eventGap: 50,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:roca", "p:tierra", "o:agua", "o:comida", "a:cabra", "a:carpincho", "d:arbol", "d:arbusto", "d:piedra", "borrar"],
      edit: true,
      limits: { agua: 2, laguna: 1 },
      news: "Cabras en roca; capibaras, en el agua.",
      start: (S) => {
        avenue(S, 14, 10, 1);
        pen(S, 1, 2, 1, 4, 4, sided("agua", "pasto", 0.5));
        care(S, 2, 1, 4, 4, ["comida"]);
        herd(S, "carpincho", 4, 1);
      },
      goals: [
        happyGoal("4 cabras y 4 capibaras felices", { cabra: 4, carpincho: 4 }, game),
        feedingGoal(10),
        beautyGoal(50, game),
      ],
      steps: [
        { t: "Las cabras no pueden vivir en el agua: hazles uno aparte, con <b>roca</b>. Tienes pocos bebederos.", done: (S) => game.count(S, "cabra") >= 1 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "elgranestero",
      rev: 1,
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
      events: ["lluvia", "escuela", "cria", "escape", "inspector"],
      eventGap: 45,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "p:roca", "o:agua", "o:comida", "o:juguete", "a:carpincho", "a:ciervopantano", "a:tapir", "a:hipopotamo", "d:arbol", "d:arbusto", "d:pino", "d:flores", "d:banco", "d:farol", "d:puesto", "d:bebidas", "d:banos", "borrar"],
      edit: true,
      news: "Cuatro especies de agua en poco espacio.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("4 capibaras, 3 ciervos, un tapir y 2 hipopótamos felices", { carpincho: 4, ciervopantano: 3, tapir: 1, hipopotamo: 2 }, game),
        feedingGoal(20),
        crowdGoal(62, game),
      ],
      steps: [
        { t: "Nivel complejo del pantano: cuatro especies que viven en el agua. Planea dónde va cada laguna antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Toca cada corral y mira qué le falta para estar mejor.", done: () => false },
      ],
    },
    {
      key: "losrenos",
      name: "Los renos",
      W: 14,
      H: 10,
      money: 2600,
      wx: "sol",
      events: ["escuela", "cria", "viral"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:tierra", "o:agua", "o:comida", "a:reno", "d:pino", "d:piedra", "d:arbusto", "d:banco", "borrar"],
      edit: true,
      news: "Quieren pasto y roca.",
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        happyGoal("4 renos felices", { reno: 4 }, game),
        budgetGoal(2850),
        beautyGoal(45, game),
      ],
      steps: [
        { t: "Dibuja un corral con <b>pasto</b> y <b>roca</b> y trae <b>4 renos</b>.", tool: "recinto", done: (S) => game.count(S, "reno") >= 4 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "lamanadaylobos",
      rev: 1,
      name: "La manada y los lobos",
      W: 16,
      H: 11,
      money: 2000,
      wx: "sol",
      events: ["escuela", "cria", "escape", "viral"],
      eventGap: 50,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:tierra", "o:agua", "o:comida", "a:reno", "a:lobo", "d:pino", "d:piedra", "d:arbusto", "borrar"],
      edit: true,
      news: "Si un reno ve un lobo de cerca, se asusta.",
      start: (S) => {
        avenue(S, 16, 11, 1);
        pen(S, 1, 2, 1, 5, 4, sided("pasto", "roca", 0.6));
        care(S, 2, 1, 5, 4, ["agua", "comida", "comida"]);
        herd(S, "reno", 4, 1);
      },
      goals: [
        happyGoal("2 lobos felices, sin asustar a los renos", { lobo: 2, reno: 4 }, game),
        feedingGoal(8),
        crowdGoal(30, game),
      ],
      steps: [
        { t: "Haz un corral aparte para los <b>lobos</b>: cazan renos.", done: (S) => game.count(S, "lobo") >= 1 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "elosopolar",
      name: "El oso polar",
      W: 16,
      H: 11,
      money: 3600,
      wx: "sol",
      events: ["escuela", "viral", "influencer"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:agua", "p:roca", "p:pasto", "o:agua", "o:comida", "a:osopolar", "d:pino", "d:piedra", "d:banco", "d:farol", "borrar"],
      edit: true,
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        comfyGoal("Oso polar con nota 10: 30 casillas, agua y roca", ["osopolar"], 1, game, 10),
        budgetGoal(3400),
        photoGoal("osopolar"),
      ],
      steps: [
        { t: "Es caro y grande: planea un corral con <b>agua</b> y <b>roca</b> antes de traerlo.", tool: "recinto", done: (S) => S.encs.length > 0 },
        { t: "Mira su ficha: la nota dice qué le falta.", done: () => false },
      ],
    },
    {
      key: "oladecalor",
      rev: 1,
      name: "Ola de calor",
      W: 16,
      H: 11,
      money: 1800,
      wx: "calor",
      events: ["calor", "escuela", "cria", "inspector"],
      eventGap: 45,
      tools: ["recinto", "camino", "p:agua", "p:roca", "p:pasto", "o:agua", "o:comida", "o:sombra", "a:reno", "a:osopolar", "d:pino", "d:arbol", "d:piedra", "d:fuente", "borrar"],
      edit: true,
      news: "Con calor quieren sombra y agua.",
      start: (S) => {
        avenue(S, 16, 11, 1);
        pen(S, 1, 2, 1, 5, 4, sided("pasto", "roca", 0.6));
        care(S, 2, 1, 5, 4, ["agua", "comida", "comida"]);
        herd(S, "reno", 4, 1);
        pen(S, 2, 9, 1, 6, 5, sided("agua", "roca", 0.4));
        care(S, 9, 1, 6, 5, ["comida"]);
        herd(S, "osopolar", 1, 2);
      },
      goals: [
        happyGoal("4 renos y un oso polar felices con calor", { reno: 4, osopolar: 1 }, game),
        handGoal(1),
        budgetGoal(700),
      ],
      steps: [
        { t: "Con calor, los animales del frío necesitan <b>sombra</b> y agua. Mira cada corral.", done: () => false },
      ],
    },
    {
      key: "laexpedicion",
      rev: 1,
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
      events: ["escuela", "cria", "escape", "viral", "inspector", "calor"],
      eventGap: 40,
      tools: ["recinto", "camino", "p:agua", "p:roca", "p:pasto", "p:tierra", "o:agua", "o:comida", "o:sombra", "a:reno", "a:osopolar", "a:lobo", "a:bisonte", "d:pino", "d:arbol", "d:piedra", "d:banco", "d:farol", "d:fuente", "d:puesto", "d:bebidas", "d:banos", "borrar"],
      edit: true,
      news: "Los lobos, aparte de renos y bisontes.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("Un oso polar, 4 renos, 2 lobos y 3 bisontes felices", { osopolar: 1, reno: 4, lobo: 2, bisonte: 3 }, game),
        feedingGoal(15),
        crowdGoal(66, game),
      ],
      steps: [
        { t: "Nivel complejo del polo: los lobos aparte de renos y bisontes, el oso con su laguna. Planea antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Llega a quince animales felices.", done: () => false },
      ],
    },
    {
      key: "eljaguar",
      name: "El jaguar",
      W: 14,
      H: 10,
      money: 2000,
      wx: "calor",
      events: ["escape", "escuela", "viral"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "o:agua", "o:comida", "o:sombra", "a:jaguar", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Vive solo, con agua para nadar y sombra.",
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        happyGoal("Un jaguar feliz", { jaguar: 1 }, game),
        budgetGoal(1850),
        beautyGoal(50, game),
      ],
      steps: [
        { t: "Un corral para él solo, con <b>agua</b> para nadar y <b>sombra</b>: en la selva hace calor.", tool: "recinto", done: (S) => S.encs.length > 0 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "losgorilas",
      name: "Los gorilas",
      W: 14,
      H: 10,
      money: 5300,
      wx: "calor",
      events: ["escape", "escuela", "viral", "influencer"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:tierra", "o:agua", "o:comida", "o:sombra", "o:juguete", "a:gorila", "d:arbol", "d:arbusto", "d:flores", "borrar"],
      edit: true,
      news: "Quieren árboles y un juguete.",
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        happyGoal("3 gorilas felices", { gorila: 3 }, game),
        budgetGoal(5750),
        photoGoal("gorila"),
      ],
      steps: [
        { t: "Corral propio con <b>árboles</b> y un <b>juguete</b>. Trae <b>3 gorilas</b>.", tool: "recinto", done: (S) => game.count(S, "gorila") >= 3 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "escapistas",
      rev: 1,
      name: "Escapistas",
      W: 16,
      H: 11,
      money: 2600,
      wx: "calor",
      events: ["escape", "escape", "escuela", "viral"],
      eventGap: 35,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:arena", "p:agua", "o:agua", "o:comida", "o:sombra", "o:juguete", "a:mono", "a:jaguar", "d:arbol", "d:arbusto", "d:piedra", "borrar"],
      edit: true,
      news: "Quien está cómodo se escapa menos.",
      start: (S) => {
        avenue(S, 16, 11, 1);
        pen(S, 1, 3, 1, 4, 4, sided("pasto", "agua", 0.7));
        care(S, 3, 1, 4, 4, ["comida", "sombra"]);
        herd(S, "jaguar", 1, 1);
      },
      goals: [
        happyGoal("5 babuinos felices", { mono: 5 }, game),
        photoGoal("mono"),
        crowdGoal(33, game),
      ],
      steps: [
        { t: "Habrá muchas fugas. Los animales cómodos se escapan menos: mejora cada corral.", done: () => false },
      ],
    },
    {
      key: "lasombradelaselva",
      name: "La sombra de la selva",
      W: 16,
      H: 11,
      money: 2600,
      wx: "calor",
      events: ["calor", "escape", "escuela", "cria"],
      eventGap: 45,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "o:agua", "o:comida", "o:sombra", "a:tigre", "a:tapir", "d:arbol", "d:arbusto", "d:flores", "d:fuente", "borrar"],
      edit: true,
      news: "El tigre caza tapires: sepáralos bien.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("Un tigre y un tapir felices", { tigre: 1, tapir: 1 }, game),
        budgetGoal(2950),
        beautyGoal(60, game),
      ],
      steps: [
        { t: "Dos corrales, uno a cada lado del camino: el tigre caza tapires.", done: (S) => S.encs.length > 1 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "corazondelaselva",
      rev: 1,
      name: "Corazón de la selva",
      boss: true,
      upkeep: 0.09,
      starGate: 10,
      hard: true,
      W: 16,
      H: 11,
      land: { mw: 24, mh: 17 },
      outerPath: "arena",
      money: 11800,
      wx: "calor",
      events: ["calor", "escape", "escuela", "cria", "viral", "inspector"],
      eventGap: 40,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "p:roca", "p:arena", "o:agua", "o:comida", "o:sombra", "o:juguete", "a:jaguar", "a:tigre", "a:gorila", "a:tapir", "a:mono", "d:arbol", "d:arbusto", "d:flores", "d:fuente", "d:banco", "d:farol", "d:puesto", "d:bebidas", "d:banos", "borrar"],
      edit: true,
      news: "Ninguna especie comparte corral.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("Un jaguar, un tigre, 3 gorilas, un tapir y 4 babuinos felices", { jaguar: 1, tigre: 1, gorila: 3, tapir: 1, mono: 4 }, game),
        feedingGoal(20),
        crowdGoal(62, game),
      ],
      steps: [
        { t: "Nivel complejo de la selva: cada especie en su corral, con sombra y agua. Planea antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Toca cada corral y mira qué le falta para estar mejor.", done: () => false },
      ],
    },
    {
      key: "todoslosmundos",
      name: "Todos los mundos",
      W: 16,
      H: 11,
      money: 5300,
      wx: "sol",
      tix: true,
      events: ["escape", "escuela", "viral", "influencer", "cria"],
      eventGap: 50,
      tools: ALL.filter((k) => k !== "a:real" && k !== "a:panda" && mainland(k)),
      edit: true,
      cast: ["carpincho", "reno", "jaguar"],
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        speciesGoal(6, game),
        budgetGoal(5000),
        beautyGoal(60, game),
      ],
      steps: [{ t: "Seis especies felices: elige las que mejor entran en el terreno.", done: () => false }],
    },
    {
      key: "laentradacara",
      name: "La entrada cara",
      W: 16,
      H: 11,
      money: 1600,
      wx: "sol",
      tix: true,
      events: ["escuela", "viral", "influencer", "inspector"],
      eventGap: 50,
      tools: ["camino", "c:piedra", "c:ladrillo", "c:madera", "d:puesto", "d:bebidas", "d:banos", "d:banco", "d:farol", "d:flores", "d:arbol", "d:fuente", "borrar"],
      edit: true,
      cast: ["reno", "carpincho", "cebra"],
      news: "Sube la entrada poco a poco.",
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
        { asks: "people", t: "80% de visitantes contentos", ok: () => game.satCache >= 80, prog: () => game.satCache + "%/80%" },
        crowdGoal(55, game),
      ],
      steps: [{ t: "Sube la entrada poco a poco y resuelve lo que más se repite en las quejas.", done: () => false }],
    },
    {
      key: "findesemanalargo",
      name: "Fin de semana largo",
      W: 16,
      H: 11,
      money: 3000,
      wx: "sol",
      tix: true,
      events: ["escuela", "escuela", "viral", "influencer", "apagon"],
      eventGap: 30,
      tools: ["recinto", "camino", "c:piedra", "c:ladrillo", "p:pasto", "p:agua", "p:roca", "o:agua", "o:comida", "a:carpincho", "a:reno", "a:cebra", "d:puesto", "d:bebidas", "d:banos", "d:banco", "d:farol", "d:flores", "d:arbol", "d:fuente", "borrar"],
      edit: true,
      cast: ["cebra", "carpincho", "reno"],
      news: "Si ves filas, pon más puestos y baños.",
      start: (S) => {
        pen(S, 1, 3, 1, 4, 4, sided("agua", "pasto", 0.4));
        care(S, 3, 1, 4, 4, ["comida", "comida"]);
        herd(S, "carpincho", 4, 1);
        pen(S, 2, 9, 1, 4, 4, grass);
        care(S, 9, 1, 4, 4, ["agua", "comida"]);
        herd(S, "cebra", 3, 2);
        avenue(S, 16, 11, 1);
      },
      goals: [
        { asks: "people", t: "75% de visitantes contentos", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
        beautyGoal(70, game),
        crowdGoal(48, game),
      ],
      steps: [{ t: "Mira qué dice la gente: si hay fila, faltan servicios.", done: () => false }],
    },
    {
      key: "lagranapertura",
      name: "La gran inauguración",
      W: 16,
      H: 11,
      land: { mw: 22, mh: 15 },
      outerPath: "arena",
      money: 9500,
      wx: "sol",
      tix: true,
      events: ["escape", "escuela", "viral", "influencer", "cria", "inspector"],
      eventGap: 45,
      tools: ALL.filter((k) => k !== "a:real" && mainland(k)),
      edit: true,
      cast: ["jirafa", "elefante", "panda"],
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        { asks: "happy", n: 20, t: "20 animales felices", ok: () => game.happyAll() >= 20, prog: () => Math.min(20, game.happyAll()) + "/20" },
        beautyGoal(85, game),
        crowdGoal(145, game),
      ],
      steps: [{ t: "Veinte animales felices y un zoo de belleza 85.", done: () => false }],
    },
    {
      key: "elzoomasgrande",
      rev: 1,
      name: "El zoo más grande",
      boss: true,
      upkeep: 0.4,
      starGate: 10,
      hard: true,
      W: 16,
      H: 11,
      land: { mw: 26, mh: 19 },
      outerPath: "arena",
      money: 13000,
      wx: "sol",
      eventGap: 35,
      tix: true,
      tools: ALL.filter((k) => k !== "a:real" && mainland(k)),
      edit: true,
      cast: ["elefante", "panda", "jaguar"],
      news: "Un corral grande cuesta más por segundo.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        speciesGoal(10, game),
        { asks: "people", t: "75% de visitantes contentos", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
        crowdGoal(190, game),
      ],
      steps: [
        { t: "Nivel complejo: diez especies felices, treinta animales y mucha gente. Planea el terreno antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Ya puede pasar de todo.", done: () => false },
      ],
    },
    {
      key: "latortugacentenaria",
      rev: 1,
      name: "Tortugas centenarias",
      W: 16,
      H: 11,
      money: 3000,
      wx: "sol",
      events: ["escuela", "viral"],
      eventGap: 60,
      tools: ["recinto", "camino", "p:pasto", "p:arena", "p:roca", "o:agua", "o:comida", "o:sombra", "a:tortuga", "d:arbol", "d:arbusto", "d:piedra", "d:banco", "borrar"],
      edit: true,
      news: "Quieren pasto, arena y espacio.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("3 tortugas gigantes felices", { tortuga: 3 }, game),
        budgetGoal(3100),
        handGoal(1),
      ],
      steps: [
        { t: "Un corral con <b>pasto</b> y algo de <b>arena</b>. Trae <b>3 tortugas</b>.", tool: "recinto", done: (S) => game.count(S, "tortuga") >= 3 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "pataslargas",
      rev: 1,
      name: "Patas largas",
      W: 16,
      H: 11,
      money: 5600,
      wx: "sol",
      events: ["escuela", "viral", "cria"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:arena", "p:agua", "o:agua", "o:comida", "a:flamenco", "a:avestruz", "a:tortuga", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Flamencos con laguna; avestruces, aparte.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("6 flamencos y 2 avestruces felices", { flamenco: 6, avestruz: 2 }, game),
        budgetGoal(6200),
        photoGoal("flamenco"),
      ],
      steps: [
        { t: "Los flamencos van en grupos de <b>6</b>, con laguna. Los avestruces, en un corral grande aparte.", done: (S) => S.encs.length > 1 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "lacolonia",
      rev: 1,
      name: "La colonia",
      W: 16,
      H: 11,
      money: 3200,
      wx: "calor",
      events: ["calor", "escuela", "viral", "cria"],
      eventGap: 45,
      tools: ["recinto", "camino", "p:agua", "p:roca", "p:arena", "o:agua", "o:comida", "o:sombra", "a:pinguino", "a:flamenco", "d:piedra", "d:arbusto", "d:fuente", "borrar"],
      edit: true,
      news: "Hace calor: agua, roca y sombra.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("4 pingüinos felices", { pinguino: 4 }, game),
        strollingGoal(2, game),
        crowdGoal(26, game),
      ],
      steps: [
        { t: "Una colonia de <b>4 pingüinos</b>: agua para nadar, rocas y sombra contra el calor.", tool: "recinto", done: (S) => game.count(S, "pinguino") >= 4 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "solyescamas",
      name: "Sol y escamas",
      W: 16,
      H: 11,
      money: 4000,
      wx: "sol",
      events: ["escape", "escuela", "viral", "inspector"],
      eventGap: 45,
      tools: ["recinto", "camino", "p:agua", "p:arena", "p:tierra", "p:pasto", "o:agua", "o:comida", "a:cocodrilo", "a:komodo", "a:tortuga", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Cazan: un corral para cada uno.",
      start: (S) => {
        avenue(S, 16, 11, 1);
        pen(S, 1, 3, 1, 4, 4, sided("pasto", "arena", 0.6));
        care(S, 3, 1, 4, 4, ["agua", "comida"]);
        herd(S, "tortuga", 2, 1);
      },
      goals: [
        happyGoal("Un cocodrilo y un dragón de Komodo felices", { cocodrilo: 1, komodo: 1 }, game),
        budgetGoal(4150),
        beautyGoal(50, game),
      ],
      steps: [
        { t: "Cada cazador en su corral, sin las tortugas: el cocodrilo con laguna, el Komodo con tierra.", done: (S) => S.encs.length > 2 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "elfaro",
      rev: 1,
      name: "El faro",
      boss: true,
      upkeep: 0.16,
      starGate: 10,
      hard: true,
      W: 16,
      H: 11,
      land: { mw: 24, mh: 17 },
      outerPath: "arena",
      money: 17500,
      wx: "calor",
      tix: true,
      events: ["calor", "escape", "escuela", "cria", "viral", "inspector"],
      eventGap: 40,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:arena", "p:roca", "p:tierra", "o:agua", "o:comida", "o:sombra", "a:tortuga", "a:flamenco", "a:avestruz", "a:pinguino", "a:cocodrilo", "a:komodo", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:fuente", "d:banco", "d:farol", "d:puesto", "d:bebidas", "d:banos", "borrar"],
      edit: true,
      news: "Seis corrales, con calor y fugas.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("3 tortugas, 6 flamencos, 2 avestruces, 4 pingüinos, un cocodrilo y un Komodo felices", { tortuga: 3, flamenco: 6, avestruz: 2, pinguino: 4, cocodrilo: 1, komodo: 1 }, game),
        feedingGoal(20),
        crowdGoal(88, game),
      ],
      steps: [
        { t: "Nivel complejo de las islas: seis corrales, agua para los que nadan y sombra para todos. Planea antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Toca cada corral y mira qué le falta para estar mejor.", done: () => false },
      ],
    },
    {
      key: "lunallena",
      name: "Luna llena",
      night: true,
      W: 16,
      H: 11,
      money: 2600,
      wx: "sol",
      events: ["escuela", "viral"],
      eventGap: 60,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "o:agua", "o:comida", "a:mapache", "d:farol", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Sin luz, la gente no camina.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("3 mapaches felices", { mapache: 3 }, game),
        lightGoal(80, game),
        photoGoal("mapache"),
      ],
      steps: [
        { t: "Está oscuro. Pon <b>faroles</b> al lado del camino, separados: cada uno ilumina 3 casillas por lado.", tool: "d:farol", done: () => game.litShare >= 0.8 },
        { t: "Los <b>mapaches</b> se despiertan de noche: árboles y un poco de agua.", done: (S) => game.count(S, "mapache") >= 3 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "elpandarojo",
      name: "El panda rojo",
      night: true,
      W: 16,
      H: 11,
      money: 3600,
      wx: "sol",
      events: ["escuela", "viral", "inspector"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:agua", "o:agua", "o:comida", "o:juguete", "a:pandarojo", "a:mapache", "d:farol", "d:faroColor", "d:arbol", "d:arbusto", "d:flores", "d:fuente", "d:banco", "borrar"],
      edit: true,
      news: "Es tímido: árbol, arbusto y un juguete.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("2 pandas rojos felices", { pandarojo: 2 }, game),
        budgetGoal(2700),
        beautyGoal(60, game),
      ],
      steps: [
        { t: "Un corral con pasto, roca, árbol y arbusto para <b>2 pandas rojos</b>.", tool: "recinto", done: (S) => game.count(S, "pandarojo") >= 2 },
        { t: "Sin luz no viene nadie: guarda dinero para los faroles.", done: () => false },
      ],
    },
    {
      key: "lasiestadelkoala",
      rev: 1,
      name: "La siesta del koala",
      night: true,
      W: 16,
      H: 11,
      money: 4300,
      wx: "sol",
      events: ["escuela", "viral", "cria", "hambre"],
      eventGap: 45,
      tools: ["recinto", "camino", "p:pasto", "p:tierra", "p:agua", "p:roca", "o:agua", "o:comida", "o:juguete", "a:koala", "a:mapache", "d:farol", "d:faroColor", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Koalas y mapaches viven aparte.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("3 koalas y 3 mapaches felices", { koala: 3, mapache: 3 }, game),
        photoGoal("koala"),
        crowdGoal(44, game),
      ],
      steps: [
        { t: "Koalas y mapaches viven aparte: un corral para cada uno, con árboles.", done: (S) => S.encs.length > 1 },
        { t: "Dales árboles, suelo y comida para que estén cómodos, y luz para que venga la gente.", done: () => false },
      ],
    },
    {
      key: "nochedefaroles",
      name: "Noche de faroles",
      night: true,
      W: 16,
      H: 11,
      money: 5200,
      wx: "sol",
      tix: true,
      events: ["escuela", "viral", "inspector", "escape"],
      eventGap: 45,
      tools: ["recinto", "camino", "c:piedra", "c:ladrillo", "p:pasto", "p:roca", "p:tierra", "p:agua", "o:agua", "o:comida", "o:juguete", "a:lemur", "a:zorro", "a:mapache", "d:farol", "d:faroColor", "d:puesto", "d:bebidas", "d:banos", "d:banco", "d:arbol", "d:arbusto", "d:flores", "d:fuente", "borrar"],
      edit: true,
      news: "Luz en casi todo el camino.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("5 lémures felices", { lemur: 5 }, game),
        lightGoal(95, game),
        { asks: "people", t: "75% de visitantes contentos", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
      ],
      steps: [
        { t: "Los lémures van en grupos de cinco, con pasto y algo de roca.", done: (S) => game.count(S, "lemur") >= 5 },
        { t: "Casi todo el camino tiene que quedar con luz, y la gente pide comida, bebida y baño.", done: () => false },
      ],
    },
    {
      key: "lagrannoche",
      rev: 1,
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
      money: 13000,
      wx: "sol",
      tix: true,
      events: ["escape", "escuela", "cria", "viral", "inspector", "hambre"],
      eventGap: 40,
      tools: ["recinto", "camino", "c:piedra", "c:ladrillo", "p:pasto", "p:agua", "p:tierra", "p:roca", "o:agua", "o:comida", "o:juguete", "a:mapache", "a:pandarojo", "a:koala", "a:lemur", "a:zorro", "a:lobo", "d:farol", "d:faroColor", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:fuente", "d:banco", "d:puesto", "d:bebidas", "d:banos", "borrar"],
      edit: true,
      cast: ["pandarojo", "koala", "lobo"],
      news: "Seis corrales, y luz en cada camino.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("3 mapaches, 2 pandas rojos, 3 koalas, 5 lémures, 2 zorros y 3 lobos felices", { mapache: 3, pandarojo: 2, koala: 3, lemur: 5, zorro: 2, lobo: 3 }, game),
        lightGoal(95, game),
        crowdGoal(140, game),
      ],
      steps: [
        { t: "Nivel complejo de la noche: seis corrales y faroles en cada camino nuevo. Planea antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Toca cada corral y mira qué le falta para estar mejor.", done: () => false },
      ],
    },
    {
      key: "paraarriba",
      rev: 2,
      name: "Hacia arriba",
      W: 12,
      H: 9,
      money: 3400,
      wx: "sol",
      events: ["escuela", "viral"],
      eventGap: 60,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:agua", "h:subir", "h:bajar", "o:agua", "o:comida", "a:ibice", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Con Subir levantas el suelo.",
      start: (S) => {
        avenue(S, 12, 9, 5);
      },
      goals: [
        heightGoal(12, "ibice", game),
        happyGoal("3 íbices felices", { ibice: 3 }, game),
        photoGoal("ibice"),
      ],
      steps: [
        { t: "Un corral con roca y pasto para <b>3 íbices</b>.", tool: "recinto", done: (S) => game.count(S, "ibice") >= 3 },
        { t: "Toca <b>Subir</b> y pasa el dedo por el suelo de los íbices. Cada pasada sube un escalón.", tool: "h:subir", done: () => game.stepsFor("ibice") >= 12 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "lacima",
      name: "El dueño de la cima",
      W: 12,
      H: 9,
      money: 3600,
      wx: "sol",
      events: ["escuela", "viral", "inspector"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:agua", "h:subir", "h:bajar", "o:agua", "o:comida", "o:juguete", "a:irbis", "a:alpaca", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:fuente", "d:banco", "borrar"],
      edit: true,
      news: "Pide roca y una casilla a 3 escalones de alto.",
      start: (S) => {
        avenue(S, 12, 9, 5);
      },
      goals: [
        cozyGoal("irbis", 1, game),
        budgetGoal(2700),
        beautyGoal(55, game),
      ],
      steps: [
        { t: "Un corral con roca, un arbusto y una loma de 3 para el <b>leopardo de las nieves</b>.", tool: "recinto", done: (S) => game.count(S, "irbis") >= 1 },
        { t: "Si el corral no puede crecer hacia los lados, crece hacia arriba: 3 escalones valen una casilla.", tool: "h:subir", done: () => false },
      ],
    },
    {
      key: "vecinosapretados",
      rev: 1,
      name: "Vecinos apretados",
      W: 12,
      H: 9,
      money: 3000,
      wx: "sol",
      events: ["escuela", "viral", "hambre"],
      eventGap: 45,
      tools: ["camino", "p:pasto", "p:roca", "p:tierra", "h:subir", "h:bajar", "o:agua", "o:comida", "o:juguete", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: false,
      cast: ["alpaca", "llama", "cabra"],
      news: "3 escalones valen una casilla.",
      start: (S) => {
        avenue(S, 12, 9, 1);
        pen(S, 1, 1, 1, 4, 2, sided("roca", "pasto", 0.5));
        pen(S, 2, 7, 1, 4, 2, sided("pasto", "roca", 0.5));
        pen(S, 3, 2, 5, 3, 2, sided("roca", "pasto", 0.34));
        herd(S, "alpaca", 3, 1);
        herd(S, "llama", 3, 2);
        herd(S, "cabra", 5, 3);
        care(S, 1, 1, 4, 2, ["agua", "comida"]);
        care(S, 7, 1, 4, 2, ["agua", "comida"]);
        care(S, 2, 5, 3, 2, ["agua", "comida", "comida"]);
      },
      goals: [
        happyGoal("3 alpacas, 3 llamas y 5 cabras felices", { alpaca: 3, llama: 3, cabra: 5 }, game),
        heightGoal(9, "cabra", game),
        budgetGoal(1500),
      ],
      steps: [
        { t: "Toca <b>Subir</b> y levanta el suelo de cada corral: 3 escalones valen una casilla más.", tool: "h:subir", done: () => game.stepsUp >= 9 },
        { t: "Subir cuesta por escalón: mira en cada corral cuántos le faltan.", done: () => false },
      ],
    },
    {
      key: "elmirador",
      name: "El mirador",
      W: 14,
      H: 9,
      money: 6800,
      wx: "sol",
      tix: true,
      events: ["escuela", "viral", "inspector", "escape"],
      eventGap: 45,
      tools: ["recinto", "camino", "c:piedra", "c:madera", "p:pasto", "p:roca", "p:agua", "h:subir", "h:bajar", "o:agua", "o:comida", "o:juguete", "a:ibice", "a:irbis", "a:llama", "d:puesto", "d:bebidas", "d:banos", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:fuente", "d:banco", "borrar"],
      edit: true,
      cast: ["ibice", "irbis", "llama"],
      news: "El leopardo va aparte de los íbices.",
      start: (S) => {
        avenue(S, 14, 9, 1);
      },
      goals: [
        comfyGoal("3 íbices con nota 10: 14 casillas, roca, pasto y 15 escalones", ["ibice"], 3, game, 10),
        happyGoal("1 leopardo de las nieves feliz", { irbis: 1 }, game),
        { asks: "people", t: "75% de visitantes contentos", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
      ],
      steps: [
        { t: "Un corral para los íbices y otro, aparte, para el leopardo de las nieves.", done: (S) => S.encs.length > 1 },
        { t: "La gente pide comida, bebida y baño. Toca <b>Zoo</b> y <b>Visitantes</b>, y mira qué dice.", done: () => false },
      ],
    },
    {
      key: "lacumbre",
      rev: 1,
      name: "La cumbre",
      boss: true,
      upkeep: 0.4,
      starGate: 10,
      hard: true,
      W: 14,
      H: 10,
      land: { mw: 24, mh: 17 },
      outerPath: "arena",
      money: 13000,
      wx: "sol",
      tix: true,
      events: ["escape", "escuela", "cria", "viral", "inspector", "hambre"],
      eventGap: 40,
      tools: ["recinto", "camino", "c:piedra", "c:madera", "p:pasto", "p:agua", "p:tierra", "p:roca", "h:subir", "h:bajar", "o:agua", "o:comida", "o:juguete", "a:ibice", "a:irbis", "a:alpaca", "a:cabra", "a:puma", "a:pandarojo", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:fuente", "d:banco", "d:puesto", "d:bebidas", "d:banos", "borrar"],
      edit: true,
      cast: ["ibice", "irbis", "puma"],
      news: "Subir el suelo se paga una sola vez.",
      start: (S) => {
        avenue(S, 14, 10, 1);
      },
      goals: [
        happyGoal("3 íbices, 1 leopardo de las nieves, 3 alpacas, 5 cabras, 1 puma y 2 pandas rojos felices", { ibice: 3, irbis: 1, alpaca: 3, cabra: 5, puma: 1, pandarojo: 2 }, game),
        feedingGoal(20),
        crowdGoal(130, game),
      ],
      steps: [
        { t: "Nivel complejo de la montaña: seis corrales en poco espacio. Planea antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "¿Terreno nuevo o lomas? El terreno se paga por segundo; los escalones, una sola vez.", done: () => false },
      ],
    },
    {
      key: "elpangolin",
      name: "Hecho una bola",
      W: 12,
      H: 9,
      money: 3000,
      wx: "sol",
      events: ["escuela", "viral", "hambre"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:tierra", "o:agua", "o:comida", "a:pangolin", "d:arbol", "d:arbusto", "d:flores", "d:tronco", "d:banco", "borrar"],
      edit: true,
      news: "Caminos y puestos hacen ruido.",
      start: (S) => {
        avenue(S, 12, 9, 3);
        lane(S, 1, 10, 3);
      },
      goals: [
        cozyGoal("pangolin", 2, game),
        budgetGoal(2300),
        beautyGoal(45, game),
      ],
      steps: [
        { t: "Haz el corral del <b>pangolín</b> lejos de los caminos. Los lados con ruido se pintan de rojo.", tool: "recinto", done: (S) => game.count(S, "pangolin") >= 1 },
        { t: "Si ya lo hiciste al lado de un camino, quita esa parte del camino con Quitar.", tool: "borrar", done: () => false },
      ],
    },
    {
      key: "elokapi",
      name: "El caballo rayado",
      W: 14,
      H: 9,
      money: 4600,
      wx: "sol",
      events: ["escuela", "viral", "inspector"],
      eventGap: 50,
      tools: ["recinto", "camino", "p:pasto", "p:arena", "p:tierra", "o:agua", "o:comida", "a:okapi", "a:cebra", "a:pangolin", "d:arbol", "d:arbusto", "d:flores", "d:fuente", "d:banco", "borrar"],
      edit: true,
      news: "Quieren silencio, lejos de las cebras.",
      start: (S) => {
        avenue(S, 14, 9, 1);
        lane(S, 1, 5, 5);
        pen(S, 1, 8, 1, 5, 4, sided("pasto", "arena", 0.6));
        herd(S, "cebra", 3, 1);
        care(S, 8, 1, 5, 4, ["agua", "comida"]);
      },
      goals: [
        cozyGoal("okapi", 2, game),
        budgetGoal(3300),
        beautyGoal(55, game),
      ],
      steps: [
        { t: "Un corral para los <b>okapis</b>, aparte de las cebras: pasto, tierra, un árbol y silencio.", tool: "recinto", done: (S) => game.count(S, "okapi") >= 1 },
        { t: "El árbol da hojas para comer y también esconde.", done: () => false },
      ],
    },
    {
      key: "ellince",
      name: "El lince vuelve",
      W: 14,
      H: 10,
      money: 5600,
      wx: "sol",
      tix: true,
      events: ["escuela", "viral", "inspector", "escape"],
      eventGap: 45,
      tools: ["recinto", "camino", "c:piedra", "c:madera", "p:pasto", "p:roca", "p:tierra", "o:agua", "o:comida", "a:lince", "a:conejo", "a:okapi", "d:puesto", "d:bebidas", "d:banos", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:fuente", "d:banco", "borrar"],
      edit: true,
      news: "Dos linces con nota 10 tienen una cría.",
      start: (S) => {
        avenue(S, 14, 10, 1);
        lane(S, 1, 12, 5);
        pen(S, 1, 8, 6, 4, 3, grass);
        herd(S, "conejo", 4, 1);
        care(S, 8, 6, 4, 3, ["agua", "comida", "agua"]);
      },
      goals: [
        happyGoal("2 linces ibéricos y 4 conejos felices", { lince: 2, conejo: 4 }, game),
        birthGoal(["lince"], game),
        { asks: "people", t: "75% de visitantes contentos", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
      ],
      steps: [
        { t: "Los linces, lejos de los conejos y de los caminos.", done: (S) => game.count(S, "lince") >= 1 },
        { t: "Para que nazca una cría hacen falta <b>dos adultos juntos</b> con nota 10.", done: () => false },
      ],
    },
    {
      key: "silencio",
      name: "Silencio, por favor",
      W: 14,
      H: 10,
      money: 2600,
      wx: "sol",
      tix: true,
      events: ["escuela", "viral", "hambre", "inspector"],
      eventGap: 45,
      tools: ["camino", "p:pasto", "p:tierra", "p:roca", "o:agua", "o:comida", "d:puesto", "d:bebidas", "d:banos", "d:arbol", "d:arbusto", "d:flores", "d:piedra", "d:banco", "d:fuente", "borrar"],
      edit: false,
      loud: true,
      news: "Quita ruido, pero deja por dónde pasar.",
      start: (S) => {
        avenue(S, 14, 10, 1);
        lane(S, 0, 13, 5);
        for (let r = 1; r < 5; r++) for (const c of [0, 5]) S.paths[cell(c, r)] = "arena";
        for (let r = 6; r < 10; r++) S.paths[cell(5, r)] = "arena";
        pen(S, 1, 1, 1, 4, 4, sided("pasto", "tierra", 0.5));
        pen(S, 2, 8, 1, 3, 4, sided("tierra", "pasto", 0.67));
        pen(S, 3, 1, 6, 4, 4, sided("pasto", "tierra", 0.5));
        herd(S, "okapi", 2, 1);
        herd(S, "pangolin", 2, 2);
        herd(S, "lince", 2, 3);
        care(S, 1, 1, 4, 4, ["agua", "comida"]);
        care(S, 8, 1, 3, 4, ["agua", "comida"]);
        care(S, 1, 6, 4, 4, ["agua", "comida"]);
        S.deco.push({ t: "puesto", c: 12, r: 2 }, { t: "bebidas", c: 0, r: 7 }, { t: "arbol", c: 2, r: 2 });
      },
      goals: [
        wellGoal(6, game, 9),
        { asks: "people", t: "75% de visitantes contentos", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
        budgetGoal(1300),
      ],
      steps: [
        { t: "Toca un corral: los lados con ruido se pintan de rojo.", done: () => false },
        { t: "Quita el puesto de al lado del corral y pon otro más lejos.", tool: "borrar", done: () => false },
      ],
    },
    {
      key: "elrefugio",
      name: "La nueva vida",
      boss: true,
      upkeep: 0.4,
      starGate: 10,
      hard: true,
      W: 14,
      H: 10,
      land: { mw: 24, mh: 17 },
      outerPath: "arena",
      money: 17500,
      wx: "sol",
      tix: true,
      events: ["escape", "escuela", "viral", "inspector", "hambre"],
      eventGap: 40,
      tools: ["recinto", "camino", "c:piedra", "c:madera", "p:pasto", "p:agua", "p:tierra", "p:roca", "h:subir", "h:bajar", "o:agua", "o:comida", "o:juguete", "a:okapi", "a:pangolin", "a:lince", "a:gorila", "a:pandarojo", "a:conejo", "d:arbol", "d:arbusto", "d:piedra", "d:flores", "d:fuente", "d:banco", "d:puesto", "d:bebidas", "d:banos", "borrar"],
      edit: true,
      cast: ["okapi", "pangolin", "lince"],
      news: "Tres parejas necesitan silencio.",
      start: (S) => {
        avenue(S, 14, 10, 1);
        lane(S, 1, 12, 5);
      },
      goals: [
        birthGoal(["okapi", "pangolin", "lince"], game),
        happyGoal("3 gorilas y 2 pandas rojos felices", { gorila: 3, pandarojo: 2 }, game),
        crowdGoal(120, game),
      ],
      steps: [
        { t: "Nivel complejo del refugio: tres parejas en silencio. Planea antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Los gorilas y los pandas rojos no se asustan: ponlos cerca del camino y deja lo tranquilo para los demás.", done: () => false },
      ],
    },
    {
      key: "laszanahorias",
      after: "granapertura",
      place: "Huerta 1",
      pin: 1,
      name: "Una bolsa de alimento",
      W: 18,
      H: 11,
      money: 2600,
      wx: "sol",
      tools: ["recinto", "camino", "c:piedra", "p:pasto", "p:tierra", "o:agua", "o:comida", "o:juguete", "a:conejo", "a:burro", "a:oveja", "d:zanahorias", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      cast: ["conejo", "burro"],
      events: ["escuela", "donacion"],
      eventGap: 60,
      news: "Al lobo nadie le da en la mano. A los demás, sí.",
      start: (S) => {
        pen(S, 1, 2, 6, 4, 4, sided("tierra", "pasto", 0.5));
        care(S, 2, 6, 4, 4, ["agua", "comida"]);
        herd(S, "lobo", 2, 1);
        pen(S, 2, 11, 6, 4, 4, grass);
        care(S, 11, 6, 4, 4, ["agua", "comida"]);
        herd(S, "oveja", 3, 2);
        avenue(S, 18, 11, 5);
        lane(S, 3, 13, 5);
      },
      goals: [
        happyGoal("4 conejos y 2 burros felices", { conejo: 4, burro: 2 }, game),
        feedingGoal(12),
        handGoal(3),
      ],
      steps: [],
    },
    {
      key: "losquepasean",
      after: "laszanahorias",
      place: "Huerta 2",
      pin: 2,
      name: "Salir a pasear",
      W: 14,
      H: 11,
      money: 2400,
      wx: "sol",
      tools: ["recinto", "camino", "c:piedra", "p:pasto", "p:tierra", "o:agua", "o:comida", "o:juguete", "a:gallina", "a:conejo", "a:oveja", "d:zanahorias", "d:arbol", "d:arbusto", "d:flores", "d:banco", "d:fuente", "borrar"],
      edit: true,
      cast: ["gallina", "conejo"],
      events: ["escuela", "donacion"],
      eventGap: 60,
      news: "Solo salen a pasear los que están felices.",
      start: (S) => {
        pen(S, 1, 8, 7, 3, 3, sided("tierra", "pasto", 0.34));
        care(S, 8, 7, 3, 3, ["agua", "comida"]);
        herd(S, "gallina", 3, 1);
        avenue(S, 14, 11, 3);
        lane(S, 2, 11, 5);
      },
      goals: [
        happyGoal("6 gallinas y 4 conejos felices", { gallina: 6, conejo: 4 }, game),
        strollingGoal(4, game),
        lookedAtGoal(20),
      ],
      steps: [],
    },
  ]));
  for (const level of levels) level.stages = stagesOf(level, game);
  return levels;
}
