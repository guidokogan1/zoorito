import test from "node:test";
import assert from "node:assert/strict";
import { boatOf, cargoOf, floorLoad, layGround, soilAt } from "../look-test/boat-rules.js";

const level = { boat: { room: 5, flies: ["flamenco"] }, soil: [{ t: "arena", at: [[4, 0, 3, 3]] }] };
const empty = () => ({ anims: [], objs: [], deco: [], terr: {} });

test("cada cosa traída ocupa un lugar y lo que ya estaba en la isla no", () => {
  const state = { ...empty(), anims: [{ sp: "tortuga" }, { sp: "flamenco" }, { sp: "tortuga", baby: true }], objs: [{ t: "comida" }], deco: [{ t: "arbol" }] };
  state.terr = { "4,0": "arena", "0,0": "arena", "1,0": "pasto", "2,0": "agua", "3,0": "tierra", "5,0": "pasto" };
  assert.equal(cargoOf(level, state), 1 + 1 + 1 + 3);
  assert.equal(cargoOf(level, { ...state, ashore: 2 }), 4);
});

test("el barco cuenta los lugares libres y los viajes que hicieron falta", () => {
  const state = { ...empty(), objs: Array.from({ length: 6 }, () => ({ t: "comida" })) };
  assert.deepEqual([boatOf(level, state).free, boatOf(level, state).trips], [-1, 2]);
  assert.equal(boatOf(level, { ...state, trips: 2 }).free, 4);
  state.objs.pop();
  assert.equal(boatOf(level, { ...state, trips: 2 }).trips, 1);
  assert.equal(boatOf({ ...level, boat: { room: 5, last: 2 } }, { ...state, trips: 2 }).canSail, false);
});

test("un corral sobre la arena de la isla empieza con ese suelo, gratis", () => {
  const terr = { "5,0": "tierra" };
  layGround(level, [{ c0: 3, r0: 0, w: 3, h: 1 }], terr);
  assert.deepEqual(terr, { "5,0": "tierra", "4,0": "arena" });
  assert.equal(soilAt(level, 3, 0), null);
  assert.deepEqual([floorLoad(level, 4, 0, "arena"), floorLoad(level, 4, 0, "pasto"), floorLoad(level, 0, 0, "agua")], [0, 1, 0]);
});
