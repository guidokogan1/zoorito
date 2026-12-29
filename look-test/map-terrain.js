import * as THREE from "three";
import { ISLAND_RADIUS, ISLAND_DEPTH, LANDMARK_SPOT, PEN_RADIUS, PEN_SPOTS, segmentDistance } from "./island-layout.js";

const GROUND = 0.55;
const REACH = { x: 14, z: 24 };
const PAINT = { width: 392, height: 672 };
const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));
const ease = (from, to, v) => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};
const ripple = (x, z) => Math.sin(x * 1.1 + z * 0.7) * 0.5 + Math.sin(x * 2.3 - z * 1.9 + 1.7) * 0.3 + Math.sin(z * 3.1 + x * 0.6 + 4.2) * 0.2;
const color = (hex) => new THREE.Color(hex).convertLinearToSRGB().toArray();
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const layered = (base, ...layers) => layers.reduce((under, [tone, share]) => blend(under, tone, share), base);

function fromPens(x, z) {
  let near = Infinity;
  PEN_SPOTS.forEach(([px, pz], i) => {
    near = Math.min(near, Math.hypot(px - x, pz - z) - PEN_RADIUS);
    if (i) near = Math.min(near, segmentDistance(x, z, PEN_SPOTS[i - 1], [px, pz]) - 0.5);
  });
  return Math.min(near, Math.hypot(LANDMARK_SPOT[0] - x, LANDMARK_SPOT[1] - z) - 1.9);
}

function archipelago(spots) {
  const [sea, shallow, foam, wet, sand, grass] = ["#1f7fa6", "#58c3c9", "#eafaf6", "#dcc48c", "#f3e0ae", "#8fbf63"].map(color);
  const lands = [...PEN_SPOTS.map(([x, z]) => [x, z, 3.4]), [...LANDMARK_SPOT, 2.5], ...spots.map(([x, z]) => [x, z, 1.45])];
  const shore = (x, z) => Math.min(...lands.map(([lx, lz, r]) => Math.hypot(lx - x, lz - z) - r)) + ripple(x, z) * 0.3;
  return {
    rim: (a) => 1 + 0.045 * Math.sin(a * 3 + 0.6) + 0.03 * Math.sin(a * 5 + 2),
    height: (x, z) => -0.42 * ease(-0.12, 0.7, shore(x, z)),
    wet: (x, z) => shore(x, z) > 0.1,
    tint(x, z) {
      const off = shore(x, z);
      if (off > 0) {
        const lines = ease(0.86, 0.95, Math.sin(off * 5.2 + ripple(x * 0.7, z * 0.7) * 1.5)) * ease(2.4, 0.6, off) * 0.35;
        return layered(shallow, [sea, ease(0.2, 2.6, off)], [foam, Math.max(lines, ease(0.22, 0.12, off))]);
      }
      return layered(sand, [wet, ease(-0.25, -0.05, off)], [grass, ease(-0.75, -0.95, off + ripple(x * 2, z * 2) * 0.12)]);
    },
  };
}

function riverside() {
  const course = new THREE.CatmullRomCurve3(
    [[-26, 2], [-15, 6.6], [-9.5, 6.8], [-6, 5.8], [-3, 4.7], [0, 2.7], [3.6, 0.5], [7.4, -0.3], [11, 1.6], [16, 1.2], [26, 4]].map(([x, z]) => new THREE.Vector3(x, 0, z)),
  ).getSpacedPoints(150);
  const bank = (x, z) => {
    let near = Infinity;
    for (const p of course) near = Math.min(near, Math.hypot(p.x - x, p.z - z));
    return near - 1.05 + ripple(x * 0.8, z * 0.8) * 0.16;
  };
  const [deep, water, foam, mud, sand, grass, lush] = ["#2f86b0", "#5cb8d2", "#e9f8f8", "#a98f5f", "#d8c48c", "#7cc07a", "#68b06c"].map(color);
  return {
    rim: (a) => 1 - 0.1 * Math.exp(-((a - 0.6) ** 2) / 0.2) - 0.09 * Math.exp(-((a - 2.62) ** 2) / 0.05) + 0.035 * Math.sin(a * 4 + 1),
    height: (x, z) => -0.36 * ease(0.25, -0.3, bank(x, z)),
    wet: (x, z) => bank(x, z) < 0.05,
    clear: (x, z) => bank(x, z) > 0.6,
    tint(x, z) {
      const off = bank(x, z);
      if (off < 0) {
        const flow = ease(0.8, 0.95, Math.sin(off * 9 + ripple(x * 0.5, z * 0.5) * 2)) * 0.4;
        return layered(water, [deep, ease(-0.2, -0.95, off)], [foam, Math.max(flow, ease(-0.14, -0.05, off) * 0.9)]);
      }
      return layered(grass, [lush, ease(0.1, 0.5, ripple(x * 0.6 + 3, z * 0.6)) * 0.6], [sand, ease(0.5, 0.3, off)], [mud, ease(0.12, 0.02, off)]);
    },
  };
}

function highlands() {
  const peaks = [[-8.2, -5.6, 4.6, 3.4], [-6.3, -10.6, 4.1, 3.5], [3.6, -13.1, 3.4, 3.3], [8, -8.6, 3.9, 3.4], [9.4, 0.4, 2.5, 2.7], [-10, 0.4, 2.4, 2.4], [-13, -14, 6, 5], [13, -15, 6.5, 5], [0.5, -20, 7, 6], [-14, 9, 3, 4], [14, 6, 3.6, 4]];
  const rise = (x, z) => {
    let top = 0;
    for (const [px, pz, h, r] of peaks) top = Math.max(top, h * clamp(1 - Math.hypot(px - x, pz - z) / r) ** 1.15);
    return top;
  };
  const lift = (x, z) => rise(x + ripple(x, z) * 0.35, z + ripple(z, x) * 0.35) * ease(0.15, 1.7, fromPens(x, z));
  const [snow, rock, dark, moss, grass, meadow] = ["#f7fafc", "#9a9fa8", "#7c818c", "#7f9a5a", "#8fb36a", "#a3c479"].map(color);
  return {
    faceted: true,
    rim: (a) => 1 + 0.05 * Math.sin(a * 3 + 2.4) + 0.04 * Math.sin(a * 7) + 0.03 * Math.sin(a * 11 + 1),
    height: lift,
    wet: () => false,
    clear: (x, z) => rise(x, z) < 0.3,
    tint(x, z) {
      const up = lift(x, z) + ripple(x * 1.7, z * 1.7) * 0.22;
      return layered(grass, [meadow, ease(0.1, 0.5, ripple(x * 0.5, z * 0.5)) * 0.7], [moss, ease(0.15, 0.4, up)], [rock, ease(0.45, 0.7, up)], [dark, ease(0.3, 0.6, ripple(x * 2.2, z * 0.9)) * ease(0.6, 0.9, up) * 0.6], [snow, ease(1.85, 2.05, up)]);
    },
  };
}

const TERRAIN = { islas: archipelago, rio: riverside, montana: highlands };
const DECOR_CLEAR = { rio: riverside, montana: highlands };

export const hasTerrain = (biome) => biome in TERRAIN;
export const decorClearance = (biome) => DECOR_CLEAR[biome]?.().clear;
export const terrainFor = (biome, spots) => TERRAIN[biome]?.(spots);

function paintGround(terrain) {
  const { width, height } = PAINT;
  const pixels = new Uint8Array(width * height * 4);
  for (let row = 0, at = 0; row < height; row++)
    for (let col = 0; col < width; col++, at += 4) {
      const tone = terrain.tint(((col + 0.5) / width - 0.5) * 2 * REACH.x, ((row + 0.5) / height - 0.5) * 2 * REACH.z);
      for (let i = 0; i < 3; i++) pixels[at + i] = tone[i] * 255;
      pixels[at + 3] = 255;
    }
  const map = new THREE.DataTexture(pixels, width, height);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return new THREE.MeshLambertMaterial({ map, flatShading: !!terrain.faceted });
}

function sheet(points, faces) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points.flat(), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(points.flatMap(([x, , z]) => [x / REACH.x / 2 + 0.5, z / REACH.z / 2 + 0.5]), 2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

const quad = (faces, a, b, c, d) => faces.push(a, b, c, b, d, c);

function islandTop({ rim, height }) {
  const rings = 30;
  const around = 100;
  const points = [];
  const faces = [];
  const edge = (k) => {
    const a = (k / around) * Math.PI * 2;
    return [Math.cos(a) * ISLAND_RADIUS * rim(a), Math.sin(a) * ISLAND_DEPTH * rim(a)];
  };
  for (let ring = 0; ring <= rings; ring++)
    for (let k = 0; k < around; k++) {
      const [x, z] = edge(k).map((v) => (v * ring) / rings);
      points.push([x, GROUND + height(x, z), z]);
    }
  for (let k = 0; k < around; k++) {
    const [x, z] = edge(k);
    points.push([x, GROUND + height(x, z), z]);
  }
  for (let k = 0; k < around; k++) {
    const [x, z] = edge(k);
    points.push([x, -GROUND, z]);
  }
  for (let ring = 0; ring < rings + 2; ring++) {
    if (ring === rings) continue;
    for (let k = 0; k < around; k++) {
      const next = (k + 1) % around;
      quad(faces, ring * around + k, ring * around + next, (ring + 1) * around + k, (ring + 1) * around + next);
    }
  }
  return sheet(points, faces);
}

function openField({ height }, halfWidth, halfDepth) {
  const columns = 58;
  const rows = 98;
  const points = [];
  const faces = [];
  const along = (i, count, inner, outer) => (i === 0 ? -outer : i === count ? outer : ((i - 1) / (count - 2) - 0.5) * 2 * inner);
  for (let row = 0; row <= rows; row++)
    for (let col = 0; col <= columns; col++) {
      const x = along(col, columns, REACH.x, halfWidth);
      const z = along(row, rows, REACH.z, halfDepth);
      points.push([x, height(x, z), z]);
    }
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < columns; col++) {
      const at = row * (columns + 1) + col;
      quad(faces, at, at + 1, at + columns + 1, at + columns + 2);
    }
  return sheet(points, faces);
}

export function reshape(geometry, rim) {
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const [x, z] = [position.getX(i), position.getZ(i)];
    const grow = x || z ? rim((Math.atan2(z, x) + Math.PI * 2) % (Math.PI * 2)) : 1;
    position.setXYZ(i, x * grow, position.getY(i), z * grow);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function sculpt(terrain, halfWidth, halfDepth) {
  const material = paintGround(terrain);
  return { material, top: islandTop(terrain), field: openField(terrain, halfWidth, halfDepth) };
}
