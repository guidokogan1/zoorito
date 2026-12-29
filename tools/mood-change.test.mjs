import test from "node:test";
import assert from "node:assert/strict";
import { moodChange, troubleOf } from "../look-test/mood-change.js";
import { faceSvg } from "../look-test/ui/game.js";
import { mayAsk } from "../look-test/ask-account.js";

const group = (mood, score, trouble = 0) => ({ mood, score, trouble });

test("subir siempre muestra una cara contenta con flecha, aunque todavía falte algo", () => {
  assert.deepEqual(moodChange(group("enojado", 2, 2), group("regular", 4, 1)), { face: "feliz", way: "up" });
  assert.deepEqual(moodChange(group("regular", 4, 1.4), group("regular", 4, 1.1)), { face: "feliz", way: "up" });
  assert.deepEqual(moodChange(group("feliz", 7), group("feliz", 8)), { face: "feliz", way: "up" });
});

test("si nada cambió no sale ninguna cara, y al bajar la flecha va para abajo", () => {
  assert.equal(moodChange(group("regular", 4, 1), group("regular", 4, 1)), null);
  assert.deepEqual(moodChange(group("feliz", 9), group("feliz", 8)), { face: "triste", way: "down" });
  assert.deepEqual(moodChange(group("feliz", 6), group("regular", 4, 1)), { face: "triste", way: "down" });
  assert.deepEqual(moodChange(undefined, group("regular", 4, 1)), { face: "triste" });
});

test("la cuenta se ofrece dos veces como mucho, y con diez niveles en el medio", () => {
  assert.ok(mayAsk({ level: 2, from: 2, last: null, refused: 0 }));
  assert.ok(!mayAsk({ level: 7, from: 2, last: 2, refused: 1 }));
  assert.ok(mayAsk({ level: 12, from: 2, last: 2, refused: 1 }));
  assert.ok(!mayAsk({ level: 40, from: 2, last: 12, refused: 2 }));
});

test("poner el primero de dos bebederos ya cuenta como algo bueno", () => {
  const thirsty = (have) => troubleOf({ mood: "regular", score: 4, sc: 1, P: [{ k: "bebedero", have, need: 2 }] });
  assert.deepEqual(moodChange(thirsty(0), thirsty(1)), { face: "feliz", way: "up" });
});

test("hay dos caras, feliz o triste, y aparte la de enfermo", () => {
  const faces = new Set(["feliz", "regular", "enojado", "enfermo"].map((mood) => faceSvg(mood)));
  assert.equal(faces.size, 3);
  assert.notEqual(faceSvg("feliz"), faceSvg("regular"));
});

test("si siguen felices con el mismo puntaje, no ponen cara triste", () => {
  assert.equal(moodChange({ mood: "feliz", score: 7, trouble: 0 }, { mood: "feliz", score: 7, trouble: 0.4 }), null);
});
