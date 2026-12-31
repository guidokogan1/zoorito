import test from "node:test";
import assert from "node:assert/strict";
import { mesaAt, stepsAt } from "../look-test/mound-shape.js";
import { rectNear } from "../look-test/land.js";

const pen = (raised, { w = 5, h = 5 } = {}) => ({ heightAt: (c, r) => (c < 0 || r < 0 || c >= w || r >= h ? null : raised[c + "," + r] || 0) });

test("the middle of a raised square stands at its full height", () => {
  for (const steps of [1, 2, 3]) assert.equal(stepsAt(4, 4, pen({ "2,2": steps })), steps);
});

test("the sides slope down instead of dropping like a wall", () => {
  const hill = pen({ "2,2": 3 });
  const profile = Array.from({ length: 21 }, (_, i) => stepsAt(4 + i / 10, 4, hill));
  profile.reduce((high, low) => (assert.ok(low <= high && high - low < 0.9, `${high} to ${low}`), low));
  assert.equal(profile.at(-1), 0);
});

test("two squares at the same height join without a dip", () => {
  const ridge = pen({ "2,2": 2, "3,2": 2 });
  for (let x = 4; x <= 6; x += 0.1) assert.ok(stepsAt(x, 4, ridge) > 1.99);
});

test("nothing pokes through the fence", () => {
  const corner = pen({ "0,0": 3 });
  assert.equal(stepsAt(-0.8, 0, corner), 0);
  assert.equal(stepsAt(0, -0.8, corner), 0);
});

test("the spot for a new pen is the free one nearest to what is on screen", () => {
  const cells = [];
  for (let c = 0; c < 20; c++) for (let r = 0; r < 20; r++) cells.push([c, r]);
  const spot = rectNear(cells, (c, r) => c > 2 || r > 2, 9, 2, [15, 14]);
  assert.deepEqual([spot.w, spot.h], [3, 3]);
  assert.ok(Math.hypot(spot.c0 + 1 - 15, spot.r0 + 1 - 14) < 1);
});

test("no spot when nothing is free", () => {
  assert.equal(rectNear([[0, 0], [1, 0]], () => true, 9), null);
});

test("el risco no sale de sus casillas, sube hacia el centro y no hace saltos", () => {
  const inside = (c, r) => c >= 0 && c < 5 && r >= 0 && r < 5;
  for (let k = -1; k <= 5; k += 0.05) {
    assert.equal(mesaAt(k, -0.51, inside), 0);
    assert.equal(mesaAt(4.51, k, inside), 0);
  }
  assert.ok(mesaAt(2, 2, inside) > 2);
  assert.ok(mesaAt(2, 2, inside) > mesaAt(2, 0, inside));
  for (let k = -0.6; k < 4.6; k += 0.01) assert.ok(Math.abs(mesaAt(k, 2, inside) - mesaAt(k + 0.01, 2, inside)) < 0.3, `salto en ${k}`);
});
