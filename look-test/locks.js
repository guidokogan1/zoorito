import * as THREE from "three";

const SIZE = 512;
const COUNT = 420;
let made;

const luck = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const wrap = (n) => ((n % SIZE) + SIZE) % SIZE;

function comb() {
  const height = new Float32Array(SIZE * SIZE);
  const tint = new Float32Array(SIZE * SIZE).fill(0.5);
  const r = luck(4711);
  for (let i = 0; i < COUNT; i++) {
    const [x0, y0, long, wide] = [r() * SIZE, r() * SIZE, 78 + r() * 80, 11 + r() * 12];
    const [bend, sway, shade, phase, lift] = [(r() - 0.5) * 34, r() * 6.3, r(), r() * 6.3, 0.75 + r() * 0.25];
    for (let v = 0; v < long; v++) {
      const t = v / long;
      const half = wide * (t < 0.45 ? 0.62 + 0.84 * t : 1 - ((t - 0.45) / 0.55) ** 1.9);
      const middle = x0 + bend * t * t + Math.sin(t * 4 + sway) * 3.5;
      for (let u = -Math.ceil(half); u <= half; u++) {
        const k = u / Math.max(0.6, half);
        if (Math.abs(k) >= 1) continue;
        const strand = 0.5 + 0.5 * Math.sin(k * 8.5 + phase + t * 2.5);
        const h = lift * (0.12 + 0.66 * t) * Math.sqrt(1 - k * k) + 0.1 * strand * (1 - k * k) + 0.06 * t;
        const at = wrap(Math.round(y0 + v)) * SIZE + wrap(Math.round(middle + u));
        if (h <= height[at]) continue;
        height[at] = h;
        tint[at] = 0.3 + 0.32 * shade + 0.22 * t + 0.16 * strand;
      }
    }
  }
  return { height, tint };
}

function soften(source) {
  const out = new Float32Array(source.length);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      let sum = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) sum += source[wrap(y + j) * SIZE + wrap(x + i)] * (2 - Math.abs(i)) * (2 - Math.abs(j));
      out[y * SIZE + x] = sum / 16;
    }
  return out;
}

export function lockMap() {
  if (made) return made;
  const { height, tint } = comb();
  const h = soften(soften(height));
  const shade = soften(tint);
  const data = new Uint8Array(SIZE * SIZE * 4);
  const byte = (n) => Math.max(0, Math.min(255, Math.round(n * 255)));
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const at = y * SIZE + x;
      const dx = h[y * SIZE + wrap(x + 1)] - h[y * SIZE + wrap(x - 1)];
      const dy = h[wrap(y + 1) * SIZE + x] - h[wrap(y - 1) * SIZE + x];
      data.set([byte(0.5 - dx * 2.6), byte(0.5 - dy * 2.6), byte(shade[at] * (0.45 + 0.75 * h[at])), 255], at * 4);
    }
  made = new THREE.DataTexture(data, SIZE, SIZE);
  made.wrapS = made.wrapT = THREE.RepeatWrapping;
  made.magFilter = THREE.LinearFilter;
  made.minFilter = THREE.LinearMipmapLinearFilter;
  made.generateMipmaps = true;
  made.anisotropy = 4;
  made.needsUpdate = true;
  return made;
}
