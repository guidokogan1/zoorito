import test from "node:test";
import assert from "node:assert/strict";
import { coinRate, joinFigures, money, moneyRate, tally, tenth, wage, whole } from "../look-test/ui/figures.js";

test("el dinero lleva $ y separadores del español", () => {
  assert.equal(whole(12400.9), "12.400");
  assert.equal(tenth(1.25), "1,3");
  assert.equal(money(3450), "$3.450");
  assert.equal(money(-120), "−$120");
});

test("el ritmo lleva signo, $ y /s, o la moneda dibujada al lado", () => {
  assert.equal(moneyRate(3), "+$3/s");
  assert.equal(moneyRate(-1.3), "−$1,3/s");
  assert.equal(moneyRate(-0.01), "+$0/s");
  assert.equal(coinRate(2.3), "+2,3/s");
  assert.equal(wage(1.5), "$1,5/s");
});

test("un contador siempre es 0/8", () => {
  assert.equal(tally(0, 8), "0/8");
});

test("un número no se separa de su vecino al cortar el renglón", () => {
  assert.equal(joinFigures("Va en manada: mejor de a 3."), "Va en manada: mejor de a\u00a03.");
  assert.equal(joinFigures("Son 12 cuadraditos y 4 árboles"), "Son 12\u00a0cuadraditos y\u00a04\u00a0árboles");
  assert.equal(joinFigures("Sin números"), "Sin números");
});
