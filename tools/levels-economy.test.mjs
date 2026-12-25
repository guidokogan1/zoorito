import test from "node:test";
import assert from "node:assert/strict";
import { createLevels } from "../look-test/content/levels.js";
import { penCost, growCost, FLOOR_TILE_PRICE } from "../look-test/content/economy.js";
import { care, waterNeed } from "../look-test/content/care.js";
import { SP, GROUP_MIN, needM2, goodAreaM2, bestAreaM2, minAreaM2 } from "../look-test/animal-catalog.js";
import { lotPrice, LOT_SIDE } from "../look-test/land.js";
import { TILE_M2, tilesFor, PEN_MIN_SIDE, PEN_MAX_TILES } from "../look-test/scale.js";

const zero = () => 0;
const game = new Proxy({ groupsCache: [], fmt: String, DECO: {} }, { get: (t, k) => (k in t ? t[k] : zero) });
const levels = createLevels(["a:panda"], game);
const PATH_COST = 5;
const DECO_COST = { puesto: 200, bebidas: 180, banos: 250, arbol: 40, arbusto: 20, flores: 20, banco: 30, fuente: 300, farol: 40 };

const builds = {
  primercorral: { pens: [{ use: 1, animals: { caballo: 2 }, paint: { pasto: 0.6 } }] },
  alpacasdemontana: { pens: [{ use: 1, animals: { alpaca: 3 }, paint: { roca: 0.3 } }] },
  necesitanlugar: { pens: [{ use: 1, animals: {}, grow: 9 }] },
  abrirlaspuertas: { paths: 4, deco: { puesto: 1 } },
  tupropiocorral: { pens: [{ animals: { cerdo: 3 }, paint: { tierra: 0.4 } }] },
  burrosyciervos: { pens: [{ animals: { burro: 2 } }, { animals: { ciervo: 2 }, comfy: true }] },
  ellobo: { pens: [{ animals: { lobo: 2 } }] },
  lalaguna: { pens: [{ use: 1, animals: { caballo: 2, burro: 2 }, lake: true }] },
  diadevisitas: { deco: { puesto: 1, bebidas: 1, banos: 1 } },
  granapertura: { pens: [{ use: 1, animals: { burro: 2 } }, { animals: { cerdo: 5 } }] },
  elpozo: { pens: [{ animals: { camello: 3 } }] },
  cabrasalsol: { pens: [{ animals: { cabra: 4 } }] },
  sed: { pens: [{ animals: { cabra: 6 } }, { animals: { zorro: 4 } }] },
  eloasis: { pens: [{ animals: { camello: 2 }, lake: true }, { animals: { cabra: 3 }, lake: true }, { animals: { zorro: 2 }, lake: true }] },
  gransequia: { pens: [{ animals: { cabra: 6 } }, { animals: { zorro: 5 }, lake: true }] },
  lamanada: { pens: [{ use: 1, animals: { cebra: 1 } }] },
  cuelloslargos: { pens: [{ use: 1, grow: 28, animals: { jirafa: 2 } }] },
  masterreno: { lots: 2, pens: [{ animals: { elefante: 2 }, tiles: LOT_SIDE * LOT_SIDE * 2, lake: true }] },
  elcazador: { pens: [{ animals: { leon: 2 } }] },
  reydelasabana: { pens: [{ use: 1, grow: 28, animals: { jirafa: 2 } }, { animals: { cabra: 5 } }] },
  elrio: { pens: [{ animals: { hipopotamo: 2 }, lake: true }] },
  temporadadelluvias: { deco: { puesto: 1, bebidas: 1, banos: 1 } },
  eloso: { pens: [{ animals: { oso: 1 } }] },
  eltigre: { pens: [{ animals: { tigre: 1 }, lake: true }] },
  granrio: { pens: [{ animals: { oso: 1 } }, { animals: { tigre: 1 }, lake: true }, { animals: { elefante: 2 }, lake: true }] },
  losbabuinos: { pens: [{ animals: { mono: 4 } }] },
  elrinoceronte: { pens: [{ animals: { rinoceronte: 1 } }] },
  loquedicelagente: { deco: { puesto: 1, bebidas: 1 } },
  elciervoreal: { pens: [{ animals: { real: 1 } }] },
  elpanda: {
    pens: [
      { animals: { panda: 1 }, trees: 4, comfy: true, best: true },
      { animals: { zorro: 6 } },
      { animals: { cabra: 6 } },
      { animals: { cerdo: 4 } },
      { animals: { burro: 3 } },
    ],
    deco: { puesto: 1, bebidas: 1 },
  },
  loscarpinchos: { pens: [{ animals: { carpincho: 4 }, lake: true }], deco: { arbol: 2, flores: 2 } },
  patasenelagua: { pens: [{ animals: { ciervopantano: 3 }, lake: true }] },
  eltapir: { pens: [{ animals: { tapir: 1 }, lake: true, trees: 2, comfy: true, best: true }] },
  losquenosemojan: { pens: [{ animals: { cabra: 4 } }] },
  elgranestero: {
    pens: [
      { animals: { carpincho: 4 }, lake: true },
      { animals: { ciervopantano: 3 }, lake: true },
      { animals: { tapir: 1 }, lake: true, trees: 2 },
      { animals: { hipopotamo: 2 }, lake: true },
    ],
  },
  losrenos: { pens: [{ animals: { reno: 4 } }] },
  lamanadaylobos: { pens: [{ animals: { lobo: 2 } }] },
  elosopolar: { pens: [{ animals: { osopolar: 1 }, lake: true, comfy: true, best: true }] },
  oladecalor: { pens: [] },
  laexpedicion: {
    pens: [
      { animals: { osopolar: 1 }, lake: true },
      { animals: { reno: 4 } },
      { animals: { lobo: 2 } },
      { animals: { bisonte: 3 } },
      { animals: { cabra: 5 } },
    ],
  },
  eljaguar: { pens: [{ animals: { jaguar: 1 }, lake: true }] },
  losgorilas: { pens: [{ animals: { gorila: 3 }, trees: 2 }] },
  escapistas: { pens: [{ animals: { mono: 5 } }] },
  lasombradelaselva: { pens: [{ animals: { tigre: 1 }, lake: true }, { animals: { tapir: 1 }, lake: true }] },
  corazondelaselva: {
    pens: [
      { animals: { jaguar: 1 }, lake: true },
      { animals: { tigre: 1 }, lake: true },
      { animals: { gorila: 3 }, trees: 2 },
      { animals: { tapir: 1 }, lake: true },
      { animals: { mono: 4 } },
    ],
  },
  todoslosmundos: {
    pens: [
      { animals: { cabra: 3 } },
      { animals: { cerdo: 2 } },
      { animals: { oveja: 2 } },
      { animals: { carpincho: 3 }, lake: true },
      { animals: { zorro: 2 } },
      { animals: { burro: 2 } },
    ],
  },
  laentradacara: { deco: { puesto: 1, bebidas: 1, banos: 1 } },
  findesemanalargo: { deco: { puesto: 2, bebidas: 2, banos: 1 } },
  lagranapertura: {
    pens: [
      { animals: { cabra: 5 } },
      { animals: { cerdo: 4 } },
      { animals: { oveja: 4 } },
      { animals: { carpincho: 4 }, lake: true },
      { animals: { burro: 3 } },
    ],
    deco: { fuente: 4, arbol: 10, flores: 10 },
  },
  latortugacentenaria: { pens: [{ animals: { tortuga: 3 } }] },
  pataslargas: { pens: [{ animals: { flamenco: 6 }, lake: true }, { animals: { avestruz: 2 } }] },
  lacolonia: { pens: [{ animals: { pinguino: 4 }, lake: true }] },
  solyescamas: { pens: [{ animals: { cocodrilo: 1 }, lake: true }, { animals: { komodo: 1 } }], deco: { arbol: 4, flores: 4 } },
  elfaro: {
    pens: [
      { animals: { tortuga: 3 } },
      { animals: { flamenco: 6 }, lake: true },
      { animals: { avestruz: 2 } },
      { animals: { pinguino: 4 }, lake: true },
      { animals: { cocodrilo: 1 }, lake: true },
      { animals: { komodo: 1 } },
    ],
  },
  elzoomasgrande: {
    lots: 1,
    pens: [
      { animals: { cabra: 4 } },
      { animals: { cerdo: 3 } },
      { animals: { oveja: 3 } },
      { animals: { carpincho: 4 }, lake: true },
      { animals: { burro: 3 } },
      { animals: { vaca: 2 } },
      { animals: { zorro: 2 } },
      { animals: { reno: 3 } },
      { animals: { cebra: 3 } },
      { animals: { gacela: 3 } },
    ],
    deco: { puesto: 1, bebidas: 1, banos: 1 },
  },
  lunallena: { pens: [{ animals: { mapache: 3 }, comfy: true }], deco: { farol: 5 } },
  elpandarojo: { pens: [{ animals: { pandarojo: 2 }, comfy: true }], deco: { farol: 4 } },
  lasiestadelkoala: { pens: [{ animals: { koala: 3 }, comfy: true }, { animals: { mapache: 3 }, comfy: true }], deco: { farol: 5 } },
  nochedefaroles: { pens: [{ animals: { lemur: 5 }, comfy: true }], deco: { farol: 8, puesto: 1, bebidas: 1, banos: 1 } },
  lagrannoche: { pens: [{ animals: { mapache: 3 } }, { animals: { pandarojo: 2 } }, { animals: { koala: 3 } }, { animals: { lemur: 5 } }, { animals: { zorro: 2 } }, { animals: { lobo: 3 } }], deco: { farol: 8, puesto: 1, bebidas: 1, banos: 1 }, lots: 2 },
};

function initial(level) {
  const state = { money: level.money, nid: 0, spent: 0, earned: 0, anims: [], encs: [], objs: [], paths: {}, terr: {}, deco: [] };
  level.start(state);
  return state;
}

const inPen = (e, o) => o.c >= e.c0 && o.c < e.c0 + e.w && o.r >= e.r0 && o.r < e.r0 + e.h;
const countIn = (state, e) => {
  const counts = {};
  for (const a of state.anims) if (a.enc === e.id) counts[a.sp] = (counts[a.sp] || 0) + 1;
  return counts;
};

function careItems(counts, have, level, lake, water) {
  const species = Object.entries(counts);
  const want = {
    agua: lake ? 0 : waterNeed(counts),
    comida: species.reduce((t, [sp, n]) => t + Math.ceil(n / SP[sp].food), 0),
    sombra: level.wx === "calor" ? species.reduce((t, [sp, n]) => t + (SP[sp].heat ? Math.ceil(n / SP[sp].heat) : 0), 0) : 0,
    juguete: species.some(([sp]) => SP[sp].toy) ? 1 : 0,
  };
  water.added += Math.max(0, want.agua - (have.agua || 0));
  let cost = 0;
  for (const [t, n] of Object.entries(want)) cost += Math.max(0, n - (have[t] || 0)) * care[t].price;
  if (species.some(([sp]) => SP[sp].browse)) cost += DECO_COST.arbol;
  return cost;
}

function itemCount(counts, level, spec) {
  const species = Object.entries(counts);
  const water = spec.lake ? 1 : waterNeed(counts);
  const food = species.reduce((t, [sp, n]) => t + Math.ceil(n / SP[sp].food), 0);
  const shade = level.wx === "calor" ? species.reduce((t, [sp, n]) => t + (SP[sp].heat ? Math.ceil(n / SP[sp].heat) : 0), 0) : 0;
  const toy = species.some(([sp]) => SP[sp].toy) ? 1 : 0;
  return water + food + shade + toy + (spec.trees || 0);
}

function comfortFloor(counts) {
  const floor = {};
  for (const sp of Object.keys(counts)) for (const [kind, share] of Object.entries(SP[sp].terr)) floor[kind] = Math.max(floor[kind] || 0, share);
  return floor;
}

function costOf(level, build) {
  const state = initial(level);
  let manual = 0;
  let drawn = 0;
  const water = { added: 0, lake: 0 };
  for (const spec of build.pens || []) {
    const existing = spec.use && state.encs.find((e) => e.id === spec.use);
    const counts = { ...(existing ? countIn(state, existing) : {}), ...(spec.keep || {}) };
    for (const [sp, n] of Object.entries(spec.animals)) counts[sp] = (counts[sp] || 0) + n;
    const need = needM2(counts);
    const roomFor = spec.best ? bestAreaM2 : goodAreaM2;
    const target = spec.comfy ? Object.entries(counts).reduce((t, [sp, n]) => t + roomFor(sp, n), 0) : need;
    const things = itemCount(counts, level, spec);
    let tiles = existing ? existing.w * existing.h : Math.max(PEN_MIN_SIDE * PEN_MIN_SIDE, spec.tiles || tilesFor(target), things);
    if (existing && spec.grow) {
      manual += growCost(tiles, spec.grow);
      tiles = spec.grow;
    }
    if (!existing) {
      manual += penCost(tiles);
      drawn += tiles;
    }
    assert.ok(tiles <= PEN_MAX_TILES, level.key);
    assert.ok(tiles * TILE_M2 >= need, level.key + ": corral de " + tiles * TILE_M2 + " m² para " + need);
    const have = {};
    if (existing) for (const o of state.objs) if (inPen(existing, o)) have[o.t] = (have[o.t] || 0) + 1;
    const items = careItems(counts, have, level, spec.lake, water) + (spec.trees || 0) * DECO_COST.arbol;
    const lakeTiles = spec.lake ? Math.ceil(tiles * 0.1) : 0;
    water.lake += lakeTiles && level.limits ? 1 : lakeTiles;
    const floor = spec.comfy ? comfortFloor(counts) : spec.paint || {};
    const painted = Object.values(floor).reduce((t, m) => t + Math.ceil(m * tiles - 1e-9), 0);
    if (spec.comfy && !spec.trees && Object.keys(counts).some((sp) => SP[sp].shy)) manual += DECO_COST.arbusto;
    for (const [sp, n] of Object.entries(spec.animals)) manual += SP[sp].price * n;
    manual += items + Math.round((lakeTiles + painted) * FLOOR_TILE_PRICE);
  }
  let extras = (build.paths || 0) * PATH_COST;
  for (const [t, n] of Object.entries(build.deco || {})) extras += DECO_COST[t] * n;
  for (let i = 0; i < (build.lots || 0); i++) extras += lotPrice(LOT_SIDE * LOT_SIDE * TILE_M2, i * LOT_SIDE * LOT_SIDE * TILE_M2);
  const used = state.encs.reduce((t, e) => t + e.w * e.h, 0) + Object.keys(state.paths).length;
  return { manual: manual + extras, drawn, used, state, water };
}

test("cada nivel tiene una forma de ganar que la plata inicial paga", () => {
  levels.forEach((level) => {
    if (process.env.COSTS) { const r = costOf(level, builds[level.key] || {}); console.log(level.key, level.money, r.manual, r.drawn + r.used, level.W * level.H, level.goals.find((g) => g.budget)?.budget); return; }
    const build = builds[level.key];
    assert.ok(build, "falta el plan de " + level.key);
    const { manual, drawn, used, state, water } = costOf(level, build);
    const limits = level.limits || {};
    if (limits.agua != null) assert.ok(state.objs.filter((o) => o.t === "agua").length + water.added <= limits.agua, level.key + ": no alcanzan los bebederos");
    if (limits.laguna != null) assert.ok(water.lake <= limits.laguna, level.key + ": no alcanza el agua para lagunas");
    assert.ok(level.money >= manual, level.key + ": empieza con " + level.money + " y ganar cuesta " + manual);
    const budget = level.goals.find((g) => g.budget)?.budget;
    if (budget) assert.ok(budget >= manual, level.key + ": presupuesto " + budget + " y lo más barato cuesta " + manual);
    if (!level.land) assert.ok(drawn + used <= level.W * level.H, level.key + ": no entra en el terreno");
  });
});

test("los corrales que da el nivel no empiezan apretados, salvo el que enseña a agrandar", () => {
  for (const level of levels) {
    const state = initial(level);
    for (const e of state.encs) {
      const counts = countIn(state, e);
      if (!Object.keys(counts).length) continue;
      const roomy = e.w * e.h * TILE_M2 >= needM2(counts);
      assert.equal(roomy, level.key !== "necesitanlugar", level.key + " corral " + e.id);
    }
  }
});

test("todo lo que arma el nivel cae dentro del terreno", () => {
  for (const level of levels) {
    const state = initial(level);
    const inside = (c, r) => c >= 0 && r >= 0 && c < level.W && r < level.H;
    for (const e of state.encs) assert.ok(inside(e.c0, e.r0) && inside(e.c0 + e.w - 1, e.r0 + e.h - 1), level.key);
    for (const k of Object.keys(state.paths)) assert.ok(inside(...k.split(",").map(Number)), level.key + " " + k);
    for (const o of state.objs) assert.ok(state.encs.some((e) => inPen(e, o)), level.key);
    for (let i = 0; i < state.encs.length; i++)
      for (let j = i + 1; j < state.encs.length; j++) {
        const a = state.encs[i], b = state.encs[j];
        assert.ok(a.c0 + a.w <= b.c0 || b.c0 + b.w <= a.c0 || a.r0 + a.h <= b.r0 || b.r0 + b.h <= a.r0, level.key);
      }
    for (const k of Object.keys(state.paths)) {
      const [c, r] = k.split(",").map(Number);
      assert.ok(!state.encs.some((e) => inPen(e, { c, r })), level.key + " camino en corral " + k);
    }
  }
});

test("las especies llegan en orden: ninguna aparece antes del nivel que la presenta", () => {
  const seen = new Set();
  const firstAt = {};
  levels.forEach((level, i) => {
    for (const k of level.tools) if (k.startsWith("a:") && !(k.slice(2) in firstAt)) firstAt[k.slice(2)] = i;
    for (const a of initial(level).anims) seen.add(a.sp);
  });
  for (const sp of seen) assert.ok(sp in firstAt, sp);
  assert.ok(firstAt.caballo < firstAt.alpaca && firstAt.alpaca < firstAt.lobo && firstAt.lobo < firstAt.camello);
  assert.ok(firstAt.camello < firstAt.elefante && firstAt.elefante < firstAt.leon && firstAt.leon < firstAt.panda);
  assert.equal(minAreaM2("elefante", 2), 1000);
});

test("si el nivel arranca con caminos, llegan a cada corral que arranca con animales", () => {
  const cut = [];
  for (const level of levels) {
    const state = initial(level);
    const paths = Object.keys(state.paths);
    if (!paths.length) continue;
    const edge = (c, r) => c === 0 || r === 0 || c === level.W - 1 || r === level.H - 1;
    const seen = new Set(paths.filter((k) => edge(...k.split(",").map(Number))));
    const queue = [...seen];
    while (queue.length) {
      const [c, r] = queue.pop().split(",").map(Number);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const next = c + a + "," + (r + b);
        if (state.paths[next] && !seen.has(next)) {
          seen.add(next);
          queue.push(next);
        }
      }
    }
    for (const e of state.encs) {
      if (!state.anims.some((a) => a.enc === e.id)) continue;
      const touches = [...seen].some((k) => {
        const [c, r] = k.split(",").map(Number);
        const ring = c >= e.c0 - 1 && c <= e.c0 + e.w && r >= e.r0 - 1 && r <= e.r0 + e.h;
        const corner = (c === e.c0 - 1 || c === e.c0 + e.w) && (r === e.r0 - 1 || r === e.r0 + e.h);
        return ring && !corner;
      });
      if (!touches) cut.push(level.key + " corral " + e.id);
    }
  }
  assert.deepEqual(cut, []);
});

test("una meta de 10/10 dice cuántos cuadraditos hacen falta y su plan llega a ese tamaño", () => {
  for (const level of levels)
    for (const goal of level.goals.filter((g) => /10\/10/.test(g.t))) {
      const pen = builds[level.key].pens.find((p) => p.best && p.comfy);
      assert.ok(pen, level.key + ": el plan no llega al 10/10");
      const area = Object.entries(pen.animals).reduce((t, [sp, n]) => t + bestAreaM2(sp, n), 0);
      assert.ok(goal.t.replace(/\s/g, " ").includes(tilesFor(area) + " cuadraditos"), level.key + ": " + goal.t + " pide " + tilesFor(area));
    }
});

test("una meta de animales cómodos nombra lo que pide además del espacio", () => {
  for (const level of levels)
    for (const goal of level.goals) {
      const build = builds[level.key].pens?.find((p) => p.comfy);
      if (!build || !/cómod|10\/10/.test(goal.t)) continue;
      const shy = Object.keys(build.animals).some((sp) => SP[sp].shy);
      assert.ok(!shy || /arbusto|árbol/.test(goal.t), level.key + ": " + goal.t);
      const floors = Object.keys(comfortFloor(build.animals));
      assert.ok(floors.every((kind) => goal.t.includes(kind)), level.key + ": la meta no nombra el piso " + floors.join(", "));
    }
});

test("ninguna meta pide menos animales de los que la especie necesita para no estar sola", () => {
  const lonely = [];
  for (const level of levels) {
    for (const goal of level.goals)
      for (const [sp, n] of Object.entries(goal.wants || {})) if (n < (GROUP_MIN[sp] || 1)) lonely.push(level.key + " pide " + n + " " + sp);
    for (const pen of builds[level.key].pens || [])
      for (const [sp, n] of Object.entries(pen.animals)) if (!pen.use && n < (GROUP_MIN[sp] || 1)) lonely.push(level.key + " se gana con " + n + " " + sp);
  }
  assert.deepEqual(lonely, []);
});

test("si el nivel no vende bebederos ni comida, los corrales arrancan con lo que hace falta", () => {
  const short = [];
  for (const level of levels) {
    const state = initial(level);
    for (const e of state.encs) {
      const counts = countIn(state, e);
      const have = (t) => state.objs.filter((o) => o.t === t && inPen(e, o)).length;
      const lake = Object.entries(state.terr).some(([k, t]) => t === "agua" && inPen(e, { c: +k.split(",")[0], r: +k.split(",")[1] }));
      const food = Object.entries(counts).reduce((t, [sp, n]) => t + Math.ceil(n / SP[sp].food), 0);
      if (!lake && have("agua") < waterNeed(counts) && !level.tools.includes("o:agua")) short.push(level.key + " agua");
      if (have("comida") < food && !level.tools.includes("o:comida")) short.push(level.key + " comida");
    }
  }
  assert.deepEqual(short, []);
});
