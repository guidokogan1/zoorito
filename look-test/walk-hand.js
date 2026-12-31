import * as THREE from "three";

const REST = [0.4, -0.9, -0.9];
const GIVE = [0.17, -0.17, -0.98];

export function createHand(scene, { sleeve = "#e2574c", skin = "#d9a27a" } = {}) {
  const root = new THREE.Group();
  const arm = new THREE.Group();
  const add = (form, color, parent = arm) => {
    const mesh = new THREE.Mesh(form, new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
    parent.add(mesh);
    return mesh;
  };
  const along = (from, to, a, b) => new THREE.CylinderGeometry(b, a, to - from, 14).rotateX(-Math.PI / 2).translate(0, 0, -(from + to) / 2);
  add(along(-0.7, -0.16, 0.1, 0.085), sleeve);
  add(along(-0.18, 0, 0.056, 0.05), skin);
  add(new THREE.SphereGeometry(0.075, 14, 10).scale(1, 0.8, 1.15).translate(0, 0, -0.05), skin);
  add(new THREE.SphereGeometry(0.032, 10, 8).scale(1, 1, 1.7).translate(-0.05, 0.045, -0.08), skin);
  const carrot = new THREE.Group();
  carrot.position.set(0, 0.03, -0.1);
  arm.add(carrot);
  const taproot = add(new THREE.ConeGeometry(0.052, 0.36, 12).rotateX(-Math.PI / 2).translate(0, 0, -0.18), "#f07f22", carrot);
  for (const lean of [-0.5, 0, 0.5]) add(new THREE.ConeGeometry(0.018, 0.16, 6).rotateX(Math.PI / 2).translate(0, 0, 0.06).rotateY(lean), "#4f9b3a", carrot);
  arm.rotation.set(0.2, 0.16, 0);
  root.add(arm);
  root.visible = false;
  scene.add(root);
  let out = 0;
  return {
    frame(dt, camera, left, reach = 1) {
      const on = left > 0;
      out += ((on ? reach : 0) - out) * (1 - Math.exp(-dt * 7));
      root.visible = out > 0.02;
      if (!root.visible) return;
      root.position.copy(camera.position);
      root.quaternion.copy(camera.quaternion);
      arm.position.set(...REST.map((from, i) => from + (GIVE[i] - from) * out));
      carrot.visible = on;
      taproot.scale.setScalar(1).z = Math.max(0.12, left);
    },
    hide() {
      out = 0;
      root.visible = false;
    },
  };
}
