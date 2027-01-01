import assert from "node:assert/strict";
import { test } from "node:test";
import { around, behind, gapsIn, keeperCell, nearestPen, rimOf, standSpots } from "../look-test/orchard-rules.js";

const roads = [];
for (let c = 0; c < 14; c++) roads.push([c, 4]);
const isRoad = (c, r) => r === 4 && c >= 0 && c < 14;
const donkeys = { id: 1, c0: 0, r0: 1, w: 3, h: 3 };
const sheep = { id: 2, c0: 10, r0: 5, w: 4, h: 3 };

test("la bolsa va al corral con hambre más cercano al puesto, por el camino", () => {
  assert.equal(nearestPen([9, 5], [donkeys, sheep], isRoad), sheep);
  assert.equal(nearestPen([4, 3], [donkeys, sheep], isRoad), donkeys);
  assert.equal(nearestPen([4, 9], [donkeys, sheep], isRoad), null);
});

test("un camino entre dos corrales alimenta al que está del lado del puesto", () => {
  const ponies = { id: 1, c0: 10, r0: 5, w: 4, h: 3 };
  const rabbits = { id: 2, c0: 10, r0: 1, w: 3, h: 3 };
  const shared = (c, r) => r === 4 && c >= 9 && c < 15;
  assert.equal(nearestPen([13, 3], [ponies, rabbits], shared), rabbits);
  assert.equal(nearestPen([9, 5], [ponies, rabbits], shared), ponies);
  assert.ok(standSpots(rabbits, [ponies, rabbits], { isRoad: shared, roads: [[9, 4], [13, 4]], free: () => true }).length);
});

test("los que llegan con Rosa hacen una ronda del lado por donde vinieron", () => {
  const ring = [0, 1, 2].map((i) => around([0, 0], [0, 9], i, 3, 2));
  for (const [x, z] of ring) assert.ok(z > 0 && Math.abs(Math.hypot(x, z) - 2) < 1e-9);
  assert.ok(Math.hypot(ring[0][0] - ring[1][0], ring[0][1] - ring[1][1]) > 1.5);
});

test("los lugares que se marcan alimentan de verdad a ese corral", () => {
  const spots = standSpots(donkeys, [donkeys, sheep], { isRoad, roads, free: (c, r) => r === 3 && c > 2 });
  assert.ok(spots.length > 2);
  for (const spot of spots) assert.equal(nearestPen(spot, [donkeys, sheep], isRoad), donkeys);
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

test("Rosa espera en la esquina de su huerta, y si está ocupada busca otro lado", () => {
  const big = [0, 1, 2, 3].flatMap((c) => [0, 1, 2].map((r) => [c, r]));
  const open = (taken) => (c, r) => inside(c, r) && !taken.includes(c + "," + r);
  assert.deepEqual(keeperCell(big, open([])), [4, 3]);
  const other = keeperCell(big, open(["4,3"]));
  assert.ok(other && (other[0] === 4 || other[1] === 3));
  assert.equal(keeperCell([], open([])), null);
});
