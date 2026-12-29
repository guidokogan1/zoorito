import test from "node:test";
import assert from "node:assert/strict";
import { BIG_VERSION, LOAD_SHARE, MOST_BYTES, NEARLY, shareOfMost, isBig, isPacked, openGrid, packGrid } from "../look-test/big-save.js";
import { SAVE_VERSION, isNewer, openSave, stampSave } from "../look-test/save-schema.js";

const plain = (more) => ({ v: SAVE_VERSION, lv: "free", money: 1, spent: 0, earned: 0, encs: [], anims: [], objs: [], terr: {}, paths: {}, ...more });
const copy = (value) => JSON.parse(JSON.stringify(value));

function field(columns, rows, from = -100) {
  const cells = {};
  for (let c = 0; c < columns; c++) for (let r = 1; r <= rows; r++) cells[from + c + "," + -r] = true;
  return cells;
}

function busy(columns, rows) {
  const landCells = field(columns, rows);
  const keys = Object.keys(landCells);
  const floors = ["pasto", "arena", "agua", "roca"];
  const terr = Object.fromEntries(keys.filter((_, i) => i % 3 === 0).map((key, i) => [key, floors[(i * 7) % 4]]));
  const paths = Object.fromEntries(keys.filter((_, i) => i % 5 === 1).map((key) => [key, "arena"]));
  const deco = keys.filter((_, i) => i % 40 === 2).map((key) => ({ t: "arbol", c: +key.split(",")[0], r: +key.split(",")[1] }));
  return plain({ landCells, terr, paths, deco, hgt: { "-3,-3": 2, "-2,-3": -1 }, outerRemoved: { "9,14": true } });
}

test("un zoo de tamaño normal y los niveles se guardan como siempre", () => {
  for (const save of [plain(), plain({ landCells: { "-24,0": true, "43,-36": true } }), plain({ lv: 21, landCells: { "-90,0": true } })]) {
    assert.equal(isBig(save), false);
    assert.deepEqual(stampSave(save), save);
  }
});

test("un zoo enorme vuelve igual después de guardarse", () => {
  const save = busy(120, 90);
  const kept = copy(stampSave(save));
  assert.equal(kept.v, BIG_VERSION);
  assert.deepEqual(openSave(kept), save);
  assert.deepEqual(stampSave(kept), kept);
});

test("una pestaña vieja ve el zoo enorme como más nuevo y no lo pisa", () => {
  const kept = stampSave(busy(120, 90));
  assert.ok(kept.v > SAVE_VERSION);
  assert.equal(isNewer(kept), false);
  assert.equal(isNewer({ ...kept, grids: undefined }), true);
  assert.equal(isNewer({ ...kept, v: BIG_VERSION + 1 }), true);
});

test("40.000 casillas llenas entran en la nube con lugar de sobra", () => {
  const save = busy(200, 199);
  const size = JSON.stringify(stampSave(save)).length;
  assert.ok(size < MOST_BYTES * 0.8, String(size));
  assert.ok(size < JSON.stringify(save).length / 2);
});

test("una partida enorme rota no se abre ni rompe el juego", () => {
  const kept = copy(stampSave(busy(120, 90)));
  assert.equal(isPacked(kept), true);
  const spoiled = (rows, kinds = [true]) => ({ ...kept, grids: { ...kept.grids, terr: { kinds, rows } } });
  for (const bad of [["1|x"], ["1|0*999999"], ["1|0:7"], [5], ["q"]]) assert.equal(openSave(spoiled(bad)), null, JSON.stringify(bad));
  assert.equal(openSave({ ...kept, grids: { terr: 4 } }), null);
});

test("una grilla con huecos, columnas negativas y varios tipos vuelve igual", () => {
  const grid = { "-5,-2": "arena", "-4,-2": "arena", "-2,-2": "agua", "0,3": "arena", "1,3": "pasto" };
  assert.deepEqual(openGrid(copy(packGrid(grid))), grid);
});

test("el aviso llega antes del máximo, por casillas o por peso", () => {
  assert.ok(shareOfMost(33_000, 40_000, "") < NEARLY);
  assert.ok(shareOfMost(34_000, 40_000, "") >= NEARLY);
  assert.ok(shareOfMost(100, 40_000, "x".repeat(MOST_BYTES * LOAD_SHARE * NEARLY)) >= NEARLY);
  assert.equal(shareOfMost(40_000, 40_000, ""), 1);
});
