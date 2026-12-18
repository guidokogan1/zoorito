import test from "node:test";
import assert from "node:assert/strict";
import { deviceFor } from "../look-test/ui/device.js";

test("un teléfono es compact con toque", () => {
  assert.deepEqual(deviceFor({ width: 390, coarse: true }), { device: "compact", input: "touch" });
});

test("una ventana angosta de escritorio es compact con mouse", () => {
  assert.deepEqual(deviceFor({ width: 700, coarse: false }), { device: "compact", input: "pointer" });
});

test("una tablet en vertical con toque sigue siendo compact hasta 960", () => {
  assert.equal(deviceFor({ width: 900, coarse: true }).device, "compact");
  assert.equal(deviceFor({ width: 900, coarse: false }).device, "medium");
});

test("el escritorio ancho es expanded", () => {
  assert.deepEqual(deviceFor({ width: 1440, coarse: false }), { device: "expanded", input: "pointer" });
});

test("los límites coinciden con las consultas de media existentes", () => {
  assert.equal(deviceFor({ width: 760, coarse: false }).device, "compact");
  assert.equal(deviceFor({ width: 761, coarse: false }).device, "medium");
  assert.equal(deviceFor({ width: 1100, coarse: false }).device, "medium");
  assert.equal(deviceFor({ width: 1101, coarse: false }).device, "expanded");
});
