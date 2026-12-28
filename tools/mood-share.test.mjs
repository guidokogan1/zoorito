import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { moodShare } from "../look-test/mood-share.js";

const before = (praise, complaints) => Math.round((100 * (praise + 10)) / (praise + complaints + 20));

test("un zoo vacío arranca a la mitad", () => assert.equal(moodShare(0, 0), 50));

test("si nadie se queja y hay cosas lindas, la gente está contenta", () => {
  for (const praise of [15, 20, 27, 50]) assert.ok(moodShare(praise, 0) >= 80, String(praise));
});

test("una queja chica no deja el nivel 47 clavado en 79", () => {
  assert.equal(before(49.6, 6), 79);
  assert.ok(moodShare(49.6, 6) >= 80);
});

test("nunca queda peor que antes y más quejas siempre bajan", () => {
  for (let praise = 0; praise <= 80; praise += 4)
    for (let complaints = 0; complaints <= 60; complaints += 2) {
      assert.ok(moodShare(praise, complaints) >= before(praise, complaints));
      assert.ok(moodShare(praise, complaints + 2) <= moodShare(praise, complaints));
    }
});

test("toda queja de la gente dice cómo arreglarla", () => {
  const page = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");
  assert.deepEqual(page.match(/add\('[^']+',[\d.]+,1\)/g) || [], []);
});
