import test from "node:test";
import assert from "node:assert/strict";
import { guestsFrom, jamsOf, strain, widenAt } from "../look-test/grand-rules.js";

const column = (c, from, to) => Array.from({ length: to - from + 1 }, (_, i) => [c, from + i]);
const isDoor = (c, r) => r === 9;
const pens = [{ pen: { c0: 2, r0: 1, w: 4, h: 4 }, pull: 4 }, { pen: { c0: 7, r0: 1, w: 4, h: 4 }, pull: 3 }];

test("un camino de una casilla se atasca sólo cuando pasa mucha gente por ahí", () => {
  const paths = column(6, 1, 9);
  assert.deepEqual(jamsOf({ paths, pens, isDoor, crowd: 12 }), []);
  const jams = jamsOf({ paths, pens, isDoor, crowd: 30 }).map(String).sort();
  assert.deepEqual(jams, ["6,5", "6,6", "6,7", "6,8", "6,9"]);
});

test("ensanchar o dar la vuelta destapa el camino", () => {
  const wide = [...column(6, 1, 9), ...column(7, 5, 9)];
  assert.deepEqual(jamsOf({ paths: wide, pens, isDoor, crowd: 30 }), []);
  const loop = [...column(6, 1, 9), ...column(1, 5, 9), [2, 5], [3, 5], [4, 5], [5, 5], ...column(11, 5, 9), [7, 5], [8, 5], [9, 5], [10, 5]];
  assert.deepEqual(jamsOf({ paths: loop, pens, isDoor, crowd: 60 }), []);
});

test("la ayuda propone la fila de al lado que está libre", () => {
  const paths = new Set(column(6, 1, 9).map(String));
  const spots = widenAt([[6, 7], [6, 8]], { isPath: (c, r) => paths.has(c + "," + r), canPave: (c) => c === 5 });
  assert.deepEqual(spots, [[5, 7], [5, 8]]);
  assert.deepEqual(widenAt([[6, 7]], { isPath: () => false, canPave: () => false }), []);
});

test("cada corral de más les quita atención a todos", () => {
  assert.equal(strain(6, 6), 0);
  assert.equal(strain(9, 6), 3);
  assert.equal(strain(9, undefined), 0);
});

test("vuelven los que quedaron afuera del parque, y siempre son dos", () => {
  const all = ["bisonte", "alpaca", "jaguar", "camello"];
  assert.deepEqual(guestsFrom(["cebra", "jaguar", "camello", "alpaca"], all), ["jaguar", "camello"]);
  assert.deepEqual(guestsFrom(["camello"], all), ["camello", "alpaca"]);
  assert.deepEqual(guestsFrom(undefined, all), ["alpaca", "bisonte"]);
});
