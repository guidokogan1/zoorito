import test from "node:test";
import assert from "node:assert/strict";
import { WANT_LIMIT, collectionOf, wantedOf } from "../look-test/collection.js";

test("separa las especies que ya viven en el zoo de las que faltan", () => {
  const animals = [{ sp: "vaca" }, { sp: "vaca" }, { sp: "leon" }, { sp: "nessie" }];
  assert.deepEqual(collectionOf(["vaca", "oveja", "leon"], animals), { tengo: ["vaca", "leon"], falta: ["oveja"] });
});

test("un zoo recién abierto tiene todo por traer", () => {
  assert.deepEqual(collectionOf(["vaca", "oveja"], []), { tengo: [], falta: ["vaca", "oveja"] });
});

const interest = (sp) => ({ vaca: 1, oveja: 2, leon: 5, panda: 9, pony: 3, llama: 4, alce: 6 })[sp];
const missing = ["vaca", "oveja", "leon", "panda", "pony", "llama", "alce"];

test("la gente quiere primero lo más atractivo que ya se puede traer", () => {
  const wanted = wantedOf(missing, { interest, canBring: (sp) => sp !== "panda" });
  assert.deepEqual(wanted, ["alce", "leon", "llama", "pony", "oveja"]);
  assert.equal(wanted.length, WANT_LIMIT);
});

test("un pedido especial va siempre primero, salvo que ya lo tengas", () => {
  assert.equal(wantedOf(missing, { interest, canBring: () => true, asked: "vaca" })[0], "vaca");
  assert.ok(!wantedOf(missing, { interest, canBring: () => true, asked: "burro" }).includes("burro"));
});
