import * as THREE from "three";

const SHOULDER = new THREE.Vector3(0.44, -0.72, 0.12);
const REST = new THREE.Vector3(0.4, -1.1, -0.7);
const OFFER = new THREE.Vector3(0.1, -0.2, -1.05);
const REACH = 3;
const GRIP = 0.12;
const LENGTH = 0.44;
const CRUMBS = 7;
const AHEAD = new THREE.Vector3(0, 0, -1);

export function createHand(scene, { sleeve = "#e2574c", skin = "#d9a27a" } = {}) {
  const root = new THREE.Group();
  const arm = new THREE.Group();
  const add = (form, color, parent = arm) => {
    const mesh = new THREE.Mesh(form, new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
    parent.add(mesh);
    return mesh;
  };
  const along = (from, to, a, b) => new THREE.CylinderGeometry(b, a, to - from, 14).rotateX(-Math.PI / 2).translate(0, 0, -(from + to) / 2);
  add(along(-1.7, -0.16, 0.115, 0.08), sleeve);
  add(along(-0.18, 0, 0.056, 0.05), skin);
  add(new THREE.SphereGeometry(0.075, 14, 10).scale(1, 0.8, 1.15).translate(0, -0.02, -0.03), skin);
  add(new THREE.SphereGeometry(0.03, 10, 8).scale(1, 1, 1.6).translate(-0.05, 0.035, -0.05), skin);
  const carrot = new THREE.Group();
  carrot.position.set(0, 0.03, -GRIP);
  arm.add(carrot);
  const taproot = add(new THREE.ConeGeometry(0.075, LENGTH, 14).rotateX(-Math.PI / 2).translate(0, 0, -LENGTH / 2), "#f07f22", carrot);
  for (const lean of [-0.5, 0, 0.5]) add(new THREE.ConeGeometry(0.022, 0.2, 6).rotateX(Math.PI / 2).translate(0, 0, 0.06).rotateY(lean), "#4f9b3a", carrot);
  root.add(arm);
  const crumbs = Array.from({ length: CRUMBS }, () => {
    const mesh = add(new THREE.IcosahedronGeometry(0.022, 0), "#f07f22", scene);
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
      }
      tip.copy(OFFER).lerp(mouth, close);
      tip.lerpVectors(REST, tip, out);
      way.copy(tip).sub(SHOULDER);
      const far = Math.min(REACH, way.length());
      way.normalize();
      const held = GRIP + LENGTH * Math.max(0.1, left);
      arm.quaternion.setFromUnitVectors(AHEAD, way);
      arm.position.copy(SHOULDER).addScaledVector(way, far - held - (1 - close) * Math.sin(poke * Math.PI) * 0.12);
      carrot.visible = on && left > 0;
      taproot.scale.z = Math.max(0.1, left);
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
