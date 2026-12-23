import test from "node:test";
import assert from "node:assert/strict";
import { LANDMARK_SPOT, LANDMARK_CLEAR, PEN_SPOTS, PEN_RADIUS, ISLAND_RADIUS, ISLAND_DEPTH, decorSpots } from "../look-test/island-layout.js";

test("el ícono del mundo queda dentro de la isla y lejos de los corrales", () => {
  const [x, z] = LANDMARK_SPOT;
  const reach = 2.2;
  assert.ok(((Math.abs(x) + reach) / ISLAND_RADIUS) ** 2 + (z / ISLAND_DEPTH) ** 2 < 1);
  for (const [px, pz] of PEN_SPOTS) assert.ok(Math.hypot(px - x, pz - z) > PEN_RADIUS + reach, "corral en " + px + "," + pz);
});

test("la decoración deja libre el lugar del ícono", () => {
  for (let w = 0; w < 10; w++)
    for (const [dx, dz] of decorSpots(w, 9, true)) assert.ok(Math.hypot(dx - LANDMARK_SPOT[0], dz - LANDMARK_SPOT[1]) >= LANDMARK_CLEAR);
});
