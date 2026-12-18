// Hands-on preview. This mode never reads or writes the player's local save.
export function demoStore(levelCount) {
  const pass = Object.fromEntries(Array.from({ length: levelCount }, (_, i) => [i, 1]));
  const own = ["navidad", "cerco:blanco", "cerco:piedra", "cerco:bambu", "toldo:azul", "toldo:verde", "toldo:rosa"];
  const data = new Map([
    ["prog", { seen: true, stars: { 0: 3, 1: 3, 2: 3 }, pass }],
    ["own", own],
    ["tix", 999],
    ["tix0", true],
  ]);
  return {
    get: (k, fallback) => (data.has(k) ? structuredClone(data.get(k)) : fallback),
    set: (k, v) => data.set(k, structuredClone(v)),
  };
}
function biomeZoo(s) {
  Object.assign(s, { W: 25, H: 12, money: 100000, fame: 4, tierU: 3 });
  const pen = (c0, r0, species, floor, items, bio) => {
    const id = ++s.nid;
    s.encs.push(bio ? { id, c0, r0, w: 5, h: 5, bio } : { id, c0, r0, w: 5, h: 5 });
    for (const sp of species) s.anims.push({ sp, enc: id, id: ++s.nid });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) s.terr[[c0 + i, r0 + j]] = floor(i, j);
    for (const [t, i, j] of items) s.objs.push({ t, c: c0 + i, r: r0 + j });
  };
  for (let c = 0; c < s.W; c++) s.paths[[c, 5]] = "piedra";
  for (const c of [6, 12, 18]) for (let r = 0; r < s.H; r++) s.paths[[c, r]] = "ladrillo";
  const care = [
    ["agua", 3, 4],
    ["comida", 4, 3],
  ];
  pen(1, 0, ["vaca", "oveja", "oveja"], (i, j) => (i === 0 && j > 2 ? "tierra" : "pasto"), care);
  pen(7, 0, ["ciervo", "ciervo"], (i, j) => (i + j < 3 ? "tierra" : "pasto"), care);
  pen(13, 0, ["panda"], (i, j) => (i + j < 3 ? "roca" : "pasto"), [...care, ["juguete", 2, 2]]);
  pen(19, 0, ["camello", "camello"], (i, j) => (i === 4 && j === 0 ? "agua" : i + j > 6 ? "roca" : "arena"), care);
  pen(1, 6, ["tigre"], (i, j) => (i < 2 && j < 2 ? "agua" : "pasto"), [...care, ["juguete", 2, 3]]);
  pen(7, 6, ["cebra", "cebra", "cebra"], (i, j) => (i + j > 5 ? "arena" : "pasto"), care);
  pen(13, 6, ["hipopotamo"], (i, j) => (i + j < 4 ? "agua" : "pasto"), care);
  pen(19, 6, ["lobo", "lobo"], (i, j) => (i < 2 && j < 2 ? "agua" : i + j > 5 ? "roca" : "pasto"), care, "arctic");
  for (const [t, c, r] of [
    ["banco", 6, 4],
    ["farol", 12, 4],
    ["banco", 18, 7],
    ["farol", 6, 7],
    ["puesto", 12, 7],
    ["fuente", 0, 5],
    ["arbol", 8, 0],
    ["pino", 14, 0],
  ])
    s.deco.push({ t, c, r });
  return s;
}
function objectZoo(s) {
  biomeZoo(s);
  const inPen = {
    "1,0": ["comidaAuto", "bebederoGrande", "nido", "heno", "puerta"],
    "7,0": ["refugio", "trepar", "cartel", "loma"],
    "13,0": ["cueva", "rompecabezas"],
    "19,0": ["madriguera", "rocasCalientes", "velaSombra"],
    "1,6": ["aspersor", "hamaca"],
    "7,6": ["comidaAlta", "rascador", "pelotaGrande"],
    "13,6": ["barro", "pileta"],
    "19,6": ["aguaFria", "hieloPescado", "cuarentena"],
  };
  const spots = [
    [1, 1],
    [3, 1],
    [1, 3],
    [3, 2],
    [2, 1],
  ];
  for (const [at, list] of Object.entries(inPen)) {
    const [c0, r0] = at.split(",").map(Number);
    s.objs = s.objs.filter((o) => !(o.t === "juguete" && o.c >= c0 && o.c < c0 + 5 && o.r >= r0 && o.r < r0 + 5));
    list.forEach((t, i) => s.objs.push({ t, c: c0 + spots[i][0], r: r0 + spots[i][1] }));
  }
  s.H = 18;
  ["tiendaRegalos", "mirador", "juegos", "cafe", "estacionCuidadores"].forEach((t, i) => s.objs.push({ t, c: 2 + i * 5, r: 13 }));
  ["tacho", "estatua", "arco", "banderines", "faroColor"].forEach((t, i) => s.objs.push({ t, c: 2 + i * 5, r: 16 }));
  for (let c = 0; c < s.W; c++) s.paths[[c, 11]] = s.paths[[c, 15]] = "piedra";
  return s;
}
export function demoZoo(s) {
  const mode = new URLSearchParams(location.search).get("demo");
  if (mode === "biomes") return biomeZoo(s);
  if (mode === "objects") return objectZoo(s);
  Object.assign(s, { W: 16, H: 12, money: 100000, fame: 4, tierU: 3 });
  const add = (t, c, r) => s.deco.push({ t, c, r });
  const pen = (c0, r0, w, h, species, floor, items) => {
    const id = ++s.nid;
    s.encs.push({ id, c0, r0, w, h });
    for (const entry of species) {
      const [sp, age] = entry.split(":");
      s.anims.push({ sp, enc: id, id: ++s.nid, ...(age === "cria" ? { baby: true } : {}) });
    }
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) s.terr[[c0 + i, r0 + j]] = floor(i, j);
    for (const [t, i, j] of items) s.objs.push({ t, c: c0 + i, r: r0 + j });
  };
  if (mode === "bienestar") {
    Object.assign(s, { W: 18, H: 14 });
    pen(1, 1, 8, 6, ["hipopotamo", "hipopotamo"], (x,y) =>
      x >= 1 && x <= 5 && y <= 3 ? "agua" : "pasto", [["comida",7,5]]);
    pen(10, 1, 7, 6, ["jirafa", "jirafa"], x => x < 2 ? "arena" : "pasto",
      [["agua",0,0], ["comida",0,5]]);
    for (const [x,y] of [[11,2],[15,2],[11,5],[15,5]]) add("arbol",x,y);
    pen(4, 8, 7, 5, ["mono", "mono"], x => x < 4 ? "roca" : "arena",
      [["agua",0,0], ["comida",6,0], ["juguete",1,2], ["juguete",4,3]]);
    for (let x=0; x<s.W; x++) s.paths[[x,7]] = "piedra";
    return s;
  }
  for (let c = 0; c < s.W; c++) s.paths[[c, 5]] = "piedra";
  for (let r = 0; r < s.H; r++) s.paths[[8, r]] = "ladrillo";
  const query = new URLSearchParams(location.search);
  const savanna = query.has("cria") ? ["jirafa", "cebra", "cebra", "cebra:cria"] : ["jirafa", "cebra", "cebra", "cebra"];
  pen(1, 0, 6, 5, savanna, (i, j) => (i + j > 5 ? "arena" : "pasto"), [
    ["agua", 2, 1],
    ["comida", 4, 4],
    ["juguete", 1, 3],
  ]);
  pen(9, 0, 6, 5, ["hipopotamo", "hipopotamo"], (i, j) => (i + j < 5 ? "agua" : "pasto"), [
    ["comida", 5, 3],
    ["juguete", 4, 4],
  ]);
  const guest = query.get("especie");
  const farm = guest
    ? [guest, guest, ...(query.has("cria") ? [guest + ":cria"] : [])]
    : query.has("cria")
    ? ["caballo", "caballo:cria"]
    : query.has("caballo")
      ? ["caballo", "vaca", "caballo", "oveja"]
      : ["vaca", "vaca", "oveja", "oveja"];
  pen(1, 6, 6, 5, farm, () => "pasto", [
    ["agua", 2, 0],
    ["comida", 5, 1],
    ["juguete", 1, 2],
    ["sombra", 0, 0],
  ]);
  pen(9, 6, 6, 5, ["tigre", "tigre"], (i, j) => (i + j >= 7 ? "agua" : "pasto"), [
    ["comida", 0, 1],
    ["juguete", 3, 3],
  ]);
  for (const [c, r] of [
    [1, 0],
    [6, 0],
    [14, 0],
    [1, 10],
    [9, 6],
  ])
    add("arbol", c, r);
  for (const [c, r] of [
    [15, 1],
    [15, 7],
    [0, 3],
    [0, 9],
    [12, 6],
  ])
    add("pino", c, r);
  for (const [c, r] of [
    [0, 4],
    [0, 6],
    [4, 11],
    [7, 4],
    [7, 7],
    [9, 11],
    [15, 4],
    [15, 6],
    [7, 0],
    [10, 11],
  ])
    add("flores", c, r);
  for (const [t, c, r] of [
    ["puesto", 7, 2],
    ["bebidas", 7, 9],
    ["banos", 15, 10],
    ["piedra", 14, 1],
    ["tronco", 10, 10],
    ["arbusto", 2, 0],
    ["banco", 7, 6],
    ["banco", 7, 3],
    ["farol", 7, 10],
    ["farol", 7, 1],
    ["fuente", 7, 11],
  ])
    add(t, c, r);
  return s;
}
