import test from "node:test";
import assert from "node:assert/strict";
import { edgePan } from "../look-test/edge-pan.js";

const view = { left: 0, right: 390, top: 60, bottom: 560 };

test("en el medio de la pantalla la cámara no se mueve", () => {
  assert.equal(edgePan({ x: 200, y: 300 }, view, 0.016), null);
});

test("cerca de un borde la cámara va hacia ese lado", () => {
  assert.ok(edgePan({ x: 385, y: 300 }, view, 0.016).dx < 0);
  assert.ok(edgePan({ x: 5, y: 300 }, view, 0.016).dx > 0);
  assert.ok(edgePan({ x: 200, y: 555 }, view, 0.016).dy < 0);
  assert.ok(edgePan({ x: 200, y: 65 }, view, 0.016).dy > 0);
});

test("más allá del borde no acelera sin límite", () => {
  assert.equal(edgePan({ x: 390, y: 300 }, view, 0.1).dx, edgePan({ x: 900, y: 300 }, view, 0.1).dx);
});

test("si el dedo arranca cerca del borde, la cámara no se mueve hasta que va más allá", () => {
  const from = { x: 200, y: 575 };
  assert.equal(edgePan({ x: 200, y: 580 }, view, 0.016, from), null);
  assert.ok(edgePan({ x: 200, y: 600 }, view, 0.016, from).dy < 0);
});
