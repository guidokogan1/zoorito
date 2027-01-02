import assert from "node:assert/strict";
import { test } from "node:test";
import { bushesNeeded, looksOf, watchCells } from "../look-test/gaze-rules.js";
import { readFileSync } from "node:fs";
import { strings } from "../look-test/content/strings.js";
import { flawOf } from "../look-test/photo-flaw.js";
import { spareCanal } from "../look-test/spare-water.js";

test("la ayuda cuenta los arbustos que hacen falta para tapar un corral", () => {
  const pen = { id: 1, c0: 0, r0: 0, w: 3, h: 3 };
  const paths = [[0, 5], [1, 5], [2, 5]];
  const zoo = { paths, pens: [pen], famous: () => 0, blocks: () => false };
  const free = (c, r) => r === 3 || r === 4;
  const all = looksOf(watchCells(pen, zoo));
  assert.ok(all >= 2);
  const n = bushesNeeded(pen, zoo, free, { most: 0 });
  assert.ok(n >= 1 && n <= all);
  assert.equal(bushesNeeded(pen, zoo, free, { most: all }), 0);
  assert.equal(bushesNeeded(pen, zoo, () => false, { most: 0 }), 0);
});

test("la foto pedida dice por qué no cuenta", () => {
  const good = { seen: 1, tall: 0.3, away: false, dark: false };
  assert.equal(flawOf(good), "");
  assert.equal(flawOf({ ...good, dark: true }), "dark");
  assert.equal(flawOf({ ...good, seen: 0.2 }), "hidden");
  assert.equal(flawOf({ ...good, tall: 0.05 }), "far");
  assert.equal(flawOf({ ...good, away: true }), "behind");
  for (const flaw of ["dark", "hidden", "far", "behind"]) assert.ok(strings.dialogs.photoFlaw[flaw]);
});

test("con el manantial agotado se señala el canal que no le sirve a nadie", () => {
  const facts = { "1,1": { free: 2, ok: true }, "2,1": { free: 5, ok: false }, "3,1": { free: 3, ok: true }, "4,1": { free: 0, ok: true } };
  const dug = Object.keys(facts).map((at) => at.split(",").map(Number));
  assert.deepEqual(spareCanal(dug, (at) => facts[at.join()]), [3, 1]);
  assert.equal(spareCanal([[2, 1]], (at) => facts[at.join()]), undefined);
});

test("el botón de un cartel recibe el toque, sea cual sea su clase", () => {
  const css = readFileSync(new URL("../look-test/ui/screen/game-toast.css", import.meta.url), "utf8");
  assert.match(css, /\[data-action="true"\] button \{\s*pointer-events: auto;/);
});
