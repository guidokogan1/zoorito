import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("la gente nace con sus colores, así el primer visitante no traba la pantalla", () => {
  const source = readFileSync(new URL("../look-test/people.js", import.meta.url), "utf8");
  const birth = source.slice(source.indexOf("export function createPeople"));
  assert.ok(birth.indexOf("m.setColorAt(") > 0 && birth.indexOf("m.setColorAt(") < birth.indexOf("scene.add(m)"));
});
