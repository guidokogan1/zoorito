import test from "node:test";
import assert from "node:assert/strict";
import { spread } from "../look-test/ui/kit/spread.js";

const box = { width: 32, height: 38, gap: 4 };
const apart = (a, b) => Math.abs(a.x - b.x) >= 36 || Math.abs(a.y - b.y) >= 42;

test("spread separa dos burbujas encimadas y deja quieta la primera", () => {
  const items = [{ x: 100, y: 100 }, { x: 104, y: 98 }];
  spread(items, box);
  assert.deepEqual(items[0], { x: 100, y: 100 });
  assert.ok(apart(items[0], items[1]));
});

test("spread corre de costado lo que está casi a la misma altura y para arriba lo que está casi en la misma columna", () => {
  const side = spread([{ x: 100, y: 100 }, { x: 120, y: 102 }], box);
  assert.equal(side[1].y, 102);
  assert.equal(side[1].x, 136);
  const stack = spread([{ x: 100, y: 100 }, { x: 102, y: 80 }], box);
  assert.equal(stack[1].x, 102);
  assert.equal(stack[1].y, 58);
});

test("spread no toca lo que ya está separado y resuelve un montón de cinco", () => {
  const lone = spread([{ x: 0, y: 0 }, { x: 200, y: 0 }], box);
  assert.deepEqual(lone[1], { x: 200, y: 0 });
  const pile = spread(Array.from({ length: 5 }, (_, i) => ({ x: 200 + i, y: 300 - i })), { ...box, passes: 8 });
  for (let i = 0; i < pile.length; i++) for (let j = 0; j < i; j++) assert.ok(apart(pile[i], pile[j]), i + " y " + j);
});

test("spread respeta los bordes", () => {
  const items = spread([{ x: 20, y: 60 }, { x: 22, y: 60 }], { ...box, bounds: { left: 26, right: 364, top: 60, bottom: 700 } });
  for (const item of items.slice(1)) assert.ok(item.x >= 26 && item.y >= 60);
});

test("spread empuja para arriba o abajo cuando de costado se saldría de la pantalla", () => {
  const items = spread([{ x: 28, y: 300 }, { x: 26, y: 305 }], { ...box, bounds: { left: 26, right: 364, top: 60, bottom: 700 } });
  assert.equal(items[1].x, 26);
  assert.ok(apart(items[0], items[1]));
});
