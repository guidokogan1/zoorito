import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { FREE_SKINS, SKIN } from "../look-test/content/skins.js";
import { PACKS } from "../look-test/content/packs.js";
import { fenceSwatches } from "../look-test/fences.js";
import { KINDS, PACK_FLOOR, dealOf, dressAll, isEverywhere, isWorn, ownsSkin, packPrice, piecesOf, shelf, stallSkin, wornHat } from "../look-test/wardrobe.js";

const use = { cerco: "madera", toldo: "clasico", entrada: "madera" };

test("todo lo comprado se puede elegir en cada corral, también lo que vino en un paquete", () => {
  const own = ["cerco:blanco", "cerco:hierro", "navidad"];
  const offered = fenceSwatches({ design: "clasico" }, "madera", SKIN.cerco, (id) => ownsSkin(id, own)).map(({ id }) => id);
  assert.deepEqual(offered, ["madera", "blanco", "hierro", "baston"]);
});

test("una pieza suelta de un paquete no regala el resto", () => {
  const own = ["cerco:soga"];
  assert.ok(ownsSkin("cerco:soga", own));
  assert.ok(!ownsSkin("toldo:piratas", own));
  assert.ok(!ownsSkin("cerco:inventado", own));
});

test("el paquete descuenta las piezas ya compradas y nunca sale gratis", () => {
  for (const [id, pack] of Object.entries(PACKS)) {
    const pieces = piecesOf(id);
    assert.equal(packPrice(id, []), pack.p);
    assert.equal(packPrice(id, [pieces[0]]), pack.p - SKIN.cerco[pack.wears.cerco].p);
    assert.ok(packPrice(id, pieces) >= PACK_FLOOR);
  }
});

test("dos vallas distintas pueden estar en uso a la vez", () => {
  const zoo = { encs: [{ skin: "blanco" }, {}], deco: [] };
  assert.ok(isWorn("cerco", "blanco", use, zoo) && isWorn("cerco", "madera", use, zoo));
  assert.ok(!isEverywhere("cerco", "madera", use, zoo));
});

test("poner en todos cambia cada corral y cada puesto, salvo los de arbusto y piedra", () => {
  const zoo = { encs: [{ skin: "blanco" }, { design: "vidrio" }, { design: "seto" }], deco: [{ t: "puesto", skin: "rosa" }, { t: "banco" }] };
  dressAll("cerco", "hierro", zoo);
  dressAll("toldo", "verde", zoo);
  assert.deepEqual(zoo.encs, [{}, { design: "vidrio", skin: "hierro" }, { design: "seto" }]);
  assert.ok(isEverywhere("cerco", "hierro", { ...use, cerco: "hierro" }, zoo));
  assert.equal(stallSkin(zoo.deco[0], "verde"), "verde");
});

test("un color guardado que ya no existe vuelve al de siempre", () => {
  assert.equal(stallSkin({ skin: "inventado" }, "tampoco"), "clasico");
});

const zoo = { encs: [{}], deco: [] };
const shelves = (own, day = "2026-12-30", worn = use) => KINDS.flatMap((kind) => shelf(kind, { own, use: worn, zoo, day }));

test("cada cosa del estante tiene nombre, y precio si no viene de regalo", () => {
  const all = shelves([]);
  assert.equal(new Set(all.map(({ id }) => id)).size, all.length);
  for (const { id, name, price, own } of all) {
    assert.ok(name, id);
    assert.equal(own, FREE_SKINS.has(id), id);
    if (!own) assert.ok(price >= 5 && Number.isInteger(price), id);
  }
});

test("hay una sola oferta por día, no cambia en el día y nunca es algo que ya tienes", () => {
  for (const day of ["2026-12-30", "2026-12-31", "2027-01-01", "2027-02-14"]) {
    const deals = shelves([], day).filter(({ deal }) => deal);
    assert.equal(deals.length, 1);
    assert.equal(dealOf(day, []), deals[0].id);
    assert.ok(deals[0].price < deals[0].full);
    assert.equal(dealOf(day, [deals[0].id]), "");
  }
  assert.ok(new Set(Array.from({ length: 30 }, (_, i) => dealOf("2027-01-" + String(i + 1).padStart(2, "0"), []))).size > 12);
});

test("los gorros de un paquete se compran sueltos y vienen con el paquete", () => {
  assert.ok(ownsSkin("gorro:piratas", ["gorro:piratas"]) && ownsSkin("gorro:piratas", ["piratas"]));
  assert.ok(!ownsSkin("piratas", ["gorro:piratas"]));
  assert.equal(wornHat({ gorros: true }), "navidad");
  assert.equal(wornHat({ gorros: "algo-viejo" }), "");
  assert.equal(wornHat({ gorros: false }), "");
});

test("un paquete está en uso sólo con todas sus piezas puestas", () => {
  const { wears } = PACKS.piratas;
  const stateOf = (worn) => shelves(["piratas"], "", worn).find(({ id }) => id === "piratas").done;
  assert.ok(stateOf({ ...wears, gorros: "piratas" }));
  assert.ok(!stateOf({ ...wears, gorros: false }));
  assert.ok(!stateOf({ ...wears, cerco: "blanco", gorros: "piratas" }));
});

test("lo que vuela no pide el nombre del zoo antes de cargar la partida", () => {
  const index = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");
  assert.match(index, /flyer\.set\([^;]*name:S\?\.lv==='free'\?zooNameNow\(\):'Zoorito'/);
});
