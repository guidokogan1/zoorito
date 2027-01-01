import * as THREE from "three";
import { createCrew } from "./people.js";

const TURN = 4;
const SIGN_UP = 3.1;
const SIGN_BOB = 0.16;

const callSign = (size) =>
  new THREE.Mesh(
    new THREE.ConeGeometry(0.26 * size, 0.46 * size, 20).rotateX(Math.PI),
    new THREE.MeshStandardMaterial({ color: "#ffc93c", emissive: "#a86a00", emissiveIntensity: 0.5, roughness: 0.5 }),
  );

export function createCalls(count) {
  const group = new THREE.Group();
  for (let i = 0; i < count; i++) group.add(callSign(0.8));
  let time = 0;
  return {
    group,
    show(dt, spots, still = false) {
      if (!still) time += dt;
      group.children.forEach((sign, i) => {
        sign.visible = !!spots[i];
        if (spots[i]) sign.position.set(spots[i][0], spots[i][1] + Math.sin(time * 3.2 + i) * SIGN_BOB, spots[i][2]);
      });
    },
  };
}

export function createOrchardKeeper() {
  const group = new THREE.Group();
  const sign = callSign(1);
  sign.position.y = SIGN_UP;
  group.add(sign);
  group.visible = false;
  let figure = null;
  let time = 0;
  return {
    group,
    get at() {
      return group.visible ? [group.position.x, group.position.z] : null;
    },
    stand(at, y = 0) {
      group.visible = !!at;
      if (!at) return;
      if (!figure) group.add((figure = createCrew("rosa")));
      group.position.set(at[0], y, at[1]);
    },
    tick(dt, { toward, calls = false, still = false }) {
      if (!group.visible) return;
      time += dt;
      const wanted = Math.atan2(toward[0] - group.position.x, toward[1] - group.position.z);
      const off = Math.atan2(Math.sin(wanted - figure.rotation.y), Math.cos(wanted - figure.rotation.y));
      figure.rotation.y += off * (1 - Math.exp(-dt * TURN));
      if (!still) figure.userData.step(dt, 0);
      sign.visible = calls;
      if (!still) sign.position.y = SIGN_UP + Math.sin(time * 3.2) * SIGN_BOB;
    },
  };
}
