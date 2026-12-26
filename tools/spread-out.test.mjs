import assert from "node:assert/strict";
import test from "node:test";
import { calmestSpot, goesThrough, hasRoom, noWay, overlap, spreadOut, waitForRoom } from "../look-test/spread-out.js";
import { SP } from "../look-test/animal-catalog.js";
import { fitBody } from "../look-test/body-size.js";

const beast = (enc, x, z, y = 0, more = {}) => ({ enc, scale: 1, v: 0, root: { position: { x, y: 0, z }, rotation: { y } }, ...more });
const reach = () => [1.2, 0.5];
const free = (b, x, z) => Math.abs(x) < 6 && Math.abs(z) < 6;
const run = (herd, secs) => {
  for (let t = 0; t < secs; t += 1 / 60) spreadOut(herd, 1 / 60, { reach, free, ground: () => 0 });
};
const body = (b) => [-0.62, 0, 0.62].map((k) => [b.root.position.x + Math.sin(b.root.rotation.y) * 1.2 * k, b.root.position.z + Math.cos(b.root.rotation.y) * 1.2 * k, 0.5]);
const deepest = (herd) => {
  let worst = 0;
  herd.forEach((a, i) => herd.slice(0, i).forEach((b) => (worst = Math.max(worst, overlap(body(a), body(b))?.deep || 0))));
  return worst;
};

test("un grupo apilado en el mismo punto se separa y nadie sale del corral", () => {
  const herd = Array.from({ length: 8 }, (_, i) => beast(1, 0, i * 0.01, i));
  run(herd, 12);
  assert.ok(deepest(herd) < 0.1, String(deepest(herd)));
  herd.forEach((b) => assert.ok(free(b, b.root.position.x, b.root.position.z)));
});

test("corrales distintos, escapados y peleas no se empujan", () => {
  const a = beast(1, 0, 0),
    b = beast(2, 0, 0.1);
  run([a, b], 1);
  assert.equal(a.root.position.x, 0);
  const c = beast(1, 0, 0),
    d = beast(1, 0, 0.1, 0, { plan: { fight: null } });
  d.plan.fight = c;
  run([c, d], 1);
  assert.equal(c.root.position.x, 0);
  const e = beast(1, 0, 0, 0, { esc: true }),
    f = beast(1, 0, 0.1);
  run([e, f], 1);
  assert.equal(f.root.position.z, 0.1);
});

test("cada especie tiene medidas de cuerpo", () => {
  for (const id of Object.keys(SP)) {
    const { k, size } = fitBody(id);
    assert.ok(k > 0.3 && size > 1 && size < 14, id + " " + size);
  }
});

test("un animal que camina no atraviesa a otro parado", () => {
  const still = beast(1, 0, 0, Math.PI / 2);
  const walker = beast(1, 0, -4, 0, { v: 1.2, plan: {} });
  const herd = [still, walker];
  spreadOut(herd, 1 / 60, { reach, free, ground: () => 0 });
  let worst = 0;
  for (let t = 0; t < 6; t += 1 / 60) {
    walker.root.position.z += 1.2 / 60;
    spreadOut(herd, 1 / 60, { reach, free, ground: () => 0 });
    worst = Math.max(worst, deepest(herd));
  }
  assert.ok(worst < 0.12, String(worst));
  assert.ok(walker.root.position.z < 0 || Math.abs(walker.root.position.x) > 0.9);
});

test("el cuidador que entra al corral no queda encima de un animal", () => {
  const b = beast(1, 0.2, 0.2);
  for (let t = 0; t < 3; t += 1 / 60) spreadOut([b], 1 / 60, { reach, free, ground: () => 0, stones: () => [Array(5).fill([0, 0, 0.45])] });
  assert.ok(overlap(body(b), [[0, 0, 0.45]]) === null || overlap(body(b), [[0, 0, 0.45]]).deep < 0.05);
});

test("sin lugar espera quieto y cada vez más, con lugar arranca", () => {
  const b = beast(1, 0, 0, 0, { plan: {}, v: 1 });
  const wall = beast(1, 0, 2.1, Math.PI / 2);
  assert.equal(hasRoom(b, [b, wall], [0, 5], { reach }), false);
  assert.equal(hasRoom(b, [b, wall], [0, -5], { reach }), true);
  waitForRoom(b);
  const first = b.rest;
  assert.equal(b.v, 0);
  assert.equal(b.plan, null);
  waitForRoom(b);
  assert.ok(b.rest > first);
  for (let i = 0; i < 20; i++) waitForRoom(b);
  assert.ok(b.rest < 10);
});

test("en un corral lleno nadie empuja a nadie: se quedan quietos aunque se pisen", () => {
  const herd = Array.from({ length: 10 }, (_, i) => beast(1, (i % 3) * 0.5, i * 0.3, i));
  const before = herd.map((b) => [b.root.position.x, b.root.position.z]);
  for (let t = 0; t < 3; t += 1 / 60) spreadOut(herd, 1 / 60, { reach, free, ground: () => 0, area: () => 16 });
  assert.deepEqual(herd.map((b) => [b.root.position.x, b.root.position.z]), before);
});

test("el que encuentra el paso cerrado dos veces seguidas pasa igual, y después vuelve a esquivar", () => {
  const b = beast(1, 0, 0, 0, { plan: {}, v: 1 });
  const wall = beast(1, 0, 2.1, Math.PI / 2);
  assert.equal(noWay(b), false);
  assert.equal(goesThrough(b), false);
  assert.equal(noWay(b), true);
  assert.equal(goesThrough(b), true);
  assert.equal(hasRoom(b, [b, wall], [0, 5], { reach }), true);
  run([b], 6);
  assert.equal(goesThrough(b), false);
});

test("al entrar a un corral elige el lugar donde menos pisa a los demás", () => {
  const mate = beast(1, 0, 0);
  const spot = calmestSpot(beast(1, 0, 0), [mate], [[0, 0, 0], [0.4, 0, 0], [1.5, 0, 0], [0, 0, 1]], { reach });
  assert.deepEqual([spot.x, spot.z, spot.crowd], [1.5, 0, 0]);
});

test("al hacerse lugar nadie patina de golpe: el empujón arranca suave y tiene tope", () => {
  const herd = [beast(1, 0, 0), beast(1, 0, 0.05)];
  let fastest = 0,
    first = null;
  for (let i = 0; i < 180; i++) {
    const before = herd.map((b) => [b.root.position.x, b.root.position.z]);
    spreadOut(herd, 1 / 60, { reach, free, ground: () => 0 });
    const pace = Math.max(...herd.map((b, n) => Math.hypot(b.root.position.x - before[n][0], b.root.position.z - before[n][1]) * 60));
    first ??= pace;
    fastest = Math.max(fastest, pace);
  }
  assert.ok(first < 0.4, String(first));
  assert.ok(fastest < 1.4, String(fastest));
});
