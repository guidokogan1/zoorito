import * as THREE from "three";
import { ISLAND_RADIUS, ISLAND_DEPTH } from "./island-layout.js";
import { TAU } from "./map-ground.js";
import { WORLDS } from "./map-worlds.js";

const GROUND = 0.55;
const REACH = { x: 14, z: 24 };
const PAINT = { width: 392, height: 672 };
const SKETCH = 4;
const SWATCH = 24;

export const terrainFor = (biome, plan, spots = []) => (WORLDS[biome] || WORLDS.pradera)(plan, spots);

function paintedGround(terrain, shrink, budget, job = {}) {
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
  if (job.row === height && terrain.skirt) {
    const wall = new THREE.Color(terrain.skirt).convertLinearToSRGB().toArray();
    for (let row = 0; row < SWATCH / shrink; row++)
      for (let col = 0; col < SWATCH / shrink; col++) for (let i = 0; i < 3; i++) job.pixels[(row * width + col) * 4 + i] = wall[i] * 255;
  }
  return job.row < height ? null : groundTexture(job.pixels, width, height);
}

function groundTexture(pixels, width, height) {
  const map = new THREE.DataTexture(pixels, width, height);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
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

function islandTop({ rim, height, skirt }) {
  const rings = 30;
  const around = 100;
  const points = [];
  const faces = [];
  const edge = (k) => {
    const a = (k / around) * TAU;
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
  const top = sheet(points, faces);
  if (skirt) {
    const { uv } = top.attributes;
    const swatch = SWATCH / 2;
    for (let i = (rings + 1) * around; i < uv.count; i++) uv.setXY(i, swatch / PAINT.width, swatch / PAINT.height);
  }
  return top;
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
      quad(faces, at, at + columns + 1, at + 1, at + columns + 2);
    }
  return sheet(points, faces);
}

export function reshape(geometry, rim) {
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const [x, z] = [position.getX(i), position.getZ(i)];
    const grow = x || z ? rim((Math.atan2(z, x) + TAU) % (TAU)) : 1;
    position.setXYZ(i, x * grow, position.getY(i), z * grow);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function createLand(terrain, tone, halfWidth, halfDepth) {
  const plain = [...new THREE.Color(tone).convertLinearToSRGB().toArray(), 1].map((v) => v * 255);
  const material = new THREE.MeshLambertMaterial({ map: groundTexture(new Uint8Array(plain), 1, 1), flatShading: !!terrain.faceted });
  const land = { material, top: new THREE.Mesh(new THREE.BufferGeometry(), material), field: new THREE.Mesh(new THREE.BufferGeometry(), material), raised: false, sketched: false, painted: false };
  const wear = (map) => {
    material.map.dispose();
    material.map = map;
  };
  land.raise = () => {
    land.top.geometry = islandTop(terrain);
    land.field.geometry = openField(terrain, halfWidth, halfDepth);
    land.raised = true;
  };
  land.sketch = () => {
    wear(paintedGround(terrain, SKETCH, Infinity));
    land.sketched = true;
  };
  let job = {};
  land.forget = () => {
    if (!land.sketched) return;
    wear(groundTexture(new Uint8Array(plain), 1, 1));
    job = {};
    land.sketched = land.painted = false;
  };
  land.paint = (budget) => {
    const map = paintedGround(terrain, 1, budget, job);
    if (!map) return;
    wear(map);
    job = {};
    land.painted = true;
  };
  return land;
}
