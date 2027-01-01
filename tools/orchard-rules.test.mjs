import assert from "node:assert/strict";
import { test } from "node:test";
import { behind, besideCell, gapsIn, nearestPen, rimOf, standSpots } from "../look-test/orchard-rules.js";

const roads = [];
for (let c = 0; c < 14; c++) roads.push([c, 4]);
const isRoad = (c, r) => r === 4 && c >= 0 && c < 14;
const donkeys = { id: 1, c0: 0, r0: 1, w: 3, h: 3 };
const sheep = { id: 2, c0: 10, r0: 5, w: 4, h: 3 };

test("la bolsa va al corral con hambre más cercano al puesto, por el camino", () => {
  assert.equal(nearestPen(besideCell([9, 5], isRoad), [donkeys, sheep], isRoad), sheep);
  assert.equal(nearestPen(besideCell([4, 3], isRoad), [donkeys, sheep], isRoad), donkeys);
  assert.equal(nearestPen(besideCell([4, 9], isRoad), [donkeys, sheep], isRoad), null);
});

test("los lugares que se marcan alimentan de verdad a ese corral", () => {
  const spots = standSpots(donkeys, [donkeys, sheep], { isRoad, roads, free: (c, r) => r === 3 && c > 2 });
  assert.ok(spots.length > 2);
  for (const spot of spots) assert.equal(nearestPen(besideCell(spot, isRoad), [donkeys, sheep], isRoad), donkeys);
  assert.deepEqual(spots[0], [3, 3]);
});

const patch = [[0, 0], [1, 0], [0, 1], [1, 1]];
const inside = (c, r) => c >= 0 && r >= 0 && c < 8 && r < 8;

test("la huerta en la esquina tiene sólo los bordes que dan al zoo", () => {
  assert.deepEqual(rimOf(patch, inside).map(String).sort(), ["0,2", "1,2", "2,0", "2,1"]);
});

test("un hueco alcanza para que entren, y sin huecos nadie llega", () => {
  const rim = rimOf(patch, inside);
  const held = new Set(patch.map(String));
  const openBut = (shut) => (c, r) => inside(c, r) && !held.has(c + "," + r) && !shut.includes(c + "," + r);
  assert.equal(gapsIn(rim, [[6, 6]], openBut([])).length, 4);
  assert.deepEqual(gapsIn(rim, [[6, 6]], openBut(["0,2", "1,2", "2,0"])).map(String), ["2,1"]);
  assert.equal(gapsIn(rim, [[6, 6]], openBut(["0,2", "1,2", "2,0", "2,1"])).length, 0);
});

test("la fila va por donde ya caminaste", () => {
  const trail = [[0, 0], [0, 4], [4, 4]];
  assert.deepEqual(behind(trail, 1), [3, 4]);
  assert.deepEqual(behind(trail, 6), [0, 2]);
  assert.deepEqual(behind(trail, 50), [0, 0]);
});
