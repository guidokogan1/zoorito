import test from "node:test";
import assert from "node:assert/strict";
import { SALE_EVERY, createUmbrellas } from "../look-test/umbrellas.js";

const visitors = Array.from({ length: 10 }, (_, i) => ({ i, x: i, z: 0 }));
const rain = { raining: true, sold: true, stands: [{ x: 0, z: 0 }], visitors };

test("donde no se vende el puesto, todos traen paraguas", () => {
  const u = createUmbrellas();
  assert.ok(visitors.every(({ i }) => u.has(i, false)));
  assert.ok(visitors.some(({ i }) => !u.has(i, true)) && visitors.some(({ i }) => u.has(i, true)));
});

test("con lluvia y puesto, cada visitante sin paraguas compra uno solo", () => {
  const u = createUmbrellas();
  const missing = visitors.filter(({ i }) => !u.has(i, true)).length;
  let sales = 0;
  for (let t = 0; t < 60; t++) if (u.tick(SALE_EVERY, rain)) sales++;
  assert.equal(sales, missing);
  assert.ok(visitors.every(({ i }) => u.has(i, true)));
});

test("sin lluvia o sin puesto no se vende, y quien se va no lo deja a otro", () => {
  const u = createUmbrellas();
  assert.equal(u.tick(9, { ...rain, raining: false }), null);
  assert.equal(u.tick(9, { ...rain, stands: [] }), null);
  const sale = u.tick(9, rain);
  assert.ok(u.has(sale.i, true));
  u.tick(0, { ...rain, visitors: visitors.filter(({ i }) => i !== sale.i) });
  assert.ok(!u.has(sale.i, true));
});
