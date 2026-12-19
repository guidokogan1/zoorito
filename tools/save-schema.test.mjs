import test from "node:test";
import assert from "node:assert/strict";
import { SAVE_VERSION, LEGACY_SPACE_TILES, migrateSave, stampSave, targetTiles } from "../look-test/save-schema.js";
import { AUTHORED_SCALE, m2Of } from "../look-test/scale.js";
import { needM2 } from "../look-test/animal-catalog.js";
import { isValidGate } from "../look-test/pens.js";

test("una partida sin versión se migra a la actual sin perder datos", () => {
  const legacy = { lv: 3, money: 500, encs: [{ id: 1, c0: 0, r0: 0, w: 2, h: 2 }], anims: [] };
  const migrated = migrateSave(legacy);
  assert.equal(migrated.v, SAVE_VERSION);
  assert.equal(migrated.lv, 3);
  assert.equal(migrated.money, 500);
  assert.equal(migrated.cleaners, 0);
  assert.deepEqual(migrated.anims, []);
  assert.equal(migrated.encs.length, 1);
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

const legacyZoo = () => ({
  v: 2,
  lv: "free",
  W: 20,
  H: 14,
  money: 900,
  encs: [
    { id: 1, c0: 1, r0: 1, w: 4, h: 3 },
    { id: 2, c0: 12, r0: 1, w: 3, h: 3, gate: { side: "S", i: 1 } },
  ],
  terr: { "1,1": "pasto", "2,1": "pasto", "1,2": "agua" },
  paths: { "1,4": "piedra", "2,4": "piedra", "12,4": "piedra" },
  objs: [{ t: "agua", c: 2, r: 2, f: 1 }],
  deco: [{ t: "arbol", c: 10, r: 10 }],
  anims: [
    { id: 3, sp: "caballo", enc: 1 },
    { id: 4, sp: "caballo", enc: 1 },
    { id: 5, sp: "oso", enc: 2 },
  ],
  dung: [{ e: 1, x: 2, z: -3 }],
  landCells: { "-1,0": true },
});

const legacyRatio = (save, pen) => {
  const need = save.anims.filter((a) => a.enc === pen.id).reduce((t, a) => t + LEGACY_SPACE_TILES[a.sp], 0);
  return (pen.w * pen.h) / need;
};
const realRatio = (save, pen) => {
  const counts = {};
  for (const a of save.anims) if (a.enc === pen.id) counts[a.sp] = (counts[a.sp] || 0) + 1;
  return m2Of(pen.w * pen.h) / needM2(counts);
};

test("la escala real agranda el mapa y cada corral por tres de lado", () => {
  const migrated = migrateSave(legacyZoo());
  assert.equal(migrated.v, SAVE_VERSION);
  assert.equal(migrated.W, 20 * AUTHORED_SCALE);
  assert.equal(migrated.H, 14 * AUTHORED_SCALE);
  assert.deepEqual(
    { c0: migrated.encs[0].c0, r0: migrated.encs[0].r0, w: migrated.encs[0].w, h: migrated.encs[0].h },
    { c0: 3, r0: 3, w: 12, h: 9 },
  );
  assert.equal(migrated.terr["3,3"], "pasto");
  assert.equal(migrated.terr["5,5"], "pasto");
  assert.equal(migrated.terr["3,6"], "agua");
  assert.equal(migrated.paths["3,12"], "piedra");
  assert.equal(migrated.paths["5,14"], "piedra");
  assert.deepEqual(migrated.objs[0], { t: "agua", c: 7, r: 7, f: 1 });
  assert.deepEqual(migrated.dung[0], { e: 1, x: 6, z: -9 });
  assert.equal(migrated.landCells["-3,0"], true);
  assert.equal(migrated.landCells["-1,2"], true);
});

test("cada corral queda con una puerta válida", () => {
  const migrated = migrateSave(legacyZoo());
  for (const pen of migrated.encs) assert.ok(isValidGate(pen, pen.gate), String(pen.id));
  assert.equal(migrated.encs[0].gate.side, "S");
});

test("los animales quedan al menos tan cómodos como antes", () => {
  const before = legacyZoo();
  const migrated = migrateSave(legacyZoo());
  for (const pen of migrated.encs) {
    const old = before.encs.find((e) => e.id === pen.id);
    const was = Math.min(2, legacyRatio(before, old));
    assert.ok(realRatio(migrated, pen) >= was - 1e-9, `corral ${pen.id}: ${realRatio(migrated, pen)} < ${was}`);
  }
});

test("el corral del oso crece en el lugar libre y copia el piso del borde", () => {
  const migrated = migrateSave(legacyZoo());
  const bear = migrated.encs[1];
  assert.ok(bear.w * bear.h > 81);
  assert.ok(targetTiles({ oso: 1 }, 9) <= bear.w * bear.h);
});

test("un corral sin lugar para crecer se queda como está", () => {
  const save = { v: 2, lv: 3, encs: [{ id: 1, c0: 0, r0: 0, w: 3, h: 3 }], anims: [{ id: 2, sp: "oso", enc: 1 }] };
  const migrated = migrateSave(save, { W: 9, H: 9 });
  assert.deepEqual([migrated.encs[0].w, migrated.encs[0].h], [9, 9]);
  assert.ok(isValidGate(migrated.encs[0], migrated.encs[0].gate));
});

test("una partida nueva ya está en escala real y no se toca", () => {
  const fresh = { v: SAVE_VERSION, encs: [{ id: 1, c0: 0, r0: 0, w: 12, h: 9 }] };
  assert.deepEqual(migrateSave(fresh), fresh);
});

test("una partida de nivel guardada con el mapa viejo agranda el terreno hasta lo que tiene", () => {
  const save = {
    v: 3,
    lv: 4,
    encs: [{ id: 1, c0: 20, r0: 6, w: 12, h: 9 }],
    paths: { "18,26": "arena" },
    objs: [{ t: "agua", c: 20, r: 6 }],
    deco: [{ t: "flores", c: 33, r: 2 }],
    landCells: { "40,40": true },
    anims: [],
    terr: {},
  };
  const migrated = migrateSave(save, { W: 26, H: 18 });
  assert.equal(migrated.v, SAVE_VERSION);
  assert.equal(migrated.W, 34);
  assert.equal(migrated.H, 27);
  assert.deepEqual(migrated.encs, save.encs);
});

test("una partida que entra en el nivel nuevo no cambia de terreno", () => {
  const migrated = migrateSave({ v: 3, lv: 1, encs: [{ id: 1, c0: 2, r0: 2, w: 10, h: 8 }], anims: [], terr: {} }, { W: 22, H: 16 });
  assert.equal(migrated.W, undefined);
  assert.equal(migrated.H, undefined);
});

test("una partida actual conserva la segunda puerta tal cual, sin cambiar de versión", () => {
  const pen = { id: 7, c0: 0, r0: 0, w: 16, h: 16, gate: { side: "S", i: 7 }, gate2: { side: "N", i: 3 } };
  const loaded = migrateSave({ v: SAVE_VERSION, lv: "free", encs: [pen] });
  assert.equal(loaded.v, SAVE_VERSION);
  assert.deepEqual(loaded.encs[0].gate, pen.gate);
  assert.deepEqual(loaded.encs[0].gate2, pen.gate2);
});
