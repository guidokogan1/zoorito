// Hands-on preview. This mode never reads or writes the player's local save.
export function demoStore() {
  const data = new Map([["prog", { seen: true, stars: { 0: 3, 1: 3, 2: 3 } }]]);
  return {
    get: (k, fallback) => (data.has(k) ? structuredClone(data.get(k)) : fallback),
    set: (k, v) => data.set(k, structuredClone(v)),
  };
}
export function demoZoo(s) {
  Object.assign(s, { W: 16, H: 12, money: 8500, fame: 4, tierU: 3 });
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
