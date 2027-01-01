import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { COVER, TREES } from "../look-test/content/greens.js";
import { gardenExtras } from "../look-test/content/extras.js";
import { createLevels } from "../look-test/content/levels.js";
import { HAT_SHOP } from "../look-test/content/hats.js";
import { NEWS } from "../look-test/content/news.js";
import { PACKS, packItems } from "../look-test/content/packs.js";
import { FREE_SKINS, SKIN } from "../look-test/content/skins.js";

const at = (path) => new URL("../look-test/" + path, import.meta.url);
const sprite = (id) => existsSync(at(`sprites/${id}.webp`));

test("cada árbol del catálogo cuenta como árbol y tiene su plural", () => {
  const sold = Object.entries(gardenExtras).filter(([, item]) => item.s === "arboles").map(([id]) => id);
  assert.deepEqual([...TREES].sort(), ["arbol", "ceiba", "pino", ...sold].sort());
  for (const id of TREES) assert.ok(COVER.has(id) && sprite(id), id);
  for (const [id, item] of Object.entries(gardenExtras)) assert.ok(item.plural, id);
});

test("todo color de la tienda se puede comprar suelto o viene gratis", () => {
  for (const [kind, list] of Object.entries(SKIN))
    for (const [id, skin] of Object.entries(list)) {
      assert.equal(skin.p > 0, !FREE_SKINS.has(kind + ":" + id), kind + ":" + id);
      for (const tone of [...skin.c, ...(skin.posts || [])]) assert.match(tone, /^#[0-9a-f]{6}$/);
      assert.ok(skin.n, id);
    }
});

test("las novedades muestran dibujos que existen", () => {
  for (const group of NEWS.groups) for (const id of group.sprites) assert.ok(sprite(id), id);
  assert.match(readFileSync(at("index.html"), "utf8"), /offerNews\(\);/);
});

test("cada paquete trae tres objetos con dibujo, cerco, toldos, entrada y sombreros", () => {
  const models = readFileSync(at("pack-props.js"), "utf8"), hats = readFileSync(at("people.js"), "utf8");
  for (const [id, pack] of Object.entries(PACKS)) {
    assert.equal(Object.keys(pack.items).length, 3, id);
    assert.ok(pack.p > 0 && pack.d.length > 10 && pack.hats, id);
    assert.deepEqual(Object.keys(pack.wears).sort(), Object.keys(SKIN).sort());
    for (const [kind, skin] of Object.entries(pack.wears)) assert.equal(SKIN[kind][skin].pack, id, kind + ":" + skin);
    assert.match(hats, new RegExp("^  " + id + ": \\{$", "m"));
  }
  for (const [id, one] of Object.entries(packItems)) {
    assert.ok(sprite(id), id);
    assert.match(models, new RegExp("^  " + id + ": \\(\\) =>", "m"), id);
    assert.ok(one.price > 0 && one.b > 0 && one.plural && ["any", "out"].includes(one.where), id);
  }
  for (const [kind, list] of Object.entries(SKIN)) for (const [id, skin] of Object.entries(list)) if (skin.pack) assert.equal(PACKS[skin.pack].wears[kind], id);
});

test("los tickets de los 72 niveles alcanzan para todos los paquetes", () => {
  assert.ok(Object.values(PACKS).reduce((sum, { p }) => sum + p, 0) <= 1000);
});

test("cada sombrero suelto tiene nombre, precio y modelo, y no repite el de un paquete", () => {
  const models = readFileSync(at("people.js"), "utf8");
  assert.equal(Object.keys(HAT_SHOP).length, 8);
  for (const [id, { n, p }] of Object.entries(HAT_SHOP)) {
    assert.ok(n && p >= 15 && p <= 40, id);
    assert.ok(!PACKS[id], id);
    assert.match(models, new RegExp("^  " + id + ": \\{$", "m"));
  }
});

test("cada meta de visitantes pide una sola cosa", () => {
  for (const level of createLevels([], new Proxy({}, { get: () => () => 0 }))) {
    const shares = level.goals.filter(({ t }) => t.includes("contentos"));
    assert.ok(shares.length < 2, level.key);
    for (const { t } of shares) assert.match(t, /^\d+% (de visitantes contentos|contentos con tu precio)$/, level.key);
  }
});

test("las familias que pagan el precio pedido se cuentan una por una", () => {
  const index = readFileSync(at("index.html"), "utf8");
  assert.match(index, /S\.paid=\(S\.paid\|\|0\)\+1;/);
  assert.equal(index.match(/S\.paid\?{0,2}=/g).length, 1);
  for (const goal of createLevels([]).flatMap(({ goals }) => goals).filter(({ ticket }) => ticket)) {
    const asked = Number(goal.t.match(/^\d+/)[0]);
    assert.ok(!goal.ok({ sold: 1, paid: asked - 1 }) && goal.ok({ paid: asked }), goal.t);
  }
});
