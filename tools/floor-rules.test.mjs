import test from "node:test";
import assert from "node:assert/strict";
import { extendFloor, floorShares, floorMissing, mainFloor } from "../look-test/floor-rules.js";
import { coversGate } from "../look-test/land.js";
import { fixFor } from "../look-test/goal-help.js";
import { SP } from "../look-test/animal-catalog.js";

test("la tierra pelada no alcanza para un animal de pasto", () => {
  const { kind, missing } = floorMissing("cebra", { tierra: 14 }, 14);
  assert.equal(kind, "pasto");
  assert.equal(missing, 6);
  assert.equal(floorMissing("cebra", { pasto: 6 }, 14).missing, 0);
});

test("a los que viven en la tierra no les falta nada", () => {
  assert.equal(floorMissing("cerdo", { tierra: 5 }, 5).missing, 0);
});

test("toda especie tiene un piso principal", () => {
  for (const id of Object.keys(SP)) assert.ok(mainFloor(id)?.[1] > 0, id);
});

test("si falta el piso, el botón abre ese piso", () => {
  const pen = { id: 1 };
  const move = fixFor({ e: pen, k: "cebra", P: [{ k: "piso", floor: "pasto" }] }, () => true);
  assert.equal(move.tool, "p:pasto");
});

test("al agrandar, el piso nuevo sigue la mezcla del corral y nunca suma agua", () => {
  const more = extendFloor(["pasto", "pasto", "pasto", "arena", "arena", "arena", "agua"], 4);
  assert.deepEqual([...more].sort(), ["arena", "arena", "pasto", "pasto"]);
  assert.deepEqual(extendFloor(["agua"], 2), ["tierra", "tierra"]);
});

test("al agrandar no falta el piso que ya alcanzaba", () => {
  const had = [...Array(3).fill("pasto"), ...Array(6).fill("arena"), ...Array(6).fill("roca")];
  const floors = [...had, ...extendFloor(had, 5, floorShares(["leon"]))];
  assert.ok(floors.filter((kind) => kind === "pasto").length >= 4);
  assert.ok(floors.filter((kind) => kind === "arena").length >= 8);
});

test("un corral no puede tapar la entrada", () => {
  assert.equal(coversGate({ c0: 3, r0: 6, w: 3, h: 3 }, 12, 9), true);
  assert.equal(coversGate({ c0: 7, r0: 6, w: 3, h: 3 }, 12, 9), false);
  assert.equal(coversGate({ c0: 3, r0: 5, w: 5, h: 3 }, 12, 9), false);
});
