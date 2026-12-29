import { groundPixels, SKETCH } from "./map-paint.js";
import { terrainFor } from "./map-worlds.js";

self.onmessage = ({ data: { id, biome, plan, spots } }) => {
  const terrain = terrainFor(biome, plan, spots);
  for (const shrink of [SKETCH, 1]) {
    const pixels = groundPixels(terrain, shrink);
    self.postMessage({ id, shrink, pixels }, [pixels.buffer]);
  }
};
