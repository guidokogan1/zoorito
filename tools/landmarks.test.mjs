import test from "node:test";
import assert from "node:assert/strict";
import { LANDMARK_CLEAR, PEN_RADIUS, ISLAND_RADIUS, ISLAND_DEPTH, WORLD_BIOMES, decorSpots, planFor, segmentDistance, starSides } from "../look-test/island-layout.js";

const REACH = 2.2;

test("el ícono del mundo queda dentro de la isla y lejos de los corrales", () => {
  for (const biome of WORLD_BIOMES) {
    const { mark, pens } = planFor(biome);
    const [x, z] = mark;
    assert.ok(((Math.abs(x) + REACH) / ISLAND_RADIUS) ** 2 + (z / ISLAND_DEPTH) ** 2 < 1, biome);
    for (const [px, pz] of pens) assert.ok(Math.hypot(px - x, pz - z) > PEN_RADIUS + REACH, biome + ": corral en " + px + "," + pz);
  }
});

test("los corrales de cada mundo suben por el mapa, separados y dentro del celular", () => {
  const seen = new Set();
  for (const biome of WORLD_BIOMES) {
    const { pens, mark } = planFor(biome);
    assert.equal(pens.length, 5, biome);
    pens.forEach(([x, z], i) => {
      assert.ok(Math.abs(x) + PEN_RADIUS <= 7.1, biome + " " + i);
      assert.ok(Math.abs(z) + PEN_RADIUS <= 12.6, biome + " " + i);
      pens.slice(i + 1).forEach(([nx, nz]) => assert.ok(Math.hypot(nx - x, nz - z) >= 5.2, biome + " " + i));
      if (!i) return;
      assert.ok(z < pens[i - 1][1], biome + " " + i);
      assert.ok(Math.hypot(x - pens[i - 1][0], z - pens[i - 1][1]) >= 6.3, biome + " camino " + i);
      assert.ok(segmentDistance(...mark, pens[i - 1], pens[i]) >= REACH, biome + " camino por el ícono " + i);
    });
    seen.add(JSON.stringify(pens));
  }
  assert.ok(seen.size >= 11);
});

test("la decoración deja libre el lugar del ícono", () => {
  WORLD_BIOMES.forEach((biome, w) => {
    const plan = planFor(biome);
    for (const [dx, dz] of decorSpots(w, 9, true, { plan })) assert.ok(Math.hypot(dx - plan.mark[0], dz - plan.mark[1]) >= LANDMARK_CLEAR, biome);
  });
});

test("ningún número ni sus estrellas tapan al animal de otro corral", () => {
  for (const biome of WORLD_BIOMES) {
    const plan = planFor(biome);
    const sides = starSides(plan);
    plan.pens.forEach(([x, z], i) =>
      plan.pens.forEach(([px, pz], k) => {
        if (k === i || pz <= z) return;
        const apart = Math.abs(px - x);
        assert.ok(apart > 2.1 || pz - z >= 8.7, biome + ": el " + (i + 1) + " tapa al " + (k + 1));
        const stars = x + (sides[i] === "left" ? -2.05 : 2.05);
        const inFront = pz - z > 2 && pz - z < 7;
        assert.ok(!inFront || Math.abs(px - stars) > 1.7, biome + ": las estrellas del " + (i + 1) + " tapan al " + (k + 1));
      }),
    );
  }
});
