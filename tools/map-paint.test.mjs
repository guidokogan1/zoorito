import test from "node:test";
import assert from "node:assert/strict";
import { createPaintQueue } from "../look-test/map-paint-queue.js";
import { PAINT, SKETCH, groundPixels } from "../look-test/map-paint.js";
import { terrainFor } from "../look-test/map-worlds.js";
import { WORLD_BIOMES, planFor } from "../look-test/island-layout.js";

const site = { biome: "noche", plan: planFor("noche"), spots: [] };

function fakeWorker() {
  const sent = [];
  return { sent, postMessage: (note) => sent.push(note), terminate() {} };
}

test("cada mundo se pinta entero, sin colores rotos", () => {
  for (const biome of WORLD_BIOMES) {
    const pixels = groundPixels(terrainFor(biome, planFor(biome)), SKETCH);
    assert.equal(pixels.length, (PAINT.width / SKETCH) * (PAINT.height / SKETCH) * 4, biome);
    assert.ok(new Set(pixels).size > 20, biome);
    for (let i = 3; i < pixels.length; i += 4) assert.equal(pixels[i], 255);
  }
});

test("el pintor hace un mundo por vez: primero el boceto, después el detalle", () => {
  const worker = fakeWorker();
  const queue = createPaintQueue(() => worker);
  const got = [];
  assert.equal(queue.paint(site, (_, shrink) => got.push(shrink)), true);
  queue.paint(site, () => got.push("otro"));
  assert.equal(worker.sent.length, 1);
  const { id } = worker.sent[0];
  worker.onmessage({ data: { id, shrink: SKETCH, pixels: [] } });
  worker.onmessage({ data: { id, shrink: 1, pixels: [] } });
  assert.deepEqual(got, [SKETCH, 1]);
  queue.paint(site, () => {});
  assert.equal(worker.sent.length, 2);
});

test("si el navegador no deja abrir el pintor, el mapa se pinta igual", () => {
  const none = createPaintQueue(() => {
    throw new Error("no");
  });
  assert.equal(none.paint(site, () => {}), false);
  const worker = fakeWorker();
  const queue = createPaintQueue(() => worker);
  queue.paint(site, () => {});
  worker.onerror();
  assert.equal(queue.paint(site, () => {}), false);
});
