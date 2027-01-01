import * as THREE from "three";
import { sheet } from "./flood-scene.js";

const COVER_Y = 0.5;
const FADE_S = 0.9;
const AWAY = 46;
const DRIVE_S = 5;
const SHAKE = 0.03;

const paint = (color, extra = {}) => new THREE.MeshPhongMaterial({ color, shininess: 24, ...extra });
const PAINTS = {
  body: paint("#e9a21c"),
  dark: paint("#3c3a37"),
  steel: paint("#8d8a84", { shininess: 60 }),
  glass: paint("#9cc7d2", { shininess: 90 }),
  grip: paint("#26241f"),
  lamp: paint("#fff0b8", { emissive: "#6a5520" }),
};

function excavator() {
  const group = new THREE.Group();
  const block = (w, h, d, material, x, y, z, turn = [0, 0, 0], into = group) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d, 1, 1, 1), material);
    mesh.position.set(x, y, z);
    mesh.rotation.set(...turn);
    mesh.castShadow = mesh.receiveShadow = true;
    into.add(mesh);
    return mesh;
  };
  const drum = (radius, depth, material, x, y, z, into = group) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 18).rotateX(Math.PI / 2), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    into.add(mesh);
  };
  for (const side of [-1, 1]) {
    block(3.1, 0.62, 0.72, PAINTS.grip, 0, 0.55, side * 1.15);
    for (const end of [-1, 1]) drum(0.5, 0.72, PAINTS.grip, end * 1.55, 0.55, side * 1.15);
    for (const wheel of [-1.5, -0.75, 0, 0.75, 1.5]) drum(0.26, 0.78, PAINTS.steel, wheel, 0.5, side * 1.15);
    for (let i = 0; i < 9; i++) block(0.12, 0.08, 0.78, PAINTS.dark, -1.5 + i * 0.375, 0.9, side * 1.15);
  }
  drum(0.9, 1.5, PAINTS.dark, 0, 0.8, 0);
  const cab = new THREE.Group();
  cab.position.y = 1.15;
  group.add(cab);
  block(3.1, 0.34, 2.2, PAINTS.dark, -0.2, 0.17, 0, [0, 0, 0], cab);
  block(1.7, 1.15, 2.15, PAINTS.body, -0.95, 0.85, 0, [0, 0, 0], cab);
  block(0.5, 0.95, 2.05, PAINTS.dark, -1.9, 0.8, 0, [0, 0, 0], cab);
  for (let i = 0; i < 4; i++) block(0.06, 0.1, 1.5, PAINTS.grip, -2.16, 0.5 + i * 0.2, 0, [0, 0, 0], cab);
  drum(0.1, 0.1, PAINTS.dark, -1.4, 1.6, 0.6, cab);
  block(0.16, 0.7, 0.16, PAINTS.dark, -1.4, 1.75, 0.6, [0, 0, 0], cab);
  block(1.35, 1.7, 1.05, PAINTS.body, 0.55, 1.15, 0.52, [0, 0, 0], cab);
  block(1.15, 0.95, 1.1, PAINTS.glass, 0.6, 1.4, 0.54, [0, 0, 0], cab);
  block(0.1, 0.95, 0.9, PAINTS.glass, 1.2, 1.4, 0.52, [0, 0, 0], cab);
  block(1.5, 0.12, 1.2, PAINTS.dark, 0.55, 2.05, 0.52, [0, 0, 0], cab);
  drum(0.12, 0.1, PAINTS.lamp, 1.1, 2.2, 0.52, cab);
  block(2.7, 0.42, 0.42, PAINTS.body, 2.0, 1.75, -0.5, [0, 0, 0.72], cab);
  block(0.2, 1.5, 0.2, PAINTS.steel, 1.5, 1.05, -0.5, [0, 0, -0.95], cab);
  block(2.1, 0.34, 0.34, PAINTS.body, 3.35, 1.9, -0.5, [0, 0, -1.05], cab);
  drum(0.24, 0.5, PAINTS.dark, 2.95, 2.62, -0.5, cab);
  drum(0.2, 0.5, PAINTS.dark, 3.85, 1.0, -0.5, cab);
  block(0.75, 0.62, 1.1, PAINTS.dark, 3.7, 0.55, -0.5, [0, 0, 0.35], cab);
  for (let i = 0; i < 4; i++) block(0.3, 0.1, 0.13, PAINTS.steel, 3.28, 0.25, -0.92 + i * 0.28, [0, 0, 0.35], cab);
  group.userData.cab = cab;
  return group;
}

const TONES = {
  shade: { look: "gl_FragColor=vec4(.03,.14,.13,smoothstep(.3,.62,body)*.42);", blending: THREE.NormalBlending },
  glow: { look: "gl_FragColor=vec4(1.,.56,.2,smoothstep(.12,.85,body)*.4);", blending: THREE.AdditiveBlending },
};
const coverMaterial = (texture, { look, blending }) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { cool: { value: texture } },
    vertexShader: "varying vec2 vAt;void main(){vAt=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec2 vAt;uniform sampler2D cool;void main(){float body=texture2D(cool,vAt).r;" + look + "}",
  });

export function createShade(scene, tone = "shade") {
  let cover = null;
  let now = new Map();
  let goal = new Set();
  let busy = false;
  const draw = () => cover.paint((c, r) => now.get(c + "," + r) || 0);
  return {
    build(on, [w, h], world) {
      if (cover) {
        scene.remove(cover.mesh);
        cover.mesh.geometry.dispose();
        cover.mesh.material.dispose();
        cover.texture.dispose();
      }
      cover = null;
      now = new Map();
      goal = new Set();
      busy = false;
      if (!on) return;
      cover = sheet({ c0: -1, r0: -1, c1: w + 1, r1: h + 1 }, world);
      cover.mesh.material = coverMaterial(cover.texture, TONES[tone]);
      cover.mesh.position.y = COVER_Y;
      cover.mesh.renderOrder = 2;
      scene.add(cover.mesh);
    },
    sync(cells, { still = false } = {}) {
      if (!cover || (cells.size === goal.size && [...cells].every((k) => goal.has(k)))) return;
      goal = cells;
      busy = !still;
      if (!still) return;
      now = new Map([...cells].map((k) => [k, 1]));
      draw();
    },
    tick(dt) {
      if (!cover || !busy) return;
      busy = false;
      for (const k of new Set([...now.keys(), ...goal])) {
        const was = now.get(k) || 0;
        const next = Math.max(0, Math.min(1, was + ((goal.has(k) ? 1 : -1) * dt) / FADE_S));
        if (next) now.set(k, next);
        else now.delete(k);
        if (next !== (goal.has(k) ? 1 : 0)) busy = true;
      }
      draw();
    },
  };
}

export function createMachines(scene) {
  const parked = new Map();
  const leaving = [];
  let clock = 0;
  const drop = (model) => {
    scene.remove(model);
    model.traverse((part) => part.geometry?.dispose());
  };
  return {
    clear() {
      for (const model of [...parked.values(), ...leaving.splice(0).map(({ model }) => model)]) drop(model);
      parked.clear();
    },
    sync(list, { at, still = false }) {
      for (const { id, at: spot, turn = 0 } of list) {
        if (parked.has(id)) continue;
        const [c0, r0, w, h] = spot;
        const model = excavator();
        const [x, z] = at(c0 + (w - 1) / 2, r0 + (h - 1) / 2);
        model.position.set(x, 0.05, z);
        model.scale.setScalar(1.28);
        model.rotation.y = turn;
        model.userData.turn = turn;
        scene.add(model);
        parked.set(id, model);
      }
      for (const [id, model] of parked)
        if (!list.some((one) => one.id === id)) {
          parked.delete(id);
          if (still) drop(model);
          else leaving.push({ model, t: 0, from: model.position.clone() });
        }
    },
    get busy() {
      return leaving.length > 0;
    },
    tick(dt) {
      clock += dt;
      for (const model of parked.values()) model.userData.cab.rotation.y = Math.sin(clock * 0.5 + model.position.x) * 0.28;
      for (let i = leaving.length - 1; i >= 0; i--) {
        const one = leaving[i];
        one.t += dt / DRIVE_S;
        const { turn } = one.model.userData;
        const gone = one.t * one.t * AWAY;
        one.model.userData.cab.rotation.y *= 0.95;
        one.model.position.set(one.from.x - Math.cos(turn) * gone, one.from.y + Math.abs(Math.sin(clock * 30)) * SHAKE, one.from.z + Math.sin(turn) * gone);
        if (one.t < 1) continue;
        leaving.splice(i, 1);
        drop(one.model);
      }
    },
  };
}
