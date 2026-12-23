import * as THREE from "three";
import { LANDMARK_SPOT } from "./island-layout.js";


const tone = (color) => new THREE.MeshLambertMaterial({ color, flatShading: true });

function mesh(geometry, material, x = 0, y = 0, z = 0) {
  const part = new THREE.Mesh(geometry, material);
  part.position.set(x, y, z);
  return part;
}

function dock() {
  const group = new THREE.Group();
  const pond = mesh(new THREE.CylinderGeometry(2.05, 2.15, 0.08, 9), tone("#6aa9b8"), 0.2, 0.04, 0);
  pond.rotation.y = 0.3;
  group.add(pond);
  const plank = tone("#b8864f");
  const post = tone("#7a5232");
  for (let i = 0; i < 6; i++) group.add(mesh(new THREE.BoxGeometry(0.3, 0.07, 0.95), plank, -2.4 + i * 0.36, 0.26, 0.15));
  for (const [x, z] of [[-2.2, -0.3], [-2.2, 0.6], [-0.7, -0.3], [-0.7, 0.6]]) group.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.62, 6), post, x, 0.2, z));
  const reed = tone("#6b8f3a");
  for (const [x, z, h] of [[1.7, -1.1, 0.8], [1.9, -0.8, 0.6], [1.5, 1.4, 0.9], [-0.6, -1.7, 0.7], [-0.3, -1.85, 0.55]]) group.add(mesh(new THREE.CylinderGeometry(0.035, 0.05, h, 5), reed, x, h / 2, z));
  const boat = new THREE.Group();
  boat.add(mesh(new THREE.BoxGeometry(1.1, 0.22, 0.48), tone("#c4553d"), 0, 0.12, 0));
  boat.add(mesh(new THREE.BoxGeometry(0.9, 0.06, 0.34), tone("#8a5a36"), 0, 0.22, 0));
  boat.add(mesh(new THREE.BoxGeometry(0.12, 0.08, 0.46), tone("#efe2c4"), 0.1, 0.26, 0));
  boat.position.set(0.55, 0.02, 0.95);
  boat.rotation.y = -0.5;
  group.add(boat);
  group.userData.tick = (t) => {
    boat.position.y = 0.02 + Math.sin(t * 1.6) * 0.035;
    boat.rotation.z = Math.sin(t * 1.3) * 0.05;
  };
  return group;
}

function igloo() {
  const group = new THREE.Group();
  const snow = tone("#f4f8fa");
  const seam = tone("#d5e2ea");
  const radius = 1.35;
  group.add(mesh(new THREE.SphereGeometry(radius, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), snow));
  for (const h of [0.42, 0.84, 1.14]) {
    const ring = mesh(new THREE.TorusGeometry(Math.sqrt(radius * radius - h * h) + 0.005, 0.03, 4, 28), seam, 0, h, 0);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
  }
  const arch = (radius, length) => new THREE.CylinderGeometry(radius, radius, length, 10, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2);
  group.add(mesh(arch(0.58, 1.0), snow, 0, 0, 1.3));
  group.add(mesh(arch(0.42, 0.04), tone("#33434f"), 0, 0, 1.81));
  for (const [x, z, s] of [[1.7, 0.9, 0.38], [-1.6, 1.2, 0.3], [1.4, -1.4, 0.45]]) {
    const pile = mesh(new THREE.IcosahedronGeometry(s, 0), snow, x, s * 0.25, z);
    pile.scale.y = 0.55;
    group.add(pile);
  }
  group.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 9), tone("#4f8fb0"), -1.55, 0.03, -0.9));
  group.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 4), tone("#7a5232"), -1.3, 0.4, -0.75));
  return group;
}

function walkway() {
  const group = new THREE.Group();
  const trunk = tone("#7a5232");
  const leaves = tone("#3f8f3e");
  const deck = tone("#b8864f");
  const rope = tone("#c9a86a");
  const ends = [-1.65, 1.65];
  const floor = 1.7;
  ends.forEach((x, i) => {
    group.add(mesh(new THREE.CylinderGeometry(0.2, 0.28, 3.0, 7), trunk, x, 1.5, 0));
    group.add(mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 8), deck, x, floor, 0));
    const crown = mesh(new THREE.IcosahedronGeometry(0.95 - i * 0.12, 0), leaves, x, 3.15 - i * 0.2, 0);
    crown.rotation.y = i;
    group.add(crown);
  });
  const sag = (t) => floor - 0.32 * Math.sin(Math.PI * t);
  const span = ends[1] - ends[0] - 1.1;
  for (let k = 0; k <= 8; k++) {
    const t = k / 8;
    const board = mesh(new THREE.BoxGeometry(0.16, 0.05, 0.62), deck, ends[0] + 0.55 + span * t, sag(t), 0);
    board.rotation.z = -0.32 * Math.PI * Math.cos(Math.PI * t) / span * 0.9;
    group.add(board);
  }
  for (const z of [-0.3, 0.3]) {
    const points = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      points.push(new THREE.Vector3(ends[0] + 0.55 + span * t, sag(t) * 0.88 + 0.58, z));
    }
    group.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 16, 0.025, 4), rope));
  }
  group.add(mesh(new THREE.IcosahedronGeometry(0.45, 0), leaves, 0.2, 0.3, 1.1));
  group.add(mesh(new THREE.IcosahedronGeometry(0.35, 0), leaves, -0.5, 0.25, -1.2));
  return group;
}

function train() {
  const group = new THREE.Group();
  const loop = 1.75;
  const rail = tone("#8a8f96");
  for (const r of [loop - 0.13, loop + 0.13]) {
    const ring = mesh(new THREE.TorusGeometry(r, 0.035, 4, 40), rail, 0, 0.08, 0);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
  }
  const sleeper = tone("#7a5232");
  for (let k = 0; k < 22; k++) {
    const a = (k / 22) * Math.PI * 2;
    const tie = mesh(new THREE.BoxGeometry(0.42, 0.05, 0.1), sleeper, Math.cos(a) * loop, 0.03, Math.sin(a) * loop);
    tie.rotation.y = -a;
    group.add(tie);
  }
  group.add(mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.12, 8), tone("#e9d9a8"), 0, 0.06, 0));
  group.add(mesh(new THREE.ConeGeometry(0.42, 0.5, 8), tone("#d9463a"), 0, 0.85, 0));
  group.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 5), tone("#efe2c4"), 0, 0.35, 0));
  const pivot = new THREE.Group();
  const wheel = tone("#2f3a44");
  const car = (body, length, angle, tall) => {
    const holder = new THREE.Group();
    holder.add(mesh(new THREE.BoxGeometry(0.38, 0.24, length), body, 0, 0.27, 0));
    for (const dz of [-length / 3, length / 3])
      for (const dx of [-0.17, 0.17]) {
        const w = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 8), wheel, dx, 0.13, dz);
        w.rotation.z = Math.PI / 2;
        holder.add(w);
      }
    if (tall) tall(holder);
    holder.position.set(Math.cos(angle) * loop, 0, Math.sin(angle) * loop);
    holder.rotation.y = -angle;
    pivot.add(holder);
  };
  car(tone("#d9463a"), 0.62, 0, (h) => {
    h.add(mesh(new THREE.BoxGeometry(0.4, 0.26, 0.22), tone("#2f3a44"), 0, 0.5, 0.2));
    h.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.22, 6), tone("#2f3a44"), 0, 0.5, -0.18));
  });
  car(tone("#f2b632"), 0.5, -0.42);
  car(tone("#3f86c8"), 0.5, -0.8);
  group.add(pivot);
  group.userData.tick = (t) => {
    pivot.rotation.y = -t * 0.45;
  };
  return group;
}

const TURN = { jungla: 0.75, pantano: -0.4 };

const LANDMARKS = { pantano: dock, polo: igloo, jungla: walkway, granzoo: train };

export function landmarkFor(biome) {
  const make = LANDMARKS[biome];
  if (!make) return null;
  const group = make();
  group.position.set(LANDMARK_SPOT[0], 0.55, LANDMARK_SPOT[1]);
  group.rotation.y = TURN[biome] || 0;
  return group;
}

export const hasLandmark = (biome) => biome in LANDMARKS;
