import test from "node:test";
import assert from "node:assert/strict";
import { usefulLots } from "../look-test/lot-choice.js";
import { partingIn, strayIn } from "../look-test/stray.js";
import { idleBowl, spareWater } from "../look-test/spare-water.js";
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
const goals = [{ asks: "happy", wants: { camello: 3 } }];

test("el animal que nadie pidió se devuelve, y el pedido o el de la casa no", () => {
  const groups = [clash("camello"), clash("bisonte")];
  assert.equal(strayIn(pen, { groups, goals, residents: { camello: 3 } }), "bisonte");
  assert.equal(strayIn(pen, { groups, goals: [{ wants: { camello: 2, bisonte: 1 } }] }), null);
  assert.equal(strayIn(pen, { groups, goals: [{ asks: "happy", n: 12 }], residents: { camello: 3 } }), null);
  assert.equal(strayIn(pen, { groups, goals: [{ asks: "species", n: 4 }], residents: { camello: 3 } }), null);
  assert.equal(strayIn(pen, { groups, goals: [{ asks: "crowd", n: 40 }] }), null);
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

test("si se pelean dos pedidos, la ayuda muda al que entra en otro corral, o pide uno nuevo", () => {
  const [mixed, empty] = [{ id: 1 }, { id: 2 }];
  const groups = [{ ...clash("camello"), e: mixed, cnt: 3 }, { ...clash("cabra"), e: mixed, cnt: 2 }];
  const world = { groups, pens: [mixed, empty], areaOf: () => 1200, roomFor: () => true };
  assert.deepEqual(partingIn(mixed, world), { sp: "cabra" });
  assert.deepEqual(partingIn(mixed, { ...world, pens: [mixed] }), { build: true });
  assert.deepEqual(partingIn(mixed, { ...world, areaOf: () => 30 }), { sp: "cabra" });
  const taken = [...groups, { k: "oveja", e: empty, cnt: 5, P: [] }];
  assert.deepEqual(partingIn(mixed, { ...world, groups: taken, areaOf: () => 30 }), { build: true });
  assert.deepEqual(partingIn(mixed, { ...world, groups: taken, areaOf: () => 30, roomFor: () => false }), { sp: "cabra" });
  assert.equal(partingIn(mixed, { ...world, pens: [mixed], roomFor: () => false }), null);
  const help = (parting) => repair(groups[0], { groups, canUse: () => true, parting: () => parting }).move;
  assert.deepEqual([help({ sp: "cabra" }).kind, help({ sp: "cabra" }).label], ["move", "Mover"]);
  assert.equal(help({ build: true }).tool, "recinto");
});

test("con el corral lleno, la ayuda manda a despejar y no a poner más cosas", () => {
  const group = { k: "burro", e: pen, cnt: 1, P: [{ k: "bebedero" }] };
  const world = { groups: [group], canUse: () => true, drinkers: 1, puddles: 0 };
  assert.equal(repair(group, world).move.kind, "care");
  const { text, move } = repair({ ...group, full: true }, world);
  assert.deepEqual([text, move.tool, move.label], ["Corral lleno: quita algo", "borrar", "Despejar"]);
});

test("sin bebederos pero con laguna, la ayuda manda a pintar agua", () => {
  const group = { k: "bisonte", e: pen, cnt: 1, P: [{ k: "bebedero" }] };
  const world = { groups: [group], canUse: () => true, drinkers: 0, puddles: 2 };
  assert.equal(repair(group, world).move.tool, "p:agua");
  assert.equal(repair(group, { ...world, drinkers: 1 }).move.item, "agua");
});

test("el bebedero que sobra es el de un corral vacío o con más de los que usa", () => {
  const pens = [{ id: 1, c0: 0, r0: 0, w: 3, h: 3 }, { id: 2, c0: 4, r0: 0, w: 3, h: 3 }];
  const bowl = { t: "agua", c: 5, r: 1 };
  const need = (counts) => (Object.keys(counts).length ? 1 : 0);
  assert.equal(idleBowl(pens[0], pens, [bowl], [{ enc: 1, sp: "cabra" }], need), bowl);
  assert.equal(idleBowl(pens[0], pens, [bowl], [{ enc: 2, sp: "cabra" }], need), null);
});
