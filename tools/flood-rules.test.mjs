import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createLevels } from "../look-test/content/levels.js";
import { DITCH_HOLDS, sidesWet, soaked, spill, tideOf, touchesWater, wetIn } from "../look-test/flood-rules.js";
import { fixedAt, fixedCells, isWater } from "../look-test/fixed-cells.js";
import { helpFor } from "../look-test/goal-help.js";

const require = createRequire(import.meta.url);
const plans = [require("./robot/builds.js"), require("./robot/other-way.js")];
const zero = () => 0;
const game = new Proxy({ groupsCache: [], fmt: String, DECO: {} }, { get: (t, k) => (k in t ? t[k] : zero) });
const levels = createLevels(["a:panda"], game).filter((level) => level.flood);
const key = (c, r) => c + "," + r;

const field = (over = {}) => ({ river: [[0, 0], [0, 1], [0, 2]], inside: (c, r) => c > 0 && c < 5 && r >= 0 && r < 3, levelAt: zero, ditchAt: () => false, ...over });

const lotOf = (level) => {
  const state = { money: level.money, nid: 0, spent: 0, anims: [], encs: [], objs: [], paths: {}, terr: {}, deco: [] };
  level.start(state);
  state.hgt ??= {};
  return state;
};
const penOf = (state, id) => state.encs.find((pen) => pen.id === id);
const lift = (state, { c0, r0, w, h }) => {
  for (let c = c0; c < c0 + w; c++) for (let r = r0; r < r0 + h; r++) state.hgt[key(c, r)] = 1;
};
const shift = (state, id, c0, r0) => {
  const pen = penOf(state, id);
  for (let c = pen.c0; c < pen.c0 + pen.w; c++) for (let r = pen.r0; r < pen.r0 + pen.h; r++) delete state.hgt[key(c, r)];
  Object.assign(pen, { c0, r0 });
};
const floodOf = (level, state, ring = 1) =>
  spill(
    {
      river: fixedCells(level).filter(([c, r, kind]) => isWater(kind) && c >= 0 && r >= 0 && c < level.W && r < level.H),
      inside: (c, r) => c >= 0 && r >= 0 && c < level.W && r < level.H && (!fixedAt(level, c, r) || !!state.paths[key(c, r)]),
      levelAt: (c, r) => (state.paths[key(c, r)] ? 1 : state.hgt[key(c, r)] || 0),
      ditchAt: (c, r) => state.deco.some((d) => d.t === "zanja" && d.c === c && d.r === r),
    },
    tideOf(level, ring),
  );
const applied = (level, plan) => {
  const state = lotOf(level);
  for (const [id, c0, r0, w, h] of plan.resize || []) Object.assign(penOf(state, id), { c0, r0, w, h });
  for (const move of plan.move || []) shift(state, ...move);
  for (const id of plan.lift || []) lift(state, penOf(state, id));
  for (const [c, r] of plan.ditch || []) state.deco.push({ t: "zanja", c, r });
  for (const { at, animals, raise } of plan.pens || []) {
    const pen = { id: 50 + state.encs.length, c0: at[0], r0: at[1], w: at[2], h: at[3] };
    state.encs.push(pen);
    for (const [sp, n] of Object.entries(animals)) for (let i = 0; i < n; i++) state.anims.push({ sp, enc: pen.id });
    if (raise) lift(state, pen);
  }
  return state;
};

test("el río trae siempre la misma cantidad y la reparte de cerca a lejos", () => {
  const wet = spill(field(), 4);
  assert.equal(wet.size, 4);
  assert.ok(wet.has("1,0") && wet.has("1,1") && wet.has("1,2") && wet.has("2,0"));
});

test("lo alto queda seco y su agua se va a otro lugar", () => {
  const wet = spill(field({ levelAt: (c, r) => (r === 1 ? 1 : 0) }), 4);
  assert.equal(wet.size, 4);
  assert.ok(![...wet.keys()].some((k) => k.endsWith(",1")));
  assert.equal(spill(field({ levelAt: () => 1 }), 9).size, 0);
});

test("una zanja se llena primero y se traga varias casillas", () => {
  const wet = spill(field({ ditchAt: (c, r) => c === 1 && r === 2 }), DITCH_HOLDS + 1);
  assert.deepEqual([...wet.keys()], ["1,2", "1,0"]);
});

test("cuenta casillas mojadas, lados con agua y orillas", () => {
  const wet = new Map([["1,0", 1], ["1,1", 1], ["2,2", 2], ["3,2", 2]]);
  const pen = { c0: 2, r0: 0, w: 2, h: 2 };
  assert.equal(wetIn(pen, wet), 0);
  assert.equal(sidesWet(pen, wet), 2);
  assert.equal(touchesWater(pen, wet), true);
  assert.equal(soaked({ c0: 2, r0: 0, w: 2, h: 4 }, wet, false), false);
  assert.equal(soaked({ c0: 2, r0: 2, w: 2, h: 2 }, wet, false), true);
  assert.equal(soaked({ c0: 2, r0: 2, w: 2, h: 2 }, wet, true), false);
  assert.equal(touchesWater({ c0: 6, r0: 6, w: 2, h: 2 }, wet), false);
});

test("cada llamada trae la crecida que sigue, y la última se repite", () => {
  assert.deepEqual([0, 1, 2, 3, 9].map((n) => tideOf({ flood: [5, 9, 12] }, n)), [5, 5, 9, 12, 12]);
});

const SWIMS = { ciervo: false, burro: false, elefante: false, cebra: false, oso: true, tigre: true };
const inTrouble = (state, wet) =>
  state.encs.filter((pen) => state.anims.some(({ sp, enc }) => enc === pen.id && sp in SWIMS && soaked(pen, wet, SWIMS[sp]))).map(({ id }) => id);

test("los niveles del río empiezan con un problema y las dos respuestas lo resuelven", () => {
  assert.equal(levels.length, 5);
  for (const level of levels) {
    const ring = level.flood.length;
    for (const plan of plans) {
      const state = applied(level, plan[level.key]);
      assert.deepEqual(inTrouble(state, floodOf(level, state, ring)), [], level.key);
    }
  }
  for (const k of ["temporadadelluvias", "eloso", "eltigre"]) {
    const level = levels.find((one) => one.key === k);
    const state = lotOf(level);
    assert.ok(inTrouble(state, floodOf(level, state)).length > 0, k);
  }
});

test("al oso no se lo puede subir: el agua se maneja con zanjas o mudanzas", () => {
  const level = levels.find((one) => one.key === "eloso");
  assert.ok(!level.tools.includes("h:subir") && level.tools.includes("d:zanja"));
  const state = lotOf(level);
  state.deco.push({ t: "zanja", c: 2, r: 0 });
  assert.notDeepEqual(inTrouble(state, floodOf(level, state)), []);
});

test("la ayuda del río pide lo que falta antes de llamar y después", () => {
  const pen = { id: 1, c0: 2, r0: 0, w: 3, h: 3 };
  const group = { e: pen, k: "ciervo", cnt: 2, P: [] };
  const world = (flood, over = {}) => ({ groups: [group], count: () => 2, canUse: () => true, flood: { up: false, n: 0, ditches: 0, swamps: () => false, soaks: () => false, ...flood }, ...over });
  const goal = { asks: "dry", ring: 1, wants: { ciervo: 2 } };
  assert.equal(helpFor(goal, world({})).move.kind, "river");
  assert.equal(helpFor(goal, world({ swamps: () => true })).move.tool, "d:zanja");
  assert.equal(helpFor(goal, world({ up: true, n: 1 })).move, null);
  assert.equal(helpFor({ ...goal, ring: 3 }, world({ up: true, n: 1 })).move.kind, "river");
  assert.equal(helpFor({ asks: "ditch", n: 4 }, world({ ditches: 6 })).move.tool, "borrar");
});
