import test from "node:test";
import assert from "node:assert/strict";
import { facesThatFit, neediest } from "../look-test/crowd-faces.js";

const faces = (n, mood = "regular") => Array.from({ length: n }, (_, i) => ({ mood, i }));

test("con lugar se ven todas las caras", () => {
  const all = faces(8);
  assert.equal(neediest(all, 10).size, 8);
});

test("sin lugar quedan las que peor están", () => {
  const angry = faces(3, "enojado");
  const kept = neediest([...faces(40), ...angry], 10);
  assert.equal(kept.size, 10);
  assert.ok(angry.every((face) => kept.has(face)));
});

test("el celular muestra menos caras que el escritorio", () => {
  assert.ok(facesThatFit(390, 560) < facesThatFit(1280, 580) / 2);
  assert.ok(facesThatFit(100, 100) >= 6);
});
