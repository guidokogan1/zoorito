import test from "node:test";
import assert from "node:assert/strict";
import { createJoy } from "../look-test/joy.js";
import { SP } from "../look-test/animal-catalog.js";

const group = (k, cnt, ...P) => ({ e: { id: 1 }, k, cnt, P });

test("cuando un animal queda feliz se cuenta todo lo que le faltaba", () => {
  const joy = createJoy(SP);
  assert.deepEqual(joy.note([group("real", 1, { k: "bebedero" }, { k: "comida" })]), []);
  assert.deepEqual(joy.note([group("real", 1, { k: "piso", floor: "pasto" })]), []);
  assert.deepEqual(joy.note([group("real", 1)]), ["¡El ciervo real ya está feliz! Necesitaba agua, comida y suelo de pasto."]);
  assert.deepEqual(joy.note([group("real", 1)]), []);
});

test("reponer comida o limpiar no se festeja", () => {
  const joy = createJoy(SP);
  joy.note([group("cabra", 3, { k: "reponer" })]);
  assert.deepEqual(joy.note([group("cabra", 3)]), []);
});

test("habla en plural y olvida los corrales que ya no están", () => {
  const joy = createJoy(SP);
  joy.note([group("jirafa", 2, { k: "space" })]);
  assert.deepEqual(joy.note([group("jirafa", 2)]), ["¡Las jirafas ya están felices! Necesitaban más espacio."]);
  joy.note([group("jirafa", 2, { k: "space" })]);
  joy.note([]);
  assert.deepEqual(joy.note([group("jirafa", 2)]), []);
});
