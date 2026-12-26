import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const page = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");

test("las huellas no pisan el lado por el que el animal decidió esquivar", () => {
  const footprint = page.match(/const footprint=.*/)[0];
  assert.ok(!/b\.side\b/.test(footprint));
});
