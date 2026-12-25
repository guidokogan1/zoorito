import test from "node:test";
import assert from "node:assert/strict";
import { edgeOf, lookoutsOf, routeOnFoot, slide, turnTo, viewpoints } from "../look-test/walk-ground.js";

const inside = (pen, c, r) => c >= pen.c0 && c < pen.c0 + pen.w && r >= pen.r0 && r < pen.r0 + pen.h;
const world = (pens, w = 10, h = 8) => (c, r) => c >= -1 && r >= -1 && c <= w && r <= h && !pens.some((pen) => inside(pen, c, r));

test("caminar rodea los corrales y nunca los pisa", () => {
  const pen = { c0: 3, r0: 0, w: 3, h: 6 };
  const steps = routeOnFoot([1, 2], [[8, 2]], world([pen]));
  assert.deepEqual(steps[0], [1, 2]);
  assert.deepEqual(steps.at(-1), [8, 2]);
  assert.ok(steps.every(([c, r]) => !inside(pen, c, r)));
});

test("no corta esquinas de un corral", () => {
  const pen = { c0: 2, r0: 2, w: 2, h: 2 };
  const steps = routeOnFoot([1, 1], [[4, 4]], world([pen]));
  steps.slice(1).forEach(([c, r], i) => {
    const [pc, pr] = steps[i];
    assert.ok(!inside(pen, c, pr) && !inside(pen, pc, r));
  });
});

test("sin llegada posible no hay recorrido", () => {
  assert.equal(routeOnFoot([0, 0], [[50, 50]], world([])), null);
  assert.equal(routeOnFoot([0, 0], [], world([])), null);
});

test("los miradores están pegados al cerco y prefieren el camino", () => {
  const pen = { c0: 2, r0: 2, w: 3, h: 3 };
  assert.equal(edgeOf(pen).length, 12);
  const paved = lookoutsOf(pen, world([pen]), (c, r) => c === 1 && r === 3);
  assert.deepEqual(paved, [[1, 3]]);
  assert.equal(lookoutsOf(pen, world([pen]), () => false).length, 12);
});

test("contra un cerco se resbala de costado en vez de trabarse", () => {
  const fits = (x) => x < 5;
  assert.deepEqual(slide([4.9, 0], [0.5, 0.3], fits), [4.9, 0.3]);
  assert.deepEqual(slide([1, 0], [0.5, 0.3], fits), [1.5, 0.3]);
});

test("girar toma el lado corto", () => {
  assert.ok(Math.abs(turnTo(3, -3) - (2 * Math.PI - 6)) < 1e-9);
});

test("se para a una distancia linda del animal, ni encima ni lejos", () => {
  const spots = [[0, 1], [0, 5], [0, 6], [0, 12]];
  assert.deepEqual(viewpoints(spots, ([, far]) => far, 5.5), [[0, 5], [0, 6]]);
});
