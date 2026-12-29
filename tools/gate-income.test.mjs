import test from "node:test";
import assert from "node:assert/strict";
import { GATE_BASE, fineFor, gateIncome, shortOf } from "../look-test/gate-income.js";

test("sin ningún animal feliz la entrada igual deja plata", () => {
  assert.equal(gateIncome(0, 0), GATE_BASE);
});

test("la comida de animales tristes nunca se come toda la entrada", () => {
  for (const food of [0, 1.3, 2.7, 9]) assert.ok(gateIncome(0, food) - food >= GATE_BASE);
});

test("un zoo que anda bien gana lo mismo que antes", () => {
  assert.equal(gateIncome(40, 6), 40);
});

test("dice cuánto falta para pagar algo", () => {
  assert.equal(shortOf(30, 5.4), 25);
  assert.equal(shortOf(30, 80), 0);
});

test("una multa se lleva como mucho la mitad de la plata", () => {
  assert.equal(fineFor(250, 1000), 250);
  assert.equal(fineFor(250, 40), 20);
  assert.equal(fineFor(250, -10), 0);
});
