import test from "node:test";
import assert from "node:assert/strict";
import { MOST_CELLS, START, forget, grovesOver, landLeft, lotSide, spread } from "../look-test/frontier.js";
import { limits, lotAt, lotPrice, lots } from "../look-test/land.js";

const W = 20;
const H = 14;
const M2 = 36;
const freeLand = () => ({ mw: 68, mh: 50, endless: true });
const take = (cells, lot) => lot.free.forEach(([c, r]) => (cells[c + "," + r] = true));

function grow(land, wanted, choose) {
  const cells = {};
  let bought = 0;
  let paid = 0;
  let buys = 0;
  spread(land, W, H, cells, bought);
  while (bought < wanted) {
    const open = lots(W, H, land, cells).filter((lot) => lot.state === "buy" && lot.free.length <= landLeft(W, H, cells));
    if (!open.length) break;
    const lot = choose(open);
    paid += lotPrice(lot.free.length * M2, bought * M2);
    take(cells, lot);
    bought += lot.free.length;
    buys++;
    spread(land, W, H, cells, bought);
  }
  return { cells, bought, paid, buys };
}

const nearest = (open) => open.sort((a, b) => Math.hypot(a.c0 - W / 2, a.r0) - Math.hypot(b.c0 - W / 2, b.r0))[0];

test("un nivel con terreno conserva su límite", () => {
  const land = { mw: 30, mh: 24 };
  const before = limits(W, H, land);
  assert.equal(spread(land, W, H, {}, 0), false);
  assert.deepEqual(land, { mw: 30, mh: 24 });
  assert.deepEqual(limits(W, H, land), before);
});

test("el modo libre empieza con el terreno de siempre", () => {
  const land = freeLand();
  spread(land, W, H, {}, 0);
  assert.deepEqual(limits(W, H, land), { ...START, maxR: H - 1 });
  assert.deepEqual(limits(W, H, { mw: 68, mh: 50 }), limits(W, H, land));
});

test("el terreno pasa las 10.000 casillas en menos de cien compras y siempre queda más", () => {
  const land = freeLand();
  const { bought, buys, cells } = grow(land, 10000, nearest);
  assert.ok(bought >= 10000);
  assert.ok(buys < 100, String(buys));
  assert.ok(lots(W, H, land, cells).some((lot) => lot.state === "buy"));
});

test("nunca se vende más de lo que entra y la entrada queda libre", () => {
  const land = freeLand();
  const { cells } = grow(land, Infinity, nearest);
  const total = W * H + Object.keys(cells).length;
  assert.ok(total <= MOST_CELLS && total > MOST_CELLS - 256, String(total));
  assert.ok(Object.keys(cells).every((key) => +key.split(",")[1] < H));
});

test("el límite sólo se agranda y se olvida al cambiar de zoo", () => {
  const land = freeLand();
  spread(land, W, H, { "-20,0": true }, 300);
  const wide = land.reach;
  assert.ok(wide.minC < START.minC);
  spread(land, W, H, {}, 0);
  assert.deepEqual(land.reach, wide);
  forget(land);
  assert.deepEqual(land, freeLand());
});

test("los lotes crecen con el zoo y tocar uno da el mismo lote", () => {
  assert.deepEqual([0, 239, 240, 1999, 2000].map(lotSide), [4, 4, 8, 8, 16]);
  const land = freeLand();
  const { cells } = grow(land, 2100, nearest);
  for (const lot of lots(W, H, land, cells).filter((one) => one.state === "buy")) assert.equal(lotAt(W, H, land, ...lot.free[0]).id, lot.id);
});

test("los precios de siempre no cambian y después dejan de subir", () => {
  const rising = (m2, had) => Math.max(5, Math.round((m2 * (20 / 36) * (1 + (0.02 / 36) * (had + m2 / 2))) / 5) * 5);
  for (const cells of [0, 16, 240, 1500, 3104]) assert.equal(lotPrice(16 * M2, cells * M2), rising(16 * M2, cells * M2));
  assert.equal(lotPrice(256 * M2, 4000 * M2), lotPrice(256 * M2, 20000 * M2));
  assert.ok(lotPrice(256 * M2, 4000 * M2) >= lotPrice(256 * M2, 2800 * M2));
});

test("las arboledas son siempre las mismas y caen dentro de lo pedido", () => {
  const box = { minC: 40, maxC: 71, minR: -40, maxR: -9 };
  const wild = grovesOver(box);
  assert.ok(wild.length > 8);
  assert.deepEqual(grovesOver(box), wild);
  assert.ok(wild.every(({ c, r }) => c >= 40 && c <= 71 && r >= -40 && r <= -9));
  assert.equal(new Set(wild.map(({ c, r }) => c + "," + r)).size, wild.length);
});
