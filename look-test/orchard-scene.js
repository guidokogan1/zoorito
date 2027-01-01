import * as THREE from "three";
import { rng } from "./rng.js";
import { breeze } from "./nature.js";

const EACH = [[-0.25, -0.27], [0.25, -0.27], [-0.25, 0.03], [0.25, 0.03], [-0.25, 0.33], [0.25, 0.33]];
const ROWS = [-0.27, 0.03, 0.33];
const SOIL = ["#7a5232", "#8a5f3a"];
const GREENS = ["#ffffff", "#e9ffd8", "#f6ffe0"];
const GONE = 0.001;
const UP = 0.1;
const GROWS_IN = 3;
const SNACK = 0.35;
const LEAVES = [[7, 0.3, 0.42, "#5f9e3c"], [6, 0.21, 0.72, "#83c04d"], [5, 0.12, 1.05, "#b5df74"]];

const merged = (parts) => {
  const [position, normal, color] = [[], [], []];
  for (const { form, tone } of parts) {
    const flat = form.index ? form.toNonIndexed() : form;
    const paint = new THREE.Color(tone);
    position.push(...flat.attributes.position.array);
    normal.push(...flat.attributes.normal.array);
    for (let i = 0; i < flat.attributes.position.count; i++) color.push(paint.r, paint.g, paint.b);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  return geometry;
};

const lettuce = () => {
  const parts = [{ form: new THREE.SphereGeometry(0.17, 12, 8).scale(1, 0.85, 1).translate(0, 0.17, 0), tone: "#cdeb8f" }];
  LEAVES.forEach(([count, out, rise, tone], ring) => {
    for (let i = 0; i < count; i++) {
      const turn = (i / count) * Math.PI * 2 + ring * 0.4;
      const leaf = new THREE.SphereGeometry(0.2, 10, 6).scale(0.95, 0.2, 1.1).rotateX(-rise).translate(0, 0.1 + ring * 0.06, out).rotateY(turn);
      parts.push({ form: leaf, tone });
    }
  });
  return merged(parts);
};

export function createOrchard() {
  const group = new THREE.Group();
  const pose = new THREE.Object3D();
  const shade = new THREE.Color();
  let crop = null;
  let plants = [];

  const settle = (plant, i) => {
    pose.position.set(plant.x, UP + 0.05, plant.z);
    pose.rotation.set(0, plant.turn, 0);
    pose.scale.setScalar(Math.max(GONE, plant.size * plant.grown));
    pose.updateMatrix();
    crop.setMatrixAt(i, pose.matrix);
    crop.instanceMatrix.needsUpdate = true;
  };

  return {
    group,
    build(cells, { at, tile }) {
      for (const mesh of group.children) mesh.geometry.dispose();
      group.clear();
      crop = null;
      plants = [];
      if (!cells.length) return;
      const ridges = cells.flatMap(([c, r]) => ROWS.map((z) => ({ c, r, z })));
      const soil = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.2, tile * 0.98 - 0.4, 4, 10).rotateZ(Math.PI / 2).scale(1, 0.62, 1.25), new THREE.MeshLambertMaterial(), ridges.length);
      ridges.forEach(({ c, r, z }, i) => {
        const [x, mid] = at(c, r);
        pose.position.set(x, 0.05, mid + z * tile);
        pose.rotation.set(0, 0, 0);
        pose.scale.setScalar(1);
        pose.updateMatrix();
        soil.setMatrixAt(i, pose.matrix);
        soil.setColorAt(i, shade.set(SOIL[(c + r) % 2]));
      });
      soil.receiveShadow = true;
      plants = cells.flatMap(([c, r]) => {
        const random = rng((c + 11) * 2749 + (r + 5) * 1597);
        const [x, z] = at(c, r);
        return EACH.map(([a, b]) => ({ cell: c + "," + r, x: x + a * tile + (random() - 0.5) * 0.08, z: z + b * tile + (random() - 0.5) * 0.06, turn: random() * 6.28, size: 0.72 + random() * 0.24, grown: 1, wants: 1 }));
      });
      crop = new THREE.InstancedMesh(lettuce(), breeze(new THREE.MeshLambertMaterial({ vertexColors: true })), plants.length);
      plants.forEach((plant, i) => {
        settle(plant, i);
        crop.setColorAt(i, shade.set(GREENS[i % 3]));
      });
      crop.castShadow = crop.receiveShadow = true;
      for (const mesh of [soil, crop]) mesh.frustumCulled = false;
      group.add(soil, crop);
    },
    show(cell, eaten) {
      for (const plant of plants) if (plant.cell === cell) plant.wants = eaten ? 0 : 1;
    },
    tick(dt) {
      plants.forEach((plant, i) => {
        if (plant.grown === plant.wants) return;
        const way = plant.wants ? dt / GROWS_IN : -dt / (SNACK * 4);
        plant.grown = Math.min(1, Math.max(0, plant.grown + way));
        settle(plant, i);
      });
    },
  };
}
