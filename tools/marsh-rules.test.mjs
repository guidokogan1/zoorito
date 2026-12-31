import test from "node:test";
import assert from "node:assert/strict";
import { melt, runDry, runOver, shadedBy, stalk } from "../look-test/marsh-rules.js";

const key = (c, r) => c + "," + r;
const cellsOf = (...cells) => {
  const set = new Set(cells.map(([c, r]) => key(c, r)));
  return (c, r) => set.has(key(c, r));
};
const field = (dug) => ({ spring: [[0, 0]], inside: (c, r) => c >= 0 && c < 9 && r >= 0 && r < 5, dug, levelAt: () => 0 });

test("el agua corre solo por donde se cavó, y lo más cercano se llena primero", () => {
  const wet = runDry(field(cellsOf([1, 0], [2, 0], [3, 0], [5, 0], [1, 1])), 3);
  assert.deepEqual([...wet.keys()].sort(), ["1,0", "1,1", "2,0"]);
  assert.equal(runDry(field(cellsOf([2, 0])), 9).size, 0);
});

test("el agua que se lleva a un lado falta en el otro", () => {
  const near = [[1, 0], [2, 0], [3, 0]];
  const far = [[4, 0], [5, 0]];
  assert.ok(runDry(field(cellsOf(...near, ...far)), 5).has("5,0"));
  assert.ok(!runDry(field(cellsOf(...near, ...far, [1, 1], [2, 1])), 5).has("5,0"));
});

test("con lluvia se llenan los canales y lo que sobra moja el suelo bajo", () => {
  const land = { ...field(cellsOf([1, 0], [2, 0])), levelAt: (c, r) => (c === 0 && r === 1 ? 1 : 0) };
  const wet = runOver(land, 4);
  assert.equal(wet.size, 4);
  assert.ok(wet.has("1,0") && wet.has("2,0"));
  assert.ok(!wet.has("0,1"));
});

test("el hielo se derrite desde la orilla y la sombra frena lo que hay detrás", () => {
  const iceAt = (c, r) => c > 0 && c < 6 && r === 0;
  const ice = { sea: [[0, 0]], iceAt, keptAt: () => false };
  assert.equal(melt(ice, 3).size, 3);
  const cool = shadedBy([{ c: 3, r: 0 }]);
  assert.deepEqual([...melt({ ...ice, keptAt: (c, r) => cool.has(key(c, r)) }, 5).keys()], ["1,0"]);
});

test("el lobo llega por el hielo, y no llega si está lejos o si algo lo tapa", () => {
  const wolf = { c0: 0, r0: 0, w: 2, h: 1 };
  const herd = { c0: 5, r0: 0, w: 2, h: 1 };
  const row = (c, r) => r === 0 && c >= 0 && c < 9;
  assert.deepEqual(stalk(wolf, herd, row, 5), [[2, 0], [3, 0], [4, 0]]);
  assert.equal(stalk(wolf, herd, row, 2), null);
  assert.equal(stalk(wolf, herd, (c, r) => row(c, r) && c !== 3, 9), null);
});
