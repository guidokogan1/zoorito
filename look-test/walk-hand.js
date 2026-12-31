import * as THREE from "three";

const SHOULDER = new THREE.Vector3(0.44, -0.72, 0.12);
const REST = new THREE.Vector3(0.4, -1.1, -0.7);
const OFFER = new THREE.Vector3(0.1, -0.2, -1.05);
const REACH = 3;
const GRIP = 0.1;
const UNDER = 0.075;
const PELLETS = 22;
const PELLET = "#a9703a";
const BITES = 4;
const CUFF = "#fff1d8";
const CRUMBS = 7;
const AHEAD = new THREE.Vector3(0, 0, -1);

export const keptOf = (left) => Math.max(1, Math.ceil(left * BITES)) / BITES;

export function createHand(scene, { sleeve = "#e2574c", skin = "#d9a27a" } = {}) {
  const root = new THREE.Group();
  const arm = new THREE.Group();
  const add = (form, color, parent = arm) => {
    const mesh = new THREE.Mesh(form, new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
    parent.add(mesh);
    return mesh;
  };
  const along = (from, to, a, b) => new THREE.CylinderGeometry(b, a, to - from, 14).rotateX(-Math.PI / 2).translate(0, 0, -(from + to) / 2);
  add(along(-0.62, -0.17, 0.088, 0.07), sleeve);
  add(new THREE.SphereGeometry(0.088, 14, 10).translate(0, 0, 0.62), sleeve);
  const upper = new THREE.Group();
  upper.position.z = 0.62;
  upper.rotation.x = 0.95;
  arm.add(upper);
  add(along(-1.4, 0, 0.12, 0.088), sleeve, upper);
  add(new THREE.TorusGeometry(0.066, 0.02, 10, 20).translate(0, 0, 0.17), CUFF);
  add(along(-0.18, 0, 0.05, 0.044), skin);
  add(new THREE.SphereGeometry(0.1, 20, 12).scale(1, 0.34, 1.05).translate(0, -0.012, -0.07), skin);
  for (let i = 0; i < 4; i++) {
    const inner = Math.abs(i - 1.4);
    add(new THREE.CapsuleGeometry(0.022, 0.1 - inner * 0.014, 4, 10).rotateX(Math.PI / 2 + 0.16).rotateY((1.5 - i) * 0.1).translate((i - 1.5) * 0.045, 0.002, -0.2 + inner * 0.012), skin);
  }
  add(new THREE.CapsuleGeometry(0.025, 0.07, 4, 10).rotateX(Math.PI / 2).rotateY(0.75).translate(-0.1, 0.018, -0.09), skin);
  const heap = new THREE.Group();
  heap.position.set(0, 0.03, -GRIP);
  arm.add(heap);
  const pieces = Array.from({ length: PELLETS }, (_, i) => {
    const wide = 0.07 * Math.sqrt(1 - i / PELLETS);
    const mesh = add(new THREE.CapsuleGeometry(0.0125, 0.012, 3, 8), i % 3 ? PELLET : "#8f5a2c", heap);
    mesh.position.set(Math.cos(i * 2.4) * wide, (i / PELLETS) * 0.04, Math.sin(i * 2.4) * wide * 1.15);
    mesh.rotation.set(i * 1.3, i * 2.1, i * 0.7);
    return mesh;
  });
  root.add(arm);
  const crumbs = Array.from({ length: CRUMBS }, () => {
    const mesh = add(new THREE.IcosahedronGeometry(0.017, 0), PELLET, scene);
    mesh.visible = false;
    return { mesh, push: new THREE.Vector3(), life: 0 };
  });
  root.visible = false;
  scene.add(root);
  const tip = new THREE.Vector3();
  const mouth = new THREE.Vector3();
  const way = new THREE.Vector3();
  let out = 0;
  let close = 0;
  let poke = 0;

  const fall = (dt) => {
    for (const one of crumbs) {
      if (one.life <= 0) continue;
      one.life -= dt;
      one.push.y -= dt * 6;
      one.mesh.position.addScaledVector(one.push, dt);
      one.mesh.visible = one.life > 0;
    }
  };

  return {
    frame(dt, camera, { on, left = 1, at = null }) {
      fall(dt);
      const follow = (k) => 1 - Math.exp(-dt * k);
      out += ((on ? 1 : 0) - out) * follow(on ? 14 : 7);
      close += ((at ? 1 : 0) - close) * follow(11);
      poke = Math.max(0, poke - dt * 6);
      root.visible = out > 0.02;
      if (!root.visible) return;
      root.position.copy(camera.position);
      root.quaternion.copy(camera.quaternion);
      if (at) {
        root.updateMatrixWorld(true);
        root.worldToLocal(mouth.copy(at));
        mouth.y -= UNDER;
      }
      tip.copy(OFFER).lerp(mouth, close);
      tip.lerpVectors(REST, tip, out);
      way.copy(tip).sub(SHOULDER);
      const far = Math.min(REACH, way.length());
      way.normalize();
      arm.quaternion.setFromUnitVectors(AHEAD, way);
      arm.position.copy(SHOULDER).addScaledVector(way, far - GRIP - (1 - close) * Math.sin(poke * Math.PI) * 0.12);
      heap.visible = on && left > 0;
      pieces.forEach((piece, i) => (piece.visible = i < PELLETS * keptOf(left)));
    },
    poke() {
      poke = 1;
    },
    crumble(at) {
      crumbs.forEach((one, i) => {
        const turn = (i / CRUMBS) * Math.PI * 2;
        one.mesh.position.copy(at);
        one.push.set(Math.cos(turn) * 0.5, 0.7 + (i % 3) * 0.35, Math.sin(turn) * 0.5);
        one.life = 0.5 + (i % 3) * 0.08;
        one.mesh.visible = true;
      });
    },
    hide() {
      out = 0;
      close = 0;
      root.visible = false;
      for (const one of crumbs) {
        one.life = 0;
        one.mesh.visible = false;
      }
    },
  };
}
