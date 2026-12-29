import test from "node:test";
import assert from "node:assert/strict";
import { readingTime } from "../look-test/ui/primitives.js";

test("un aviso largo dura lo que tarda en leerse", () => {
  assert.equal(readingTime("Deshecho", 900), 1500 + 8 * 70);
  assert.ok(readingTime("x".repeat(90), 2200) > 7000);
});

test("un tiempo más largo se respeta y el aviso fijo sigue fijo", () => {
  assert.equal(readingTime("Hola", 6000), 6000);
  assert.equal(readingTime("Hola", 0), 0);
});
