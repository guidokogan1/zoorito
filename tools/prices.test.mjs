import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { charge, FLOOR_PRICES, PATH_PRICES, PATH_BEAUTY, floorPrice } from "../look-test/content/economy.js";

const game = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");

test("llenar un corral cuesta lo mismo que pintarlo de a un cuadradito", () => {
  for (const kind of Object.keys(FLOOR_PRICES)) {
    const state = { money: 1000, spent: 0 };
    for (let i = 0; i < 20; i++) assert.equal(charge(state, floorPrice(kind)), "");
    assert.equal(state.spent, floorPrice(kind, 20), kind);
  }
});

test("cada piso y cada camino tiene su precio, y ninguno se repite", () => {
  for (const prices of [FLOOR_PRICES, PATH_PRICES]) assert.equal(new Set(Object.values(prices)).size, Object.keys(prices).length);
  assert.ok(PATH_PRICES.adoquin > PATH_PRICES.arena);
});

test("el camino más caro es también el que más belleza suma", () => {
  const byPrice = Object.keys(PATH_PRICES).sort((a, b) => PATH_PRICES[a] - PATH_PRICES[b]);
  const byBeauty = Object.keys(PATH_PRICES).sort((a, b) => PATH_BEAUTY[a] - PATH_BEAUTY[b]);
  assert.deepEqual(byPrice, byBeauty);
});

test("el catálogo no escribe precios a mano para pisos y caminos", () => {
  assert.doesNotMatch(game, /'[pc]:[a-z]+':\{[^}]*cost:\d/);
});

test("el corral más chico que se puede dibujar es el que marca el desde", () => {
  assert.doesNotMatch(game, /encCost\(2,2\)/);
  assert.match(game, /encCost\(PEN_MIN_SIDE,PEN_MIN_SIDE\)/);
});

test("el corral de un toque cobra lo que dice el menú", () => {
  assert.doesNotMatch(game, /de 3 × 3 acá/);
  assert.match(game, /fmt\(q\.plan\.cost\)/);
});
