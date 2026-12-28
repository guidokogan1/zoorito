import test from "node:test";
import assert from "node:assert/strict";
import { CALM, SMOOTH, STILL, createFrameGate, frameRate } from "../look-test/frame-rate.js";

const drawn = (screen, rate) => {
  const gate = createFrameGate();
  return Array.from({ length: screen }, (_, i) => gate.opens(i / screen, rate)).filter(Boolean).length;
};

test("mientras tocás o la cámara se mueve, va fluido", () => {
  assert.equal(frameRate({ phone: true, idle: 0 }), SMOOTH);
  assert.equal(frameRate({ phone: true, idle: 60, moving: true, frozen: true }), SMOOTH);
});

test("si sólo mirás, el celular baja enseguida y la computadora espera", () => {
  assert.equal(frameRate({ phone: true, idle: 5 }), CALM);
  assert.equal(frameRate({ phone: false, idle: 5 }), SMOOTH);
  assert.equal(frameRate({ phone: false, idle: 60 }), CALM);
});

test("en pausa y sin tocar casi no dibuja", () => {
  assert.equal(frameRate({ phone: true, idle: 5, frozen: true }), STILL);
  assert.equal(frameRate({ phone: false, idle: 5, frozen: true }), STILL);
});

test("respeta el ritmo en pantallas de 60 y de 120", () => {
  assert.equal(drawn(60, SMOOTH), 60);
  assert.equal(drawn(120, SMOOTH), 60);
  assert.equal(drawn(60, CALM), 30);
  assert.ok(drawn(120, CALM) <= 40);
  assert.ok(drawn(60, STILL) <= 20);
});

test("un celular que ya va lento no pierde más cuadros", () => {
  assert.equal(drawn(40, CALM), 40);
});
