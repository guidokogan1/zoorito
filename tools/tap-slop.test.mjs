import test from "node:test";
import assert from "node:assert/strict";
import { farthest, slopFor } from "../look-test/tap-slop.js";

const from = { x: 100, y: 100 };
const travel = (steps) => steps.reduce((before, [x, y]) => farthest(before, from, { x, y }), 0);

test("un dedo que tiembla en el lugar sigue siendo un toque", () => {
  const tremble = Array.from({ length: 40 }, (_, i) => [100 + (i % 2 ? 4 : -4), 100 + (i % 3) * 3]);
  assert.ok(travel(tremble) < slopFor("touch"));
});

test("doce píxeles de deriva son un toque con el dedo y un arrastre con el mouse", () => {
  assert.ok(travel([[106, 100], [112, 100]]) < slopFor("touch"));
  assert.ok(travel([[106, 100], [112, 100]]) >= slopFor("mouse"));
});

test("ir y volver es un arrastre aunque termine donde empezó", () => {
  assert.ok(travel([[130, 100], [100, 100]]) >= slopFor("touch"));
});
