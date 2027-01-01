import * as THREE from "three";

const BEADS = 12;
const TALL = 3.4;
const PACE = 0.32;

export const arcPoint = ([x, z], [a, b], t) => [x + (a - x) * t, 1.4 * (1 - t) + 0.9 * t + Math.sin(Math.PI * t) * TALL * 0.55, z + (b - z) * t];

export function createFeedArc() {
  const mesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.3, 12, 8),
    new THREE.MeshStandardMaterial({ color: "#ff9f1c", emissive: "#a84a00", emissiveIntensity: 0.45, roughness: 0.6 }),
    BEADS,
  );
  mesh.frustumCulled = false;
  mesh.visible = false;
  const matrix = new THREE.Matrix4();
  let time = 0;
  return {
    group: mesh,
    frame(dt, from, to, still = false) {
      mesh.visible = !!(from && to);
      if (!mesh.visible) return;
      if (!still) time += dt;
      for (let i = 0; i < BEADS; i++) {
        const t = (i / BEADS + time * PACE) % 1;
        const size = Math.min(1, t * 6, (1 - t) * 6);
        matrix.makeScale(size, size, size).setPosition(...arcPoint(from, to, t));
        mesh.setMatrixAt(i, matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
