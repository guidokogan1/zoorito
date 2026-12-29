import test from "node:test";
import assert from "node:assert/strict";
import { littersDue, noiseCells, noisySides, quietSides } from "../look-test/calm-rules.js";

const pen = { id: 1, c0: 4, r0: 4, w: 3, h: 3 };
const zoo = (paths = [], stands = []) => ({
  paved: (c, r) => paths.includes(c + "," + r),
  stand: (c, r) => stands.includes(c + "," + r),
});

test("un corral sin caminos tiene los cuatro lados tranquilos", () => {
  assert.equal(quietSides(pen, zoo()), 4);
});

test("un camino pegado hace ruido de ese lado y la esquina no cuenta", () => {
  assert.deepEqual(noisySides(pen, zoo(["4,7"])), ["bottom"]);
  assert.deepEqual(noisySides(pen, zoo(["3,7", "7,3"])), []);
});

test("un puesto molesta hasta a dos cuadraditos", () => {
  assert.deepEqual(noisySides(pen, zoo([], ["8,5"])), ["right"]);
  assert.deepEqual(noisySides(pen, zoo([], ["9,5"])), []);
});

test("el juego señala el pedazo de camino y el puesto que hacen ruido, y nada más", () => {
  assert.deepEqual(noiseCells(pen, zoo(["4,7", "3,7", "5,8"], ["8,5"])), [[4, 7], [8, 5]]);
  assert.deepEqual(noiseCells(pen, zoo()), []);
});

test("nace una sola camada por especie, con dos adultos en 10/10", () => {
  const pair = [
    { sp: "okapi", enc: 1 },
    { sp: "okapi", enc: 1 },
  ];
  const ask = { pens: [pen], species: ["okapi"], scoreOf: () => 10 };
  assert.equal(littersDue({ ...ask, anims: pair }).length, 1);
  assert.equal(littersDue({ ...ask, anims: pair, had: { okapi: 1 } }).length, 0);
  assert.equal(littersDue({ ...ask, anims: [pair[0], { ...pair[1], baby: true }] }).length, 0);
  assert.equal(littersDue({ ...ask, anims: [pair[0], { ...pair[1], enc: 2 }] }).length, 0);
  assert.equal(littersDue({ ...ask, anims: pair, scoreOf: () => 9 }).length, 0);
});
