import test from "node:test";
import assert from "node:assert/strict";
import { strings } from "../look-test/content/strings.js";
import { SP } from "../look-test/animal-catalog.js";

test("el aviso de fuga concuerda en género con la especie", () => {
  assert.equal(strings.escape.title("una", "cebra"), "¡Se escapó una cebra!");
  assert.equal(strings.escape.title("un", "león"), "¡Se escapó un león!");
  assert.equal(strings.escape.hint("una", "cebra"), "Toca a la cebra");
  assert.equal(strings.escape.hint("un", "león"), "Toca al león");
});

test("toda especie declara su artículo", () => {
  for (const [key, species] of Object.entries(SP)) {
    assert.ok(species.art === "un" || species.art === "una", key);
  }
});
