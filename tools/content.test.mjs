import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { COVER, TREES } from "../look-test/content/greens.js";
import { gardenExtras } from "../look-test/content/extras.js";
import { NEWS } from "../look-test/content/news.js";
import { FREE_SKINS, SKIN } from "../look-test/content/skins.js";

const at = (path) => new URL("../look-test/" + path, import.meta.url);
const sprite = (id) => existsSync(at(`sprites/${id}.webp`));

test("cada árbol del catálogo cuenta como árbol y tiene su plural", () => {
  const sold = Object.entries(gardenExtras).filter(([, item]) => item.s === "arboles").map(([id]) => id);
  assert.deepEqual([...TREES].sort(), ["arbol", "pino", ...sold].sort());
  for (const id of TREES) assert.ok(COVER.has(id) && sprite(id), id);
  for (const [id, item] of Object.entries(gardenExtras)) assert.ok(item.plural, id);
});

test("los colores de la tienda tienen precio o vienen gratis o en un paquete", () => {
  for (const [kind, list] of Object.entries(SKIN))
    for (const [id, skin] of Object.entries(list)) {
      const free = FREE_SKINS.has(kind + ":" + id);
      assert.equal([free, skin.p > 0, !!skin.pack].filter(Boolean).length, 1, kind + ":" + id);
      for (const tone of [...skin.c, ...(skin.posts || [])]) assert.match(tone, /^#[0-9a-f]{6}$/);
      assert.ok(skin.n && skin.d.length > 8, id);
    }
});

test("las novedades muestran dibujos que existen", () => {
  for (const group of NEWS.groups) for (const id of group.sprites) assert.ok(sprite(id), id);
  for (const id of NEWS.skins.fences) assert.ok(SKIN.cerco[id]);
  for (const id of NEWS.skins.entries) assert.ok(SKIN.entrada[id]);
  assert.match(readFileSync(at("index.html"), "utf8"), /offerNews\(\);/);
});
