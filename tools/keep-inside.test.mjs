import test from "node:test";
import assert from "node:assert/strict";
import { keepInside } from "../look-test/keep-inside.js";

const lot = (c, r) => c >= 0 && c < 14 && r >= 0 && r < 10;
const corner = (c, r) => lot(c, r) && !(c > 8 && r > 5);

test("el corral que se dibuja no se sale del terreno", () => {
  assert.deepEqual(keepInside([10, 6], [20, 14], lot), [13, 9]);
  assert.deepEqual(keepInside([2, 2], [-5, -5], lot), [0, 0]);
  assert.deepEqual(keepInside([3, 3], [6, 7], lot), [6, 7]);
  assert.deepEqual(keepInside([4, 4], [4, 4], lot), [4, 4]);
});

test("en un terreno con esquina, el corral se queda en la parte propia", () => {
  assert.deepEqual(keepInside([6, 3], [12, 9], corner), [12, 5]);
  assert.deepEqual(keepInside([2, 8], [12, 2], corner), [8, 2]);
});
