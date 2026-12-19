import test from "node:test";
import assert from "node:assert/strict";
import { createLevels } from "../look-test/content/levels.js";
import { penCost, growCost, fixPrice, FLOOR_TILE_PRICE } from "../look-test/content/economy.js";
import { care, waterCount } from "../look-test/content/care.js";
import { SP, needM2, goodAreaM2, minAreaM2 } from "../look-test/animal-catalog.js";
import { lotPrice, LOT_SIDE } from "../look-test/land.js";
import { TILE_M2, tilesFor, PEN_MIN_SIDE, PEN_MAX_TILES } from "../look-test/scale.js";

const zero = () => 0;
const game = new Proxy({ groupsCache: [], fmt: String, DECO: {} }, { get: (t, k) => (k in t ? t[k] : zero) });
const levels = createLevels(["a:panda"], game);
const PATH_COST = 5;
const DECO_COST = { puesto: 200, bebidas: 180, banos: 250, arbol: 40, arbusto: 20, flores: 20, banco: 30, fuente: 300 };

const builds = {
  primercorral: { pens: [{ use: 1, animals: { caballo: 2 }, paint: { pasto: 0.6 } }] },
  alpacasdemontana: { pens: [{ use: 1, animals: { alpaca: 3 }, paint: { roca: 0.3 } }] },
  oladecalor: { pens: [{ use: 1, animals: {}, grow: 49, keep: { zorro: 4 } }] },
  abrirlaspuertas: { paths: 6, deco: { puesto: 1 } },
  burrosyciervos: { pens: [{ animals: { burro: 2 } }, { animals: { ciervo: 2 }, comfy: true }] },
  unzoolindo: { deco: { fuente: 1 } },
  ellobo: { pens: [{ animals: { lobo: 2 } }] },
  lalaguna: { pens: [{ use: 1, animals: { caballo: 2, burro: 2 }, lake: true }] },
  diadevisitas: { deco: { puesto: 1, bebidas: 1, banos: 1 } },
  granzoo: { pens: [{ animals: { burro: 3, alpaca: 2 } }, { animals: { zorro: 3 } }] },
  lagranjagrande: { pens: [{ animals: { oveja: 2, cabra: 2 }, comfy: true }, { animals: { cerdo: 2 }, comfy: true }] },
  loquedicelagente: { deco: { puesto: 1, bebidas: 1 } },
  eldesierto: { pens: [{ animals: { camello: 3 } }] },
  lasabana: { pens: [{ animals: { cebra: 3, jirafa: 2 } }] },
  masterreno: { lots: 2, pens: [{ animals: { elefante: 2 }, tiles: LOT_SIDE * LOT_SIDE * 2, lake: true }] },
  losbabuinos: { pens: [{ animals: { mono: 4 } }] },
  elrio: { pens: [{ animals: { hipopotamo: 2 }, lake: true }] },
  elreydelasabana: { pens: [{ animals: { leon: 2 } }] },
  osoytigre: { pens: [{ animals: { oso: 1 } }, { animals: { tigre: 1 }, lake: true }] },
  elpanda: {
    pens: [
      { animals: { panda: 1 }, trees: 2 },
      { animals: { zorro: 2 } },
      { animals: { cerdo: 2 } },
      { animals: { mono: 2 } },
      { animals: { burro: 2 } },
    ],
    deco: { puesto: 1, bebidas: 1 },
  },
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

function careItems(counts, have, level, lake) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const species = Object.entries(counts);
  const want = {
    agua: lake ? 0 : waterCount(total),
    comida: species.reduce((t, [sp, n]) => t + Math.ceil(n / SP[sp].food), 0),
    sombra: level.wx === "calor" ? species.reduce((t, [sp, n]) => t + (SP[sp].heat ? Math.ceil(n / SP[sp].heat) : 0), 0) : 0,
    juguete: species.some(([sp]) => SP[sp].toy) ? 1 : 0,
  };
  let cost = 0;
  for (const [t, n] of Object.entries(want)) cost += Math.max(0, n - (have[t] || 0)) * care[t].price;
  if (species.some(([sp]) => SP[sp].browse)) cost += DECO_COST.arbol;
  return cost;
}

function comfortTiles(counts, tiles) {
  const share = {};
  for (const sp of Object.keys(counts)) for (const [t, m] of Object.entries(SP[sp].terr)) share[t] = Math.max(share[t] || 0, m);
  return Math.min(tiles, Object.values(share).reduce((t, m) => t + Math.ceil(m * tiles - 1e-9), 0));
}

function costOf(level, index, build) {
  const state = initial(level);
  let manual = 0;
  let outfit = 0;
  let drawn = 0;
  for (const spec of build.pens || []) {
    const existing = spec.use && state.encs.find((e) => e.id === spec.use);
    const counts = { ...(existing ? countIn(state, existing) : {}), ...(spec.keep || {}) };
    for (const [sp, n] of Object.entries(spec.animals)) counts[sp] = (counts[sp] || 0) + n;
    const need = needM2(counts);
    const target = spec.comfy ? Object.entries(counts).reduce((t, [sp, n]) => t + goodAreaM2(sp, n), 0) : need;
    let tiles = existing ? existing.w * existing.h : Math.max(PEN_MIN_SIDE * PEN_MIN_SIDE, spec.tiles || tilesFor(target));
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
    const items = careItems(counts, have, level, spec.lake) + (spec.trees || 0) * DECO_COST.arbol;
    const lakeTiles = spec.lake ? Math.ceil(tiles * 0.1) : 0;
    const painted = Object.values(spec.paint || {}).reduce((t, m) => t + Math.ceil(m * tiles), 0);
    for (const [sp, n] of Object.entries(spec.animals)) manual += SP[sp].price * n;
    manual += items + Math.round((lakeTiles + painted) * FLOOR_TILE_PRICE);
    if (level.fix && Object.keys(spec.animals).length)
      outfit += fixPrice(Math.round(comfortTiles(counts, tiles) * FLOOR_TILE_PRICE) + items, index) - items;
  }
  let extras = (build.paths || 0) * PATH_COST;
  for (const [t, n] of Object.entries(build.deco || {})) extras += DECO_COST[t] * n;
  for (let i = 0; i < (build.lots || 0); i++) extras += lotPrice(LOT_SIDE * LOT_SIDE * TILE_M2, i * LOT_SIDE * LOT_SIDE * TILE_M2);
  const used = state.encs.reduce((t, e) => t + e.w * e.h, 0) + Object.keys(state.paths).length;
  return { manual: manual + extras, auto: manual + outfit + extras, drawn, used, state };
}

test("cada nivel tiene una forma de ganar que la plata inicial paga", () => {
  levels.forEach((level, index) => {
    const build = builds[level.key];
    assert.ok(build, "falta el plan de " + level.key);
    const { manual, auto, drawn, used } = costOf(level, index, build);
    assert.ok(level.money >= auto, level.key + ": empieza con " + level.money + " y ganar cuesta " + auto);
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
      assert.equal(roomy, level.key !== "oladecalor", level.key + " corral " + e.id);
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
