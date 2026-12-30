import test from "node:test";
import assert from "node:assert/strict";
import { SKIN } from "../look-test/content/skins.js";
import { PACKS } from "../look-test/content/packs.js";
import { fenceSwatches } from "../look-test/fences.js";
import { PACK_FLOOR, dressAll, isEverywhere, isWorn, ownsSkin, packPrice, stallSkin } from "../look-test/wardrobe.js";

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
    const pieces = Object.entries(pack.wears).map(([kind, skin]) => kind + ":" + skin);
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
