import assert from "node:assert/strict";
import test from "node:test";
import { createArrivals, growing, landing, springUp, waveDelays } from "../look-test/arrivals.js";

const post = (id, x) => ({ key: id, spot: [x, 0], to: [x, 0] });
const find = (fence, key) => fence.shown().find((item) => item.key === key);
const pass = (fence, secs) => {
  for (let t = 0; t < secs; t += 1 / 60) fence.step(1 / 60);
};

test("lo que ya estaba no se vuelve a animar cuando se suma algo", () => {
  const fence = createArrivals();
  fence.settle([post("a", 0)]);
  assert.equal(fence.busy, false);
  fence.update([post("a", 0), post("b", 2)], [0, 0]);
  assert.equal(fence.grown("a"), 1);
  assert.equal(fence.grown("b"), 0);
  pass(fence, 1.5);
  assert.equal(fence.grown("b"), 1);
  assert.equal(fence.busy, false);
});

test("agregar otro mientras el primero sube no lo reinicia", () => {
  const fence = createArrivals();
  fence.update([post("a", 0)], [0, 0]);
  fence.step(0.2);
  const half = fence.grown("a");
  fence.update([post("a", 0), post("b", 9)], [9, 0]);
  assert.equal(fence.grown("a"), half);
});

test("lo que cambia de lugar se desliza y termina exacto", () => {
  const fence = createArrivals();
  fence.settle([post("a", 0)]);
  fence.update([post("a", 6)]);
  fence.step(1 / 60);
  assert.ok(find(fence, "a").at[0] > 0 && find(fence, "a").at[0] < 6);
  pass(fence, 1.5);
  assert.equal(find(fence, "a").at[0], 6);
  assert.equal(fence.busy, false);
});

test("lo que se borra se achica y se va, y si vuelve no queda repetido", () => {
  const fence = createArrivals();
  fence.settle([post("a", 0)]);
  fence.update([]);
  fence.step(0.1);
  assert.ok(find(fence, "a").grown < 1);
  fence.update([post("a", 0)]);
  assert.equal(fence.shown().length, 1);
  fence.update([]);
  pass(fence, 0.3);
  assert.equal(fence.shown().length, 0);
});

test("la onda arranca ya y un corral enorme no tarda más que uno mediano", () => {
  const big = waveDelays([[5, 0], [45, 0]], [0, 0]);
  const mid = waveDelays([[5, 0], [15, 0]], [0, 0]);
  assert.equal(big[0], 0);
  assert.equal(big[1], mid[1]);
});

test("las subidas y las caídas terminan exactas en su lugar", () => {
  assert.equal(springUp(1), 1);
  assert.ok(springUp(0.7) > 1);
  const end = landing(9);
  assert.ok(end.over && end.lift === 0 && Math.abs(end.tall - 1) < 1e-9 && Math.abs(end.wide - 1) < 1e-9);
});

test("los animales crecen apoyados en el piso, sin caer ni achicarse", () => {
  const steps = Array.from({ length: 31 }, (_, i) => growing(i / 60));
  assert.ok(steps.every((pose) => pose.lift === 0 && pose.wide === pose.tall));
  assert.ok(steps.every((pose, i) => !i || pose.wide >= steps[i - 1].wide));
  assert.equal(steps.at(-1).wide, 1);
  assert.ok(steps.at(-1).over && !steps[0].over);
});
