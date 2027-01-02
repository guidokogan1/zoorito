import test from "node:test";
import assert from "node:assert/strict";
import { paintSpots } from "../look-test/paint-spots.js";
import { neighbours, neighbourGoal } from "../look-test/content/goals.js";
import { flawOf } from "../look-test/photo-flaw.js";
import { repair } from "../look-test/goal-help.js";

const pen = { c0: 0, r0: 0, w: 3, h: 2 };
const floors = { "0,0": "pasto", "1,0": "agua" };
const look = (extra) => paintSpots(pen, { kind: "pasto", n: 2, tile: (c, r) => floors[c + "," + r] || "tierra", taken: () => false, ...extra });

test("la ayuda marca casillas libres, pegadas al mismo suelo y nunca agua", () => {
  const spots = look();
  assert.equal(spots.length, 2);
  assert.deepEqual(spots[0], [0, 1]);
  assert.ok(!spots.some(([c, r]) => floors[c + "," + r]));
});

test("no gasta el suelo que otra necesidad pide ni pinta bajo un objeto", () => {
  assert.equal(look({ n: 9, shares: { tierra: 0.5 } }).length, 1);
  assert.ok(!look({ n: 9, taken: (c, r) => c === 0 && r === 1 }).some(([c, r]) => c === 0 && r === 1));
});

test("vecinos es a una casilla o menos", () => {
  const S = (gap) => ({ encs: [{ id: 1, c0: 0, r0: 0, w: 3, h: 3 }, { id: 2, c0: 3 + gap, r0: 0, w: 3, h: 3 }], anims: [{ enc: 1, sp: "zorro" }, { enc: 2, sp: "lemur" }] });
  assert.ok(neighbours(S(1), "zorro", "lemur"));
  assert.ok(!neighbours(S(2), "zorro", "lemur"));
  const goal = neighbourGoal("zorro", "lemur", { zorro: 1, lemur: 1 })({ happy: () => 0 });
  assert.equal(goal.ok(S(1)), false);
  assert.equal(goal.prog(S(1)), "1/2");
});

test("una foto sin la cara del animal no cuenta", () => {
  assert.equal(flawOf({ seen: 0.8, face: false, tall: 0.5, away: false, dark: false }), "hidden");
});

test("a quien le falta suelo, la ayuda le marca dónde pintar", () => {
  const group = { k: "oveja", cnt: 2, e: { id: 1 }, P: [{ k: "piso", floor: "pasto", left: 2 }], next: [] };
  const world = { canUse: () => true, groups: [group], paintSpots: (one, kind, n) => Array.from({ length: n }, (_, i) => [i, kind.length]) };
  const { move, cells } = repair(group, world);
  assert.equal(move.tool, "p:pasto");
  assert.equal(cells.length, 2);
});
