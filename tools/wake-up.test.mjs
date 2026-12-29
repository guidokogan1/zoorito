import test from "node:test";
import assert from "node:assert/strict";
import { createWakeUp } from "../look-test/wake-up.js";

const pens = (n) => Array.from({ length: n }, (_, id) => ({ id, x: id * 10 }));
const wake = () => createWakeUp({ at: (pen) => [pen.x, 0] });
const origin = { x: 0, z: 0 };

test("un zoo chico se abre entero", () => {
  const up = wake();
  up.begin(pens(30), origin);
  assert.equal(up.busy, false);
  assert.ok(pens(30).every(up.awake));
});

test("un zoo enorme despierta primero lo que se está mirando y termina entero", () => {
  const up = wake();
  const all = pens(200);
  up.begin(all, origin);
  assert.equal(all.filter(up.awake).length, 0);
  up.next(all, { x: 1500, z: 0 });
  assert.ok(up.awake(all[150]) && !up.awake(all[0]));
  for (let step = 0; up.busy && step < 200; step++) up.next(all, origin), up.took(4, 16);
  assert.ok(all.every(up.awake));
});

test("lo que tarda mucho va de a pocos y un corral quitado no deja nada pendiente", () => {
  const up = wake();
  const all = pens(60);
  up.begin(all, origin);
  up.took(500, 16);
  up.next(all, origin);
  assert.equal(all.filter(up.awake).length, 2);
  up.next([], origin);
  assert.equal(up.busy, false);
  up.begin(pens(5), origin);
  assert.equal(up.busy, false);
});
