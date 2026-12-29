import test from "node:test";
import assert from "node:assert/strict";
import { CLIMBERS, allClimb, extraRoom, peakIn, roomIn, stepsIn, summitCells } from "../look-test/height-rules.js";
import { adviceOf } from "../look-test/pen-advice.js";
import { SP } from "../look-test/animal-catalog.js";

const pen = { c0: 2, r0: 1, w: 3, h: 2 };
const hill = { "2,1": 3, "3,1": 2, "4,2": 1, "9,9": 3 };
const height = (c, r) => hill[c + "," + r] || 0;

test("los escalones se suman sólo adentro del corral", () => {
  assert.equal(stepsIn(pen, height), 6);
  assert.equal(peakIn(pen, height), 3);
  assert.deepEqual(summitCells(pen, height), [[2, 1]]);
});

test("cada tres escalones valen un cuadradito, y sólo para los que trepan", () => {
  assert.equal(extraRoom(pen, height, ["ibice"]), 2);
  assert.equal(roomIn(pen, height, ["cabra", "alpaca"]), 8);
  assert.equal(extraRoom(pen, height, ["vaca"]), 0);
  assert.equal(extraRoom(pen, height, ["cabra", "vaca"]), 0);
  assert.equal(allClimb([]), false);
});

test("todos los trepadores existen y toda especie que pide una cima trepa", () => {
  for (const id of CLIMBERS) assert.ok(SP[id], id);
  for (const [id, { peak }] of Object.entries(SP)) if (peak) assert.ok(CLIMBERS.has(id), id);
});

const tight = { score: 7, P: [], climbs: true, boxed: true, next: [{ kind: "area", value: 9 * 36, target: 13 * 36, ok: false }] };

test("si el corral no puede crecer, el consejo es subir el piso", () => {
  const { text, tool, doable } = adviceOf(tight, () => true);
  assert.equal(tool, "h:subir");
  assert.equal(text, "subir 12 escalones de suelo");
  assert.ok(doable);
});

test("si puede crecer, primero ofrece agrandar", () => {
  assert.equal(adviceOf({ ...tight, boxed: false }, () => true).tool, "grow");
  assert.equal(adviceOf({ ...tight, boxed: false }, (tool) => tool !== "grow").tool, "h:subir");
});
