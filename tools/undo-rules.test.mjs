import test from "node:test";
import assert from "node:assert/strict";
import { rewind } from "../look-test/undo-rules.js";

const before = { money: 1000, earned: 50, run: 10, spent: 0, gt: 5, encs: [], anims: [], objs: [], price: 6 };

test("deshacer devuelve lo que costó y no toca la plata que entró después", () => {
  const now = { ...before, money: 1000 - 300 + 400 - 25, earned: 450, run: 35, spent: 300, gt: 90, encs: [{ id: 1 }] };
  const back = rewind(before, now);
  assert.equal(back.money, 1375);
  assert.equal(back.spent, 0);
  assert.deepEqual(back.encs, []);
});

test("el reloj, lo recaudado y el precio de la entrada siguen como estaban", () => {
  const back = rewind(before, { ...before, gt: 90, earned: 450, price: 9 });
  assert.deepEqual([back.gt, back.earned, back.price], [90, 450, 9]);
});

test("los animales vuelven a su corral con el hambre que tienen ahora", () => {
  const then = { ...before, anims: [{ id: 7, sp: "vaca", enc: 1, nd: 0 }], objs: [{ t: "agua", c: 2, r: 2, f: 1 }] };
  const now = { ...then, anims: [{ id: 7, sp: "vaca", enc: 2, nd: 0.6 }], objs: [{ t: "agua", c: 2, r: 2, f: 0.3 }] };
  const back = rewind(then, now);
  assert.deepEqual(back.anims, [{ id: 7, sp: "vaca", enc: 1, nd: 0.6 }]);
  assert.equal(back.objs[0].f, 0.3);
});

test("lo que vendiste vuelve", () => {
  const then = { ...before, anims: [{ id: 7, sp: "vaca", enc: 1 }] };
  assert.equal(rewind(then, { ...then, anims: [], money: 1100 }).anims.length, 1);
  assert.equal(rewind(then, { ...then, anims: [], money: 1100 }).money, 1000);
});

test("el cuidador que contrataste después no se va", () => {
  const back = rewind(before, { ...before, keepers: 1, nid: 40 });
  assert.deepEqual([back.keepers, back.nid], [1, 40]);
});

test("lo que apareció al construir se va con lo construido", () => {
  assert.equal("landCells" in rewind(before, { ...before, landCells: { "1,1": 1 } }), false);
});

test("deshacer no perdona una multa", () => {
  assert.equal(rewind(before, { ...before, money: 800, fined: 200 }).money, 800);
});
