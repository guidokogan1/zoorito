import test from "node:test";
import assert from "node:assert/strict";
import { PEN_DESIGNS, fenceBeauty, fenceExtra, fenceLook, fenceSwatches, perkOf, refitCost } from "../look-test/fences.js";
import { strings } from "../look-test/content/strings.js";
import { SKIN } from "../look-test/content/skins.js";

const skins = SKIN.cerco;

test("dos corrales pueden tener colores distintos a la vez", () => {
  assert.equal(fenceLook({ design: "clasico", skin: "blanco" }, "madera", skins).post, skins.blanco.c[0]);
  assert.equal(fenceLook({ design: "clasico", skin: "madera" }, "blanco", skins).post, skins.madera.c[0]);
});

test("un corral sin color propio sigue al cerco en uso, como en las partidas viejas", () => {
  assert.equal(fenceLook({ design: "alto" }, "rosa", skins).skin, "rosa");
  assert.equal(fenceLook({ design: "alto", skin: "inventado" }, "inventado", skins).skin, "madera");
});

test("el vidrio y las rejas traen su color y también aceptan otro", () => {
  for (const design of ["vidrio", "rejas"]) {
    assert.equal(fenceLook({ design }, "madera", skins).post, PEN_DESIGNS[design].tint[0]);
    assert.equal(fenceLook({ design, skin: "rosa" }, "madera", skins).skin, "rosa");
  }
});

test("se eligen sólo los colores propios y siempre hay uno marcado", () => {
  const owned = new Set(["cerco:madera", "cerco:blanco"]);
  for (const design of Object.keys(PEN_DESIGNS)) {
    const list = fenceSwatches({ design }, "madera", skins, (id) => owned.has(id));
    if (PEN_DESIGNS[design].natural) {
      assert.deepEqual(list, []);
      continue;
    }
    assert.equal(list.filter((swatch) => swatch.on).length, 1, design);
    assert.deepEqual(list.map((swatch) => swatch.id).filter(Boolean), ["madera", "blanco"]);
  }
});

test("todos los cercos cierran arriba: la última baranda no pasa del poste", () => {
  for (const [id, design] of Object.entries(PEN_DESIGNS)) assert.ok(design.rails.at(-1) < design.h, id);
});

test("cada cerco tiene una ventaja distinta y se explica", () => {
  const perks = Object.values(PEN_DESIGNS).map((design) => design.perk);
  assert.equal(new Set(perks).size, perks.length);
  for (const perk of perks.filter(Boolean)) assert.ok(strings.pen.perk[perk], perk);
});

test("la ventaja sólo la tiene el corral que lleva ese cerco", () => {
  assert.ok(perkOf({ design: "vidrio" }, "earn") > 1);
  assert.equal(perkOf({ design: "clasico" }, "earn"), 1);
  assert.equal(perkOf({ design: "vidrio" }, "water"), 1);
});

test("cambiar el cerco cobra sólo la diferencia y nunca devuelve plata", () => {
  assert.equal(refitCost({ design: "clasico" }, "vidrio", 20), 120);
  assert.equal(refitCost({ design: "rejas" }, "vidrio", 20), 40);
  assert.equal(refitCost({ design: "vidrio" }, "clasico", 20), 0);
  assert.equal(fenceExtra({ design: "clasico" }, 40), 0);
});

test("los arbustos suman belleza y cada uno suma un poco menos", () => {
  const hedges = (n) => fenceBeauty(Array.from({ length: n }, () => ({ design: "seto" })));
  assert.equal(hedges(0), 0);
  assert.ok(hedges(2) > hedges(1) && hedges(2) < 2 * hedges(1));
});
