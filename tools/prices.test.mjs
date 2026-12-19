import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { charge, FLOOR_TILE_PRICE, FLOOR_PRICE_M2, floorPrice } from "../look-test/content/economy.js";
import { tilesFor } from "../look-test/scale.js";

const game = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");

test("el precio del piso por 100 m² es lo que cuesta pintar 100 m² baldosa por baldosa", () => {
  const state = { money: 1000, spent: 0 };
  const tiles = tilesFor(FLOOR_PRICE_M2);
  for (let i = 0; i < tiles; i++) assert.equal(charge(state, FLOOR_TILE_PRICE), "");
  assert.ok(Math.abs(state.spent - floorPrice(tiles)) < 0.5);
});

test("el catálogo muestra el piso por 100 m² y no el precio viejo por baldosa", () => {
  assert.match(game, /FLOOR_UNIT_PRICE=floorPrice\(tilesFor\(FLOOR_PRICE_M2\)\)/);
  assert.doesNotMatch(game, /TOOLS\['p:[a-z]+'\]\.cost/);
});

test("el corral más chico que se puede dibujar es el que marca el desde", () => {
  assert.doesNotMatch(game, /encCost\(2,2\)/);
  assert.match(game, /encCost\(PEN_MIN_SIDE,PEN_MIN_SIDE\)/);
});

test("el corral de un toque cobra lo que dice el menú", () => {
  assert.doesNotMatch(game, /de 3 × 3 acá/);
  assert.match(game, /fmt\(q\.plan\.cost\)/);
});
