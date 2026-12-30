import * as THREE from "three";
import { animate, buildAnimal, release } from "./animals.js";
import { buildCharacter } from "./characters.js";
import { PACKS } from "./content/packs.js";
import { SKIN } from "./content/skins.js";
import { PEN_DESIGNS } from "./fences.js";
import { flyers } from "./flyers.js";
import { fuse } from "./fuse.js";
import { entrance, Model, props } from "./habitat.js";
import { HATS } from "./people.js";
import { createStalls } from "./stalls.js";
import { bringStatue, statues } from "./statues.js";

const lambert = (color, flatShading = true) => new THREE.MeshLambertMaterial({ color, flatShading });
const paints = {
  cream: lambert("#f3ead6"), wood: lambert("#8a5a30"), white: lambert("#fff4e6"),
  hay: lambert("#e3c25a"), apple: lambert("#e0533a"), blueA: lambert("#3f86c9"), redA: lambert("#e2603f"),
};
const tones = new Map();
const toneOf = (color) => tones.get(color) || tones.set(color, lambert(color)).get(color);
const stalls = createStalls(paints, (skin, side) => toneOf((SKIN.toldo[skin] || SKIN.toldo.clasico).c[side]));

const FACES = [
  { skin: "#d9a27a", hair: "#4a2a1c", style: "tuck", shirt: "#4f86a8" },
  { skin: "#6e4429", hair: "#2b1d14", style: "tuck", shirt: "#e3b347" },
  { skin: "#f6d9bf", hair: "#8a3a1e", style: "tuck", shirt: "#b8608f" },
];
const POST = new THREE.LatheGeometry([[0.135, -0.95], [0.12, 0.3], [0.115, 0.88], [0.075, 0.94], [0, 0.95]].map(([x, y]) => new THREE.Vector2(x, y)), 10);
const RAIL = new THREE.BoxGeometry(1, 0.13, 0.09);

function fence(skin, half, sides, gateSide = -1) {
  const { c, posts = [] } = SKIN.cerco[skin];
  const g = new THREE.Group();
  const { rails } = PEN_DESIGNS.clasico;
  const gap = (half * 2) / 3;
  let n = 0;
  sides.forEach((side) => {
    const run = new THREE.Group();
    run.rotation.y = (side * Math.PI) / 2;
    for (let i = 0; i < 3; i++) {
      const post = new THREE.Mesh(POST, toneOf(posts.length ? posts[n % posts.length] : c[0]));
      post.position.set(-half + i * gap, 0.95, half);
      run.add(post);
      n++;
    }
    rails.forEach((y, i) => {
      if (side === gateSide) return;
      const rail = new THREE.Mesh(RAIL, toneOf(skin === "baston" && i !== 1 ? c[0] : c[1]));
      rail.scale.x = half * 2;
      rail.position.set(0, y, half);
      run.add(rail);
    });
    g.add(run);
  });
  return g;
}

function lawn(half) {
  const m = new Model();
  m.block("#7fbf5a", 0, 0.03, 0, half * 2 + 0.3, 0.08, half * 2 + 0.3);
  for (let i = 0; i < 26; i++) {
    const x = Math.sin(i * 12.9898) * half * 0.86, z = Math.sin(i * 78.233) * half * 0.86;
    m.oval(i % 3 ? "#93cf69" : "#6fae4c", x, 0.09, z, 0.12, 0.05, 0.1);
  }
  return m.mesh();
}

function pen(skin) {
  const g = new THREE.Group();
  const sheep = buildAnimal("oveja", 4);
  sheep.position.y = 0.07;
  sheep.rotation.y = 2.6;
  g.add(lawn(1.75), fence(skin, 1.75, [0, 1, 2, 3]), sheep);
  g.userData.tick = (dt) => animate(sheep, dt);
  g.userData.free = () => release(sheep);
  return g;
}

function market(skin) {
  const g = new THREE.Group();
  const food = stalls.puesto("clasico", skin), drinks = stalls.bebidas("clasico", skin);
  food.position.set(-1.25, 0, 0.15);
  drinks.position.set(1.25, 0, 0.15);
  food.rotation.y = 0.16;
  drinks.rotation.y = -0.16;
  g.add(food, drinks);
  return g;
}

function hatted(look, hat, i) {
  const root = buildCharacter(look);
  const { hat: body, trim, tones: tonesOf } = HATS[hat];
  const [first, second] = tonesOf(i);
  const head = root.children[0];
  head.add(new THREE.Mesh(body, toneSmooth(first)), new THREE.Mesh(trim, toneSmooth(second)));
  return root;
}
const smooth = new Map();
const toneSmooth = (color) => smooth.get(color) || smooth.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.75 })).get(color);

function heads(hat, alone) {
  const g = new THREE.Group();
  [[0, 0, 0.5], [-0.98, -0.12, -0.35], [0.98, -0.12, -0.35]].slice(0, alone ? 1 : 3).forEach(([x, y, z], i) => {
    const one = hatted(FACES[i], hat, i);
    one.position.set(x, y, z);
    one.rotation.y = -x * 0.25;
    g.add(one);
  });
  if (alone) return g;
  const m = new Model();
  m.pole("#efe3c8", 0, 0.02, 0, 1.75, 0.16, 1.1);
  g.add(m.mesh());
  return g;
}

function sized(object, reach) {
  const size = new THREE.Box3().setFromObject(object).getSize(new THREE.Vector3());
  object.scale.multiplyScalar(reach / Math.max(size.x, size.y, size.z));
  return object;
}

function scene(pack) {
  const { wears, items } = PACKS[pack];
  const g = new THREE.Group();
  const gate = entrance(wears.entrada, SKIN.entrada[wears.entrada]);
  gate.position.z = -2.1;
  const ids = Object.keys(items).sort((a, b) => items[b].price - items[a].price);
  [[0.1, 0.2, 3.7], [-2.35, 1.35, 2.3], [2.45, 1.45, 2.3]].forEach(([x, z, reach], i) => {
    const thing = sized(props[ids[i]](), reach);
    thing.position.set(x, 0, z);
    g.add(thing);
  });
  for (const side of [-1, 1]) {
    const run = fence(wears.cerco, 0.95, [0]);
    run.position.set(side * 3.05, 0, -3.15);
    g.add(run);
  }
  g.add(gate);
  return g;
}

function soaring(id) {
  const craft = flyers[id]({ name: "Zoorito" });
  craft.userData.free = craft.userData.dispose;
  craft.userData.lift = id === "globo" ? 0.12 : 0.95;
  return craft;
}

const SHOWS = {
  cerco: pen,
  toldo: market,
  entrada: (skin) => entrance(skin, SKIN.entrada[skin]),
  gorro: heads,
  cosa: (id) => props[id](),
  estatua: (id) => statues[id](),
  vuela: soaring,
};

export function buildDisplay(id, alone) {
  const [kind, piece] = id.split(":");
  const model = piece ? SHOWS[kind](piece, alone) : scene(kind);
  if (!piece || kind === "toldo") return fuse(shaded(model));
  return shaded(model);
}

export const ready = (id) => (id.startsWith("estatua:") ? bringStatue(id.split(":")[1]) : Promise.resolve());

function shaded(model) {
  model.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
  });
  return model;
}
