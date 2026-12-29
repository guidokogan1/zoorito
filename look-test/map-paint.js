import { color } from "./map-ground.js";

export const REACH = { x: 14, z: 24 };
export const PAINT = { width: 392, height: 672 };
export const SKETCH = 4;
export const SWATCH = 24;

export function groundPixels(terrain, shrink, budget = Infinity, job = {}) {
  const width = PAINT.width / shrink;
  const height = PAINT.height / shrink;
  job.pixels ||= new Uint8Array(width * height * 4);
  job.row ||= 0;
  const start = performance.now();
  while (job.row < height && performance.now() - start < budget) {
    const z = ((job.row + 0.5) / height - 0.5) * 2 * REACH.z;
    for (let col = 0, at = job.row * width * 4; col < width; col++, at += 4) {
      const tone = terrain.tint(((col + 0.5) / width - 0.5) * 2 * REACH.x, z);
      for (let i = 0; i < 3; i++) job.pixels[at + i] = tone[i] * 255;
      job.pixels[at + 3] = 255;
    }
    job.row++;
  }
  if (job.row < height) return null;
  const pixels = shrink > 1 ? softened(job.pixels, width, height) : job.pixels;
  if (terrain.skirt) {
    const wall = color(terrain.skirt);
    for (let row = 0; row < SWATCH / shrink; row++)
      for (let col = 0; col < SWATCH / shrink; col++) for (let i = 0; i < 3; i++) pixels[(row * width + col) * 4 + i] = wall[i] * 255;
  }
  return pixels;
}

function softened(pixels, width, height) {
  const blur = (source, step, along, across, stride) => {
    const soft = new Uint8Array(source.length);
    for (let line = 0; line < across; line++)
      for (let n = 0; n < along; n++)
        for (let i = 0; i < 4; i++) {
          let sum = 0;
          for (let k = -2; k <= 2; k++) sum += source[(line * stride + Math.min(along - 1, Math.max(0, n + k)) * step) * 4 + i] * (3 - Math.abs(k));
          soft[(line * stride + n * step) * 4 + i] = sum / 9;
        }
    return soft;
  };
  return blur(blur(pixels, 1, width, height, width), width, height, width, 1);
}
