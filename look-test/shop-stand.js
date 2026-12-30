import * as THREE from "three";
import { fuse } from "./fuse.js";
import { Model, props } from "./habitat.js";

const WALL = "#4fae9f";
const PLANKS = ["#b9793f", "#c58648", "#ad6f38"];
const DARK = "#7f4a22";
const CREAM = "#fbf3e0";
const RED = "#e2513a";
const GOLD = "#ffc93c";
const BACK = -3.6;
const HALF = 4.5;

function sign() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 224;
  const ink = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const write = () => {
    ink.fillStyle = CREAM;
    ink.fillRect(0, 0, 1024, 224);
    ink.fillStyle = "#8a3a1e";
    ink.textAlign = "center";
    ink.textBaseline = "middle";
    ink.font = "400 178px 'Lilita One', 'Baloo 2', system-ui";
    ink.fillText("TIENDA", 512, 122);
    texture.needsUpdate = true;
  };
  write();
  document.fonts?.load("400 178px 'Lilita One'").then(write, () => {});
  const board = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 0.766), new THREE.MeshLambertMaterial({ map: texture }));
  board.position.set(0, 4.2, BACK + 2.56);
  return board;
}

function building() {
  const m = new Model();
  for (let i = 0; i < 12; i++) m.block(i % 2 ? WALL : "#48a394", -HALF + 0.375 + i * 0.75, 2.1, BACK, 0.76, 4.2, 0.16);
  for (const s of [-1, 1]) {
    m.block(DARK, s * (HALF + 0.1), 2.2, BACK, 0.3, 4.6, 0.3);
    m.block(DARK, s * (HALF - 0.1), 2.05, BACK + 1.72, 0.2, 4.1, 0.2);
  }
  for (const y of [2.25, 3.3]) {
    m.block("#d9995a", 0, y, BACK + 0.36, HALF * 2 - 0.5, 0.1, 0.62);
    m.block(DARK, 0, y - 0.09, BACK + 0.64, HALF * 2 - 0.5, 0.08, 0.05);
  }
  for (let i = 0; i < 14; i++) m.block(PLANKS[i % 3], -HALF + 0.45 + i * 0.623, 0.62, BACK + 1.86, 0.6, 1.24, 0.12);
  m.block("#e0a566", 0, 1.28, BACK + 1.72, HALF * 2 + 0.2, 0.13, 0.74);
  m.block(DARK, 0, 0.1, BACK + 1.9, HALF * 2, 0.2, 0.1);
  const stripes = 13, w = (HALF * 2 + 0.7) / stripes;
  for (let i = 0; i < stripes; i++) {
    const x = -HALF - 0.35 + w * (i + 0.5), tone = i % 2 ? CREAM : RED;
    m.block(tone, x, 4.33, BACK + 1.12, w * 0.995, 0.09, 2.5, 0.2);
    m.block(tone, x, 3.93, BACK + 2.34, w * 0.995, 0.3, 0.07);
    m.add(new THREE.CylinderGeometry(w / 2, w / 2, 0.07, 16), tone, x, 3.79, BACK + 2.34, 0.995, 1, 0.75, Math.PI / 2);
  }
  m.block(DARK, 0, 4.2, BACK + 2.46, 3.86, 1.1, 0.12);
  m.block(GOLD, 0, 4.2, BACK + 2.5, 3.68, 0.93, 0.08);
  for (const s of [-1, 1]) m.oval(GOLD, s * 1.93, 4.76, BACK + 2.48, 0.13, 0.13, 0.13);
  return m.mesh();
}

function turntable() {
  const m = new Model();
  m.add(new THREE.CylinderGeometry(2.32, 2.44, 0.2, 48), "#a8683a", 0, 0.1, 0);
  m.add(new THREE.CylinderGeometry(2.26, 2.3, 0.08, 48), GOLD, 0, 0.24, 0);
  m.add(new THREE.CylinderGeometry(2.16, 2.16, 0.08, 48), "#fbf3e0", 0, 0.3, 0);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    m.oval("#fff2c2", Math.cos(a) * 2.41, 0.12, Math.sin(a) * 2.41, 0.075, 0.075, 0.075);
  }
  return m.mesh();
}

function garden() {
  const g = new THREE.Group();
  const m = new Model();
  m.add(new THREE.CylinderGeometry(40, 40, 0.2, 40), "#8fcb62", 0, -0.12, 0);
  m.add(new THREE.CylinderGeometry(5.6, 5.8, 0.06, 40), "#ecd9ac", 0, -0.02, 0.2, 1, 1, 0.72);
  g.add(m.mesh());
  for (const [kind, x, z, size] of [["arbol", -7.4, -5.4, 1.5], ["pino", 7.2, -5.8, 1.45], ["arbol", 9.6, -9, 1.8], ["pino", -10.5, -9.5, 1.9], ["arbusto", -5.7, -2.2, 1.1], ["arbusto", 5.8, -2.4, 1.2], ["flores", 5.3, 0.6, 1], ["flores", -5.4, 0.9, 1]]) {
    const plant = props[kind]();
    plant.position.set(x, 0, z);
    plant.scale.multiplyScalar(size);
    g.add(plant);
  }
  return g;
}

function goods() {
  const g = new THREE.Group();
  const row = (y, list) =>
    list.forEach(([kind, x, tall]) => {
      const thing = props[kind]();
      const box = new THREE.Box3().setFromObject(thing).getSize(new THREE.Vector3());
      thing.scale.multiplyScalar(tall / Math.max(box.y, box.x * 0.8));
      thing.position.set(x, y, BACK + 0.42);
      g.add(thing);
    });
  row(3.35, [["globos", -3.8, 0.58], ["planeta", -2.3, 0.55], ["regalos", -1.3, 0.5], ["cohete", -0.3, 0.6], ["torta", 0.6, 0.52], ["muneco", 1.6, 0.56], ["pinata", 2.7, 0.58], ["xmas", 3.8, 0.6]]);
  row(2.3, [["cofre", 2.7, 0.66], ["calabazas", 3.7, 0.7]]);
  row(1.35, [["regalos", 3.1, 0.8]]);
  g.children.at(-1).position.z = BACK + 1.7;
  return g;
}

const shaded = (part, casts) => {
  part.traverse((node) => {
    if (node.isMesh) Object.assign(node, { castShadow: casts, receiveShadow: true });
  });
  return part;
};

export function createStand() {
  const g = new THREE.Group();
  g.add(shaded(garden(), false), shaded(goods(), false), shaded(building(), true), shaded(turntable(), true), shaded(sign(), false));
  return fuse(g);
}
