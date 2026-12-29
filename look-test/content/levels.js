import { strings } from "./strings.js";
import { stagesOf } from "./stages.js";
import { SP, goodAreaM2, needM2 } from "../animal-catalog.js";
import { PEN_MIN_SIDE, tilesFor } from "../scale.js";
// Presupuesto inclusivo. El texto puede cambiar sin alterar la condición de victoria.
function budgetGoal(budget) {
  return { budget, t: "Gastá hasta $" + budget.toLocaleString("es-AR"), ok: (state) => (state.settled ?? state.spent) <= budget * (1 + 0.1 * (state.ease || 0)) };
}

const room = (herd) => tilesFor(needM2(herd)) + " cuadraditos";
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

function photoGoal(sp) {
  const one = SP[sp].art + " " + SP[sp].name.toLowerCase();
  return {
    asks: "photo",
    snap: sp,
    t: "Foto de cerca: " + one + " feliz",
    ok: (S) => !!S.shots?.[sp],
  };
}

function wellGoal(n, game, min = 7) {
  const count = () => game.groupsCache.filter((g) => g.mood === "feliz" && g.score >= min).reduce((t, g) => t + g.cnt, 0);
  return { asks: "well", n, min, t: n + " animales con " + min + "/10 o más", ok: () => count() >= n, prog: () => Math.min(n, count()) + "/" + n };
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

const comfyCount = (game, kinds, min) =>
  game.groupsCache
    .filter((g) => kinds.includes(g.k) && g.mood === "feliz" && g.score >= min)
    .reduce((t, g) => t + g.cnt, 0);

function comfyGoal(t, kinds, n, game, min = 8) {
  return {
    asks: "well",
    n,
    min,
    kinds,
    t,
    ok: () => comfyCount(game, kinds, min) >= n,
    prog: () => Math.min(n, comfyCount(game, kinds, min)) + "/" + n,
  };
}

function beautyGoal(n, game) {
  return { asks: "beauty", n, t: "Belleza " + n, ok: () => game.belCache >= n, prog: () => game.belCache + "/" + n };
}

const listed = (words) => words.slice(0, -1).join(", ") + (words.length > 1 ? " y " : "") + words.at(-1);

function cozyGoal(sp, n, game) {
  const { pl, terr, shy, peak, calm } = SP[sp];
  const tiles = tilesFor(goodAreaM2(sp, n));
  const who = n > 1 ? pl[0].toUpperCase() + pl.slice(1) + " cómod" + (SP[sp].art === "una" ? "as" : "os") : SP[sp].name + " cómod" + (SP[sp].art === "una" ? "a" : "o");
  const asks = [...Object.keys(terr), ...(shy ? ["un arbusto"] : []), ...(peak ? ["una loma de " + peak] : []), ...(calm ? ["silencio"] : []), ...(tiles > PEN_MIN_SIDE * PEN_MIN_SIDE ? [tiles + " cuadraditos"] : [])];
  return { ...comfyGoal(who + ": " + listed(asks), [sp], n, game), cozy: sp };
}

function heightGoal(n, game) {
  return { asks: "height", n, t: n + " escalones de piso para arriba", ok: () => game.stepsUp >= n, prog: () => Math.min(n, game.stepsUp) + "/" + n };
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
  return { asks: "species", n, t: n + " especies distintas felices", ok: (S) => count(S) >= n, prog: (S) => Math.min(n, count(S)) + "/" + n };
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

const PEN_STEP = "Tocá su globito para ver qué les falta.";

const ISLANDERS = ["a:cocodrilo", "a:tortuga", "a:komodo", "a:avestruz", "a:flamenco", "a:pinguino", "a:pony", "a:llama", "a:canguro", "a:lemur", "a:mapache", "a:nessie", "a:pandarojo", "a:koala", "a:gallina", "a:conejo", "a:puma", "a:suricata", "a:hormiguero", "a:puercoespin", "a:pavoreal", "a:lobomarino", "a:ibice", "a:irbis", "a:okapi", "a:pangolin", "a:lince"];
const mainland = (k) => !ISLANDERS.includes(k);

// El orden identifica las partidas guardadas. Consultar el estado al jugar, nunca al registrar.
export function createLevels(ALL, game) {
  const levels = keepLearned(guidedUntil(5, [
    {
      key: "primercorral",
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
      },
      goals: [
        happyGoal("2 caballos felices", { caballo: 2 }, game),
        budgetGoal(850),
        photoGoal("caballo"),
      ],
      steps: [
        {
          mobile: "Los caballos comen pasto. Pintá el corral arrastrando.",
          t: "Los caballos comen pasto. Abajo, en <b>Piso</b>, elegí <b>Pasto</b> y pintá el corral arrastrando.",
          tool: "p:pasto",
          done: (S) => game.frac(S, 1, "pasto") >= 0.6,
        },
        {
          mobile: "Traé un caballo y tocá el corral.",
          t: "Ahora traé un caballo: <b>Animales › Caballo</b> y tocá el corral.",
          tool: "a:caballo",
          done: (S) => game.count(S, "caballo") >= 1,
        },
        {
          mobile: "Tiene sed. Poné un bebedero en el corral.",
          t: "Mirá su carita: tiene sed. Poné un <b>bebedero</b> en el corral.",
          tool: "o:agua",
          done: (S) => game.objs(S, 1, "agua") >= 1,
        },
        {
          mobile: "Dale de comer en el corral.",
          t: "Y algo de <b>comida</b>. Vas a ver cómo va a comer.",
          tool: "o:comida",
          done: (S) => game.objs(S, 1, "comida") >= 1,
        },
        {
          mobile: "Le falta compañía. Traé otro caballo.",
          t: "Le falta compañía. Traé <b>otro caballo</b>: hay lugar para los dos.",
          tool: "a:caballo",
          done: (S) => game.count(S, "caballo") >= 2,
        },
      ],
    },
    {
      key: "alpacasdemontana",
      name: "Cada uno su piso",
      W: 10,
      H: 8,
      money: 1000,
      wx: "sol",
      events: [],
      tools: ["p:pasto", "p:roca", "p:arena", "p:agua", "o:agua", "o:comida", "a:alpaca", "borrar"],
      edit: false,
      news: "Cada animal quiere su piso: las alpacas, roca y pasto.",
      start: (S) => {
        avenue(S, 10, 8, 5);
        pen(S, 1, 3, 2, 3, 3, grass);
      },
      goals: [
        happyGoal("3 alpacas felices", { alpaca: 3 }, game),
        budgetGoal(950),
        photoGoal("alpaca"),
      ],
      steps: [
        {
          t: "Las alpacas viven en la montaña. Pintá <b>roca</b> en una parte del corral.",
          tool: "p:roca",
          done: (S) => game.frac(S, 1, "roca") >= 0.3,
        },
        {
          t: "Traé <b>3 alpacas</b>. Tres necesitan 9 cuadraditos y este corral tiene justo 9.",
          tool: "a:alpaca",
          done: (S) => game.count(S, "alpaca") >= 3,
        },
        { t: "Tocá su globito: te dice qué les falta.", done: () => false },
      ],
    },
    {
      key: "necesitanlugar",
      name: "Necesitan lugar",
      W: 12,
      H: 9,
      money: 900,
      wx: "sol",
      tools: ["p:pasto", "o:agua", "o:comida", "a:oveja", "borrar"],
      edit: true,
      events: [],
      news: `Cuatro ovejas necesitan ${room({ oveja: 4 })} y el corral tiene 4: hay que agrandarlo.`,
      start: (S) => {
        avenue(S, 12, 9, 5);
        pen(S, 1, 5, 3, 2, 2, grass);
        herd(S, "oveja", 4, 1);
      },
      goals: [
        happyGoal("4 ovejas felices", { oveja: 4 }, game),
        budgetGoal(450),
        cozyGoal("oveja", 4, game),
      ],
      steps: [
        {
          mobile: "Las ovejas están <b>apretadas</b>. Tocá el corral y arrastrá una <b>flecha</b> hacia afuera.",
          t: "Las ovejas están <b>apretadas</b>: tienen 4 cuadraditos y necesitan 7. Tocá el corral y arrastrá una <b>flecha</b>.",
          done: (S) => S.encs[0] && S.encs[0].w * S.encs[0].h >= 7,
        },
        {
          t: "Cuatro ovejas toman mucho: un bebedero alcanza para tres. Poné <b>dos</b>.",
          tool: "o:agua",
          done: (S) => game.objs(S, 1, "agua") >= 2,
        },
        { t: "Y comida. Si agrandaste sobre tierra, pintale pasto.", tool: "o:comida", done: () => false },
      ],
    },
    {
      key: "abrirlaspuertas",
      name: "Abrir las puertas",
      W: 12,
      H: 9,
      money: 700,
      wx: "sol",
      events: [],
      tools: ["camino", "c:piedra", "d:puesto", "d:flores", "d:banco", "borrar"],
      edit: false,
      news: "Caminos y el primer puesto de comida.",
      start: (S) => {
        pen(S, 1, 4, 1, 4, 3, grass);
        care(S, 4, 1, 4, 3, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
      },
      goals: [
        { asks: "road", t: "Un camino hasta el corral", ok: (S) => game.reachEnc(S) > 0 },
        { asks: "service", svc: ["comida"], t: "Un puesto de comida", ok: (S) => (S.deco || []).some((d) => d.t === "puesto") },
        beautyGoal(30, game),
      ],
      steps: [
        {
          t: "La gente quiere ver los caballos de cerca. Abrí <b>Caminos</b> y trazá uno desde la entrada hasta el corral.",
          tool: "camino",
          done: (S) => game.reachEnc(S) > 0,
        },
        {
          t: "Ahora un <b>puesto de comida</b> al lado del camino: <b>Servicios › Comida</b>.",
          tool: "d:puesto",
          done: (S) => (S.deco || []).some((d) => d.t === "puesto"),
        },
        { t: "Ahora sumá <b>belleza</b>: poné flores y un banco desde <b>Construir › Decoración</b>.", done: () => false },
      ],
    },
    {
      key: "tupropiocorral",
      name: "Tu propio corral",
      W: 12,
      H: 9,
      money: 1200,
      wx: "sol",
      tools: ["recinto", "p:tierra", "p:pasto", "o:agua", "o:comida", "a:cerdo", "borrar"],
      edit: true,
      events: [],
      news: `Tres cerdos y un corral que dibujás vos: ${room({ cerdo: 3 })} y tierra para revolcarse.`,
      start: (S) => {
        pen(S, 1, 1, 1, 4, 3, grass);
        care(S, 1, 1, 4, 3, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
        avenue(S, 12, 9, 1);
      },
      goals: [
        happyGoal("3 cerdos felices", { cerdo: 3 }, game),
        budgetGoal(950),
        photoGoal("cerdo"),
      ],
      steps: [
        {
          t: "Este corral lo hacés vos: elegí <b>Corral</b> y arrastrá al lado del camino.",
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        { t: "Tocalo y traé <b>3 cerdos</b>.", tool: "a:cerdo", done: (S) => game.count(S, "cerdo") >= 3 },
        {
          t: "A los cerdos les gusta el barro: pintá <b>tierra</b> en buena parte del corral.",
          tool: "p:tierra",
          done: (S) => S.encs.slice(1).some((e) => game.frac(S, e.id, "tierra") >= 0.4),
        },
        { t: "Agua y comida, y van a estar felices.", done: () => false },
      ],
    },
    {
      key: "burrosyciervos",
      name: "Cada uno en su casa",
      W: 12,
      H: 9,
      money: 2100,
      wx: "sol",
      events: [],
      tools: ["recinto", "p:pasto", "p:tierra", "o:agua", "o:comida", "a:burro", "a:ciervo", "d:arbol", "d:arbusto", "borrar"],
      edit: true,
      news: `Cada especie en su corral: burros ${room({ burro: 2 })}, ciervos ${room({ ciervo: 2 })}.`,
      start: (S) => {
        avenue(S, 12, 9, 5);
      },
      goals: [
        happyGoal("2 burros y 2 ciervos felices", { burro: 2, ciervo: 2 }, game),
        budgetGoal(1900),
        comfyGoal("Ciervos cómodos: pasto, un arbusto y 9 cuadraditos", ["ciervo"], 2, game),
      ],
      steps: [
        {
          t: `Burros y ciervos van separados. Elegí <b>Corral</b> y arrastrá uno de al menos ${room({ burro: 2 })} para los burros.`,
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        { t: "Tocalo, <b>Animales</b>, y traé 2 burros.", done: (S) => game.count(S, "burro") >= 2 },
        {
          t: "Ahora otro <b>corral</b> para los ciervos: 9 cuadraditos, pasto y un arbusto, que son asustadizos.",
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        { t: "Traé 2 ciervos a ese corral.", done: (S) => game.count(S, "ciervo") >= 2 },
        {
          t: "Tocá cada corral: te dice qué les falta. Dejá felices a burros y ciervos.",
          done: (S) =>
            (S.encs.length > 1 &&
              game.groupsCache.length > 1 &&
              game.groupsCache.every((g) => g.mood === "feliz")),
        },
        {
          t: strings.tutorial.careIntro,
          done: (S) => (S.keepers || 0) + (S.cleaners || 0) > 0,
        },
        {
          t: "Tocá <b>Zoo</b>, abajo, y elegí <b>Equipo</b>. Contratá un <b>cuidador</b> y un <b>limpiador</b>: cada uno cobra $0,8 por segundo.",
          done: (S) => (S.keepers || 0) > 0 && (S.cleaners || 0) > 0,
        },
      ],
    },
    {
      key: "ellobo",
      name: "El lobo",
      hard: true,
      W: 14,
      H: 10,
      money: 1500,
      wx: "sol",
      events: [],
      tools: ["recinto", "p:pasto", "p:roca", "o:agua", "o:comida", "a:lobo", "d:arbol", "d:arbusto", "borrar"],
      edit: true,
      news: `Un cazador: ${room({ lobo: 2 })} propios, lejos de los caballos.`,
      start: (S) => {
        pen(S, 1, 2, 1, 4, 3, grass);
        care(S, 2, 1, 4, 3, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
        avenue(S, 14, 10, 1);
      },
      goals: [
        happyGoal("2 lobos felices sin asustar a los caballos", { lobo: 2, caballo: 2 }, game),
        budgetGoal(1450),
        cozyGoal("lobo", 2, game),
      ],
      steps: [
        {
          t: `Los lobos cazan: si los ponés con los caballos, se asustan. Dibujá un <b>corral aparte</b> de ${room({ lobo: 2 })}.`,
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        {
          t: "Si ponés agua y comida antes de traer los lobos, el corral no te cobra la preparación. Después traé <b>2 lobos</b>.",
          done: (S) => game.count(S, "lobo") >= 2,
        },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "lalaguna",
      name: "La laguna",
      W: 12,
      H: 9,
      money: 1600,
      wx: "sol",
      events: [],
      tools: ["recinto", "p:pasto", "p:tierra", "p:agua", "o:comida", "a:caballo", "a:burro", "d:arbol", "d:arbusto", "borrar"],
      edit: true,
      news: "Acá no hay bebederos: el agua es una laguna. Pintá Agua (en Piso) adentro del corral y todos toman de ahí, sin reponer nada.",
      start: (S) => {
        pen(S, 1, 3, 1, 5, 3);
        avenue(S, 12, 9, 4);
      },
      goals: [
        happyGoal("2 caballos y 2 burros felices", { caballo: 2, burro: 2 }, game),
        budgetGoal(1300),
        beautyGoal(35, game),
      ],
      steps: [
        {
          t: "Acá no hay bebederos. Pintá un poco de <b>Agua</b> en un rincón: es su laguna.",
          tool: "p:agua",
          done: (S) => Object.values(S.terr).includes("agua"),
        },
        {
          t: `Caballos y burros son de granja: pueden vivir juntos. Dos y dos suman ${room({ caballo: 2, burro: 2 })} y el corral tiene 15. Traelos.`,
          done: (S) => game.count(S, "caballo") >= 2 && game.count(S, "burro") >= 2,
        },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "diadevisitas",
      name: "Día de visitas",
      W: 14,
      H: 10,
      money: 1500,
      wx: "sol",
      events: [],
      tools: ["camino", "c:piedra", "c:ladrillo", "d:puesto", "d:bebidas", "d:banos", "d:banco", "d:farol", "d:flores", "d:arbol", "borrar"],
      edit: true,
      news: "Mucha gente: comida, bebidas y baños.",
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
      },
      goals: [
        {
          asks: "service",
          svc: ["comida", "bebida", "bano"],
          t: "Comida, bebidas y baños para la gente",
          ok: () => game.svcHave("comida") && game.svcHave("bebida") && game.svcHave("bano"),
        },
        crowdGoal(45, game),
        beautyGoal(50, game),
      ],
      steps: [
        {
          t: "Vino mucha gente. Tocá la <b>belleza</b> arriba: te dice qué servicios faltan.",
          done: (S) => (S.deco || []).some((d) => game.DECO[d.t].svc),
        },
        { t: "Poné <b>comida</b>, <b>bebidas</b> y <b>baños</b> al lado del camino.", done: () => false },
      ],
    },
    {
      key: "granapertura",
      name: "La gran apertura",
      boss: true,
      starGate: 9,
      hard: true,
      W: 16,
      H: 11,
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
        "o:juguete",
        "a:caballo",
        "a:burro",
        "a:alpaca",
        "a:ciervo",
        "a:cerdo",
        "a:lobo",
        "d:puesto",
        "d:bebidas",
        "d:banos",
        "d:arbol",
        "d:flores",
        "d:banco",
        "borrar",
      ],
      edit: true,
      events: ["escuela", "lluvia", "escape", "donacion"],
      eventGap: 50,
      news: "El zoo abre en serio: nueve animales, la gente y los primeros imprevistos.",
      start: (S) => {
        pen(S, 1, 3, 1, 4, 3, grass);
        care(S, 3, 1, 4, 3, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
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
        wellGoal(7, game),
        crowdGoal(38, game),
      ],
      steps: [
        {
          t: "Tu primer nivel complejo: todo lo que aprendiste junto. Desde ahora pasan cosas: lluvia, chicos de escuela, alguno que se escapa.",
          done: (S) => S.encs.length > 1,
        },
        { t: "Sumá animales hasta tener nueve de tres especies. Los de granja pueden compartir.", done: () => game.happyAll() >= 9 },
        { t: "Ahora mejorá los corrales: tocá uno y mirá qué le falta para llegar a 7/10.", done: () => false },
      ],
    },
    {
      key: "elpozo",
      name: "El pozo",
      W: 12,
      H: 9,
      money: 2400,
      wx: "calor",
      tools: ["recinto", "camino", "p:arena", "p:roca", "o:agua", "o:comida", "a:camello", "d:arbusto", "d:piedra", "d:arbol", "borrar"],
      edit: true,
      limits: { agua: 1, laguna: 0 },
      events: ["hambre", "donacion"],
      eventGap: 75,
      news: "El pozo da para un solo bebedero. Al camello le alcanza, y el sol no le molesta.",
      start: (S) => {
        avenue(S, 12, 9, 5);
      },
      goals: [
        happyGoal("3 camellos felices", { camello: 3 }, game),
        budgetGoal(2400),
        cozyGoal("camello", 3, game),
      ],
      steps: [
        {
          t: "En el <b>desierto</b> el pozo da para <b>un solo bebedero</b>. El camello casi no toma: uno alcanza para doce.",
          done: (S) => S.encs.length > 0,
        },
        { t: `Dibujá un corral de ${room({ camello: 3 })} y traé <b>3 camellos</b>. Quieren mucha <b>arena</b>.`, done: (S) => game.count(S, "camello") >= 3 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "cabrasalsol",
      name: "Cabras al sol",
      W: 12,
      H: 9,
      money: 1450,
      wx: "calor",
      tools: ["recinto", "p:roca", "p:pasto", "p:arena", "o:agua", "o:comida", "o:sombra", "a:cabra", "d:arbusto", "d:piedra", "d:flores", "d:banco", "d:arbol", "borrar"],
      edit: true,
      limits: { agua: 2, laguna: 0 },
      events: ["hambre", "escuela"],
      eventGap: 70,
      news: "Cuatro cabras al sol del desierto: sombra, roca y un solo bebedero libre.",
      start: (S) => {
        pen(S, 1, 0, 1, 5, 3, sided("arena", "roca", 0.7));
        care(S, 0, 1, 5, 3, ["agua", "comida"]);
        herd(S, "camello", 3, 1);
        avenue(S, 12, 9, 1);
      },
      goals: [
        happyGoal("4 cabras y 3 camellos felices", { cabra: 4, camello: 3 }, game),
        budgetGoal(1350),
        beautyGoal(30, game),
      ],
      steps: [
        {
          t: `Las cabras son de granja: no viven con los camellos. Dibujales un <b>corral aparte</b> de ${room({ cabra: 4 })}.`,
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        {
          t: "Traé <b>4 cabras</b>. Toman la mitad que un burro: un bebedero alcanza para seis.",
          done: (S) => game.count(S, "cabra") >= 4,
        },
        { t: "Con este sol quieren <b>sombra</b>, y roca para trepar.", tool: "o:sombra", done: () => false },
      ],
    },
    {
      key: "sed",
      name: "Sed",
      W: 14,
      H: 10,
      money: 3300,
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
      news: "Dos bebederos para ocho animales. Cabras y zorros toman poco y salen baratos. El camello casi no toma, pero es caro.",
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        { asks: "happy", n: 8, t: "8 animales felices", ok: () => game.happyAll() >= 8, prog: () => Math.min(8, game.happyAll()) + "/8" },
        budgetGoal(3250),
        photoGoal("zorro"),
      ],
      steps: [
        {
          t: "El pozo da para <b>dos bebederos</b>. Uno alcanza para 3 burros, 6 cabras o zorros, o 12 camellos. Pensá a quién traés.",
          done: (S) => S.encs.length > 0,
        },
        {
          t: `Los <b>zorros del desierto</b> son chiquitos y viven aparte: ${room({ zorro: 2 })} les alcanzan.`,
          done: (S) => game.count(S, "zorro") >= 2,
        },
        { t: "Llegá a ocho animales felices.", done: () => false },
      ],
    },
    {
      key: "eloasis",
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
      limits: { agua: 0, laguna: 3 },
      events: ["hambre", "donacion", "escuela"],
      eventGap: 70,
      news: "Se secó el pozo. Quedan tres casilleros de agua para tres corrales.",
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        happyGoal("2 camellos, 3 cabras y 2 zorros felices", { camello: 2, cabra: 3, zorro: 2 }, game),
        beautyGoal(40, game),
        cozyGoal("zorro", 2, game),
      ],
      steps: [
        {
          t: "No hay bebederos: el agua sale de los <b>charcos</b>. Alcanza para tres casilleros de agua en todo el zoo.",
          done: (S) => S.encs.length > 0,
        },
        {
          t: "Camellos, cabras y zorros no conviven: son tres corrales, y cada uno necesita <b>un casillero de agua</b> adentro.",
          tool: "p:agua",
          done: (S) => Object.values(S.terr).includes("agua"),
        },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "gransequia",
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
      limits: { agua: 2, laguna: 2 },
      events: ["hambre", "escape", "inspector", "viral"],
      eventGap: 60,
      news: "Doce animales, dos bebederos, dos charcos y un desierto que no perdona.",
      start: (S) => {
        pen(S, 1, 3, 1, 4, 4, sided("arena", "roca", 0.75));
        care(S, 3, 1, 4, 4, ["agua", "comida"]);
        herd(S, "camello", 3, 1);
        avenue(S, 16, 11, 1);
      },
      goals: [
        { asks: "happy", n: 12, t: "12 animales felices", ok: () => game.happyAll() >= 12, prog: () => Math.min(12, game.happyAll()) + "/12" },
        wellGoal(10, game),
        crowdGoal(64, game),
      ],
      steps: [
        {
          t: "Nivel complejo del desierto. Los camellos ya usan un bebedero: te queda <b>uno</b> y <b>dos charcos</b> para todos los demás.",
          done: (S) => S.encs.length > 1,
        },
        { t: "Llegá a doce animales felices. El hambre y las fugas no avisan.", done: () => game.happyAll() >= 12 },
        { t: "Tocá cada corral y mirá qué le falta para estar mejor.", done: () => false },
      ],
    },
    {
      key: "lamanada",
      name: "La manada",
      W: 14,
      H: 10,
      money: 3500,
      wx: "sol",
      tools: ["recinto", "camino", "p:pasto", "p:arena", "o:agua", "o:comida", "a:cebra", "a:gacela", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      events: ["escape", "lluvia", "escuela", "cria", "donacion"],
      eventGap: 65,
      news: "Dos cebras solas están tristes: viven en manada. Sumales tres más, y tres gacelas, que se llevan bien con ellas.",
      start: (S) => {
        pen(S, 1, 2, 1, 4, 4, sided("pasto", "arena", 0.7));
        care(S, 2, 1, 4, 4, ["agua", "comida"]);
        herd(S, "cebra", 2, 1);
        avenue(S, 14, 10, 1);
      },
      goals: [
        happyGoal("5 cebras y 3 gacelas felices", { cebra: 5, gacela: 3 }, game),
        budgetGoal(3450),
        cozyGoal("cebra", 5, game),
      ],
      steps: [
        {
          t: "Llegaste a la <b>sabana</b>. Tocá el globito de las cebras: están solas. Viven en <b>manada</b>: traé tres más.",
          done: (S) => game.count(S, "cebra") >= 5,
        },
        { t: "Las <b>gacelas</b> pueden ir con ellas, y el lugar se suma. O haceles un corral aparte: lo que te salga mejor.", done: () => false },
      ],
    },
    {
      key: "cuelloslargos",
      name: "Cuellos largos",
      W: 16,
      H: 11,
      money: 5300,
      wx: "sol",
      tools: ["recinto", "camino", "p:pasto", "p:arena", "p:tierra", "o:agua", "o:comida", "a:cebra", "a:jirafa", "a:nu", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      events: ["escape", "lluvia", "escuela", "cria", "donacion"],
      eventGap: 65,
      news: "Jirafas y ñus se suman a las cebras. Pueden vivir todos juntos, pero los cuadraditos se suman.",
      start: (S) => {
        pen(S, 1, 3, 1, 4, 4, sided("pasto", "arena", 0.7));
        care(S, 3, 1, 4, 4, ["agua", "comida"]);
        herd(S, "cebra", 3, 1);
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("3 cebras, 3 jirafas y 3 ñus felices", { cebra: 3, jirafa: 3, nu: 3 }, game),
        budgetGoal(5200),
        beautyGoal(55, game),
      ],
      steps: [
        {
          t: "Las tres especies comparten corral y el lugar se suma: 14, 14 y 14. <b>Agrandalo</b>, o hacé otro corral.",
          done: (S) => S.encs.reduce((tiles, e) => tiles + e.w * e.h, 0) >= 42,
        },
        {
          t: "Traé <b>3 jirafas</b>. Comen hojas: quieren un <b>árbol</b> adentro del corral.",
          done: (S) => game.count(S, "jirafa") >= 3,
        },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "masterreno",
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
      news: `Dos elefantes necesitan ${room({ elefante: 2 })}: comprá terreno.`,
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
          mobile: `Los elefantes necesitan ${room({ elefante: 2 })} y acá no entran. Abrí <b>Terreno</b> y comprá dos lotes pegados.`,
          t: `Los elefantes necesitan ${room({ elefante: 2 })} y acá no entran. Abrí <b>Terreno</b>, abajo, y comprá dos lotes pegados.`,
          done: (S) => (S.bought || 0) >= 28,
        },
        {
          t: "Dibujá un <b>corral</b> que ocupe los dos lotes y traé <b>2 elefantes</b>.",
          done: (S) => game.count(S, "elefante") >= 2,
        },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "elcazador",
      name: "El cazador",
      W: 16,
      H: 11,
      money: 3000,
      wx: "sol",
      events: ["escape", "lluvia", "escuela", "cria", "donacion"],
      eventGap: 65,
      tools: ["recinto", "p:roca", "p:pasto", "p:arena", "p:tierra", "o:agua", "o:comida", "a:leon", "a:cebra", "d:arbol", "d:arbusto", "borrar"],
      edit: true,
      news: `Leones: cazadores, con ${room({ leon: 2 })} propios.`,
      start: (S) => {
        pen(S, 1, 1, 1, 6, 3, sided("arena", "pasto", 0.3));
        care(S, 1, 1, 6, 3, ["agua", "comida"]);
        herd(S, "cebra", 3, 1);
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("2 leones felices sin asustar a las cebras", { leon: 2, cebra: 3 }, game),
        budgetGoal(3000),
        cozyGoal("leon", 2, game),
      ],
      steps: [
        {
          t: `Los leones cazan: lejos de las cebras. Dibujá un corral aparte de al menos ${room({ leon: 2 })}.`,
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        { t: "Traé <b>2 leones</b> a ese corral.", done: (S) => game.count(S, "leon") >= 2 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "reydelasabana",
      name: "El rey de la sabana",
      boss: true,
      starGate: 10,
      hard: true,
      W: 18,
      H: 12,
      money: 3600,
      wx: "sol",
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
      news: "Una sabana entera: doce animales de cuatro especies, leones que se escapan y un inspector.",
      start: (S) => {
        pen(S, 1, 3, 1, 5, 4, sided("pasto", "arena", 0.7));
        care(S, 3, 1, 5, 4, ["agua", "comida"]);
        herd(S, "cebra", 3, 1);
        pen(S, 2, 10, 1, 4, 3, sided("arena", "pasto", 0.7));
        care(S, 10, 1, 4, 3, ["agua", "comida"]);
        herd(S, "leon", 2, 2);
        avenue(S, 18, 12, 1);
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
        wellGoal(7, game),
        crowdGoal(60, game),
      ],
      steps: [
        {
          t: "Nivel complejo de la sabana: cebras y leones ya están. Sumá dos especies más hasta tener doce animales felices.",
          done: () => game.spHappy() >= 4,
        },
        { t: "Si un león se escapa, atrapalo rápido: las cebras se asustan.", done: () => game.happyAll() >= 12 },
        { t: "Tocá cada corral y mirá qué le falta para estar mejor.", done: () => false },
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
      news: `Hipopótamos: ${room({ hipopotamo: 2 })} con mucha agua y sombra.`,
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
          t: `Los hipopótamos quieren un río: dibujá un corral de al menos ${room({ hipopotamo: 2 })} y pintá mucha <b>agua</b> adentro.`,
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        { t: "Traé <b>2 hipopótamos</b> y dales sombra: hace calor.", done: (S) => game.count(S, "hipopotamo") >= 2 },
        { t: "Decorá alrededor para que el zoo quede lindo.", done: () => false },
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
      news: "Llueve día por medio y viene la mitad de la gente: el zoo tiene que valer la pena igual.",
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
          t: "Comida, bebidas y baños para la gente",
          ok: () => game.svcHave("comida") && game.svcHave("bebida") && game.svcHave("bano"),
        },
      ],
      steps: [
        {
          t: "En el río llueve seguido, y con lluvia viene la mitad de la gente. Para que vengan igual: servicios, caminos lindos y decoración.",
          done: (S) => (S.deco || []).some((d) => game.DECO[d.t].svc),
        },
        { t: "Tocá la <b>belleza</b> arriba para ver qué falta.", done: () => false },
      ],
    },
    {
      key: "eloso",
      name: "El oso",
      W: 16,
      H: 11,
      money: 2100,
      wx: "sol",
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:agua", "p:tierra", "o:agua", "o:comida", "a:oso", "d:pino", "d:arbol", "d:arbusto", "d:piedra", "borrar"],
      edit: true,
      events: ["lluvia", "escuela", "cria"],
      eventGap: 60,
      news: `Un oso pide ${room({ oso: 1 })} para él solo, con pasto, roca y agua para nadar.`,
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("Un oso feliz", { oso: 1 }, game),
        budgetGoal(2000),
        cozyGoal("oso", 1, game),
      ],
      steps: [
        {
          t: `El oso es grande y caro: un error sale caro. Necesita <b>${room({ oso: 1 })}</b> para él solo. Dibujá el corral antes de traerlo.`,
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        { t: "Traé el <b>oso</b>. Le gusta nadar: un poco de agua lo pone contento.", done: (S) => game.count(S, "oso") >= 1 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "eltigre",
      name: "El tigre",
      W: 14,
      H: 10,
      money: 1600,
      wx: "sol",
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "o:agua", "o:comida", "a:tigre", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      events: ["escape", "lluvia", "cria"],
      eventGap: 45,
      news: "El tigre nada, caza y se escapa: corral con agua y ojos abiertos.",
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        happyGoal("Un tigre feliz", { tigre: 1 }, game),
        budgetGoal(1750),
        photoGoal("tigre"),
      ],
      steps: [
        {
          t: `El tigre vive solo: corral de ${room({ tigre: 1 })} con algo de <b>agua</b>, que le encanta nadar.`,
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        { t: "Traé el <b>tigre</b>.", done: (S) => game.count(S, "tigre") >= 1 },
        { t: "Si se escapa, tocá el aviso y atrapalo antes de que asuste a la gente.", done: () => false },
      ],
    },
    {
      key: "granrio",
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
      news: "Cuatro gigantes del agua con la plata justa, lluvias y fugas.",
      start: (S) => {
        pen(S, 1, 4, 1, 4, 4, sided("agua", "pasto", 0.5));
        care(S, 4, 1, 4, 4, ["comida"]);
        herd(S, "hipopotamo", 2, 1);
        avenue(S, 18, 12, 1);
      },
      goals: [
        happyGoal("2 hipopótamos, un oso, un tigre y 2 elefantes felices", { hipopotamo: 2, oso: 1, tigre: 1, elefante: 2 }, game),
        wellGoal(5, game),
        crowdGoal(34, game),
      ],
      steps: [
        {
          t: "Nivel complejo del río: un oso, un tigre y dos elefantes, cada uno en su corral. Sumá los cuadraditos antes de dibujar: no sobra lugar ni plata.",
          done: (S) => S.encs.length > 1,
        },
        { t: "Cuando estén todos, mejorá los corrales y sumá belleza para que venga más gente.", done: () => false },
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
      news: `Inquietos: viven aparte y quieren jugar. Les alcanza con ${room({ mono: 4 })}.`,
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
          t: "Los babuinos no conviven con nadie: dibujales un corral propio. El más chico alcanza.",
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        {
          t: "Traé <b>4 babuinos</b>. Quieren rocas, arena y un <b>juguete</b>.",
          done: (S) => game.count(S, "mono") >= 4,
        },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "elrinoceronte",
      name: "El rinoceronte",
      W: 14,
      H: 10,
      money: 2000,
      wx: "sol",
      tools: ["recinto", "camino", "p:tierra", "p:pasto", "p:agua", "o:agua", "o:comida", "a:rinoceronte", "d:arbol", "d:arbusto", "d:piedra", "borrar"],
      edit: true,
      events: ["escape", "viral", "influencer", "cria"],
      eventGap: 60,
      news: `Grande, caro y de tierra: ${room({ rinoceronte: 1 })} con barro para revolcarse.`,
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        happyGoal("Un rinoceronte feliz", { rinoceronte: 1 }, game),
        budgetGoal(2000),
        cozyGoal("rinoceronte", 1, game),
      ],
      steps: [
        {
          t: `El rinoceronte necesita <b>${room({ rinoceronte: 1 })}</b> y mucha <b>tierra</b>. Sale caro: planeá el corral antes de comprar.`,
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        { t: "Traé el <b>rinoceronte</b>.", done: (S) => game.count(S, "rinoceronte") >= 1 },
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
      news: "La gente paga entrada y opina.",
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
        { asks: "people", t: "70% de la gente contenta", ok: () => game.satCache >= 70, prog: () => game.satCache + "%/70%" },
        { asks: "people", ticket: 20, t: "Entrada a $20 o más con 60% contentos", ok: () => game.priceOf() >= 20 && game.satCache >= 60 },
        crowdGoal(52, game),
      ],
      steps: [
        {
          t: "Desde ahora la gente paga entrada. Tocá <b>visitas</b>, arriba, y mirá qué dice.",
          done: (S) => !!S.sawPeople,
        },
        { t: "Arreglá lo que más se repite en las quejas.", done: () => game.satCache >= 70 },
        { t: "Probá subir la entrada en el mismo panel, sin que dejen de estar contentos.", done: () => false },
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
      news: `Llega el ciervo real, la estrella del zoo: quiere ${room({ real: 1 })} para él solo y un zoo a su altura.`,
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
          t: `El <b>ciervo real</b> está esperando. Vive solo y quiere ${room({ real: 1 })} de pasto: tocá <b>Ubicar</b> y hacele un corral nuevo.`,
          done: (S) => S.anims.some((a) => a.sp === "real"),
        },
        { t: "Es exigente con el lugar: subí la <b>belleza</b> del zoo.", done: () => game.belCache >= 70 },
        { t: "Tocá cada corral y mirá qué le falta para estar mejor.", done: () => false },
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
      news: "Tímido, caro y muy famoso. Quiere mucho lugar y árboles. Los corrales grandes cuestan más por segundo.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        comfyGoal("Panda con 10/10: pasto, 12 cuadraditos y 4 árboles", ["panda"], 1, game, 10),
        { asks: "happy", n: 20, t: "20 animales felices", ok: () => game.happyAll() >= 20, prog: () => Math.min(20, game.happyAll()) + "/20" },
        crowdGoal(130, game),
      ],
      steps: [
        {
          t: "Nivel complejo: el panda es tímido, caro y quiere árboles cerca. Planeá antes de gastar, y armá un zoo grande alrededor.",
          done: (S) => S.encs.length > 0,
        },
        { t: "Llegá a veinte animales felices: todos los eventos pueden tocar.", done: () => false },
      ],
    },
    {
      key: "loscarpinchos",
      name: "Los carpinchos",
      W: 14,
      H: 10,
      money: 1600,
      wx: "sol",
      events: ["lluvia", "escuela", "cria"],
      eventGap: 60,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "o:comida", "a:carpincho", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Llegaste al pantano. Los carpinchos viven en grupo y pasan medio día en el agua.",
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        happyGoal("4 carpinchos felices", { carpincho: 4 }, game),
        budgetGoal(1800),
        beautyGoal(40, game),
      ],
      steps: [
        { t: "Dibujá un corral y pintá una <b>laguna</b> adentro: el agua les sirve para tomar y para nadar.", tool: "recinto", done: (S) => S.encs.length > 0 },
        { t: "Traé <b>4 carpinchos</b>.", done: (S) => game.count(S, "carpincho") >= 4 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "patasenelagua",
      name: "Patas en el agua",
      W: 14,
      H: 10,
      money: 2600,
      wx: "sol",
      events: ["lluvia", "escuela", "cria"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:agua", "p:tierra", "o:comida", "a:carpincho", "a:ciervopantano", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "El ciervo de los pantanos vive con las patas en el agua y comparte el estero con los carpinchos.",
      start: (S) => {
        avenue(S, 14, 10, 1);
        pen(S, 1, 2, 1, 4, 4, sided("agua", "pasto", 0.4));
        care(S, 2, 1, 4, 4, ["comida"]);
        herd(S, "carpincho", 3, 1);
      },
      goals: [
        happyGoal("3 ciervos de los pantanos felices", { ciervopantano: 3 }, game),
        cozyGoal("ciervopantano", 3, game),
        crowdGoal(32, game),
      ],
      steps: [
        { t: "Los ciervos de los pantanos necesitan un corral con <b>agua</b> y pasto. Pueden vivir con los carpinchos si el corral alcanza.", done: (S) => game.count(S, "ciervopantano") >= 1 },
        { t: "Traé <b>3</b> y dales lugar, agua y pasto para que estén cómodos.", done: () => false },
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
      news: "Tímido y nadador: el tapir quiere laguna, barro y árboles para esconderse.",
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        comfyGoal("Tapir con 10/10: 17 cuadraditos, agua, tierra y 2 árboles", ["tapir"], 1, game, 10),
        budgetGoal(1450),
        photoGoal("tapir"),
      ],
      steps: [
        { t: "El tapir vive solo. Hacele un corral con <b>agua</b>, <b>tierra</b> y algún <b>árbol</b>.", tool: "recinto", done: (S) => S.encs.length > 0 },
        { t: "Mirá su ficha: el 10/10 dice qué le falta.", done: () => false },
      ],
    },
    {
      key: "losquenosemojan",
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
      news: "El estero inunda todo. Las cabras quieren piso seco y roca, los carpinchos, agua.",
      start: (S) => {
        avenue(S, 14, 10, 1);
        pen(S, 1, 2, 1, 4, 4, sided("agua", "pasto", 0.5));
        care(S, 2, 1, 4, 4, ["comida"]);
        herd(S, "carpincho", 4, 1);
      },
      goals: [
        happyGoal("4 cabras felices", { cabra: 4 }, game),
        happyGoal("4 carpinchos felices", { carpincho: 4 }, game),
        beautyGoal(50, game),
      ],
      steps: [
        { t: "Las cabras no pueden vivir en el agua: hacelas aparte, con <b>roca</b>. Tenés pocos bebederos.", done: (S) => game.count(S, "cabra") >= 1 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "elgranestero",
      name: "El gran estero",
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
      news: "Nivel complejo del pantano: un estero entero, con todos sus animales felices al mismo tiempo. Los corrales grandes cuestan más por segundo.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("4 carpinchos, 3 ciervos, un tapir y 2 hipopótamos felices", { carpincho: 4, ciervopantano: 3, tapir: 1, hipopotamo: 2 }, game),
        wellGoal(8, game),
        crowdGoal(62, game),
      ],
      steps: [
        { t: "Nivel complejo del pantano: cuatro especies que viven en el agua. Planeá dónde va cada laguna antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Tocá cada corral y mirá qué le falta para estar mejor.", done: () => false },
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
      news: "Llegaste al polo. Los renos viven en manada: pasto y roca.",
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        happyGoal("4 renos felices", { reno: 4 }, game),
        budgetGoal(2850),
        beautyGoal(45, game),
      ],
      steps: [
        { t: "Dibujá un corral con <b>pasto</b> y <b>roca</b> y traé <b>4 renos</b>.", tool: "recinto", done: (S) => game.count(S, "reno") >= 4 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "lamanadaylobos",
      name: "La manada y los lobos",
      W: 16,
      H: 11,
      money: 2000,
      wx: "sol",
      events: ["escuela", "cria", "escape", "viral"],
      eventGap: 50,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:tierra", "o:agua", "o:comida", "a:reno", "a:lobo", "d:pino", "d:piedra", "d:arbusto", "borrar"],
      edit: true,
      news: "Los lobos cazan renos. Si los ven de cerca, los renos se asustan.",
      start: (S) => {
        avenue(S, 16, 11, 1);
        pen(S, 1, 2, 1, 5, 4, sided("pasto", "roca", 0.6));
        care(S, 2, 1, 5, 4, ["agua", "comida", "comida"]);
        herd(S, "reno", 4, 1);
      },
      goals: [
        happyGoal("2 lobos felices sin asustar a los renos", { lobo: 2, reno: 4 }, game),
        cozyGoal("lobo", 2, game),
        crowdGoal(30, game),
      ],
      steps: [
        { t: "Poné a los <b>lobos</b> lejos del corral de los renos: del otro lado del camino.", done: (S) => game.count(S, "lobo") >= 1 },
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
      news: "El oso polar necesita mucho lugar, agua fría para nadar y rocas.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        comfyGoal("Oso polar con 10/10: 30 cuadraditos, agua y roca", ["osopolar"], 1, game, 10),
        budgetGoal(3400),
        photoGoal("osopolar"),
      ],
      steps: [
        { t: "Es caro y grande: planeá un corral con <b>agua</b> y <b>roca</b> antes de traerlo.", tool: "recinto", done: (S) => S.encs.length > 0 },
        { t: "Mirá su ficha: el 10/10 dice qué le falta.", done: () => false },
      ],
    },
    {
      key: "oladecalor",
      name: "Ola de calor",
      W: 16,
      H: 11,
      money: 1800,
      wx: "calor",
      events: ["calor", "escuela", "cria", "inspector"],
      eventGap: 45,
      tools: ["recinto", "camino", "p:agua", "p:roca", "p:pasto", "o:agua", "o:comida", "o:sombra", "a:reno", "a:osopolar", "d:pino", "d:arbol", "d:piedra", "d:fuente", "borrar"],
      edit: true,
      news: "Llegó una ola de calor al polo. Los renos y el oso polar la sufren mucho.",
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
        cozyGoal("osopolar", 1, game),
        budgetGoal(700),
      ],
      steps: [
        { t: "Con calor, los animales del frío necesitan <b>sombra</b> y agua. Mirá cada corral.", done: () => false },
      ],
    },
    {
      key: "laexpedicion",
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
      news: "Nivel complejo del polo: un zoo del frío entero, con cazadores y presas. Los corrales grandes cuestan más por segundo.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("Un oso polar, 4 renos, 2 lobos y 3 bisontes felices", { osopolar: 1, reno: 4, lobo: 2, bisonte: 3 }, game),
        { asks: "happy", n: 15, t: "15 animales felices", ok: () => game.happyAll() >= 15, prog: () => Math.min(15, game.happyAll()) + "/15" },
        crowdGoal(66, game),
      ],
      steps: [
        { t: "Nivel complejo del polo: los lobos lejos de renos y bisontes, el oso con su laguna. Planeá antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Llegá a quince animales felices.", done: () => false },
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
      news: "Llegaste a la selva. El jaguar nada, acecha entre los árboles y vive solo.",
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
      news: "Los gorilas viven en familia, aparte, con árboles y algo para jugar.",
      start: (S) => {
        avenue(S, 14, 10, 5);
      },
      goals: [
        happyGoal("3 gorilas felices", { gorila: 3 }, game),
        budgetGoal(5750),
        photoGoal("gorila"),
      ],
      steps: [
        { t: "Corral propio con <b>árboles</b> y un <b>juguete</b>. Traé <b>3 gorilas</b>.", tool: "recinto", done: (S) => game.count(S, "gorila") >= 3 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "escapistas",
      name: "Escapistas",
      W: 16,
      H: 11,
      money: 2600,
      wx: "calor",
      events: ["escape", "escape", "escuela", "viral"],
      eventGap: 35,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:arena", "p:agua", "o:agua", "o:comida", "o:sombra", "o:juguete", "a:mono", "a:jaguar", "d:arbol", "d:arbusto", "d:piedra", "borrar"],
      edit: true,
      news: "En la selva todo se escapa: los babuinos trepan y el jaguar salta.",
      start: (S) => {
        avenue(S, 16, 11, 1);
        pen(S, 1, 3, 1, 4, 4, sided("pasto", "agua", 0.7));
        care(S, 3, 1, 4, 4, ["comida", "sombra"]);
        herd(S, "jaguar", 1, 1);
      },
      goals: [
        happyGoal("5 babuinos felices", { mono: 5 }, game),
        cozyGoal("mono", 5, game),
        crowdGoal(33, game),
      ],
      steps: [
        { t: "Los escapes van a ser seguidos. Los animales cómodos se escapan menos: mejorá cada corral.", done: () => false },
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
      news: "Calor fuerte: el tigre y el tapir pasan el día en el agua y a la sombra.",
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
      news: "Nivel complejo de la selva: calor, escapes y cinco especies que no conviven entre sí. Los corrales grandes cuestan más por segundo.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("Un jaguar, un tigre, 3 gorilas, un tapir y 4 babuinos felices", { jaguar: 1, tigre: 1, gorila: 3, tapir: 1, mono: 4 }, game),
        wellGoal(8, game),
        crowdGoal(62, game),
      ],
      steps: [
        { t: "Nivel complejo de la selva: cada especie en su corral, con sombra y agua. Planeá antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Tocá cada corral y mirá qué le falta para estar mejor.", done: () => false },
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
      news: "El gran zoo: un animal de cada mundo que recorriste.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        speciesGoal(6, game),
        budgetGoal(5000),
        beautyGoal(60, game),
      ],
      steps: [{ t: "Seis especies distintas felices: elegí las que mejor entran en el terreno.", done: () => false }],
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
      news: "Un gran zoo puede cobrar más, si la gente sale contenta.",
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
        { asks: "people", ticket: 30, t: "Entrada a $30 o más con 70% contentos", ok: () => game.priceOf() >= 30 && game.satCache >= 70 },
        { asks: "people", t: "80% de la gente contenta", ok: () => game.satCache >= 80, prog: () => game.satCache + "%/80%" },
        crowdGoal(55, game),
      ],
      steps: [{ t: "Subí la entrada de a poco y arreglá lo que más se repite en las quejas.", done: () => false }],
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
      news: "Viene muchísima gente: los servicios tienen que dar abasto.",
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
        { asks: "people", t: "75% de la gente contenta", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
        beautyGoal(70, game),
        crowdGoal(48, game),
      ],
      steps: [{ t: "Mirá qué dice la gente: si hay fila, faltan servicios.", done: () => false }],
    },
    {
      key: "lagranapertura",
      name: "La gran apertura",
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
      news: "Se inaugura el gran zoo: tiene que ser lindo y estar lleno.",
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
      news: "Nivel complejo: el zoo más grande de todos. Todo lo que aprendiste, al mismo tiempo. Los corrales grandes cuestan más por segundo.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        speciesGoal(10, game),
        { asks: "happy", n: 30, t: "30 animales felices", ok: () => game.happyAll() >= 30, prog: () => Math.min(30, game.happyAll()) + "/30" },
        crowdGoal(190, game),
      ],
      steps: [
        { t: "Nivel complejo: diez especies felices, treinta animales y mucha gente. Planeá el terreno antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Todos los eventos pueden tocar.", done: () => false },
      ],
    },
    {
      key: "latortugacentenaria",
      name: "La tortuga centenaria",
      W: 16,
      H: 11,
      money: 3000,
      wx: "sol",
      events: ["escuela", "viral"],
      eventGap: 60,
      tools: ["recinto", "camino", "p:pasto", "p:arena", "p:roca", "o:agua", "o:comida", "o:sombra", "a:tortuga", "d:arbol", "d:arbusto", "d:piedra", "d:banco", "borrar"],
      edit: true,
      news: "Llegaste a las islas. Las tortugas gigantes viven más de cien años: pasto, arena y calma.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("3 tortugas gigantes felices", { tortuga: 3 }, game),
        budgetGoal(3100),
        cozyGoal("tortuga", 3, game),
      ],
      steps: [
        { t: "Un corral con <b>pasto</b> y algo de <b>arena</b>. Traé <b>3 tortugas</b>.", tool: "recinto", done: (S) => game.count(S, "tortuga") >= 3 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "pataslargas",
      name: "Patas largas",
      W: 16,
      H: 11,
      money: 5600,
      wx: "sol",
      events: ["escuela", "viral", "cria"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:arena", "p:agua", "o:agua", "o:comida", "a:flamenco", "a:avestruz", "a:tortuga", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "Los flamencos viven en bandada en la laguna. El avestruz necesita mucho lugar para correr.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("6 flamencos y 2 avestruces felices", { flamenco: 6, avestruz: 2 }, game),
        budgetGoal(6200),
        cozyGoal("flamenco", 6, game),
      ],
      steps: [
        { t: "Los flamencos van de a <b>6</b>, con laguna. Los avestruces, en un corral grande aparte.", done: (S) => S.encs.length > 1 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "lacolonia",
      name: "La colonia",
      W: 16,
      H: 11,
      money: 3200,
      wx: "calor",
      events: ["calor", "escuela", "viral", "cria"],
      eventGap: 45,
      tools: ["recinto", "camino", "p:agua", "p:roca", "p:arena", "o:agua", "o:comida", "o:sombra", "a:pinguino", "a:flamenco", "d:piedra", "d:arbusto", "d:fuente", "borrar"],
      edit: true,
      news: "Hace calor en las islas: los pingüinos quieren pileta, rocas y sombra.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("4 pingüinos felices", { pinguino: 4 }, game),
        cozyGoal("pinguino", 4, game),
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
      news: "Dos cazadores de sangre fría: el cocodrilo vive en el agua y el dragón de Komodo, solo.",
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
        { t: "Cada cazador en su corral, lejos de las tortugas: el cocodrilo con laguna, el Komodo con tierra.", done: (S) => S.encs.length > 2 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "elfaro",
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
      news: "Nivel complejo de las islas: seis especies, calor y escapes. Cada una en su corral. Los corrales grandes cuestan más por segundo.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("3 tortugas, 6 flamencos, 2 avestruces, 4 pingüinos, un cocodrilo y un Komodo felices", { tortuga: 3, flamenco: 6, avestruz: 2, pinguino: 4, cocodrilo: 1, komodo: 1 }, game),
        wellGoal(12, game),
        crowdGoal(88, game),
      ],
      steps: [
        { t: "Nivel complejo de las islas: seis corrales, agua para los que nadan y sombra para todos. Planeá antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Tocá cada corral y mirá qué le falta para estar mejor.", done: () => false },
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
      news: "El zoo abre de noche. La gente sólo camina tranquila donde hay luz: cada farol ilumina un pedazo de camino.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("3 mapaches felices", { mapache: 3 }, game),
        lightGoal(80, game),
        photoGoal("mapache"),
      ],
      steps: [
        { t: "Está oscuro. Poné <b>faroles</b> al lado del camino, separados: cada uno ilumina 3 cuadraditos para cada lado.", tool: "d:farol", done: () => game.litShare >= 0.8 },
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
      news: "El panda rojo es tímido y trepador: árboles, un arbusto para esconderse y algo para jugar.",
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
        { t: "Sin luz no viene nadie: dejá plata para los faroles.", done: () => false },
      ],
    },
    {
      key: "lasiestadelkoala",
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
      news: "Los koalas duermen casi todo el día y comen hojas de noche. Van en grupo y con árboles.",
      start: (S) => {
        avenue(S, 16, 11, 6);
      },
      goals: [
        happyGoal("3 koalas y 3 mapaches felices", { koala: 3, mapache: 3 }, game),
        cozyGoal("koala", 3, game),
        crowdGoal(44, game),
      ],
      steps: [
        { t: "Koalas y mapaches viven aparte: un corral para cada uno, con árboles.", done: (S) => S.encs.length > 1 },
        { t: "Dales árboles, piso y comida para que estén cómodos, y luz para que venga la gente.", done: () => false },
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
      news: "Noche especial: la gente viene por las luces y se queda si está cómoda. Escuchá lo que dicen.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("5 lémures felices", { lemur: 5 }, game),
        lightGoal(95, game),
        { asks: "people", t: "75% de la gente contenta", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
      ],
      steps: [
        { t: "Los lémures van de a cinco, con pasto y algo de roca.", done: (S) => game.count(S, "lemur") >= 5 },
        { t: "Casi todo el camino tiene que quedar con luz, y la gente pide comida, bebida y baño.", done: () => false },
      ],
    },
    {
      key: "lagrannoche",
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
      news: "Nivel complejo de la noche: seis especies que se despiertan con la luna, cada una en su corral, y todo el zoo con luz. Los corrales grandes cuestan más por segundo.",
      start: (S) => {
        avenue(S, 16, 11, 1);
      },
      goals: [
        happyGoal("3 mapaches, 2 pandas rojos, 3 koalas, 5 lémures, 2 zorros y 3 lobos felices", { mapache: 3, pandarojo: 2, koala: 3, lemur: 5, zorro: 2, lobo: 3 }, game),
        wellGoal(12, game),
        crowdGoal(140, game),
      ],
      steps: [
        { t: "Nivel complejo de la noche: seis corrales y faroles en cada camino nuevo. Planeá antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Tocá cada corral y mirá qué le falta para estar mejor.", done: () => false },
      ],
    },
    {
      key: "paraarriba",
      name: "Para arriba",
      W: 12,
      H: 9,
      money: 3400,
      wx: "sol",
      events: ["escuela", "viral"],
      eventGap: 60,
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:agua", "h:subir", "h:bajar", "o:agua", "o:comida", "a:ibice", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      news: "En la montaña hay poco lugar, así que se construye para arriba. Con Subir levantás el piso hasta 3 escalones, y arriba de todo hay nieve.",
      start: (S) => {
        avenue(S, 12, 9, 5);
      },
      goals: [
        happyGoal("3 íbices felices", { ibice: 3 }, game),
        heightGoal(12, game),
        photoGoal("ibice"),
      ],
      steps: [
        { t: "Un corral con roca y pasto para <b>3 íbices</b>.", tool: "recinto", done: (S) => game.count(S, "ibice") >= 3 },
        { t: "Tocá <b>Subir</b> y pasá el dedo por el piso del corral. Cada pasada levanta un escalón.", tool: "h:subir", done: () => game.stepsUp >= 12 },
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
      news: "El leopardo de las nieves vigila desde lo más alto: quiere un cuadradito de 3 escalones y un arbusto para esconderse.",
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
        { t: "Si el corral no puede crecer para los costados, crece para arriba: 3 escalones valen un cuadradito.", tool: "h:subir", done: () => false },
      ],
    },
    {
      key: "vecinosapretados",
      name: "Vecinos apretados",
      W: 12,
      H: 9,
      money: 3000,
      wx: "sol",
      events: ["escuela", "viral", "hambre"],
      eventGap: 45,
      tools: ["camino", "p:pasto", "p:roca", "p:tierra", "h:subir", "h:bajar", "o:agua", "o:comida", "o:juguete", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: false,
      news: "Tres corrales chicos que no se pueden agrandar, y a todos les falta lugar. Son trepadores: dales lomas.",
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
        wellGoal(11, game, 8),
        budgetGoal(1500),
      ],
      steps: [
        { t: "Tocá <b>Subir</b> y levantá el piso de cada corral: cada 3 escalones valen un cuadradito más.", tool: "h:subir", done: () => game.stepsUp >= 9 },
        { t: "Subir cuesta por escalón: mirá en cada corral cuántos le faltan.", done: () => false },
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
      news: "La gente sube hasta acá para ver a los íbices en lo más alto. Dales un corral perfecto, y a la gente, dónde comer y descansar.",
      start: (S) => {
        avenue(S, 14, 9, 1);
      },
      goals: [
        comfyGoal("3 íbices con 10/10: 14 cuadraditos, roca, pasto y 15 escalones", ["ibice"], 3, game, 10),
        happyGoal("1 leopardo de las nieves feliz", { irbis: 1 }, game),
        { asks: "people", t: "75% de la gente contenta", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
      ],
      steps: [
        { t: "Un corral para los íbices y otro, aparte, para el leopardo de las nieves.", done: (S) => S.encs.length > 1 },
        { t: "La gente pide comida, bebida y baño. Tocá Visitantes y mirá qué dicen.", done: () => false },
      ],
    },
    {
      key: "lacumbre",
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
      news: "Nivel complejo de la montaña: seis especies trepadoras. Cada cuadradito de corral cuesta plata por segundo, pero subir el piso se paga una sola vez.",
      start: (S) => {
        avenue(S, 14, 10, 1);
      },
      goals: [
        happyGoal("3 íbices, 1 leopardo de las nieves, 3 alpacas, 5 cabras, 1 puma y 2 pandas rojos felices", { ibice: 3, irbis: 1, alpaca: 3, cabra: 5, puma: 1, pandarojo: 2 }, game),
        wellGoal(10, game, 8),
        crowdGoal(130, game),
      ],
      steps: [
        { t: "Nivel complejo de la montaña: seis corrales en poco lugar. Planeá antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "¿Terreno nuevo o lomas? El terreno cuesta por segundo; los escalones, una sola vez.", done: () => false },
      ],
    },
    {
      key: "elpangolin",
      name: "El bicho con escamas",
      W: 12,
      H: 9,
      money: 3000,
      wx: "sol",
      events: ["escuela", "viral", "hambre"],
      eventGap: 55,
      tools: ["recinto", "camino", "p:pasto", "p:tierra", "o:agua", "o:comida", "a:pangolin", "d:arbol", "d:arbusto", "d:flores", "d:tronco", "d:banco", "borrar"],
      edit: true,
      news: "El pangolín se asusta con el ruido. Hacen ruido los caminos y los puestos: que le toquen un solo lado del corral.",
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
        { t: "Armale el corral al <b>pangolín</b> lejos de los caminos. Los lados con ruido se pintan de rojo.", tool: "recinto", done: (S) => game.count(S, "pangolin") >= 1 },
        { t: "Si ya lo hiciste al lado de un camino, sacá ese pedazo de camino con Quitar.", tool: "borrar", done: () => false },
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
      news: "Tiene rayas, pero no es una cebra: el okapi vive solo o de a dos, entre árboles y sin ruido.",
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
      news: "Dos linces con 10/10 en el mismo corral tienen cría. Y a la gente le gusta verlos, pero de lejos.",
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
        { asks: "people", t: "75% de la gente contenta", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
      ],
      steps: [
        { t: "Los linces, lejos de los conejos y de los caminos.", done: (S) => game.count(S, "lince") >= 1 },
        { t: "Para que nazca una cría hacen falta <b>dos adultos juntos</b> con 10/10.", done: () => false },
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
      news: "Acá sobra ruido. Sacá los caminos y puestos de más, pero dejale a la gente por dónde pasar.",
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
        { asks: "people", t: "75% de la gente contenta", ok: () => game.satCache >= 75, prog: () => game.satCache + "%/75%" },
        budgetGoal(1300),
      ],
      steps: [
        { t: "Tocá un corral: los lados con ruido se pintan de rojo.", done: () => false },
        { t: "El puesto se puede sacar de al lado del corral y poner otro más lejos.", tool: "borrar", done: () => false },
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
      news: "Nivel complejo del refugio: que nazcan tres crías, cada una de un animal del que quedan pocos. Necesitan silencio, y vos necesitás visitas.",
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
        { t: "Nivel complejo del refugio: tres parejas en silencio. Planeá antes de gastar.", done: (S) => S.encs.length > 0 },
        { t: "Los gorilas y los pandas rojos no se asustan: ponelos cerca del camino y dejá lo tranquilo para los demás.", done: () => false },
      ],
    },
  ]));
  for (const level of levels) level.stages = stagesOf(level, game);
  return levels;
}
