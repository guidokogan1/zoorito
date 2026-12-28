import test from "node:test";
import assert from "node:assert/strict";
import { createPacer, MAP_RATIOS, mapRatioFor, ORDER, pixelRatioFor, savedTier, startTier } from "../look-test/quality.js";

const pixels = (tier, width, height, device) => width * height * pixelRatioFor(tier, width, height, device) ** 2;
const play = (pacer, fps, seconds, from = 0) => {
  const steps = [];
  for (let i = 0; i <= fps * seconds; i++) steps.push(pacer.stepsDown(from + i / fps));
  return steps.filter(Boolean);
};

test("a phone keeps its sharpness", () => {
  for (const tier of ["alta", "media", "simple"]) assert.equal(pixelRatioFor(tier, 390, 844, 3), 2);
  assert.equal(pixelRatioFor("minima", 390, 844, 3), 1.5);
});

test("the map draws at almost the full resolution of a phone", () => {
  assert.ok(mapRatioFor(0, 390, 664, 3) > 2.9);
  assert.equal(mapRatioFor(MAP_RATIOS.length - 1, 390, 664, 3), 2);
  assert.equal(mapRatioFor(0, 1280, 800, 1), 1);
});

test("a large monitor does not draw more pixels than its tier allows", () => {
  assert.ok(pixels("alta", 2560, 1440, 2) <= 4.6e6 + 1);
  assert.ok(pixels("minima", 2560, 1440, 2) <= 1.1e6 + 1);
});

test("each tier draws fewer pixels than the one above", () => {
  const all = ORDER.map((tier) => pixels(tier, 1920, 1080, 2));
  assert.deepEqual(all, [...all].sort((a, b) => b - a));
});

test("a phone capped at 30 frames by its battery saver keeps its quality", () => {
  assert.deepEqual(play(createPacer(), 30, 20), []);
});

test("one slow moment does not lower the quality, a slow game does", () => {
  const pacer = createPacer();
  assert.deepEqual(play(pacer, 15, 3), []);
  assert.deepEqual(play(pacer, 60, 5, 3), []);
  assert.equal(play(createPacer(), 22, 9)[0], 1);
  assert.equal(play(createPacer(), 12, 9)[0], 2);
});

test("a low quality is not forever: it climbs one step a day and old saves start over", () => {
  const today = "lunes";
  assert.equal(startTier({ saved: savedTier("minima", "domingo"), phone: true, today }), "simple");
  assert.equal(startTier({ saved: savedTier("minima", today), phone: true, today }), "minima");
  assert.equal(startTier({ saved: "minima", phone: true, today }), "media");
  assert.equal(startTier({ saved: savedTier("alta", today), phone: true, today }), "media");
  assert.equal(startTier({ saved: null, phone: false, today }), "alta");
});
