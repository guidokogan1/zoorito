import { strings } from "./strings.js";
// Presupuesto inclusivo. El texto puede cambiar sin alterar la condición de victoria.
function budgetGoal(budget) {
  return { budget, t: "Gastá hasta $" + budget.toLocaleString("es-AR"), ok: (state) => state.spent <= budget * (1 + 0.1 * (state.ease || 0)) };
}

const cell = (c, r) => c + "," + r;
const grass = () => "pasto";

function pen(S, id, c0, r0, w, h, floor) {
  S.encs.push({ id, c0, r0, w, h });
  if (floor) for (let c = 0; c < w; c++) for (let r = 0; r < h; r++) S.terr[cell(c0 + c, r0 + r)] = floor(c, r, w, h);
}

function herd(S, sp, n, enc) {
  for (let i = 0; i < n; i++) S.anims.push({ id: ++S.nid, sp, enc });
}

function road(S, c0, r0, c1, r1) {
  for (let c = Math.min(c0, c1); c <= Math.max(c0, c1); c++)
    for (let r = Math.min(r0, r1); r <= Math.max(r0, r1); r++) S.paths[cell(c, r)] = "arena";
}

function care(S, c0, r0, w, h, items) {
  const spots = [[c0, r0], [c0 + w - 1, r0 + h - 1], [c0 + w - 1, r0], [c0, r0 + h - 1]];
  items.forEach((t, i) => S.objs.push({ t, c: spots[i][0], r: spots[i][1] }));
}

const sided = (left, right, share) => (c, r, w) => (c < Math.round(w * share) ? left : right);

const easeShare = (S) => 1 - 0.15 * (S.ease || 0);

function earnGoal(amount, game) {
  const total = amount.toLocaleString("es-AR");
  return {
    t: "Juntá $" + total + " ganados con el zoo, sin contar la plata del inicio",
    ok: (S) => S.earned >= amount * easeShare(S),
    prog: (S) => game.fmt(Math.min(amount, Math.round(S.earned / easeShare(S)))) + "/" + total,
  };
}

function happyGoal(t, wants, game) {
  const total = Object.values(wants).reduce((a, b) => a + b, 0);
  return {
    t,
    ok: (S) => Object.entries(wants).every(([sp, n]) => game.happy(S, sp) >= n),
    prog: (S) => Object.entries(wants).reduce((a, [sp, n]) => a + Math.min(n, game.happy(S, sp)), 0) + "/" + total,
  };
}

const comfyCount = (game, kinds, min) =>
  game.groupsCache
    .filter((g) => kinds.includes(g.k) && g.mood === "feliz" && g.score >= min)
    .reduce((t, g) => t + g.cnt, 0);

function comfyGoal(t, kinds, n, game, min = 8) {
  return {
    t,
    ok: () => comfyCount(game, kinds, min) >= n,
    prog: () => Math.min(n, comfyCount(game, kinds, min)) + "/" + n,
  };
}

function beautyGoal(n, game) {
  return { t: "Belleza " + n, ok: () => game.belCache >= n, prog: () => game.belCache + "/" + n };
}

function holdGoal(hours, min, game) {
  const spanOf = (S) => hours * 15 * (1 - 0.25 * (S.ease || 0));
  const key = "h" + hours;
  const since = (S) => (S.hold && S.hold[key] != null ? S.gt - S.hold[key] : 0);
  return {
    t: "Todos felices " + hours + " h seguidas",
    ok: (S) => {
      S.hold = S.hold || {};
      if (!(game.allHappy() && game.happyAll() >= min)) {
        delete S.hold[key];
        return false;
      }
      if (S.hold[key] == null) S.hold[key] = S.gt;
      return since(S) >= spanOf(S);
    },
    prog: (S) => Math.min(hours, Math.floor(since(S) / 15)) + "/" + hours + " h",
  };
}

const guidedUntil = (count, list) => list.map((level, i) => (i < count ? level : { ...level, hints: level.steps, steps: [] }));

const PEN_STEP = "Tocá su globito para ver qué les falta.";

// El orden identifica las partidas guardadas. Consultar el estado al jugar, nunca al registrar.
export function createLevels(ALL, game) {
  return guidedUntil(5, [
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
      news: "Dos caballos necesitan 5 cuadraditos con pasto, agua y comida.",
      start: (S) => {
        pen(S, 1, 3, 2, 3, 3);
      },
      goals: [
        happyGoal("2 caballos felices", { caballo: 2 }, game),
        budgetGoal(750),
        earnGoal(300, game),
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
          mobile: "¡Está feliz! Traé otro caballo.",
          t: "¡Está feliz! Traé <b>otro caballo</b>: viven en pareja y el corral tiene lugar para los dos.",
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
        pen(S, 1, 3, 2, 3, 3, grass);
      },
      goals: [
        happyGoal("3 alpacas felices", { alpaca: 3 }, game),
        budgetGoal(850),
        earnGoal(400, game),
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
      news: "Cuatro ovejas necesitan 7 cuadraditos y el corral tiene 4: hay que agrandarlo.",
      start: (S) => {
        pen(S, 1, 5, 3, 2, 2, grass);
        herd(S, "oveja", 4, 1);
      },
      goals: [
        happyGoal("4 ovejas felices", { oveja: 4 }, game),
        budgetGoal(400),
        earnGoal(400, game),
      ],
      steps: [
        {
          mobile: "Las ovejas están <b>apretadas</b>. Tocá el corral, el <b>lápiz</b>, y arrastrá una flecha hacia afuera.",
          t: "Las ovejas están <b>apretadas</b>: tienen 4 cuadraditos y necesitan 7. Tocá el corral y arrastrá una de las <b>flechas</b> hacia afuera.",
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
        {
          t: "Camino al corral y puesto de comida",
          ok: (S) => game.reachEnc(S) > 0 && (S.deco || []).some((d) => d.t === "puesto"),
        },
        beautyGoal(30, game),
        earnGoal(500, game),
      ],
      steps: [
        {
          t: "La gente quiere ver los caballos de cerca. Abrí <b>Caminos</b> y trazá uno desde el borde de abajo hasta el corral.",
          tool: "camino",
          done: (S) => game.reachEnc(S) > 0,
        },
        {
          t: "Ahora un <b>puesto de comida</b> al lado del camino: <b>Servicios › Comida</b>.",
          tool: "d:puesto",
          done: (S) => (S.deco || []).some((d) => d.t === "puesto"),
        },
        { t: "Ahora sumá <b>belleza</b>: flores y un banco desde <b>Construir › Decoración</b>. Todo lo lindo que pongas suma puntos de belleza.", done: () => false },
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
      news: "Tres cerdos y un corral que dibujás vos: 3 cuadraditos y tierra para revolcarse.",
      start: (S) => {
        pen(S, 1, 1, 1, 4, 3, grass);
        care(S, 1, 1, 4, 3, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
        road(S, 0, 4, 11, 4);
        road(S, 6, 5, 6, 8);
      },
      goals: [
        happyGoal("3 cerdos felices", { cerdo: 3 }, game),
        budgetGoal(900),
        earnGoal(600, game),
      ],
      steps: [
        {
          t: "Esta vez el corral lo hacés vos. Elegí <b>Corral</b> y dibujá uno al lado del camino arrastrando. El más chico ya tiene 4 cuadraditos.",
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
      news: "Cada especie en su corral: burros 5 cuadraditos, ciervos 6 cuadraditos.",
      start: (S) => {
        road(S, 6, 5, 6, 8);
      },
      goals: [
        happyGoal("2 burros y 2 ciervos felices", { burro: 2, ciervo: 2 }, game),
        budgetGoal(1850),
        comfyGoal("Ciervos cómodos: pasto, un arbusto y 9 cuadraditos", ["ciervo"], 2, game),
      ],
      steps: [
        {
          t: "Los burros son de granja y los ciervos del bosque: cada uno va en su corral. Elegí <b>Corral</b> y dibujá uno de al menos 5 cuadraditos arrastrando.",
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        { t: "Tocalo, <b>Animales</b>, y traé 2 burros.", done: (S) => game.count(S, "burro") >= 2 },
        {
          t: "Ahora otro <b>corral</b> aparte para los ciervos. Para que estén cómodos: 9 cuadraditos, piso de pasto y un arbusto adentro, que son asustadizos.",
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
          t: "Tocá <b>Zoo</b>, abajo, y elegí <b>Equipo</b>. El <b>cuidador</b> repone comida y agua; el <b>limpiador</b> retira lo que ensucian. Cada uno cobra $0,8 por segundo.",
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
      news: "Un cazador: 9 cuadraditos propios, lejos de los caballos.",
      start: (S) => {
        pen(S, 1, 1, 1, 4, 3, grass);
        care(S, 1, 1, 4, 3, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
        road(S, 0, 4, 13, 4);
        road(S, 7, 5, 7, 9);
      },
      goals: [
        happyGoal("2 lobos felices sin asustar a los caballos", { lobo: 2, caballo: 2 }, game),
        budgetGoal(1050),
        earnGoal(700, game),
      ],
      steps: [
        {
          t: "Los lobos cazan: si los ponés con los caballos, se asustan. Dibujá un <b>corral aparte</b> de 9 cuadraditos.",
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
        road(S, 6, 5, 6, 8);
      },
      goals: [
        happyGoal("2 caballos y 2 burros felices", { caballo: 2, burro: 2 }, game),
        budgetGoal(1250),
        beautyGoal(35, game),
      ],
      steps: [
        {
          t: "Acá no hay bebederos. Pintá un poco de <b>Agua</b> en un rincón: es su laguna.",
          tool: "p:agua",
          done: (S) => Object.values(S.terr).includes("agua"),
        },
        {
          t: "Caballos y burros son de granja: pueden vivir juntos. Dos y dos suman 9 cuadraditos y el corral tiene 15. Traelos.",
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
        pen(S, 1, 1, 1, 4, 3, grass);
        pen(S, 2, 8, 1, 4, 3, sided("roca", "pasto", 0.4));
        pen(S, 3, 1, 5, 4, 3, (c, r) => ((c + r) % 4 === 0 ? "tierra" : "pasto"));
        care(S, 1, 1, 4, 3, ["agua", "comida"]);
        care(S, 8, 1, 4, 3, ["agua", "comida"]);
        care(S, 1, 5, 4, 3, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
        herd(S, "alpaca", 3, 2);
        herd(S, "burro", 2, 3);
        road(S, 0, 4, 13, 4);
        road(S, 7, 5, 7, 9);
      },
      goals: [
        {
          t: "Comida, bebidas y baños para la gente",
          ok: () => game.svcHave("comida") && game.svcHave("bebida") && game.svcHave("bano"),
        },
        earnGoal(1500, game),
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
        pen(S, 1, 1, 1, 4, 3, grass);
        care(S, 1, 1, 4, 3, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
        road(S, 0, 4, 15, 4);
        road(S, 8, 5, 8, 10);
      },
      goals: [
        {
          t: "9 animales felices de 3 especies",
          ok: () => game.happyAll() >= 9 && game.spHappy() >= 3,
          prog: () => Math.min(9, game.happyAll()) + "/9",
        },
        holdGoal(5, 9, game),
        earnGoal(4000, game),
      ],
      steps: [
        {
          t: "Primer jefe: todo lo que aprendiste junto. Desde ahora pasan cosas: lluvia, chicos de escuela, alguno que se escapa.",
          done: (S) => S.encs.length > 1,
        },
        { t: "Sumá animales hasta tener nueve de tres especies. Los de granja pueden compartir.", done: () => game.happyAll() >= 9 },
        { t: "Ahora aguantá: que estén todos felices cinco horas seguidas.", done: () => false },
      ],
    },
    {
      key: "elpozo",
      name: "El pozo",
      W: 12,
      H: 9,
      money: 2000,
      wx: "calor",
      tools: ["recinto", "camino", "p:arena", "p:roca", "o:agua", "o:comida", "o:sombra", "a:camello", "d:arbusto", "d:piedra", "borrar"],
      edit: true,
      limits: { agua: 1, laguna: 0 },
      events: ["hambre", "donacion"],
      eventGap: 75,
      news: "En el desierto el pozo da para un solo bebedero. Al camello le alcanza.",
      start: (S) => {
        road(S, 0, 4, 11, 4);
        road(S, 6, 5, 6, 8);
      },
      goals: [
        happyGoal("3 camellos felices", { camello: 3 }, game),
        budgetGoal(1750),
        earnGoal(1500, game),
      ],
      steps: [
        {
          t: "Llegaste al <b>desierto</b>: el agua es poca y el pozo da para <b>un solo bebedero</b>. Por suerte el camello casi no toma: uno alcanza para doce.",
          done: (S) => S.encs.length > 0,
        },
        { t: "Dibujá un corral de 9 cuadraditos y traé <b>3 camellos</b>. Quieren mucha <b>arena</b>.", done: (S) => game.count(S, "camello") >= 3 },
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
      tools: ["recinto", "p:roca", "p:pasto", "p:arena", "o:agua", "o:comida", "o:sombra", "a:cabra", "d:arbusto", "d:piedra", "d:flores", "d:banco", "borrar"],
      edit: true,
      limits: { agua: 2, laguna: 0 },
      events: ["hambre", "escuela"],
      eventGap: 70,
      news: "Cuatro cabras al sol del desierto: sombra, roca y un solo bebedero libre.",
      start: (S) => {
        pen(S, 1, 1, 1, 3, 3, sided("arena", "roca", 0.7));
        care(S, 1, 1, 3, 3, ["agua", "comida"]);
        herd(S, "camello", 3, 1);
        road(S, 0, 4, 11, 4);
        road(S, 6, 5, 6, 8);
      },
      goals: [
        happyGoal("4 cabras y 3 camellos felices", { cabra: 4, camello: 3 }, game),
        budgetGoal(1150),
        beautyGoal(30, game),
      ],
      steps: [
        {
          t: "Las cabras son de granja: no viven con los camellos. Dibujales un <b>corral aparte</b> de 7 cuadraditos.",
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
      money: 3200,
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
        "borrar",
      ],
      edit: true,
      limits: { agua: 2, laguna: 0 },
      events: ["hambre", "donacion", "escuela"],
      eventGap: 70,
      news: "Dos bebederos para todo el zoo y diez animales: elegí a los que toman poco.",
      start: (S) => {
        road(S, 0, 5, 13, 5);
        road(S, 7, 6, 7, 9);
      },
      goals: [
        { t: "10 animales felices", ok: () => game.happyAll() >= 10, prog: () => Math.min(10, game.happyAll()) + "/10" },
        budgetGoal(2600),
        earnGoal(2500, game),
      ],
      steps: [
        {
          t: "El pozo da para <b>dos bebederos</b>. Uno alcanza para 3 burros, 6 cabras o zorros, o 12 camellos. Pensá a quién traés.",
          done: (S) => S.encs.length > 0,
        },
        {
          t: "Los <b>zorros del desierto</b> son chiquitos y viven aparte: 2 cuadraditos les alcanzan.",
          done: (S) => game.count(S, "zorro") >= 2,
        },
        { t: "Llegá a diez animales felices.", done: () => false },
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
        "borrar",
      ],
      edit: true,
      limits: { agua: 0, laguna: 3 },
      events: ["hambre", "donacion", "escuela"],
      eventGap: 70,
      news: "Se secó el pozo. Quedan tres casilleros de agua para tres corrales.",
      start: (S) => {
        road(S, 0, 5, 13, 5);
        road(S, 7, 6, 7, 9);
      },
      goals: [
        happyGoal("Camellos, cabras y zorros felices", { camello: 2, cabra: 3, zorro: 2 }, game),
        beautyGoal(40, game),
        earnGoal(3500, game),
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
      money: 3500,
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
        "borrar",
      ],
      edit: true,
      limits: { agua: 2, laguna: 2 },
      events: ["hambre", "escape", "inspector", "viral"],
      eventGap: 45,
      news: "Catorce animales, dos bebederos, dos charcos y un desierto que no perdona.",
      start: (S) => {
        pen(S, 1, 1, 1, 4, 4, sided("arena", "roca", 0.75));
        care(S, 1, 1, 4, 4, ["agua", "comida"]);
        herd(S, "camello", 3, 1);
        road(S, 0, 5, 15, 5);
        road(S, 8, 6, 8, 10);
      },
      goals: [
        { t: "14 animales felices", ok: () => game.happyAll() >= 14, prog: () => Math.min(14, game.happyAll()) + "/14" },
        holdGoal(6, 14, game),
        earnGoal(7000, game),
      ],
      steps: [
        {
          t: "Jefe del desierto. Los camellos ya usan un bebedero: te queda <b>uno</b> y <b>dos charcos</b> para todos los demás.",
          done: (S) => S.encs.length > 1,
        },
        { t: "Llegá a catorce animales felices. El hambre y las fugas no avisan.", done: () => game.happyAll() >= 14 },
        { t: "Aguantá seis horas con todos felices.", done: () => false },
      ],
    },
    {
      key: "lamanada",
      name: "La manada",
      W: 14,
      H: 10,
      money: 700,
      wx: "sol",
      tools: ["recinto", "camino", "p:pasto", "p:arena", "o:agua", "o:comida", "a:cebra", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      events: ["escape", "lluvia", "escuela", "cria", "donacion"],
      eventGap: 65,
      news: "Dos cebras solas están tristes: viven en manada, de tres o más.",
      start: (S) => {
        pen(S, 1, 1, 1, 4, 4, sided("pasto", "arena", 0.7));
        care(S, 1, 1, 4, 4, ["agua", "comida"]);
        herd(S, "cebra", 2, 1);
        road(S, 0, 5, 13, 5);
        road(S, 7, 6, 7, 9);
      },
      goals: [
        happyGoal("3 cebras felices", { cebra: 3 }, game),
        budgetGoal(500),
        earnGoal(2500, game),
      ],
      steps: [
        {
          t: "Llegaste a la <b>sabana</b>. Tocá el globito de las cebras: están solas. Viven en <b>manada</b>, de tres o más.",
          done: (S) => game.count(S, "cebra") >= 3,
        },
        { t: "Con tres ya están bien. Ahora que la gente venga a verlas.", done: () => false },
      ],
    },
    {
      key: "cuelloslargos",
      name: "Cuellos largos",
      W: 16,
      H: 11,
      money: 2300,
      wx: "sol",
      tools: ["recinto", "camino", "p:pasto", "p:arena", "p:tierra", "o:agua", "o:comida", "a:cebra", "a:jirafa", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      events: ["escape", "lluvia", "escuela", "cria", "donacion"],
      eventGap: 65,
      news: "Dos jirafas se suman a las cebras. En un corral compartido los cuadraditos se suman.",
      start: (S) => {
        pen(S, 1, 1, 1, 4, 4, sided("pasto", "arena", 0.7));
        care(S, 1, 1, 4, 4, ["agua", "comida"]);
        herd(S, "cebra", 3, 1);
        road(S, 0, 5, 15, 5);
        road(S, 8, 6, 8, 10);
      },
      goals: [
        happyGoal("3 cebras y 2 jirafas felices", { cebra: 3, jirafa: 2 }, game),
        budgetGoal(1800),
        beautyGoal(45, game),
      ],
      steps: [
        {
          t: "Cebras y jirafas son de la sabana y comparten corral, pero los cuadraditos se suman: 14 de las cebras y 14 de las jirafas. Tocá el corral y <b>agrandalo</b> a 28 cuadraditos.",
          done: (S) => S.encs[0] && S.encs[0].w * S.encs[0].h >= 28,
        },
        {
          t: "Traé <b>2 jirafas</b>. Comen hojas: quieren un <b>árbol</b> adentro del corral.",
          done: (S) => game.count(S, "jirafa") >= 2,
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
      outerPath: "arena",
      money: 4400,
      wx: "sol",
      events: ["escape", "lluvia", "escuela", "cria", "donacion"],
      eventGap: 65,
      tools: ["recinto", "camino", "c:piedra", "p:pasto", "p:tierra", "p:agua", "o:agua", "o:comida", "a:elefante", "d:arbol", "borrar"],
      edit: true,
      news: "Dos elefantes necesitan 28 cuadraditos: comprá terreno.",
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
        road(S, 0, 4, 11, 4);
        road(S, 6, 0, 6, 8);
      },
      goals: [
        happyGoal("2 elefantes felices", { elefante: 2 }, game),
        budgetGoal(4000),
        earnGoal(3500, game),
      ],
      steps: [
        {
          mobile: "Los elefantes necesitan 28 cuadraditos y acá no entran. Abrí <b>Terreno</b> y comprá dos lotes pegados.",
          t: "Los elefantes necesitan 28 cuadraditos y acá no entran. Abrí <b>Terreno</b>, abajo, y comprá dos lotes pegados.",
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
      money: 2600,
      wx: "sol",
      events: ["escape", "lluvia", "escuela", "cria", "donacion"],
      eventGap: 65,
      tools: ["recinto", "p:pasto", "p:arena", "p:tierra", "o:agua", "o:comida", "a:leon", "a:cebra", "d:arbol", "d:arbusto", "borrar"],
      edit: true,
      news: "Leones: cazadores, con 6 cuadraditos propios.",
      start: (S) => {
        pen(S, 1, 1, 1, 6, 3, sided("arena", "pasto", 0.3));
        care(S, 1, 1, 6, 3, ["agua", "comida"]);
        herd(S, "cebra", 3, 1);
        road(S, 0, 4, 15, 4);
        road(S, 8, 5, 8, 10);
      },
      goals: [
        happyGoal("2 leones felices sin asustar a las cebras", { leon: 2, cebra: 3 }, game),
        budgetGoal(2200),
        earnGoal(3500, game),
      ],
      steps: [
        {
          t: "Los leones cazan: lejos de las cebras. Dibujá un corral aparte de al menos 6 cuadraditos.",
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
        pen(S, 1, 1, 1, 5, 4, sided("pasto", "arena", 0.7));
        care(S, 1, 1, 5, 4, ["agua", "comida"]);
        herd(S, "cebra", 3, 1);
        pen(S, 2, 8, 2, 3, 3, sided("arena", "pasto", 0.7));
        care(S, 8, 2, 3, 3, ["agua", "comida"]);
        herd(S, "leon", 2, 2);
        road(S, 0, 5, 17, 5);
        road(S, 9, 6, 9, 11);
      },
      goals: [
        {
          t: "12 animales felices de 4 especies",
          ok: () => game.happyAll() >= 12 && game.spHappy() >= 4,
          prog: () => Math.min(12, game.happyAll()) + "/12",
        },
        holdGoal(6, 12, game),
        earnGoal(10000, game),
      ],
      steps: [
        {
          t: "Jefe de la sabana: cebras y leones ya están. Sumá dos especies más hasta tener doce animales felices.",
          done: () => game.spHappy() >= 4,
        },
        { t: "Si un león se escapa, atrapalo rápido: las cebras se asustan.", done: () => game.happyAll() >= 12 },
        { t: "Aguantá seis horas con todos felices.", done: () => false },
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
      news: "Hipopótamos: 6 cuadraditos con mucha agua y sombra.",
      start: (S) => {
        road(S, 0, 5, 13, 5);
      },
      goals: [
        happyGoal("2 hipopótamos felices", { hipopotamo: 2 }, game),
        budgetGoal(2100),
        beautyGoal(55, game),
      ],
      steps: [
        {
          t: "Los hipopótamos quieren un río: dibujá un corral de al menos 6 cuadraditos y pintá mucha <b>agua</b> adentro.",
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
        pen(S, 1, 1, 1, 4, 4, sided("agua", "pasto", 0.5));
        care(S, 1, 1, 4, 4, ["comida"]);
        herd(S, "hipopotamo", 2, 1);
        pen(S, 2, 6, 1, 4, 4, grass);
        care(S, 6, 1, 4, 4, ["agua", "comida"]);
        herd(S, "ciervo", 2, 2);
        pen(S, 3, 11, 1, 4, 4, sided("pasto", "tierra", 0.6));
        care(S, 11, 1, 4, 4, ["agua", "comida"]);
        herd(S, "burro", 2, 3);
        road(S, 0, 5, 15, 5);
        road(S, 8, 6, 8, 10);
      },
      goals: [
        earnGoal(4000, game),
        beautyGoal(60, game),
        holdGoal(4, 6, game),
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
      money: 1800,
      wx: "sol",
      tools: ["recinto", "camino", "p:pasto", "p:roca", "p:agua", "p:tierra", "o:agua", "o:comida", "a:oso", "d:pino", "d:arbol", "d:arbusto", "d:piedra", "borrar"],
      edit: true,
      events: ["lluvia", "escuela", "cria"],
      eventGap: 60,
      news: "Un oso pide 21 cuadraditos para él solo, con pasto, roca y agua para nadar.",
      start: (S) => {
        road(S, 0, 5, 15, 5);
        road(S, 8, 6, 8, 10);
      },
      goals: [
        happyGoal("Un oso feliz", { oso: 1 }, game),
        budgetGoal(1400),
        earnGoal(3500, game),
      ],
      steps: [
        {
          t: "El oso es grande y caro: un error sale caro. Necesita <b>21 cuadraditos</b> para él solo. Dibujá el corral antes de traerlo.",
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
        road(S, 0, 5, 13, 5);
        road(S, 7, 6, 7, 9);
      },
      goals: [
        happyGoal("Un tigre feliz", { tigre: 1 }, game),
        budgetGoal(1350),
        earnGoal(4000, game),
      ],
      steps: [
        {
          t: "El tigre vive solo: corral de 6 cuadraditos con algo de <b>agua</b>, que le encanta nadar.",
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
        pen(S, 1, 1, 1, 4, 4, sided("agua", "pasto", 0.5));
        care(S, 1, 1, 4, 4, ["comida"]);
        herd(S, "hipopotamo", 2, 1);
        road(S, 0, 5, 17, 5);
        road(S, 9, 6, 9, 11);
      },
      goals: [
        happyGoal("Hipopótamos, oso, tigre y elefantes felices", { hipopotamo: 2, oso: 1, tigre: 1, elefante: 2 }, game),
        holdGoal(8, 6, game),
        earnGoal(12500, game),
      ],
      steps: [
        {
          t: "Jefe del río: un oso, un tigre y dos elefantes, cada uno en su corral. Sumá los cuadraditos antes de dibujar: no sobra lugar ni plata.",
          done: (S) => S.encs.length > 1,
        },
        { t: "Cuando estén todos, aguantá ocho horas con todos felices.", done: () => false },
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
      news: "Inquietos: viven aparte y quieren jugar. Les alcanza con 2 cuadraditos.",
      start: (S) => {
        road(S, 0, 4, 13, 4);
        pen(S, 1, 1, 1, 3, 3, grass);
        care(S, 1, 1, 3, 3, ["agua", "comida"]);
        herd(S, "oveja", 2, 1);
      },
      goals: [
        happyGoal("4 babuinos felices", { mono: 4 }, game),
        budgetGoal(1850),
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
      money: 1700,
      wx: "sol",
      tools: ["recinto", "camino", "p:tierra", "p:pasto", "p:agua", "o:agua", "o:comida", "a:rinoceronte", "d:arbol", "d:arbusto", "d:piedra", "borrar"],
      edit: true,
      events: ["escape", "viral", "influencer", "cria"],
      eventGap: 60,
      news: "Grande, caro y de tierra: 14 cuadraditos con barro para revolcarse.",
      start: (S) => {
        road(S, 0, 5, 13, 5);
        road(S, 7, 6, 7, 9);
      },
      goals: [
        happyGoal("Un rinoceronte feliz", { rinoceronte: 1 }, game),
        budgetGoal(1350),
        earnGoal(4000, game),
      ],
      steps: [
        {
          t: "El rinoceronte necesita <b>14 cuadraditos</b> y mucha <b>tierra</b>. Sale caro: planeá el corral antes de comprar.",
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
        pen(S, 1, 1, 1, 4, 3, grass);
        pen(S, 2, 8, 1, 3, 3, grass);
        pen(S, 3, 1, 5, 3, 3, sided("roca", "pasto", 0.4));
        care(S, 1, 1, 4, 3, ["agua", "comida"]);
        care(S, 8, 1, 3, 3, ["agua", "comida", "comida"]);
        care(S, 1, 5, 3, 3, ["agua", "comida", "comida"]);
        herd(S, "caballo", 2, 1);
        herd(S, "oveja", 3, 2);
        herd(S, "cabra", 3, 3);
        road(S, 0, 4, 13, 4);
        road(S, 7, 5, 7, 9);
      },
      goals: [
        { t: "70% de la gente contenta", ok: () => game.satCache >= 70, prog: () => game.satCache + "%/70%" },
        { t: "Entrada a $20 o más con 60% contentos", ok: () => game.priceOf() >= 20 && game.satCache >= 60 },
        earnGoal(5000, game),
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
      tools: ["recinto", "camino", "c:piedra", "p:pasto", "o:agua", "o:comida", "o:juguete", "a:real", "d:arbol", "d:pino", "d:arbusto", "d:flores", "d:banco", "d:farol", "d:fuente", "borrar"],
      edit: true,
      events: ["escape", "viral", "influencer", "inspector"],
      eventGap: 60,
      news: "Llega el ciervo real, la estrella del zoo: quiere 12 cuadraditos para él solo y un zoo a su altura.",
      start: (S) => {
        pen(S, 1, 1, 1, 4, 3, grass);
        care(S, 1, 1, 4, 3, ["agua", "comida"]);
        herd(S, "ciervo", 2, 1);
        pen(S, 2, 8, 1, 4, 3, sided("roca", "pasto", 0.4));
        care(S, 8, 1, 4, 3, ["agua", "comida"]);
        herd(S, "alpaca", 3, 2);
        road(S, 0, 4, 13, 4);
        road(S, 7, 5, 7, 9);
        S.gift = "real";
      },
      goals: [
        happyGoal("El ciervo real feliz", { real: 1 }, game),
        beautyGoal(70, game),
        holdGoal(6, 6, game),
      ],
      steps: [
        {
          t: "El <b>ciervo real</b> está esperando. Vive solo y quiere 12 cuadraditos de pasto: tocá <b>Ubicar</b> y hacele un corral nuevo.",
          done: (S) => S.anims.some((a) => a.sp === "real"),
        },
        { t: "Es exigente con el lugar: subí la <b>belleza</b> del zoo.", done: () => game.belCache >= 70 },
        { t: "Aguantá seis horas con todos felices.", done: () => false },
      ],
    },
    {
      key: "elpanda",
      name: "El panda",
      boss: true,
      starGate: 10,
      hard: true,
      W: 16,
      H: 11,
      land: { mw: 24, mh: 17 },
      outerPath: "arena",
      money: 8500,
      wx: "sol",
      eventGap: 40,
      tix: true,
      tools: ALL.filter((k) => k !== "a:real"),
      edit: true,
      news: "Tímido, caro y muy famoso. Quiere 6 cuadraditos con árboles.",
      start: (S) => {
        road(S, 8, 0, 8, 10);
      },
      goals: [
        comfyGoal("Panda con 10/10: pasto, 12 cuadraditos y 4 árboles", ["panda"], 1, game, 10),
        { t: "20 animales felices", ok: () => game.happyAll() >= 20, prog: () => Math.min(20, game.happyAll()) + "/20" },
        earnGoal(21000, game),
      ],
      steps: [
        {
          t: "Jefe final: el panda es tímido, caro y quiere árboles cerca. Planeá antes de gastar, y armá un zoo grande alrededor.",
          done: (S) => S.encs.length > 0,
        },
        { t: "Llegá a veinte animales felices: todos los eventos pueden tocar.", done: () => false },
      ],
    },
  ]);
}
