import { test } from "node:test";
import assert from "node:assert/strict";
import { bestScreen, looksOf, playIn, watchCells } from "../look-test/gaze-rules.js";

const star = { id: 1, c0: 5, r0: 1, w: 3, h: 3 };
const plain = { id: 2, c0: 0, r0: 1, w: 3, h: 3 };
const zoo = (paths, { bushes = [], pens = [star] } = {}) => ({ paths, pens, famous: (pen) => +(pen === star), blocks: (c, r) => bushes.includes(c + "," + r) });

test("se mira desde tres casillas y no más lejos", () => {
  assert.equal(watchCells(star, zoo([[4, 2], [2, 2], [1, 2], [6, 6], [6, 7]])).length, 3);
});

test("un arbusto en medio o en el borde del corral corta la mirada", () => {
  assert.equal(watchCells(star, zoo([[3, 2]], { bushes: ["4,2"] })).length, 0);
  assert.equal(watchCells(star, zoo([[4, 2]], { bushes: ["5,2"] })).length, 0);
  assert.equal(watchCells(star, zoo([[3, 2]], { bushes: ["4,3"] })).length, 1);
});

test("la gente mira lo más cercano y, si empatan, al que no es famoso", () => {
  const pens = [star, plain];
  assert.equal(watchCells(star, zoo([[3, 2]], { pens })).length, 0);
  assert.equal(watchCells(star, zoo([[4, 2]], { pens })).length, 1);
});

test("con menos gente hay menos miradas", () => {
  assert.equal(looksOf([1, 2, 3, 4, 5], 0.7), 4);
  assert.equal(looksOf([], 2), 0);
});

test("la ayuda señala el lugar que más miradas corta", () => {
  const seen = zoo([[3, 1], [3, 2], [2, 2]]);
  assert.deepEqual(bestScreen(star, seen, (c) => c === 4), [4, 2]);
});

test("un corral divertido tiene tres cosas distintas y nada para trepar junto al cerco", () => {
  const pen = { c0: 0, r0: 0, w: 4, h: 4 };
  const things = { "1,1": "arbol", "2,2": "piedra", "3,0": "juguete" };
  const look = (extra = {}, hills = {}) => playIn(pen, { thingAt: (c, r) => ({ ...things, ...extra })[c + "," + r], levelAt: (c, r) => hills[c + "," + r] || 0, floorAt: () => "arena" });
  assert.deepEqual(look(), { kinds: 3, found: ["arbol", "juguete", "piedra"], ladders: [] });
  assert.deepEqual(look({ "0,2": "arbol" }).ladders, [[0, 2]]);
  assert.equal(look({}, { "3,3": 1 }).kinds, 4);
  assert.deepEqual(look({}, { "3,3": 1 }).ladders, [[3, 3]]);
});
