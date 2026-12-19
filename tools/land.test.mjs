import test from "node:test";
import assert from "node:assert/strict";
import { LOT_SIDE, canBuy, lotAt, lotPrice, lotState, lots, owned } from "../look-test/land.js";

const W = 60, H = 42, land = { mw: 108, mh: 78 };
const buyAll = (cells, lot) => {
  for (const [c, r] of lotState(W, H, land, cells, lot).free) cells[c + "," + r] = true;
};

test("los lotes miden 12 × 12 y arrancan en múltiplos de 12", () => {
  assert.equal(LOT_SIDE, 12);
  assert.deepEqual(lotAt(W, H, land, -5, -20), { id: "-12,-24", c0: -12, r0: -24, w: 12, h: 12 });
});

test("el lote que se pasa del límite se recorta", () => {
  const lot = lotAt(W, H, land, 70, 40);
  assert.deepEqual([lot.c0, lot.r0, lot.w, lot.h], [60, 36, 12, 6]);
  assert.equal(lotAt(W, H, land, 0, 42), null);
});

test("al empezar se venden 13 lotes pegados al zoo y los demás están bloqueados", () => {
  const all = lots(W, H, land, {});
  const open = all.filter((l) => l.state === "buy");
  assert.equal(open.length, 13);
  assert.ok(all.some((l) => l.id === "-24,-36" && l.state === "locked"));
  assert.ok(!all.some((l) => l.id === "0,0"));
});

test("comprar un lote desbloquea a su vecino", () => {
  const cells = {};
  const corner = () => lots(W, H, land, cells).find((l) => l.id === "-24,0").state;
  assert.equal(corner(), "locked");
  buyAll(cells, lotAt(W, H, land, -12, 0));
  assert.equal(corner(), "buy");
  assert.ok(owned(W, H, cells, -12, 0) && !canBuy(W, H, land, cells, -12, 0));
});

test("un lote a medio comprar sólo cobra lo que falta", () => {
  const cells = { "-1,0": true, "-1,1": true };
  const lot = lots(W, H, land, cells).find((l) => l.id === "-12,0");
  assert.equal(lot.free.length, 142);
});

test("el precio es por m² y sube con lo comprado, como antes por casillero", () => {
  assert.equal(lotPrice(576, 0), 370);
  assert.ok(lotPrice(576, 576) > lotPrice(576, 0));
  assert.equal(lotPrice(288, 0) < lotPrice(576, 0), true);
  let old = 0, now = 0, bought = 0;
  for (let i = 0; i < 20; i++) {
    for (let t = 0; t < 144; t++) old += (20 / 9) * (1 + (0.02 / 9) * (bought + t));
    now += lotPrice(576, bought * 4);
    bought += 144;
  }
  assert.ok(Math.abs(now - old) / old < 0.01);
});
