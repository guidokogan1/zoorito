// Presupuesto inclusivo. El texto puede cambiar sin alterar la condición de victoria.
function budgetGoal(budget) {
  return { budget, t: "Gastá hasta " + budget.toLocaleString("es-AR"), ok: (state) => state.spent <= budget };
}

// El orden identifica las partidas guardadas. Consultar el estado al jugar, nunca al registrar.
export function createLevels(ALL, game) {
  return [
    {
      key: "primercorral",
      name: "Primer corral",
      W: 10,
      H: 8,
      money: 1400,
      wx: "sol",
      tools: ["p:pasto", "o:agua", "o:comida", "a:caballo", "borrar"],
      edit: false,
      news: "Pintar el piso y cuidar caballos.",
      start: (S) => {
        S.encs.push({ id: 1, c0: 3, r0: 2, w: 4, h: 3 });
      },
      goals: [
        {
          t: "2 caballos felices",
          ok: (S) => game.happy(S, "caballo") >= 2,
          prog: (S) => game.happy(S, "caballo") + "/2",
        },
        budgetGoal(900),
        {
          t: "Juntá 300 de recaudación",
          ok: (S) => S.earned >= 300,
          prog: (S) => game.fmt(Math.min(300, S.earned)) + "/300",
        },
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
          t: "¡Está feliz! Traé <b>otro caballo</b> para cumplir el objetivo.",
          tool: "a:caballo",
          done: (S) => game.count(S, "caballo") >= 2,
        },
      ],
    },
    {
      key: "alpacasdemontana",
      name: "Alpacas de montaña",
      W: 10,
      H: 8,
      money: 1800,
      wx: "sol",
      tools: ["p:pasto", "p:roca", "p:arena", "p:agua", "o:agua", "o:comida", "a:alpaca", "borrar"],
      edit: false,
      news: "Cada animal quiere su piso.",
      start: (S) => {
        S.encs.push({ id: 1, c0: 2, r0: 2, w: 5, h: 4 });
        for (let c = 2; c < 7; c++) for (let r = 2; r < 6; r++) S.terr[c + "," + r] = "pasto";
      },
      goals: [
        {
          t: "3 alpacas felices",
          ok: (S) => game.happy(S, "alpaca") >= 3,
          prog: (S) => game.happy(S, "alpaca") + "/3",
        },
        budgetGoal(1100),
        {
          t: "Juntá 500 de recaudación",
          ok: (S) => S.earned >= 500,
          prog: (S) => game.fmt(Math.min(500, S.earned)) + "/500",
        },
      ],
      steps: [
        {
          t: "Las alpacas viven en la montaña. Pintá <b>roca</b> en una parte del corral.",
          tool: "p:roca",
          done: (S) => game.frac(S, 1, "roca") >= 0.3,
        },
        { t: "Traé <b>3 alpacas</b>.", tool: "a:alpaca", done: (S) => game.count(S, "alpaca") >= 3 },
        { t: "Tocá su globito: te dice qué les falta.", done: () => false },
      ],
    },
    {
      key: "oladecalor",
      name: "Ola de calor",
      W: 12,
      H: 9,
      money: 1500,
      wx: "calor",
      tools: ["p:pasto", "p:roca", "p:tierra", "o:agua", "o:comida", "o:sombra", "o:juguete", "borrar"],
      edit: true,
      news: "Agrandar corrales y dar sombra.",
      start: (S) => {
        S.encs.push({ id: 1, c0: 3, r0: 3, w: 3, h: 3 });
        ["pasto", "pasto", "roca", "pasto", "pasto", "pasto", "roca", "pasto", "roca"].forEach(
          (t, i) => (S.terr[3 + (i % 3) + "," + (3 + Math.floor(i / 3))] = t),
        );
        for (let i = 0; i < 4; i++) S.anims.push({ id: ++S.nid, sp: "zorro", enc: 1 });
      },
      goals: [
        {
          t: "4 zorros felices",
          ok: (S) => game.happy(S, "zorro") >= 4,
          prog: (S) => game.happy(S, "zorro") + "/4",
        },
        budgetGoal(600),
        {
          t: "Juntá 800 de recaudación",
          ok: (S) => S.earned >= 800,
          prog: (S) => game.fmt(Math.min(800, S.earned)) + "/800",
        },
      ],
      steps: [
        {
          mobile: "Los zorros necesitan más espacio. Tocá el corral y elegí <b>Editar › Agrandar</b>.",
          t: "Hace calor y los zorros están <b>apretados</b>. Tocá el corral y elegí <b>Agrandar</b>.",
          done: (S) => S.encs[0] && S.encs[0].w * S.encs[0].h >= 16,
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
      W: 12,
      H: 9,
      money: 900,
      wx: "sol",
      tools: ["camino", "c:piedra", "d:puesto", "d:flores", "d:banco", "borrar"],
      edit: false,
      fix: true,
      news: "Caminos y el primer puesto.",
      start: (S) => {
        S.encs.push({ id: 1, c0: 4, r0: 2, w: 4, h: 3 });
        for (let c = 4; c < 8; c++) for (let r = 2; r < 5; r++) S.terr[c + "," + r] = "pasto";
        S.objs.push({ t: "agua", c: 4, r: 2 }, { t: "comida", c: 7, r: 4 });
        S.anims.push({ id: ++S.nid, sp: "caballo", enc: 1 }, { id: ++S.nid, sp: "caballo", enc: 1 });
      },
      goals: [
        {
          t: "Camino al corral y puesto de comida",
          ok: (S) => game.reachEnc(S) > 0 && (S.deco || []).some((d) => d.t === "puesto"),
        },
        { t: "Belleza 30", ok: (S) => game.belCache >= 30, prog: (S) => game.belCache + "/30" },
        {
          t: "Juntá 500 de recaudación",
          ok: (S) => S.earned >= 500,
          prog: (S) => game.fmt(Math.min(500, S.earned)) + "/500",
        },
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
      W: 12,
      H: 9,
      money: 2700,
      wx: "sol",
      tools: [
        "recinto",
        "p:pasto",
        "p:tierra",
        "o:agua",
        "o:comida",
        "a:burro",
        "a:ciervo",
        "d:arbol",
        "d:arbusto",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "Cada especie con los suyos: dos corrales.",
      start: (S) => {
        for (let r = 6; r < 9; r++) S.paths["6," + r] = "arena";
      },
      goals: [
        {
          t: "2 burros y 2 ciervos felices",
          ok: (S) => game.happy(S, "burro") >= 2 && game.happy(S, "ciervo") >= 2,
          prog: (S) => game.happy(S, "burro") + game.happy(S, "ciervo") + "/4",
        },
        budgetGoal(2200),
        { t: "Belleza 25", ok: (S) => game.belCache >= 25, prog: (S) => game.belCache + "/25" },
      ],
      steps: [
        {
          t: "Los burros son de granja y los ciervos del bosque: cada uno va en su corral. Elegí <b>Corral</b> y dibujá uno de 3 por 3 arrastrando.",
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        { t: "Tocalo, <b>Animales</b>, y traé 2 burros.", done: (S) => game.count(S, "burro") >= 2 },
        {
          t: "Ahora otro <b>corral</b> aparte, de 4 por 3, para los ciervos.",
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        { t: "Traé 2 ciervos a ese corral.", done: (S) => game.count(S, "ciervo") >= 2 },
        {
          t: "Tocá el corral y usá <b>Arreglar todo</b>: pinta el piso y pone lo que falta. Sale más caro que hacerlo a mano.",
          done: (S) =>
            (S.fixed || 0) > 0 ||
            (S.encs.length > 1 &&
              game.groupsCache.length > 1 &&
              game.groupsCache.every((g) => g.mood === "feliz")),
        },
        {
          t: "Desde ahora la comida y el agua <b>se gastan</b> y los animales hacen <b>bosta</b>. Cuando arriba de un corral aparezca <b>Reponer</b> o <b>Limpiar</b>, tocalo.",
          done: (S) => (S.refilled || 0) + (S.cleaned || 0) > 0,
        },
        {
          t: "Un <b>cuidador</b> repone y limpia solo. Tocá un corral y contratalo: cobra $0,8 por segundo.",
          done: (S) => (S.keepers || 0) > 0,
        },
      ],
    },
    {
      key: "unzoolindo",
      name: "Un zoo lindo",
      W: 12,
      H: 9,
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
      news: "Decorar: la belleza trae gente.",
      start: (S) => {
        S.encs.push({ id: 1, c0: 1, r0: 1, w: 4, h: 3 }, { id: 2, c0: 7, r0: 1, w: 4, h: 3 });
        for (let c = 1; c < 5; c++) for (let r = 1; r < 4; r++) S.terr[c + "," + r] = "pasto";
        for (let c = 7; c < 11; c++)
          for (let r = 1; r < 4; r++) S.terr[c + "," + r] = c < 9 ? "roca" : "pasto";
        S.objs.push(
          { t: "agua", c: 1, r: 3 },
          { t: "comida", c: 4, r: 1 },
          { t: "agua", c: 10, r: 3 },
          { t: "comida", c: 10, r: 1 },
        );
        S.anims.push(
          { id: ++S.nid, sp: "caballo", enc: 1 },
          { id: ++S.nid, sp: "caballo", enc: 1 },
          { id: ++S.nid, sp: "alpaca", enc: 2 },
          { id: ++S.nid, sp: "alpaca", enc: 2 },
        );
        for (let c = 0; c < 12; c++) S.paths[c + ",5"] = "arena";
        for (let r = 6; r < 9; r++) S.paths["6," + r] = "arena";
      },
      goals: [
        { t: "Belleza 70", ok: (S) => game.belCache >= 70, prog: (S) => game.belCache + "/70" },
        { t: "Una fuente", ok: (S) => (S.deco || []).some((d) => d.t === "fuente") },
        {
          t: "Juntá 600 de recaudación",
          ok: (S) => S.earned >= 600,
          prog: (S) => game.fmt(Math.min(600, S.earned)) + "/600",
        },
      ],
      steps: [
        {
          t: "Tocá la <b>belleza</b> arriba a la derecha para ver cómo está tu zoo. Decorá con bancos, faroles y flores al lado del camino.",
          done: (S) => game.belCache >= 45,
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
      W: 14,
      H: 10,
      money: 2000,
      wx: "sol",
      tools: [
        "recinto",
        "p:pasto",
        "p:roca",
        "o:agua",
        "o:comida",
        "a:lobo",
        "d:arbol",
        "d:arbusto",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "Un cazador: necesita su propio corral.",
      start: (S) => {
        S.encs.push({ id: 1, c0: 2, r0: 2, w: 4, h: 4 });
        for (let c = 2; c < 6; c++) for (let r = 2; r < 6; r++) S.terr[c + "," + r] = "pasto";
        S.objs.push({ t: "agua", c: 2, r: 5 }, { t: "comida", c: 5, r: 2 });
        S.anims.push({ id: ++S.nid, sp: "caballo", enc: 1 }, { id: ++S.nid, sp: "caballo", enc: 1 });
        for (let r = 7; r < 10; r++) S.paths["7," + r] = "arena";
      },
      goals: [
        {
          t: "2 lobos felices sin asustar a los caballos",
          ok: (S) => game.happy(S, "lobo") >= 2 && game.happy(S, "caballo") >= 2,
          prog: (S) => game.happy(S, "lobo") + game.happy(S, "caballo") + "/4",
        },
        budgetGoal(1300),
        {
          t: "Juntá 600 de recaudación",
          ok: (S) => S.earned >= 600,
          prog: (S) => game.fmt(Math.min(600, S.earned)) + "/600",
        },
      ],
      steps: [
        {
          t: "Los lobos cazan: si los ponés con los caballos, se asustan. Dibujá un <b>corral aparte</b>.",
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        { t: "Traé <b>2 lobos</b> a ese corral nuevo.", done: (S) => game.count(S, "lobo") >= 2 },
        { t: "Tocá su globito para ver qué les falta.", done: () => false },
      ],
    },
    {
      key: "lalaguna",
      name: "La laguna",
      W: 12,
      H: 9,
      money: 2100,
      wx: "sol",
      tools: [
        "recinto",
        "p:pasto",
        "p:tierra",
        "p:agua",
        "o:comida",
        "a:caballo",
        "a:burro",
        "d:arbol",
        "d:arbusto",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "Sin bebederos: el agua sale de una laguna.",
      start: (S) => {
        S.encs.push({ id: 1, c0: 3, r0: 2, w: 6, h: 4 });
      },
      goals: [
        {
          t: "2 caballos y 1 burro felices",
          ok: (S) => game.happy(S, "caballo") >= 2 && game.happy(S, "burro") >= 1,
          prog: (S) => game.happy(S, "caballo") + game.happy(S, "burro") + "/3",
        },
        budgetGoal(1500),
        { t: "Belleza 35", ok: (S) => game.belCache >= 35, prog: (S) => game.belCache + "/35" },
      ],
      steps: [
        {
          t: "Acá no hay bebederos. Pintá un poco de <b>Agua</b> en un rincón: es su laguna.",
          tool: "p:agua",
          done: (S) => Object.values(S.terr).includes("agua"),
        },
        {
          t: "El resto de <b>pasto</b> con un poco de <b>tierra</b>. Caballos y burros son de granja: pueden vivir juntos. Traé 2 caballos y un burro.",
          done: (S) => game.count(S, "caballo") >= 2 && game.count(S, "burro") >= 1,
        },
        { t: "Tocá su globito para ver qué les falta.", done: () => false },
      ],
    },
    {
      key: "diadevisitas",
      name: "Día de visitas",
      W: 14,
      H: 10,
      money: 1500,
      wx: "sol",
      tools: [
        "camino",
        "c:piedra",
        "c:ladrillo",
        "d:puesto",
        "d:bebidas",
        "d:banos",
        "d:banco",
        "d:farol",
        "d:flores",
        "d:arbol",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "Mucha gente: comida, bebidas y baños.",
      start: (S) => {
        const E = [
          [1, 1, 4, 3, "caballo", 2, "pasto"],
          [6, 1, 4, 3, "alpaca", 3, "roca"],
          [1, 6, 4, 3, "burro", 2, "pasto"],
        ];
        E.forEach(([c0, r0, w, h, sp, n, t], i) => {
          S.encs.push({ id: i + 1, c0, r0, w, h });
          for (let c = c0; c < c0 + w; c++)
            for (let r = r0; r < r0 + h; r++)
              S.terr[c + "," + r] =
                t === "roca" && c < c0 + 2
                  ? "roca"
                  : sp === "burro" && (c + r) % 4 === 0
                    ? "tierra"
                    : "pasto";
          S.objs.push({ t: "agua", c: c0, r: r0 }, { t: "comida", c: c0 + w - 1, r: r0 + h - 1 });
          if (n > 2) S.objs.push({ t: "comida", c: c0 + w - 1, r: r0 });
          for (let k = 0; k < n; k++) S.anims.push({ id: ++S.nid, sp, enc: i + 1 });
        });
        for (let c = 0; c < 14; c++) S.paths[c + ",4"] = "arena";
        for (let r = 5; r < 10; r++) S.paths["6," + r] = "arena";
      },
      goals: [
        {
          t: "Comida, bebidas y baños para la gente",
          ok: (S) => game.svcHave("comida") && game.svcHave("bebida") && game.svcHave("bano"),
        },
        {
          t: "Juntá 1.500 de recaudación",
          ok: (S) => S.earned >= 1500,
          prog: (S) => game.fmt(Math.min(1500, S.earned)) + "/1500",
        },
        { t: "Belleza 50", ok: (S) => game.belCache >= 50, prog: (S) => game.belCache + "/50" },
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
      W: 16,
      H: 11,
      money: 3200,
      wx: "calor",
      tools: ALL.filter((k) => k !== "a:lobo"),
      edit: true,
      fix: true,
      news: "Calor, tres especies y un zoo lindo.",
      start: (S) => {
        for (let r = 7; r < 11; r++) S.paths["8," + r] = "arena";
      },
      goals: [
        {
          t: "8 animales felices de 3 especies",
          ok: (S) =>
            game.happyAll() >= 8 &&
            new Set(game.groupsCache.filter((g) => g.mood === "feliz").map((g) => g.k)).size >= 3,
          prog: (S) => game.happyAll() + "/8",
        },
        { t: "Belleza 45", ok: (S) => game.belCache >= 45, prog: (S) => game.belCache + "/45" },
        {
          t: "Juntá 1.200 de recaudación",
          ok: (S) => S.earned >= 1200,
          prog: (S) => game.fmt(Math.min(1200, S.earned)) + "/1200",
        },
      ],
      steps: [
        {
          t: "Último desafío: hace calor y la plata es justa. Planeá los corrales antes de comprar.",
          done: (S) => S.encs.length > 0,
        },
        { t: "Usá <b>Arreglar todo</b> en cada corral y no te olvides de la sombra.", done: () => false },
      ],
    },
    {
      key: "lagranjagrande",
      name: "La granja grande",
      W: 14,
      H: 10,
      money: 3000,
      wx: "sol",
      tix: true,
      tools: [
        "recinto",
        "p:pasto",
        "p:tierra",
        "p:roca",
        "o:agua",
        "o:comida",
        "a:vaca",
        "a:oveja",
        "a:cerdo",
        "a:cabra",
        "d:arbol",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "Vacas, ovejas, cerdos y cabras.",
      start: (S) => {
        for (let r = 6; r < 10; r++) S.paths["7," + r] = "arena";
        for (let c = 0; c < 14; c++) S.paths[c + ",5"] = "arena";
      },
      goals: [
        {
          t: "6 animales de granja felices de 3 especies",
          ok: (S) => game.hapIn(["vaca", "oveja", "cerdo", "cabra"]) >= 6 && game.spHappy() >= 3,
          prog: (S) => game.hapIn(["vaca", "oveja", "cerdo", "cabra"]) + "/6",
        },
        budgetGoal(2000),
        {
          t: "Juntá 8.000 en caja",
          ok: (S) => S.money >= 8000,
          prog: (S) => game.fmt(Math.max(0, Math.min(8000, Math.floor(S.money)))) + "/8000",
        },
      ],
      steps: [
        {
          t: "Llegaron animales nuevos. Los de <b>granja</b> pueden vivir juntos: dibujá un corral grande.",
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        {
          t: "Traé animales de <b>tres especies</b> distintas. Mirá los colores de cada uno: es el piso que quieren.",
          done: (S) => new Set(S.anims.map((a) => a.sp)).size >= 3,
        },
        { t: "Usá <b>Arreglar todo</b> en el corral para darles lo que falta.", done: () => false },
      ],
    },
    {
      key: "loquedicelagente",
      name: "Lo que dice la gente",
      W: 14,
      H: 10,
      money: 1400,
      wx: "sol",
      tix: true,
      tools: [
        "camino",
        "c:piedra",
        "c:ladrillo",
        "d:puesto",
        "d:bebidas",
        "d:banos",
        "d:banco",
        "d:farol",
        "d:flores",
        "d:arbol",
        "d:fuente",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "La gente paga entrada y opina.",
      start: (S) => {
        const E = [
          [1, 1, 5, 3, "vaca", 2, "pasto"],
          [8, 1, 5, 3, "oveja", 3, "pasto"],
          [1, 6, 4, 3, "cabra", 3, "roca"],
        ];
        E.forEach(([c0, r0, w, h, sp, n, t], i) => {
          S.encs.push({ id: i + 1, c0, r0, w, h });
          for (let c = c0; c < c0 + w; c++)
            for (let r = r0; r < r0 + h; r++)
              S.terr[c + "," + r] = t === "roca" && c < c0 + 2 ? "roca" : "pasto";
          S.objs.push({ t: "agua", c: c0, r: r0 }, { t: "comida", c: c0 + w - 1, r: r0 + h - 1 });
          if (n > 2) S.objs.push({ t: "comida", c: c0 + w - 1, r: r0 });
          for (let k = 0; k < n; k++) S.anims.push({ id: ++S.nid, sp, enc: i + 1 });
        });
        for (let c = 0; c < 14; c++) S.paths[c + ",4"] = "arena";
      },
      goals: [
        {
          t: "70% de la gente contenta",
          ok: (S) => game.satCache >= 70,
          prog: (S) => game.satCache + "%/70%",
        },
        {
          t: "Entrada a $20 o más con 60% contentos",
          ok: (S) => game.priceOf() >= 20 && game.satCache >= 60,
        },
        {
          t: "Juntá 1.500 de recaudación",
          ok: (S) => S.earned >= 1500,
          prog: (S) => game.fmt(Math.min(1500, S.earned)) + "/1500",
        },
      ],
      steps: [
        {
          t: "Desde ahora la gente paga entrada. Tocá <b>visitas</b>, arriba, y mirá qué dice.",
          done: (S) => !!S.sawPeople,
        },
        { t: "Arreglá lo que más se repite en las quejas.", done: (S) => game.satCache >= 70 },
        {
          t: "Probá subir la entrada en el mismo panel, sin que dejen de estar contentos.",
          done: () => false,
        },
      ],
    },
    {
      key: "eldesierto",
      name: "El desierto",
      W: 14,
      H: 10,
      money: 2800,
      wx: "calor",
      tix: true,
      tools: [
        "recinto",
        "p:arena",
        "p:roca",
        "p:tierra",
        "o:agua",
        "o:comida",
        "o:sombra",
        "a:camello",
        "a:cabra",
        "d:arbusto",
        "d:piedra",
        "d:flores",
        "d:banco",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "Camellos: el calor no les molesta.",
      start: (S) => {
        for (let c = 0; c < 14; c++) S.paths[c + ",6"] = "arena";
        S.encs.push({ id: 1, c0: 1, r0: 7, w: 4, h: 3 });
        for (let c = 1; c < 5; c++)
          for (let r = 7; r < 10; r++) S.terr[c + "," + r] = c < 3 ? "roca" : "pasto";
        S.objs.push({ t: "agua", c: 1, r: 7 }, { t: "comida", c: 4, r: 9 }, { t: "sombra", c: 4, r: 7 });
        for (let k = 0; k < 2; k++) S.anims.push({ id: ++S.nid, sp: "cabra", enc: 1 });
      },
      goals: [
        {
          t: "3 camellos felices",
          ok: (S) => game.happy(S, "camello") >= 3,
          prog: (S) => game.happy(S, "camello") + "/3",
        },
        {
          t: "Las cabras siguen felices",
          ok: (S) => game.happy(S, "cabra") >= 2 && game.happy(S, "camello") >= 3,
        },
        { t: "Belleza 30", ok: (S) => game.belCache >= 30, prog: (S) => game.belCache + "/30" },
      ],
      steps: [
        {
          t: "Los camellos son del <b>desierto</b>: no pueden vivir con las cabras. Dibujá un corral para ellos.",
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        {
          t: "Traé <b>3 camellos</b>. Quieren mucha <b>arena</b> y no les hace falta sombra.",
          done: (S) => game.count(S, "camello") >= 3,
        },
        { t: "Tocá su globito para ver qué les falta.", done: () => false },
      ],
    },
    {
      key: "lasabana",
      name: "La sabana",
      W: 16,
      H: 11,
      money: 4400,
      wx: "sol",
      tix: true,
      tools: [
        "recinto",
        "p:pasto",
        "p:arena",
        "p:tierra",
        "o:agua",
        "o:comida",
        "a:cebra",
        "a:jirafa",
        "d:arbol",
        "d:arbusto",
        "d:flores",
        "d:banco",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "Cebras en manada y jirafas que comen hojas.",
      start: (S) => {
        for (let r = 0; r < 11; r++) S.paths["8," + r] = "arena";
      },
      goals: [
        {
          t: "3 cebras y 2 jirafas felices",
          ok: (S) => game.happy(S, "cebra") >= 3 && game.happy(S, "jirafa") >= 2,
          prog: (S) => Math.min(3, game.happy(S, "cebra")) + Math.min(2, game.happy(S, "jirafa")) + "/5",
        },
        budgetGoal(3800),
        {
          t: "Juntá 1.500 de recaudación",
          ok: (S) => S.earned >= 1500,
          prog: (S) => game.fmt(Math.min(1500, S.earned)) + "/1500",
        },
      ],
      steps: [
        {
          t: "Cebras y jirafas son de la <b>sabana</b>: pueden compartir corral, pero necesitan mucho lugar.",
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        {
          t: "Las cebras viven en <b>manada</b>: traé 3 o más. Las jirafas comen hojas: quieren un <b>árbol</b> adentro.",
          done: (S) => game.count(S, "cebra") >= 3 && game.count(S, "jirafa") >= 1,
        },
        { t: "Usá <b>Arreglar todo</b> y fijate que nadie quede apretado.", done: () => false },
      ],
    },
    {
      key: "masterreno",
      name: "Más terreno",
      W: 12,
      H: 9,
      land: { mw: 20, mh: 13 },
      outerPath: "arena",
      money: 3800,
      wx: "sol",
      tix: true,
      tools: [
        "recinto",
        "camino",
        "c:piedra",
        "p:pasto",
        "p:tierra",
        "p:agua",
        "o:agua",
        "o:comida",
        "a:elefante",
        "d:arbol",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "Los elefantes necesitan lugar: comprá terreno.",
      start: (S) => {
        const E = [
          [1, 1, 4, 3, "caballo", 2, "pasto"],
          [7, 1, 4, 3, "burro", 2, "pasto"],
          [1, 5, 4, 3, "alpaca", 2, "pasto"],
          [7, 5, 4, 3, "vaca", 2, "pasto"],
        ];
        E.forEach(([c0, r0, w, h, sp, n, t], i) => {
          S.encs.push({ id: i + 1, c0, r0, w, h });
          for (let c = c0; c < c0 + w; c++)
            for (let r = r0; r < r0 + h; r++)
              S.terr[c + "," + r] =
                sp === "alpaca" && c < c0 + 2
                  ? "roca"
                  : sp === "burro" && (c + r) % 4 === 0
                    ? "tierra"
                    : "pasto";
          S.objs.push({ t: "agua", c: c0, r: r0 }, { t: "comida", c: c0 + w - 1, r: r0 + h - 1 });
          for (let k = 0; k < n; k++) S.anims.push({ id: ++S.nid, sp, enc: i + 1 });
        });
        for (let r = 0; r < 9; r++) S.paths["6," + r] = "arena";
      },
      goals: [
        {
          t: "2 elefantes felices",
          ok: (S) => game.happy(S, "elefante") >= 2,
          prog: (S) => game.happy(S, "elefante") + "/2",
        },
        budgetGoal(3400),
        {
          t: "Juntá 2.000 de recaudación",
          ok: (S) => S.earned >= 2000,
          prog: (S) => game.fmt(Math.min(2000, S.earned)) + "/2000",
        },
      ],
      steps: [
        {
          mobile: "Los elefantes necesitan espacio. Abrí <b>Más › Comprar terreno</b> y comprá varios casilleros exteriores.",
          t: "No queda lugar para los elefantes. Tocá <b>Terreno</b>, arriba a la derecha, y comprá varios casilleros exteriores.",
          done: (S) => (S.bought || 0) > 0,
        },
        {
          t: "Dibujá un corral grande en el terreno nuevo y traé <b>2 elefantes</b>.",
          done: (S) => game.count(S, "elefante") >= 2,
        },
        { t: "Tocá su globito para ver qué les falta.", done: () => false },
      ],
    },
    {
      key: "losbabuinos",
      name: "Los babuinos",
      W: 14,
      H: 10,
      money: 2600,
      wx: "sol",
      tix: true,
      tools: [
        "recinto",
        "p:pasto",
        "p:roca",
        "p:arena",
        "o:agua",
        "o:comida",
        "o:juguete",
        "a:mono",
        "d:arbol",
        "d:piedra",
        "d:flores",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "Inquietos: viven aparte y quieren jugar.",
      start: (S) => {
        for (let c = 0; c < 14; c++) S.paths[c + ",5"] = "arena";
        S.encs.push({ id: 1, c0: 1, r0: 1, w: 5, h: 3 });
        for (let c = 1; c < 6; c++) for (let r = 1; r < 4; r++) S.terr[c + "," + r] = "pasto";
        S.objs.push({ t: "agua", c: 1, r: 1 }, { t: "comida", c: 5, r: 3 });
        for (let k = 0; k < 2; k++) S.anims.push({ id: ++S.nid, sp: "oveja", enc: 1 });
      },
      goals: [
        {
          t: "4 babuinos felices",
          ok: (S) => game.happy(S, "mono") >= 4,
          prog: (S) => game.happy(S, "mono") + "/4",
        },
        budgetGoal(2000),
        { t: "Belleza 30", ok: (S) => game.belCache >= 30, prog: (S) => game.belCache + "/30" },
      ],
      steps: [
        {
          t: "Los babuinos no conviven con nadie: dibujales un corral propio.",
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        {
          t: "Traé <b>4 babuinos</b>. Quieren rocas, arena y un <b>juguete</b>.",
          done: (S) => game.count(S, "mono") >= 4,
        },
        { t: "Tocá su globito para ver qué les falta.", done: () => false },
      ],
    },
    {
      key: "elrio",
      name: "El río",
      W: 14,
      H: 10,
      money: 3200,
      wx: "calor",
      tix: true,
      tools: [
        "recinto",
        "p:pasto",
        "p:agua",
        "p:tierra",
        "o:comida",
        "o:sombra",
        "a:hipopotamo",
        "d:arbol",
        "d:arbusto",
        "d:flores",
        "d:banco",
        "d:fuente",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "Hipopótamos: medio día en el agua.",
      start: (S) => {
        for (let c = 0; c < 14; c++) S.paths[c + ",6"] = "arena";
      },
      goals: [
        {
          t: "2 hipopótamos felices",
          ok: (S) => game.happy(S, "hipopotamo") >= 2,
          prog: (S) => game.happy(S, "hipopotamo") + "/2",
        },
        budgetGoal(2600),
        { t: "Belleza 40", ok: (S) => game.belCache >= 40, prog: (S) => game.belCache + "/40" },
      ],
      steps: [
        {
          t: "Los hipopótamos quieren un río: pintá mucha <b>agua</b> adentro del corral.",
          tool: "recinto",
          done: (S) => S.encs.length > 0,
        },
        {
          t: "Traé <b>2 hipopótamos</b> y dales sombra: hace calor.",
          done: (S) => game.count(S, "hipopotamo") >= 2,
        },
        { t: "Decorá alrededor para que el zoo quede lindo.", done: () => false },
      ],
    },
    {
      key: "elreydelasabana",
      name: "El rey de la sabana",
      hard: true,
      W: 16,
      H: 11,
      money: 3600,
      wx: "sol",
      tix: true,
      tools: [
        "recinto",
        "p:pasto",
        "p:arena",
        "p:tierra",
        "o:agua",
        "o:comida",
        "a:leon",
        "a:cebra",
        "d:arbol",
        "d:arbusto",
        "borrar",
      ],
      edit: true,
      fix: true,
      news: "Leones: cazadores, con su propio corral.",
      start: (S) => {
        S.encs.push({ id: 1, c0: 1, r0: 1, w: 6, h: 5 });
        for (let c = 1; c < 7; c++)
          for (let r = 1; r < 6; r++) S.terr[c + "," + r] = c < 3 ? "arena" : "pasto";
        S.objs.push({ t: "agua", c: 1, r: 1 }, { t: "comida", c: 6, r: 5 }, { t: "comida", c: 6, r: 1 });
        for (let k = 0; k < 3; k++) S.anims.push({ id: ++S.nid, sp: "cebra", enc: 1 });
        for (let r = 0; r < 11; r++) S.paths["8," + r] = "arena";
      },
      goals: [
        {
          t: "2 leones felices sin asustar a las cebras",
          ok: (S) => game.happy(S, "leon") >= 2 && game.happy(S, "cebra") >= 3,
          prog: (S) => game.happy(S, "leon") + Math.min(3, game.happy(S, "cebra")) + "/5",
        },
        budgetGoal(3000),
        {
          t: "Juntá 2.500 de recaudación",
          ok: (S) => S.earned >= 2500,
          prog: (S) => game.fmt(Math.min(2500, S.earned)) + "/2500",
        },
      ],
      steps: [
        {
          t: "Los leones cazan: lejos de las cebras. Dibujá un corral aparte.",
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        { t: "Traé <b>2 leones</b> a ese corral.", done: (S) => game.count(S, "leon") >= 2 },
        { t: "Tocá su globito para ver qué les falta.", done: () => false },
      ],
    },
    {
      key: "osoytigre",
      name: "Oso y tigre",
      W: 16,
      H: 11,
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
      news: "Dos cazadores y un zoo famoso.",
      start: (S) => {
        for (let c = 0; c < 16; c++) S.paths[c + ",5"] = "arena";
      },
      goals: [
        {
          t: "Un oso y un tigre felices",
          ok: (S) => game.happy(S, "oso") >= 1 && game.happy(S, "tigre") >= 1,
          prog: (S) => Math.min(1, game.happy(S, "oso")) + Math.min(1, game.happy(S, "tigre")) + "/2",
        },
        { t: "Fama 1,5", ok: (S) => (S.fame || 0) >= 1.5, prog: (S) => game.fameTxt() + "/1,5" },
        {
          t: "Juntá 3.000 de recaudación",
          ok: (S) => S.earned >= 3000,
          prog: (S) => game.fmt(Math.min(3000, S.earned)) + "/3000",
        },
      ],
      steps: [
        {
          t: "Osos y tigres son cazadores: cada uno en su corral. A los dos les gusta nadar.",
          tool: "recinto",
          done: (S) => S.encs.length > 1,
        },
        {
          t: "Traé un <b>oso</b> y un <b>tigre</b>.",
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
      W: 16,
      H: 11,
      land: { mw: 24, mh: 15 },
      outerPath: "arena",
      money: 6000,
      wx: "sol",
      tix: true,
      tools: ALL.filter((k) => k !== "a:real"),
      edit: true,
      fix: true,
      news: "Tímido, caro y muy famoso.",
      start: (S) => {
        for (let r = 0; r < 11; r++) S.paths["8," + r] = "arena";
      },
      goals: [
        {
          t: "Un panda y 4 especies más felices",
          ok: (S) => game.happy(S, "panda") >= 1 && game.spHappy() >= 5,
          prog: (S) => game.spHappy() + "/5",
        },
        { t: "Fama 2,5", ok: (S) => (S.fame || 0) >= 2.5, prog: (S) => game.fameTxt() + "/2,5" },
        {
          t: "Desafío opcional: panda con 10/10 de felicidad",
          ok: () => game.groupsCache.some((g) => g.k === "panda" && g.score === 10),
          prog: () =>
            Math.max(0, ...game.groupsCache.filter((g) => g.k === "panda").map((g) => g.score)) + "/10",
        },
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
