import test from "node:test";
import assert from "node:assert/strict";
import { coarseIndex } from "../look-test/coarse.js";
import { HERD_AT_ONCE, createHerdPace } from "../look-test/herd-pace.js";
import { createCheapestFirst } from "../look-test/cheapest-first.js";
import { createYard, firstOf } from "../look-test/yard.js";

const herds = (pens, each) =>
  Array.from({ length: pens }, (_, id) => ({ id })).flatMap((enc) => Array.from({ length: each }, (_, i) => ({ enc, id: enc.id * 100 + i })));

test("un zoo chico se mueve entero en cada paso", () => {
  const beasts = herds(10, 4);
  assert.deepEqual(createHerdPace().turns(beasts, 0.016, () => true), [{ herd: beasts, dt: 0.016 }]);
});

test("en un zoo enorme todos los corrales tienen su turno, enteros y sin perder tiempo", () => {
  const beasts = herds(100, 4);
  const pace = createHerdPace();
  const lived = new Map();
  for (let step = 0; step < 200; step++)
    for (const { herd, dt } of pace.turns(beasts, 0.016, () => true)) {
      assert.ok(herd.length <= HERD_AT_ONCE + 4);
      for (const beast of herd) lived.set(beast, (lived.get(beast) || 0) + dt);
      const pens = new Map();
      for (const { enc } of herd) pens.set(enc, (pens.get(enc) || 0) + 1);
      assert.ok([...pens.values()].every((n) => n === 4));
    }
  assert.equal(lived.size, beasts.length);
  assert.ok([...lived.values()].every((time) => Math.abs(time - 3.2) < 0.4));
});

test("un animal escapado se mueve en todos los pasos aunque no se vea", () => {
  const beasts = herds(60, 4);
  beasts[200].esc = true;
  const pace = createHerdPace();
  for (let step = 0; step < 20; step++) assert.ok(pace.turns(beasts, 0.016, () => false).some(({ herd }) => herd.includes(beasts[200])));
});

test("la figura de lejos usa los mismos puntos y muchos menos triángulos", () => {
  const position = [];
  const index = [];
  const [rings, around] = [40, 40];
  for (let i = 0; i <= rings; i++)
    for (let j = 0; j <= around; j++) {
      const [up, turn] = [(i / rings) * Math.PI, (j / around) * 2 * Math.PI];
      position.push(Math.sin(up) * Math.cos(turn), Math.cos(up), Math.sin(up) * Math.sin(turn));
    }
  for (let i = 0; i < rings; i++)
    for (let j = 0; j < around; j++) {
      const at = i * (around + 1) + j;
      index.push(at, at + 1, at + around + 1, at + 1, at + around + 2, at + around + 1);
    }
  const light = coarseIndex(new Float32Array(position), index, 9);
  assert.equal(light.length % 3, 0);
  assert.ok(light.length > 300 && light.length < index.length / 4, light.length + " de " + index.length);
  assert.ok(light.every((v) => v >= 0 && v < position.length / 3));
});

test("la fila entrega lo más barato y respeta el orden de llegada", () => {
  const queue = createCheapestFirst();
  [[3, 0], [1, 1], [2, 2], [1, 3], [0, 4]].forEach(([cost, c]) => queue.put(cost, c, 0));
  assert.deepEqual(Array.from({ length: 5 }, () => queue.take().c), [4, 1, 3, 2, 0]);
  assert.equal(queue.size, 0);
});

test("el plano del patio encuentra lo mismo que buscar uno por uno", () => {
  const encs = [{ id: 1, c0: 0, r0: 0, w: 3, h: 3 }, { id: 2, c0: 2, r0: 2, w: 3, h: 3 }];
  const deco = [{ t: "arbol", c: 9, r: 9 }, { t: "banco", c: 9, r: 9 }];
  const yard = createYard();
  yard.during({ encs, deco, objs: [{ t: "agua", c: 1, r: 1 }] }, () => {
    assert.equal(yard.pen(2, 2).id, 1);
    assert.equal(yard.pen(4, 4).id, 2);
    assert.equal(yard.pen(8, 8), undefined);
    assert.equal(yard.deco(9, 9).t, "arbol");
    assert.equal(yard.care(1, 1).t, "agua");
  });
  assert.equal(yard.open, false);
  assert.throws(() => yard.during({ encs, objs: [] }, () => { throw new Error("x"); }));
  assert.equal(yard.open, false);
});

test("buscar uno al azar prueba pocas veces", () => {
  let tried = 0;
  const count = (fits) => (n) => (tried++, fits(n));
  assert.deepEqual(firstOf([1, 2, 3], count((n) => n === 3), 3).length, 1);
  tried = 0;
  assert.deepEqual(firstOf(Array.from({ length: 50 }, (_, i) => i), count(() => false), 6), []);
  assert.equal(tried, 6);
});
