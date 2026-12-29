import test from "node:test";
import assert from "node:assert/strict";
import { SAVE_VERSION, LEGACY_SPACE_TILES, isNewer, isPlayable, migrateSave, openSave, stampSave, targetTiles } from "../look-test/save-schema.js";
import { FINE_GRID, m2Of } from "../look-test/scale.js";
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

test("una partida del mapa de 6 m queda en la misma grilla", () => {
  const migrated = migrateSave(legacyZoo());
  assert.equal(migrated.v, SAVE_VERSION);
  assert.equal(migrated.W, 20);
  assert.equal(migrated.H, 14);
  assert.deepEqual(
    { c0: migrated.encs[0].c0, r0: migrated.encs[0].r0, w: migrated.encs[0].w, h: migrated.encs[0].h },
    { c0: 1, r0: 1, w: 4, h: 3 },
  );
  assert.equal(migrated.terr["1,1"], "pasto");
  assert.equal(migrated.terr["1,2"], "agua");
  assert.equal(migrated.paths["1,4"], "piedra");
  assert.deepEqual(migrated.objs[0], { t: "agua", c: 2, r: 2, f: 1 });
  assert.deepEqual(migrated.dung[0], { e: 1, x: 2, z: -3 });
  assert.equal(migrated.landCells["-1,0"], true);
});

const fineZoo = () => ({
  v: 4,
  lv: "free",
  W: 60,
  H: 42,
  money: 900,
  bought: 9,
  encs: [{ id: 1, c0: 3, r0: 3, w: 12, h: 9, gate: { side: "S", i: 4 }, gate2: { side: "N", i: 2 } }],
  terr: { "3,3": "pasto", "4,3": "pasto", "5,3": "pasto", "3,4": "pasto", "4,4": "agua" },
  paths: { "3,12": "piedra", "4,12": "piedra", "5,13": "piedra", "8,13": "piedra" },
  objs: [
    { t: "agua", c: 7, r: 7, f: 1 },
    { t: "comida", c: 8, r: 8 },
  ],
  deco: [
    { t: "arbol", c: 30, r: 30 },
    { t: "arbol", c: 31, r: 31 },
  ],
  anims: [{ id: 3, sp: "caballo", enc: 1 }],
  dung: [{ e: 1, x: 6, z: -9 }],
  landCells: { "-3,0": true, "-2,0": true, "-1,1": true },
});

test("una partida de la escala de 2 m vuelve a la grilla de 6 m", () => {
  const migrated = migrateSave(fineZoo());
  assert.equal(migrated.v, SAVE_VERSION);
  assert.equal(migrated.W, 60 / FINE_GRID);
  assert.equal(migrated.H, 42 / FINE_GRID);
  assert.equal(migrated.bought, 1);
  const pen = migrated.encs[0];
  assert.deepEqual({ c0: pen.c0, r0: pen.r0, w: pen.w, h: pen.h }, { c0: 1, r0: 1, w: 4, h: 3 });
  assert.ok(isValidGate(pen, pen.gate));
  assert.equal(pen.gate2, undefined);
  assert.equal(migrated.terr["1,1"], "pasto");
  assert.equal(migrated.paths["1,4"], "piedra");
  assert.equal(migrated.paths["2,4"], "piedra");
  assert.equal(migrated.deco.length, 1);
  assert.deepEqual(migrated.dung[0], { e: 1, x: 2, z: -3 });
  assert.equal(migrated.landCells["-1,0"], true);
});

test("dos objetos que caen en la misma celda quedan separados dentro del corral", () => {
  const migrated = migrateSave(fineZoo());
  const [pen] = migrated.encs;
  const cells = migrated.objs.map((o) => o.c + "," + o.r);
  assert.equal(new Set(cells).size, migrated.objs.length);
  for (const o of migrated.objs) assert.ok(o.c >= pen.c0 && o.c < pen.c0 + pen.w && o.r >= pen.r0 && o.r < pen.r0 + pen.h);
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

test("el corral del oso crece en el lugar libre hasta lo que necesita", () => {
  const migrated = migrateSave(legacyZoo());
  const bear = migrated.encs[1];
  assert.ok(bear.w * bear.h > 9);
  assert.ok(targetTiles({ oso: 1 }, 9) <= bear.w * bear.h);
});

test("un corral sin lugar para crecer se queda como está", () => {
  const save = { v: 2, lv: 3, encs: [{ id: 1, c0: 0, r0: 0, w: 3, h: 3 }], anims: [{ id: 2, sp: "oso", enc: 1 }] };
  const migrated = migrateSave(save, { W: 3, H: 3 });
  assert.deepEqual([migrated.encs[0].w, migrated.encs[0].h], [3, 3]);
  assert.ok(isValidGate(migrated.encs[0], migrated.encs[0].gate));
});

test("una partida nueva ya está en escala real y no se toca", () => {
  const fresh = { v: SAVE_VERSION, encs: [{ id: 1, c0: 0, r0: 0, w: 4, h: 3 }] };
  assert.deepEqual(migrateSave(fresh), fresh);
});

test("una partida de nivel en escala de 2 m agranda el terreno hasta lo que tiene", () => {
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
  const migrated = migrateSave(save, { W: 10, H: 8 });
  assert.equal(migrated.v, SAVE_VERSION);
  assert.equal(migrated.W, 12);
  assert.equal(migrated.H, 9);
  assert.deepEqual(
    { c0: migrated.encs[0].c0, r0: migrated.encs[0].r0, w: migrated.encs[0].w, h: migrated.encs[0].h },
    { c0: 7, r0: 2, w: 4, h: 3 },
  );
});

test("una partida que entra en el nivel nuevo no cambia de terreno", () => {
  const migrated = migrateSave({ v: 3, lv: 1, encs: [{ id: 1, c0: 3, r0: 3, w: 9, h: 9 }], anims: [], terr: {} }, { W: 10, H: 8 });
  assert.equal(migrated.W, undefined);
  assert.equal(migrated.H, undefined);
});

test("una partida actual conserva la segunda puerta tal cual, sin cambiar de versión", () => {
  const pen = { id: 7, c0: 0, r0: 0, w: 6, h: 6, gate: { side: "S", i: 2 }, gate2: { side: "N", i: 3 } };
  const loaded = migrateSave({ v: SAVE_VERSION, lv: "free", encs: [pen] });
  assert.equal(loaded.v, SAVE_VERSION);
  assert.deepEqual(loaded.encs[0].gate, pen.gate);
  assert.deepEqual(loaded.encs[0].gate2, pen.gate2);
});

const whole = { v: SAVE_VERSION, encs: [], anims: [], objs: [], terr: {}, paths: {}, money: 10, spent: 0, earned: 0 };

test("una partida a medio escribir no se abre", () => {
  assert.equal(isPlayable(whole), true);
  assert.equal(openSave({ v: SAVE_VERSION, anims: [] }), null);
  assert.equal(openSave({ ...whole, money: null }), null);
  assert.equal(openSave({ ...whole, encs: [null] }), null);
  assert.equal(openSave("hola"), null);
});

test("una partida de una versión más nueva se distingue de una rota", () => {
  assert.equal(isNewer({ ...whole, v: SAVE_VERSION + 1 }), true);
  assert.equal(isNewer(whole), false);
  assert.equal(isNewer(null), false);
});

test("una partida armada para trabar el juego no se abre", () => {
  assert.equal(openSave({ ...whole, W: 4000, H: 4000 }), null);
  assert.equal(openSave({ ...whole, encs: [{ id: 1, c0: 0, r0: 0, w: 3000, h: 3000 }] }), null);
  assert.equal(openSave({ ...whole, objs: Array(6000).fill({ t: "agua", c: 0, r: 0 }) }), null);
});

test("lo que el juego no conoce se saltea y el resto del zoo se abre", () => {
  const pen = { id: 1, c0: 0, r0: 0, w: 3, h: 3 };
  const anims = [{ id: 2, enc: 1, sp: "vaca" }, { id: 3, enc: 1, sp: "constructor" }, { id: 4, enc: 9, sp: "vaca" }];
  const objs = [{ t: "agua", c: 0, r: 0 }, { t: "nada", c: 1, r: 0 }];
  const opened = openSave({ ...whole, encs: [pen], anims, objs }, { things: (kind) => kind === "agua" });
  assert.deepEqual(opened.anims.map((animal) => animal.id), [2]);
  assert.deepEqual(opened.objs.map((thing) => thing.t), ["agua"]);
});

const playable = (more) => ({ v: SAVE_VERSION, lv: "free", money: 1, spent: 0, earned: 0, encs: [], anims: [], objs: [], terr: {}, paths: {}, ...more });

test("una partida con listas o fichas de otro tipo no se abre", () => {
  assert.ok(openSave(playable()));
  assert.ok(openSave(playable({ crew: [{ id: 1, role: "keeper" }], got: [true, false], dung: [{ e: 1, x: 0, z: 0 }], hgt: { "1,1": 1 }, crewless: null })));
  for (const bad of [{ crew: 5 }, { got: 5 }, { dung: 5 }, { crew: [null] }, { dung: ["x"] }, { got: { length: 2 } }, { deco: "x" }, { hgt: [] }, { landCells: 5 }, { offers: {} }])
    assert.equal(openSave(playable(bad)), null, JSON.stringify(bad));
});

test("un evento o un regalo desconocido se quita y la partida se abre", () => {
  for (const bad of [{ ev: { k: "nope", left: 5 } }, { ev: { k: "constructor", left: 5 } }, { ev: { k: "calor" } }, { ev: 5 }, { gift: "nope" }, { gift: {} }, { cd: 5 }, { cd: { t: 1, warn: { left: 1, dr: { k: "nope" } } } }, { cd: { t: 1, bag: ["nope"] } }]) {
    const opened = openSave(playable(bad));
    assert.ok(opened, JSON.stringify(bad));
    for (const field of ["ev", "gift", "cd"]) assert.equal(opened[field], undefined);
  }
});

test("los eventos y regalos del juego se conservan", () => {
  const good = { ev: { k: "lluvia", left: 5 }, gift: "nessie", cd: { t: 3, T: 9, bag: ["calor"], warn: { left: 2, dr: { k: "calor" } } } };
  const opened = openSave(playable(good));
  assert.deepEqual({ ev: opened.ev, gift: opened.gift, cd: opened.cd }, good);
  assert.ok(openSave(playable({ cd: { t: 25, T: 25 } })).cd);
});
