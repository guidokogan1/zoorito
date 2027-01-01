import test from "node:test";
import assert from "node:assert/strict";
import { REST_EVERY, carryRelief, climbPlan, layRelief, naturalAt, naturalCells } from "../look-test/mountain-rules.js";

const level = { relief: [{ up: 1, at: [[0, 0, 4, 2]] }, { up: 3, at: [[1, 0, 1, 1]] }] };
const pen = { c0: 0, r0: 0, w: 2, h: 3 };

test("la altura natural es la del escalón más alto, y nada fuera de la loma", () => {
  assert.deepEqual([naturalAt(level, 1, 0), naturalAt(level, 0, 0), naturalAt(level, 0, 2), naturalAt({}, 0, 0)], [3, 1, 0, 0]);
  assert.equal(naturalCells(level).length, 8);
});

test("un corral sobre la loma recibe sus escalones gratis, y respeta lo que se bajó y el agua", () => {
  assert.deepEqual(layRelief(level, [pen]), { "0,0": 1, "1,0": 3, "0,1": 1, "1,1": 1 });
  assert.deepEqual(layRelief(level, [pen], { "1,0": 0 }, { "0,0": "agua" }), { "1,0": 0, "0,1": 1, "1,1": 1 });
});

test("al mover el corral viaja lo que se construyó, no la montaña", () => {
  const inside = (c, r) => c < 2 && r < 3;
  const moved = carryRelief(level, { "0,0": 1, "1,0": 3, "0,1": 2, "0,2": 1, "9,9": 2 }, inside, [5, 0], (c) => c >= 5 && c < 7);
  assert.deepEqual(moved, { "9,9": 2, "5,1": 2, "5,2": 1 });
});

const road = Array.from({ length: 14 }, (_, i) => "0," + i);
const climb = (benches, cells = road) => climbPlan({ doors: [[0, 13]], top: [1, 0], paved: (c, r) => cells.includes(c + "," + r), bench: (c, r) => benches.includes(c + "," + r) });

test("la subida pide llegar y descansar cada tantas casillas", () => {
  assert.deepEqual(climb([], road.slice(5)), { joined: false, tired: null, way: [] });
  assert.deepEqual(climb([]).tired, [0, 13 - REST_EVERY]);
  assert.equal(climb(["1,8"]).joined, true);
  assert.ok(climb(["1,8"]).tired[1] < 8);
  assert.equal(climb(["1,8", "1,2"]).tired, null);
});
