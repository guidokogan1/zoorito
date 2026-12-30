import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { faceSvg } from "../look-test/ui/game.js";

const page = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");
const reasons = [...new Set([...page.matchAll(/P\.(?:push|unshift)\(\{k:'(\w+)'/g)].map((hit) => hit[1]))];

test("cada motivo de tristeza tiene su dibujo en la burbuja", () => {
  assert.ok(reasons.length > 10);
  for (const reason of reasons) {
    const drawn = faceSvg("triste", reason);
    assert.doesNotMatch(drawn, /undefined/, reason);
    assert.match(drawn, /scale\(\.7\)">\s*</, reason);
  }
});

test("un motivo desconocido no deja un círculo vacío", () => {
  assert.equal(faceSvg("triste", "nada"), faceSvg("triste"));
});

test("el dibujo del globito nunca sale blanco sobre blanco", () => {
  for (const need of ["piso", "ruido", "sucio"]) assert.match(faceSvg("triste", need), /<g color="#[0-9a-f]{6}"/, need);
});
