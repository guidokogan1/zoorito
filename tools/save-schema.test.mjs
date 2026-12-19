import test from "node:test";
import assert from "node:assert/strict";
import { SAVE_VERSION, migrateSave, stampSave } from "../look-test/save-schema.js";

test("una partida sin versión se migra a la actual sin perder datos", () => {
  const legacy = { lv: 3, money: 500, encs: [{ id: 1 }], anims: [] };
  const migrated = migrateSave(legacy);
  assert.equal(migrated.v, SAVE_VERSION);
  assert.deepEqual({ ...migrated, v: undefined }, { ...legacy, cleaners: 0, v: undefined });
});

test("una partida de una versión futura no se carga", () => {
  assert.equal(migrateSave({ v: SAVE_VERSION + 1, lv: 1 }), null);
});

test("valores que no son una partida se descartan", () => {
  for (const value of [null, undefined, 5, "x", []]) assert.equal(migrateSave(value), null);
});

test("migrar es idempotente", () => {
  const once = migrateSave({ lv: 1 });
  assert.deepEqual(migrateSave(once), once);
});

test("stampSave marca la versión actual sin mutar la original", () => {
  const original = { lv: 2 };
  assert.equal(stampSave(original).v, SAVE_VERSION);
  assert.equal(original.v, undefined);
});

test("una partida vieja con cuidadores conserva quien limpiaba", () => {
  const migrated = migrateSave({ v: 1, keepers: 2, lv: 4 });
  assert.equal(migrated.keepers, 2);
  assert.equal(migrated.cleaners, 2);
  assert.equal(migrated.v, SAVE_VERSION);
});

test("una partida nueva sin personal queda sin limpiadores", () => {
  assert.equal(migrateSave({ v: 1, lv: 1 }).cleaners, 0);
  assert.equal(migrateSave({ v: 2, cleaners: 1 }).cleaners, 1);
});
