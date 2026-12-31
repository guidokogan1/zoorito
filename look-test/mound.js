import * as THREE from "three";
import { mottled } from "./ground.js";
import { stepsAt } from "./mound-shape.js";
import { snowy } from "./snow.js";

const FINE = 8;
const COARSE = 5;
const MANY = 60;
const RISE_S = 0.32;
const HIDDEN = 0.015;
const STEEP = [0.42, 0.72];
const TURF = 0.83;
const SAND_ROCK = ["#c9a37a", "#ab875f"].map((tone) => new THREE.Color(tone));
const GREY_ROCK = ["#b0a898", "#8b8477"].map((tone) => new THREE.Color(tone));

const jitter = (x, z, salt) => {
  const n = Math.sin(x * 127.1 + z * 311.7 + salt * 74.7) * 43758.5453;
  return n - Math.floor(n) - 0.5;
};

export function createMounds(scene, { tile, rise }) {
  const material = snowy(mottled(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0.8), 0.6);
  const mounds = new Map();
  const scale = tile / 2;
  const tone = new THREE.Color();
  const stone = new THREE.Color();

  const primer = new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, -9, 0, 0.1, -9, 0, 0, -9, 0.1], 3)).setAttribute("color", new THREE.Float32BufferAttribute(new Array(9).fill(1), 3)), material);
  primer.geometry.computeVertexNormals();
  primer.castShadow = primer.receiveShadow = true;
  scene.add(primer);

  const settle = ({ mesh, from, to }, share) => {
    const { position } = mesh.geometry.attributes;
    for (let i = 0; i < to.length; i++) position.setY(i, from[i] + (to[i] - from[i]) * share);
    position.needsUpdate = true;
  };

  const drop = (id) => {
    const { mesh } = mounds.get(id);
    scene.remove(mesh);
    mesh.geometry.dispose();
    mounds.delete(id);
  };

  const shape = (pen, before, { at, floor, tint, sandy, still }) => {
    const { cells, heightAt } = pen;
    const region = new Map();
    for (const [c, r] of cells) {
      if (!heightAt(c, r) && !before?.raised.has(c + "," + r)) continue;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (pen.inside(c + a, r + b)) region.set(c + a + "," + (r + b), [c + a, r + b]);
    }
    const fine = region.size > MANY ? COARSE : FINE;
    const steps = new Map();
    const spot = (i, j) => [(i * 2) / fine - 1, (j * 2) / fine - 1];
    const stepsOf = (i, j) => {
      const id = i + "," + j;
      if (!steps.has(id)) steps.set(id, stepsAt(...spot(i, j), pen));
      return steps.get(id);
    };
    const index = new Map();
    const [position, color, from, to, faces, low] = [[], [], [], [], [], []];
    const corner = (c, r, i, j) => {
      const [gi, gj] = [c * fine + i, r * fine + j];
      const id = gi + "," + gj;
      if (index.has(id)) return index.get(id);
      const [px, pz] = spot(gi, gj);
      const now = stepsOf(gi, gj);
      const old = before ? stepsAt(px, pz, before.shape) : 0;
      const slope = (Math.hypot(stepsOf(gi + 1, gj) - stepsOf(gi - 1, gj), stepsOf(gi, gj + 1) - stepsOf(gi, gj - 1)) * fine) / 4;
      const steep = Math.min(1, slope / 1.7);
      const rough = now > HIDDEN ? steep * 0.22 : 0;
      const [x0, z0] = at(c, r);
      const base = floor(c, r);
      const high = (amount, bump) => (amount < HIDDEN ? base - 0.07 : base + amount * rise + bump);
      position.push(x0 + (px - c * 2) * scale + jitter(px, pz, 1) * rough, 0, z0 + (pz - r * 2) * scale + jitter(px, pz, 2) * rough);
      from.push(high(old, 0));
      to.push(high(now, jitter(px, pz, 3) * rough * 1.4));
      const [light, dark] = sandy(c, r) ? SAND_ROCK : GREY_ROCK;
      stone.copy(light).lerp(dark, jitter(px, pz, 5) + 0.5);
      tone.set(tint(c, r)).multiplyScalar(TURF + jitter(px, pz, 4) * 0.05).lerp(stone, THREE.MathUtils.smoothstep(steep + jitter(px, pz, 6) * 0.2, ...STEEP));
      color.push(tone.r, tone.g, tone.b);
      low.push(now < HIDDEN && old < HIDDEN);
      index.set(id, low.length - 1);
      return low.length - 1;
    };
    for (const [c, r] of region.values())
      for (let i = 0; i < fine; i++)
        for (let j = 0; j < fine; j++) {
          const quad = [corner(c, r, i, j), corner(c, r, i + 1, j), corner(c, r, i, j + 1), corner(c, r, i + 1, j + 1)];
          if (quad.every((n) => low[n])) continue;
          const [a, b, d, e] = quad;
          faces.push(...((i + j) % 2 ? [a, d, b, b, d, e] : [a, d, e, a, e, b]));
        }
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.geometry.setIndex(faces);
    mesh.geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
    mesh.geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
    const moves = !still && from.some((y, i) => Math.abs(y - to[i]) > 0.3);
    const mound = { mesh, from, to, t: moves ? 0 : 1 };
    settle(mound, 1);
    mesh.geometry.computeVertexNormals();
    mesh.geometry.computeBoundingSphere();
    if (moves) settle(mound, 0);
    scene.add(mesh);
    return mound;
  };

  const frozen = ({ cells, heightAt, isShelf }) => {
    const heights = new Map();
    const shelves = new Set();
    for (const [c, r] of cells) {
      heights.set(c + "," + r, heightAt(c, r));
      if (isShelf(c, r)) shelves.add(c + "," + r);
    }
    return {
      raised: new Set([...heights].filter(([, height]) => height).map(([k]) => k)),
      shape: { heightAt: (c, r) => heights.get(c + "," + r) ?? null, isShelf: (c, r) => shelves.has(c + "," + r) },
    };
  };

  return {
    rebuild(pens, look) {
      for (const id of [...mounds.keys()]) if (!pens.some((pen) => pen.id === id)) drop(id);
      for (const pen of pens) {
        const was = mounds.get(pen.id);
        const signature = [look.at(0, 0), ...pen.cells.map(([c, r]) => [c, r, pen.heightAt(c, r), +pen.isShelf(c, r), look.tint(c, r), look.sandy(c, r)])].join();
        if (was?.signature === signature) continue;
        const next = frozen(pen);
        if (was) drop(pen.id);
        if (!next.raised.size && !was?.frozen.raised.size) continue;
        mounds.set(pen.id, { ...shape(pen, was?.frozen, look), signature, frozen: next });
      }
    },
    clear() {
      for (const id of [...mounds.keys()]) drop(id);
    },
    step(dt) {
      for (const mound of mounds.values()) {
        if (mound.t === 1) continue;
        mound.t = Math.min(1, mound.t + dt / RISE_S);
        settle(mound, 1 - (1 - mound.t) ** 3);
      }
    },
  };
}
