import { strings } from "./strings.js";
// Presupuesto inclusivo. El texto puede cambiar sin alterar la condición de victoria.
function budgetGoal(budget) {
  return { budget, t: "Gastá hasta " + budget.toLocaleString("es-AR"), ok: (state) => state.spent <= budget };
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

function earnGoal(amount, game) {
  const total = amount.toLocaleString("es-AR");
  return {
    t: "Juntá " + total + " de recaudación",
    ok: (S) => S.earned >= amount,
    prog: (S) => game.fmt(Math.min(amount, S.earned)) + "/" + total,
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

const PEN_STEP = "Tocá su globito para ver qué les falta.";
const FARM = ["vaca", "oveja", "cerdo", "cabra"];

// El orden identifica las partidas guardadas. Consultar el estado al jugar, nunca al registrar.
export function createLevels(ALL, game) {
  return [
    {
      key: "primercorral",
      name: "Primer corral",
      W: 22,
      H: 16,
      money: 1000,
      wx: "sol",
      tools: ["p:pasto", "o:agua", "o:comida", "a:caballo", "borrar"],
      edit: false,
      news: "Dos caballos necesitan 150 m² con pasto, agua y comida.",
      start: (S) => {
        pen(S, 1, 6, 3, 10, 8);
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
      name: "Alpacas de montaña",
      W: 22,
      H: 16,
      money: 1000,
      wx: "sol",
      tools: ["p:pasto", "p:roca", "p:arena", "p:agua", "o:agua", "o:comida", "a:alpaca", "borrar"],
      edit: false,
      news: "Cada animal quiere su piso: las alpacas, roca y pasto.",
      start: (S) => {
        pen(S, 1, 5, 4, 12, 7, grass);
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
          t: "Traé <b>3 alpacas</b>. Tres necesitan 300 m² y este corral tiene 336.",
          tool: "a:alpaca",
          done: (S) => game.count(S, "alpaca") >= 3,
        },
        { t: "Tocá su globito: te dice qué les falta.", done: () => false },
      ],
    },
    {
      key: "oladecalor",
      name: "Ola de calor",
      W: 22,
      H: 16,
      money: 700,
      wx: "calor",
      tools: ["p:pasto", "p:roca", "p:tierra", "o:agua", "o:comida", "o:sombra", "o:juguete", "borrar"],
      edit: true,
      news: "Cuatro zorros necesitan 70 m²: agrandá el corral y dales sombra.",
      start: (S) => {
        pen(S, 1, 9, 6, 4, 4, (c, r) => ((c + r) % 3 === 0 ? "roca" : "pasto"));
        herd(S, "zorro", 4, 1);
      },
      goals: [
        happyGoal("4 zorros felices", { zorro: 4 }, game),
        budgetGoal(500),
        earnGoal(500, game),
      ],
      steps: [
        {
          mobile: "Los zorros están apretados: tienen 64 m² y necesitan 70. Tocá el corral y elegí <b>Editar › Agrandar</b>.",
          t: "Los zorros están <b>apretados</b>: tienen 64 m² y necesitan 70. Tocá el corral y elegí <b>Agrandar</b>.",
          done: (S) => S.encs[0] && S.encs[0].w * S.encs[0].h > 16,
        },
        {
          t: "Con este calor quieren <b>sombra</b>: poné sombrillas.",
          tool: "o:sombra",
          done: (S) => game.objs(S, 1, "sombra") >= 2,
        },
        { t: "Tocá su globito para ver qué más les falta.", done: () => false },
      ],
    },
    {
      key: "abrirlaspuertas",
      name: "Abrir las puertas",
      W: 22,
      H: 16,
      money: 700,
      wx: "sol",
      tools: ["camino", "c:piedra", "d:puesto", "d:flores", "d:banco", "borrar"],
      edit: false,
      fix: true,
      news: "Caminos y el primer puesto de comida.",
      start: (S) => {
        pen(S, 1, 6, 2, 10, 8, grass);
        care(S, 6, 2, 10, 8, ["agua", "comida"]);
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
        { t: "Poné flores y un banco para que se vea lindo.", done: () => false },
      ],
    },
    {
      key: "burrosyciervos",
      name: "Burros y ciervos",
      W: 26,
      H: 18,
      money: 2100,
      wx: "sol",
      tools: ["recinto", "p:pasto", "p:tierra", "o:agua", "o:comida", "a:burro", "a:ciervo", "d:arbol", "d:arbusto", "borrar"],
      edit: true,
      fix: true,
      news: "Cada especie en su corral: burros 150 m², ciervos 200 m².",
      start: (S) => {
        road(S, 13, 12, 13, 17);
      },
      goals: [
        happyGoal("2 burros y 2 ciervos felices", { burro: 2, ciervo: 2 }, game),
        budgetGoal(1700),
        comfyGoal("Ciervos cómodos: 300 m²", ["ciervo"], 2, game),
      ],
      steps: [
        {
          t: "Los burros son de granja y los ciervos del bosque: cada uno va en su corral. Elegí <b>Corral</b> y dibujá uno de 150 m² arrastrando.",
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        { t: "Tocalo, <b>Animales</b>, y traé 2 burros.", done: (S) => game.count(S, "burro") >= 2 },
        {
          t: "Ahora otro <b>corral</b> aparte para los ciervos. Con 300 m² van a estar cómodos.",
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        { t: "Traé 2 ciervos a ese corral.", done: (S) => game.count(S, "ciervo") >= 2 },
        {
          t: "Cuando traés animales, el corral se <b>prepara solo</b>: pinta el piso y pone lo que falta. Mirá cómo quedó.",
          done: (S) =>
            (S.fixed || 0) > 0 ||
            (S.encs.length > 1 &&
              game.groupsCache.length > 1 &&
              game.groupsCache.every((g) => g.mood === "feliz")),
        },
        {
          t: strings.tutorial.careIntro,
          done: (S) => (S.keepers || 0) + (S.cleaners || 0) > 0,
        },
        {
          t: "Abrí el <b>Equipo</b> desde un corral. El <b>cuidador</b> repone comida y agua; el <b>limpiador</b> retira lo que ensucian. Cada uno cobra $0,8 por segundo.",
          done: (S) => (S.keepers || 0) > 0 && (S.cleaners || 0) > 0,
        },
      ],
    },
    {
      key: "unzoolindo",
      name: "Un zoo lindo",
      W: 26,
      H: 18,
      money: 1300,
      wx: "sol",
      tools: [
        "camino",
        "c:piedra",
        "c:ladrillo",
        "c:madera",
        "d:banco",
        "d:farol",
        "d:flores",
        "d:fuente",
        "d:arbol",
        "d:pino",
        "d:arbusto",
        "d:tronco",
        "d:piedra",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "Decorar: la belleza trae más gente.",
      start: (S) => {
        pen(S, 1, 2, 2, 10, 8, grass);
        pen(S, 2, 14, 2, 10, 8, sided("roca", "pasto", 0.4));
        care(S, 2, 2, 10, 8, ["agua", "comida"]);
        care(S, 14, 2, 10, 8, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
        herd(S, "alpaca", 2, 2);
        road(S, 0, 10, 25, 10);
        road(S, 13, 11, 13, 17);
      },
      goals: [beautyGoal(70, game), { t: "Una fuente", ok: (S) => (S.deco || []).some((d) => d.t === "fuente") }, earnGoal(600, game)],
      steps: [
        {
          t: "Tocá la <b>belleza</b> arriba a la derecha para ver cómo está tu zoo. Decorá con bancos, faroles y flores al lado del camino.",
          done: () => game.belCache >= 45,
        },
        {
          t: "Cambiá el camino a <b>piedra</b> o <b>ladrillo</b>: pasalo por encima.",
          done: (S) => Object.values(S.paths).some((v) => v !== "arena"),
        },
        { t: "Cuando puedas, una <b>fuente</b>.", done: () => false },
      ],
    },
    {
      key: "ellobo",
      name: "El lobo",
      hard: true,
      W: 28,
      H: 20,
      money: 1500,
      wx: "sol",
      tools: ["recinto", "p:pasto", "p:roca", "o:agua", "o:comida", "a:lobo", "d:arbol", "d:arbusto", "borrar"],
      edit: true,
      fix: true,
      news: "Un cazador: 300 m² propios, lejos de los caballos.",
      start: (S) => {
        pen(S, 1, 2, 2, 10, 8, grass);
        care(S, 2, 2, 10, 8, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
        road(S, 0, 10, 27, 10);
        road(S, 14, 11, 14, 19);
      },
      goals: [
        happyGoal("2 lobos felices sin asustar a los caballos", { lobo: 2, caballo: 2 }, game),
        budgetGoal(1050),
        earnGoal(700, game),
      ],
      steps: [
        {
          t: "Los lobos cazan: si los ponés con los caballos, se asustan. Dibujá un <b>corral aparte</b> de 300 m².",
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
      W: 24,
      H: 18,
      money: 1600,
      wx: "sol",
      tools: ["recinto", "p:pasto", "p:tierra", "p:agua", "o:comida", "a:caballo", "a:burro", "d:arbol", "d:arbusto", "borrar"],
      edit: true,
      fix: true,
      news: "Sin bebederos: una laguna da agua a todo el corral.",
      start: (S) => {
        pen(S, 1, 6, 3, 12, 9);
        road(S, 12, 13, 12, 17);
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
          t: "Caballos y burros son de granja: pueden vivir juntos. Dos y dos suman 300 m² y el corral tiene 432. Traelos.",
          done: (S) => game.count(S, "caballo") >= 2 && game.count(S, "burro") >= 2,
        },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "diadevisitas",
      name: "Día de visitas",
      W: 28,
      H: 20,
      money: 1500,
      wx: "sol",
      tools: ["camino", "c:piedra", "c:ladrillo", "d:puesto", "d:bebidas", "d:banos", "d:banco", "d:farol", "d:flores", "d:arbol", "borrar"],
      edit: true,
      fix: true,
      news: "Mucha gente: comida, bebidas y baños.",
      start: (S) => {
        pen(S, 1, 2, 2, 10, 8, grass);
        pen(S, 2, 16, 2, 10, 8, sided("roca", "pasto", 0.4));
        pen(S, 3, 2, 11, 8, 6, (c, r) => ((c + r) % 4 === 0 ? "tierra" : "pasto"));
        care(S, 2, 2, 10, 8, ["agua", "comida"]);
        care(S, 16, 2, 10, 8, ["agua", "comida"]);
        care(S, 2, 11, 8, 6, ["agua", "comida"]);
        herd(S, "caballo", 2, 1);
        herd(S, "alpaca", 3, 2);
        herd(S, "burro", 2, 3);
        road(S, 0, 10, 27, 10);
        road(S, 14, 11, 14, 19);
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
      key: "granzoo",
      name: "Gran zoo",
      hard: true,
      W: 30,
      H: 22,
      money: 3300,
      wx: "calor",
      tools: [
        "recinto",
        "camino",
        "c:piedra",
        "p:pasto",
        "p:tierra",
        "p:roca",
        "p:arena",
        "p:agua",
        "o:agua",
        "o:comida",
        "o:sombra",
        "o:juguete",
        "a:caballo",
        "a:burro",
        "a:alpaca",
        "a:ciervo",
        "a:zorro",
        "d:puesto",
        "d:bebidas",
        "d:banos",
        "d:arbol",
        "d:arbusto",
        "d:flores",
        "d:banco",
        "d:farol",
        "d:fuente",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "Calor, tres especies y un zoo lindo, con la plata justa.",
      start: (S) => {
        road(S, 15, 14, 15, 21);
      },
      goals: [
        {
          t: "8 animales felices de 3 especies",
          ok: () => game.happyAll() >= 8 && game.spHappy() >= 3,
          prog: () => Math.min(8, game.happyAll()) + "/8",
        },
        beautyGoal(45, game),
        earnGoal(1200, game),
      ],
      steps: [
        {
          t: "Último desafío del mundo: hace calor y la plata es justa. Sumá los m² de cada especie antes de dibujar.",
          done: (S) => S.encs.length > 0,
        },
        { t: "Cada corral se prepara solo al traer animales. Revisá que no falte la sombra.", done: () => false },
      ],
    },
    {
      key: "lagranjagrande",
      name: "La granja grande",
      W: 30,
      H: 20,
      money: 2400,
      wx: "sol",
      tix: true,
      tools: ["recinto", "p:pasto", "p:tierra", "p:roca", "o:agua", "o:comida", "a:vaca", "a:oveja", "a:cerdo", "a:cabra", "d:arbol", "borrar"],
      edit: true,
      fix: true,
      news: "En un corral compartido, los m² de cada especie se suman.",
      start: (S) => {
        road(S, 0, 12, 29, 12);
        road(S, 15, 13, 15, 19);
      },
      goals: [
        {
          t: "6 animales de granja felices de 3 especies",
          ok: () => game.hapIn(FARM) >= 6 && game.spHappy() >= 3,
          prog: () => Math.min(6, game.hapIn(FARM)) + "/6",
        },
        budgetGoal(1900),
        comfyGoal("6 animales de granja cómodos", FARM, 6, game),
      ],
      steps: [
        {
          t: "Los de <b>granja</b> pueden vivir juntos. Cerdos 100 m², ovejas 250 y cabras 250: dibujá un corral de 600 m².",
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        {
          t: "Traé animales de <b>tres especies</b> distintas. Mirá los colores de cada uno: es el piso que quieren.",
          done: (S) => new Set(S.anims.map((a) => a.sp)).size >= 3,
        },
        { t: "Para estar cómodos quieren 1,5 veces su lugar y su piso. Si los pisos no entran en un corral, separá a los cerdos.", done: () => false },
      ],
    },
    {
      key: "loquedicelagente",
      name: "Lo que dice la gente",
      W: 30,
      H: 20,
      money: 1400,
      wx: "sol",
      tix: true,
      tools: ["camino", "c:piedra", "c:ladrillo", "d:puesto", "d:bebidas", "d:banos", "d:banco", "d:farol", "d:flores", "d:arbol", "d:fuente", "borrar"],
      edit: true,
      fix: true,
      news: "La gente paga entrada y opina.",
      start: (S) => {
        pen(S, 1, 1, 1, 12, 9, grass);
        pen(S, 2, 16, 2, 9, 8, grass);
        pen(S, 3, 1, 11, 9, 7, sided("roca", "pasto", 0.4));
        care(S, 1, 1, 12, 9, ["agua", "comida"]);
        care(S, 16, 2, 9, 8, ["agua", "comida", "comida"]);
        care(S, 1, 11, 9, 7, ["agua", "comida", "comida"]);
        herd(S, "vaca", 2, 1);
        herd(S, "oveja", 3, 2);
        herd(S, "cabra", 3, 3);
        road(S, 0, 10, 29, 10);
        road(S, 14, 11, 14, 19);
      },
      goals: [
        { t: "70% de la gente contenta", ok: () => game.satCache >= 70, prog: () => game.satCache + "%/70%" },
        { t: "Entrada a $20 o más con 60% contentos", ok: () => game.priceOf() >= 20 && game.satCache >= 60 },
        earnGoal(1500, game),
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
      key: "eldesierto",
      name: "El desierto",
      W: 28,
      H: 20,
      money: 2400,
      wx: "calor",
      tix: true,
      tools: ["recinto", "p:arena", "p:roca", "p:tierra", "o:agua", "o:comida", "o:sombra", "a:camello", "a:cabra", "d:arbusto", "d:piedra", "d:flores", "d:banco", "borrar"],
      edit: true,
      fix: true,
      news: "Camellos: arena y 300 m². El calor no les molesta.",
      start: (S) => {
        road(S, 0, 11, 27, 11);
        pen(S, 1, 1, 12, 9, 7, sided("roca", "pasto", 0.4));
        care(S, 1, 12, 9, 7, ["agua", "comida", "sombra"]);
        herd(S, "cabra", 2, 1);
      },
      goals: [
        happyGoal("3 camellos felices", { camello: 3 }, game),
        budgetGoal(2000),
        comfyGoal("Camellos cómodos: 450 m²", ["camello"], 3, game),
      ],
      steps: [
        {
          t: "Los camellos son del <b>desierto</b>: no pueden vivir con las cabras. Dibujá un corral de 300 m² para ellos.",
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        {
          t: "Traé <b>3 camellos</b>. Quieren mucha <b>arena</b> y no les hace falta sombra.",
          done: (S) => game.count(S, "camello") >= 3,
        },
        { t: "Con 450 m² van a estar cómodos: agrandá el corral.", done: () => false },
      ],
    },
    {
      key: "lasabana",
      name: "La sabana",
      W: 36,
      H: 26,
      money: 4400,
      wx: "sol",
      tix: true,
      tools: ["recinto", "p:pasto", "p:arena", "p:tierra", "o:agua", "o:comida", "a:cebra", "a:jirafa", "d:arbol", "d:arbusto", "d:flores", "d:banco", "borrar"],
      edit: true,
      fix: true,
      news: "Cebras en manada y jirafas: 1.000 m² entre las dos.",
      start: (S) => {
        road(S, 18, 18, 18, 25);
      },
      goals: [
        happyGoal("3 cebras y 2 jirafas felices", { cebra: 3, jirafa: 2 }, game),
        budgetGoal(3900),
        earnGoal(1500, game),
      ],
      steps: [
        {
          t: "Cebras y jirafas son de la <b>sabana</b>: pueden compartir corral. Tres cebras piden 500 m² y dos jirafas otros 500.",
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        {
          t: "Las cebras viven en <b>manada</b>: traé 3 o más. Las jirafas comen hojas: quieren un <b>árbol</b> adentro.",
          done: (S) => game.count(S, "cebra") >= 3 && game.count(S, "jirafa") >= 1,
        },
        { t: "Cada corral se prepara solo: fijate que nadie quede apretado.", done: () => false },
      ],
    },
    {
      key: "masterreno",
      name: "Más terreno",
      hard: true,
      W: 30,
      H: 20,
      land: { mw: 54, mh: 44 },
      outerPath: "arena",
      money: 4600,
      wx: "sol",
      tix: true,
      tools: ["recinto", "camino", "c:piedra", "p:pasto", "p:tierra", "p:agua", "o:agua", "o:comida", "a:elefante", "d:arbol", "borrar"],
      edit: true,
      fix: true,
      news: "Dos elefantes necesitan 1.000 m²: comprá terreno.",
      start: (S) => {
        const pens = [
          [1, 2, 10, 8, "caballo", 2],
          [18, 2, 10, 8, "burro", 2],
          [1, 11, 12, 8, "alpaca", 2],
          [18, 11, 12, 9, "vaca", 2],
        ];
        pens.forEach(([c0, r0, w, h, sp, n], i) => {
          pen(S, i + 1, c0, r0, w, h, sp === "alpaca" ? sided("roca", "pasto", 0.35) : grass);
          care(S, c0, r0, w, h, ["agua", "comida"]);
          herd(S, sp, n, i + 1);
        });
        road(S, 0, 10, 29, 10);
        road(S, 15, 0, 15, 19);
      },
      goals: [
        happyGoal("2 elefantes felices", { elefante: 2 }, game),
        budgetGoal(4200),
        earnGoal(2000, game),
      ],
      steps: [
        {
          mobile: "Los elefantes necesitan 1.000 m² y acá no entran. Abrí <b>Terreno</b> y comprá dos lotes pegados.",
          t: "Los elefantes necesitan 1.000 m² y acá no entran. Abrí <b>Terreno</b>, abajo, y comprá dos lotes pegados.",
          done: (S) => (S.bought || 0) >= 250,
        },
        {
          t: "Dibujá un <b>corral</b> que ocupe los dos lotes y traé <b>2 elefantes</b>.",
          done: (S) => game.count(S, "elefante") >= 2,
        },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "losbabuinos",
      name: "Los babuinos",
      W: 26,
      H: 18,
      money: 2400,
      wx: "sol",
      tix: true,
      tools: ["recinto", "p:pasto", "p:roca", "p:arena", "o:agua", "o:comida", "o:juguete", "a:mono", "d:arbol", "d:piedra", "d:flores", "borrar"],
      edit: true,
      fix: true,
      news: "Inquietos: viven aparte y quieren jugar. Les alcanza con 40 m².",
      start: (S) => {
        road(S, 0, 9, 25, 9);
        pen(S, 1, 1, 2, 9, 7, grass);
        care(S, 1, 2, 9, 7, ["agua", "comida"]);
        herd(S, "oveja", 2, 1);
      },
      goals: [
        happyGoal("4 babuinos felices", { mono: 4 }, game),
        budgetGoal(2000),
        beautyGoal(45, game),
      ],
      steps: [
        {
          t: "Los babuinos no conviven con nadie: dibujales un corral propio. Con 40 m² alcanza.",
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
      key: "elrio",
      name: "El río",
      W: 26,
      H: 20,
      money: 2700,
      wx: "calor",
      tix: true,
      tools: ["recinto", "p:pasto", "p:agua", "p:tierra", "o:comida", "o:sombra", "a:hipopotamo", "d:arbol", "d:arbusto", "d:flores", "d:banco", "d:fuente", "borrar"],
      edit: true,
      fix: true,
      news: "Hipopótamos: 200 m² con mucha agua y sombra.",
      start: (S) => {
        road(S, 0, 12, 25, 12);
      },
      goals: [
        happyGoal("2 hipopótamos felices", { hipopotamo: 2 }, game),
        budgetGoal(2300),
        beautyGoal(55, game),
      ],
      steps: [
        {
          t: "Los hipopótamos quieren un río: dibujá un corral de 200 m² y pintá mucha <b>agua</b> adentro.",
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        { t: "Traé <b>2 hipopótamos</b> y dales sombra: hace calor.", done: (S) => game.count(S, "hipopotamo") >= 2 },
        { t: "Decorá alrededor para que el zoo quede lindo.", done: () => false },
      ],
    },
    {
      key: "elreydelasabana",
      name: "El rey de la sabana",
      hard: true,
      W: 34,
      H: 24,
      money: 2800,
      wx: "sol",
      tix: true,
      tools: ["recinto", "p:pasto", "p:arena", "p:tierra", "o:agua", "o:comida", "a:leon", "a:cebra", "d:arbol", "d:arbusto", "borrar"],
      edit: true,
      fix: true,
      news: "Leones: cazadores, con 200 m² propios.",
      start: (S) => {
        pen(S, 1, 1, 2, 16, 8, sided("arena", "pasto", 0.3));
        care(S, 1, 2, 16, 8, ["agua", "comida"]);
        herd(S, "cebra", 3, 1);
        road(S, 0, 10, 33, 10);
        road(S, 17, 11, 17, 23);
      },
      goals: [
        happyGoal("2 leones felices sin asustar a las cebras", { leon: 2, cebra: 3 }, game),
        budgetGoal(2200),
        earnGoal(2500, game),
      ],
      steps: [
        {
          t: "Los leones cazan: lejos de las cebras. Dibujá un corral aparte de 200 m².",
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        { t: "Traé <b>2 leones</b> a ese corral.", done: (S) => game.count(S, "leon") >= 2 },
        { t: PEN_STEP, done: () => false },
      ],
    },
    {
      key: "osoytigre",
      name: "Oso y tigre",
      W: 36,
      H: 26,
      money: 4200,
      wx: "sol",
      tix: true,
      tools: [
        "recinto",
        "p:pasto",
        "p:agua",
        "p:tierra",
        "p:roca",
        "o:agua",
        "o:comida",
        "a:oso",
        "a:tigre",
        "d:arbol",
        "d:pino",
        "d:arbusto",
        "d:flores",
        "d:banco",
        "d:puesto",
        "d:bebidas",
        "d:banos",
        "camino",
        "c:piedra",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "Dos cazadores solitarios: el oso pide 750 m², el tigre 200.",
      start: (S) => {
        road(S, 0, 13, 35, 13);
      },
      goals: [
        happyGoal("Un oso y un tigre felices", { oso: 1, tigre: 1 }, game),
        { t: "Fama 1,5", ok: (S) => (S.fame || 0) >= 1.5, prog: () => game.fameTxt() + "/1,5" },
        earnGoal(3000, game),
      ],
      steps: [
        {
          t: "Osos y tigres son cazadores: cada uno en su corral. El oso necesita 750 m² y el tigre 200.",
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        {
          t: "Traé un <b>oso</b> y un <b>tigre</b>. A los dos les gusta nadar.",
          done: (S) => game.count(S, "oso") >= 1 && game.count(S, "tigre") >= 1,
        },
        {
          t: "La fama sube si la gente está contenta: tocá <b>visitas</b> y mirá de qué se quejan.",
          done: () => false,
        },
      ],
    },
    {
      key: "elpanda",
      name: "El panda",
      hard: true,
      W: 36,
      H: 26,
      land: { mw: 60, mh: 50 },
      outerPath: "arena",
      money: 6500,
      wx: "sol",
      tix: true,
      tools: ALL.filter((k) => k !== "a:real"),
      edit: true,
      fix: true,
      news: "Tímido, caro y muy famoso. Quiere 200 m² con árboles.",
      start: (S) => {
        road(S, 18, 0, 18, 25);
      },
      goals: [
        {
          t: "Un panda y 4 especies más felices",
          ok: (S) => game.happy(S, "panda") >= 1 && game.spHappy() >= 5,
          prog: () => Math.min(5, game.spHappy()) + "/5",
        },
        { t: "Fama 2,5", ok: (S) => (S.fame || 0) >= 2.5, prog: () => game.fameTxt() + "/2,5" },
        comfyGoal("Panda con 10/10: 400 m² y 4 árboles", ["panda"], 1, game, 10),
      ],
      steps: [
        {
          t: "Último desafío: el panda es tímido y quiere árboles cerca. Planeá antes de gastar.",
          done: (S) => S.encs.length > 0,
        },
        { t: "Para la fama: muchas especies felices, servicios y un zoo lindo.", done: () => false },
      ],
    },
  ];
}
