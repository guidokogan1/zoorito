import { thresholdCells } from "../look-test/land.js";
import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createLevels } from "../look-test/content/levels.js";
import { penCost, growCost, floorPrice, PATH_PRICES } from "../look-test/content/economy.js";
import { care, waterNeed } from "../look-test/content/care.js";
import { mainFloor } from "../look-test/floor-rules.js";
import { MAX_STEPS, allClimb } from "../look-test/height-rules.js";
import { blocksRect, fixedCells, gives } from "../look-test/fixed-cells.js";
import { SP, GROUP_MIN, needM2, goodAreaM2, bestAreaM2, minAreaM2 } from "../look-test/animal-catalog.js";
import { lotPrice, LOT_SIDE } from "../look-test/land.js";
import { TILE_M2, tilesFor, PEN_MIN_SIDE, PEN_MAX_TILES } from "../look-test/scale.js";

const zero = () => 0;
const game = new Proxy({ groupsCache: [], fmt: String, DECO: {} }, { get: (t, k) => (k in t ? t[k] : zero) });
const levels = createLevels(["a:panda"], game);
const PATH_COST = PATH_PRICES.arena;
const DECO_COST = { piedra: 30, puesto: 200, bebidas: 180, banos: 250, arbol: 40, arbusto: 20, flores: 20, banco: 30, fuente: 300, farol: 40, zanahorias: 120, zanja: 40, brote: 40, ceiba: 220, mirador: 250 };

const builds = createRequire(import.meta.url)("./robot/builds.js");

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

function careItems(counts, have, level, lake, water, near) {
  const species = Object.entries(counts);
  const want = {
    agua: lake || near.water ? 0 : waterNeed(counts),
    comida: species.reduce((t, [sp, n]) => t + Math.ceil(n / SP[sp].food), 0),
    sombra: level.wx === "calor" && !level.jungle && !near.shade ? species.reduce((t, [sp, n]) => t + (SP[sp].heat ? Math.ceil(n / SP[sp].heat) : 0), 0) : 0,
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

function mainFloors(counts, level) {
  const floor = {};
  for (const sp of Object.keys(counts)) {
    const [kind, share] = mainFloor(sp);
    if (level.tools.includes("p:" + kind)) floor[kind] = Math.max(floor[kind] || 0, share);
  }
  return floor;
}

function costOf(level, build) {
  const state = initial(level);
  for (const [id, c0, r0, w, h] of build.resize || []) Object.assign(state.encs.find((e) => e.id === id), { c0, r0, w, h });
  const raised = (build.lift || []).reduce((sum, id) => sum + ((pen) => pen.w * pen.h)(state.encs.find((e) => e.id === id)), 0) + (build.pens || []).filter((spec) => spec.raise).reduce((sum, { at }) => sum + at[2] * at[3], 0);
  let manual = raised * STEP_PRICE + (build.ditch || []).length * DECO_COST.zanja + (build.things || []).reduce((sum, [, , t]) => sum + care[t].price, 0) + (build.plant || []).reduce((sum, [, , t]) => sum + DECO_COST[t], 0) + (build.hill || []).length * STEP_PRICE + floorPrice("agua", (build.pool || []).length);
  let drawn = 0;
  const water = { added: 0, lake: 0 };
  for (const spec of build.pens || []) {
    const existing = spec.use && state.encs.find((e) => e.id === spec.use);
    if (existing) for (const sp of Object.keys(spec.keep || {})) for (const animal of state.anims) if (animal.sp === sp) animal.enc = existing.id;
    if (!existing) for (const sp of Object.keys(spec.keep || {})) for (const animal of state.anims) if (animal.sp === sp) animal.enc = null;
    const counts = { ...(existing ? countIn(state, existing) : {}), ...(spec.keep || {}) };
    for (const [sp, n] of Object.entries(spec.animals)) counts[sp] = (counts[sp] || 0) + n;
    const spot = spec.at ? { c0: spec.at[0], r0: spec.at[1], w: spec.at[2], h: spec.at[3] } : existing;
    const near = spot ? gives(level, spot) : {};
    const lake = spec.lake && !near.water;
    const need = needM2(counts);
    const roomFor = spec.best ? bestAreaM2 : goodAreaM2;
    const target = spec.comfy ? Object.entries(counts).reduce((t, [sp, n]) => t + roomFor(sp, n), 0) : need;
    const things = itemCount(counts, level, spec);
    let tiles = existing ? existing.w * existing.h : spec.at ? spec.at[2] * spec.at[3] : Math.max(PEN_MIN_SIDE * PEN_MIN_SIDE, spec.tiles || tilesFor(target), things);
    if (existing && spec.grow) {
      manual += growCost(tiles, spec.grow);
      tiles = spec.grow;
    }
    if (!existing) {
      manual += penCost(tiles);
      drawn += tiles;
    }
    assert.ok(tiles <= PEN_MAX_TILES, level.key);
    const room = tiles + (spec.steps && allClimb(Object.keys(counts)) ? Math.floor(spec.steps / MAX_STEPS) : 0);
    manual += (spec.steps || 0) * STEP_PRICE;
    assert.ok(room * TILE_M2 >= need, level.key + ": corral de " + tiles * TILE_M2 + " m² para " + need);
    const have = {};
    if (existing) for (const o of state.objs) if (inPen(existing, o)) have[o.t] = (have[o.t] || 0) + 1;
    const items = careItems(counts, have, level, lake, water, near) + (spec.trees || 0) * DECO_COST.arbol;
    const lakeTiles = lake ? Math.ceil(tiles * 0.1) : 0;
    water.lake += lakeTiles && level.limits ? 1 : lakeTiles;
    const floor = spec.comfy ? comfortFloor(counts) : { ...mainFloors(counts, level), ...spec.paint };
    const already = (kind) => (existing ? Object.entries(state.terr).filter(([k, t]) => { const [c, r] = k.split(",").map(Number); return t === kind && inPen(existing, { c, r }); }).length : 0);
    const painted = Object.entries(floor).reduce((t, [kind, m]) => t + (kind === "tierra" ? 0 : floorPrice(kind) * Math.max(0, Math.ceil(m * tiles - 1e-9) - already(kind) - (kind === "agua" ? lakeTiles : 0))), 0);
    if (spec.comfy && !spec.trees && Object.keys(counts).some((sp) => SP[sp].shy)) manual += DECO_COST.arbusto;
    for (const [sp, n] of Object.entries(spec.animals)) manual += SP[sp].price * n;
    manual += items + floorPrice("agua", lakeTiles) + painted;
  }
  let extras = (build.paths || 0) * PATH_COST + (build.path || []).reduce((t, [a, b, c, d]) => t + (Math.abs(c - a) + 1) * (Math.abs(d - b) + 1), 0) * PATH_COST;
  for (const [t, n] of Object.entries(build.deco || {})) extras += DECO_COST[t] * n;
  if (level.jungle) for (const [, , t] of build.plant || []) extras += DECO_COST[t];
  for (let i = 0; i < (build.lots || 0); i++) extras += lotPrice(LOT_SIDE * LOT_SIDE * TILE_M2, i * LOT_SIDE * LOT_SIDE * TILE_M2);
  const used = state.encs.reduce((t, e) => t + e.w * e.h, 0) + Object.keys(state.paths).length + fixedCells(level).filter(([c, r]) => c >= 0 && r >= 0 && c < level.W && r < level.H && !state.paths[c + "," + r]).length;
  return { manual: manual + extras, drawn, used, state, water };
}

const STEP_PRICE = 20;

test("cada nivel tiene una forma de ganar que la plata inicial paga", () => {
  levels.forEach((level) => {
    if (process.env.COSTS) { const r = costOf(level, builds[level.key] || {}); console.log(level.key, level.money, r.manual, r.drawn + r.used, level.W * level.H, level.goals.find((g) => g.budget && !g.trips)?.budget); return; }
    const build = builds[level.key];
    assert.ok(build, "falta el plan de " + level.key);
    const { manual, drawn, used, state, water } = costOf(level, build);
    const limits = level.limits || {};
    if (limits.agua != null) assert.ok(state.objs.filter((o) => o.t === "agua").length + water.added <= limits.agua, level.key + ": no alcanzan los bebederos");
    if (limits.laguna != null) assert.ok(water.lake <= limits.laguna, level.key + ": no alcanza el agua para lagunas");
    assert.ok(level.money >= manual, level.key + ": empieza con " + level.money + " y ganar cuesta " + manual);
    const budget = level.goals.find((g) => g.budget && !g.trips)?.budget;
    if (budget) assert.ok(budget >= manual * 1.24, level.key + ": el presupuesto " + budget + " deja poco margen sobre lo más barato, " + manual);
    if (!level.land) assert.ok(drawn + used <= level.W * level.H, level.key + ": no entra en el terreno");
  });
});

test("del 11 al 70 hay dos respuestas distintas y la plata alcanza para las dos", () => {
  const second = createRequire(import.meta.url)("./robot/other-way.js");
  const twoWays = levels.filter((level, i) => (i >= 10 && i < 70) || level.fixed);
  assert.deepEqual(Object.keys(second), twoWays.map((level) => level.key));
  for (const level of twoWays) {
    assert.notDeepEqual(second[level.key], builds[level.key], level.key);
    const { manual } = costOf(level, second[level.key]);
    assert.ok(level.money >= manual, level.key + ": la segunda respuesta cuesta " + manual + " y hay " + level.money);
    const budget = level.goals.find((goal) => goal.budget && !goal.trips)?.budget;
    if (budget) assert.ok(budget >= manual, level.key + ": la segunda respuesta, " + manual + ", rompe el presupuesto");
  }
});

test("los corrales que da el nivel no empiezan apretados, salvo el que enseña a agrandar", () => {
  for (const level of levels) {
    const state = initial(level);
    for (const e of state.encs) {
      const counts = countIn(state, e);
      if (!Object.keys(counts).length) continue;
      const roomy = e.w * e.h * TILE_M2 >= needM2(counts);
      assert.equal(roomy, !["necesitanlugar", "elpozo", "vecinosapretados", "elrio"].includes(level.key) && !(level.swim && counts[level.swim.sp]), level.key + " corral " + e.id);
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
    for (const sp of level.cast || []) firstAt[sp] ??= i;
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
    if (!paths.length || (level.steps || []).some(({ legs }) => legs) || level.goals.some(({ asks }) => ["wharf", "quiet"].includes(asks))) continue;
    const front = new Set(thresholdCells(level.W, level.H).map(([c, r]) => c + "," + (r - 1)));
    const atFront = (c, r) => front.has(c + "," + r);
    const seen = new Set(paths.filter((k) => atFront(...k.split(",").map(Number))));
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
      if (level.thaw?.ice.some(([c, r, w, h]) => e.c0 >= c && e.r0 >= r && e.c0 + e.w <= c + w && e.r0 + e.h <= r + h)) continue;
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
      assert.ok(goal.t.replace(/\s/g, " ").includes(tilesFor(area) + " casillas"), level.key + ": " + goal.t + " pide " + tilesFor(area));
    }
});

test("una meta de animales cómodos nombra lo que pide además del espacio", () => {
  for (const level of levels)
    for (const goal of level.goals) {
      const build = builds[level.key].pens?.find((p) => p.comfy);
      if (!build || !/cómod|10\/10/.test(goal.t) || goal.cozy) continue;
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
      for (const [sp, n] of Object.entries(pen.animals)) if (!pen.use && n + (pen.keep?.[sp] || 0) < (GROUP_MIN[sp] || 1)) lonely.push(level.key + " se gana con " + n + " " + sp);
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
      if (!lake && !level.flood && !level.marsh && have("agua") < waterNeed(counts) && !level.tools.includes("o:agua") && !level.tools.includes("p:agua")) short.push(level.key + " agua");
      if (have("comida") < food && !level.tools.includes("o:comida")) short.push(level.key + " comida");
    }
  }
  assert.deepEqual(short, []);
});

test("los textos de un nivel no escriben a mano cuántos cuadraditos pide un animal", () => {
  const source = readFileSync(new URL("../look-test/content/levels.js", import.meta.url), "utf8").replace(/\u00a0/g, " ").split("\n");
  const typed = source.filter((line) => /(necesita|corral|casillas propias|para él solo).*\b\d+ casillas/i.test(line) && !/justo 9|tiene 4|tienen 4|ciervos: 9/.test(line));
  assert.deepEqual(typed, []);
});

test("el primer nivel dice el lugar que de verdad piden dos caballos", () => {
  const news = levels.find((level) => level.key === "primercorral").news;
  assert.ok(news.includes(tilesFor(needM2({ caballo: 2 })) + " casillas"), news);
});

test("los corrales que el robot dibuja en un lugar fijo entran ahí", () => {
  const second = createRequire(import.meta.url)("./robot/other-way.js");
  for (const [name, plans] of Object.entries({ builds, second }))
    for (const level of levels) {
      const plan = plans[level.key];
      const state = initial(level);
      const gone = new Set((plan?.clear || []).map(String));
      const moved = Object.fromEntries((plan?.resize || []).map(([id, c0, r0, w, h]) => [id, { id, c0, r0, w, h }]));
      for (const [id, c0, r0] of plan?.move || []) moved[id] = { ...state.encs.find((e) => e.id === id), c0, r0 };
      const drawn = state.encs.map((e) => moved[e.id] || e);
      for (const { at } of (plan?.pens || []).filter((spec) => spec.at)) {
        const [c0, r0, w, h] = at;
        const where = `${name} ${level.key} ${at}`;
        assert.ok(c0 >= 0 && r0 >= 0 && c0 + w <= level.W && r0 + h <= level.H, where);
        assert.equal(blocksRect(level, c0, r0, w, h), null, where);
        const blocker = state.deco.find((d) => !["arbol", "arbusto", "ceiba", "brote"].includes(d.t) && !gone.has(d.c + "," + d.r) && inPen({ c0, r0, w, h }, d));
        assert.equal(blocker, undefined, where);
        assert.ok(drawn.every((e) => e.c0 + e.w <= c0 || c0 + w <= e.c0 || e.r0 + e.h <= r0 || r0 + h <= e.r0), where);
        drawn.push({ c0, r0, w, h });
      }
    }
});
