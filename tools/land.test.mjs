import test from "node:test";
import assert from "node:assert/strict";
import { LOT_SIDE, canBuy, fitsRect, lotAt, lotPrice, lotState, lots, owned } from "../look-test/land.js";

const W = 20, H = 14, land = { mw: 36, mh: 26 };
const buyAll = (cells, lot) => {
  for (const [c, r] of lotState(W, H, land, cells, lot).free) cells[c + "," + r] = true;
};

test("los lotes miden 4 × 4 (576 m²) y arrancan en múltiplos de 4", () => {
  assert.equal(LOT_SIDE, 4);
  assert.deepEqual(lotAt(W, H, land, -2, -7), { id: "-4,-8", c0: -4, r0: -8, w: 4, h: 4 });
});

test("el lote que se pasa del límite se recorta", () => {
  const lot = lotAt(W, H, land, 24, 13);
  assert.deepEqual([lot.c0, lot.r0, lot.w, lot.h], [24, 12, 4, 2]);
  assert.equal(lotAt(W, H, land, 0, 14), null);
});

test("al empezar se venden 13 lotes pegados al zoo y los demás están bloqueados", () => {
  const all = lots(W, H, land, {});
  const open = all.filter((l) => l.state === "buy");
  assert.equal(open.length, 13);
  assert.ok(all.some((l) => l.id === "-8,-12" && l.state === "locked"));
  assert.ok(!all.some((l) => l.id === "0,0"));
});

test("comprar un lote desbloquea a su vecino", () => {
  const cells = {};
  const corner = () => lots(W, H, land, cells).find((l) => l.id === "-8,0").state;
  assert.equal(corner(), "locked");
  buyAll(cells, lotAt(W, H, land, -4, 0));
  assert.equal(corner(), "buy");
  assert.ok(owned(W, H, cells, -4, 0) && !canBuy(W, H, land, cells, -4, 0));
});

test("un lote a medio comprar sólo cobra lo que falta", () => {
  const cells = { "-1,0": true, "-1,1": true };
  const lot = lots(W, H, land, cells).find((l) => l.id === "-4,0");
  assert.equal(lot.free.length, 14);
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

test("una tira de un solo casillero no se vende aparte: se suma al lote de al lado", () => {
  const elephants = { mw: 20, mh: 13 };
  const list = lots(12, 9, elephants, {});
  assert.ok(list.every((l) => l.w >= 2 && l.h >= 2));
  assert.deepEqual(list.filter((l) => l.c0 === -4).map((l) => [l.r0, l.h]), [[-4, 4], [0, 4], [4, 5]]);
  assert.equal(lotAt(12, 9, elephants, -4, 8).id, lotAt(12, 9, elephants, -4, 4).id);
});

test("hay lugar para un corral sólo si entra entero en un rectángulo libre", () => {
  const cells = Array.from({ length: 64 }, (_, i) => [i % 8, Math.floor(i / 8)]);
  assert.ok(fitsRect(cells, () => true, 64));
  assert.ok(!fitsRect(cells, () => true, 65));
  assert.ok(fitsRect(cells, (c) => c < 4, 28));
  assert.ok(!fitsRect(cells, (c) => c < 4 && c !== 2, 28));
  assert.ok(!fitsRect(cells, (c, r) => r === 0, 8));
  assert.ok(!fitsRect(cells, (c, r) => (c < 4 && r < 4) || (c > 3 && r > 3), 28));
});
