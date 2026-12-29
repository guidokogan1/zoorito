import test from "node:test";
import assert from "node:assert/strict";
import { usefulLots } from "../look-test/lot-choice.js";
import { strayIn } from "../look-test/stray.js";
import { spareWater } from "../look-test/spare-water.js";
import { LINE_MAX, repair } from "../look-test/goal-help.js";
import { SP } from "../look-test/animal-catalog.js";
import { lots, plotCells } from "../look-test/land.js";

const land = { mw: 20, mh: 20 };
const plot = plotCells(12, 12, {});
const offered = (cells = {}) => lots(12, 12, land, cells);

test("los carteles útiles son los que completan el hueco que pide el nivel", () => {
  const first = usefulLots(offered(), plot, () => false, 32);
  assert.ok(first.length > 1);
  const [bought] = first;
  const lot = offered().find(({ id }) => id === bought);
  const cells = Object.fromEntries(lot.free.map(([c, r]) => [c + "," + r, 1]));
  const next = usefulLots(offered(cells), plotCells(12, 12, cells), (c, r) => !!cells[c + "," + r], 32);
  const [c0, r0] = bought.split(",").map(Number);
  assert.ok(next.length);
  for (const id of next) {
    const [c, r] = id.split(",").map(Number);
    assert.equal(Math.abs(c - c0) + Math.abs(r - r0), 4, id);
  }
});

const pen = { id: 1 };
const clash = (k) => ({ k, e: pen, cnt: 1, P: [{ k: "mezcla" }] });
const goals = [{ asks: "happy", n: 12 }];

test("el animal que nadie pidió se devuelve, y el pedido o el de la casa no", () => {
  const groups = [clash("camello"), clash("bisonte")];
  assert.equal(strayIn(pen, { groups, goals, residents: { camello: 3 } }), "bisonte");
  assert.equal(strayIn(pen, { groups, goals: [{ wants: { camello: 2, bisonte: 1 } }] }), null);
  assert.equal(strayIn(pen, { groups, goals: [{ asks: "species", n: 4 }], residents: { camello: 3 } }), null);
  assert.equal(strayIn(pen, { groups, goals }), null);
});

test("el agua marcada sale primero de un corral vacío y deja una casilla donde beben", () => {
  const encs = [{ id: 1, c0: 0, r0: 0, w: 3, h: 3 }, { id: 2, c0: 5, r0: 0, w: 3, h: 3 }, { id: 3, c0: 9, r0: 0, w: 3, h: 3 }];
  const terr = { "5,0": "agua", "6,0": "agua", "9,0": "agua" };
  assert.deepEqual(spareWater(encs[0], encs, terr, [{ enc: 2 }]).cells, [[9, 0]]);
  assert.deepEqual(spareWater(encs[0], encs, terr, [{ enc: 2 }, { enc: 3 }]).cells, [[6, 0]]);
  assert.equal(spareWater(encs[0], encs, {}, []), null);
});

test("la ayuda de un choque ofrece devolver al intruso con un toque", () => {
  const group = { ...clash("camello"), mood: "mal" };
  const world = { groups: [group], canUse: () => true, count: () => 1, stray: () => "bisonte" };
  const { text, move } = repair(group, world);
  assert.equal(text, "Aquí no va: bisonte");
  assert.deepEqual([move.kind, move.sp, move.label], ["sellAnimal", "bisonte", "Trasladar"]);
  for (const sp of Object.keys(SP)) for (const n of [1, 2]) assert.ok([...repair(group, { ...world, count: () => n, stray: () => sp }).text].length <= LINE_MAX, sp);
  assert.equal(repair(group, { ...world, stray: () => null }).move.kind, "pen");
});
