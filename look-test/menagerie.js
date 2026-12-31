import * as THREE from "three";
import { Beast, luck } from "./anatomy.js";
import { FAUNA } from "./fauna-index.js";
import { pose } from "./clay.js";
import { pelt } from "./pelt.js";
import { animate, bowReach, mouthOf, rig } from "./gait.js";

const PRINT = { elefante: "hide", rinoceronte: "hide", hipopotamo: "hide", cocodrilo: "scales", komodo: "scales", tortuga: "scales", avestruz: "feathers", flamenco: "feathers", pinguino: "feathers", tigre: "tigre", jaguar: "jaguar", irbis: "irbis", guepardo: "guepardo", vaca: "vaca", jirafa: "jirafa", nu: "nu", cebra: "cebra", ciervo: "ciervo", nessie: "nessie", pony: "pinto", gallina: "feathers", pavoreal: "feathers", lobomarino: "hide", lince: "lince", okapi: "okapi" };
const SMOOTH = new Set(["elefante", "rinoceronte", "hipopotamo", "cocodrilo", "komodo", "tortuga", "avestruz", "flamenco", "pinguino", "nessie", "gallina", "pavoreal", "lobomarino", "pangolin"]);
const casts = new Map();

const COAT = {
  oso: [0.6, 0.8], osopolar: [0.5, 0.6], panda: [0.5, 0.6], bisonte: [0.45, 1], camello: [0.4, 0.85], cabra: [0.8, 0.7], llama: [1, 0.8], alpaca: [0.9, 0.8], carpincho: [0.6, 0.45],
  gorila: [0.8, 0.8], mono: [0.45, 1], lobo: [0.6, 0.95], zorro: [0.45, 0.9], real: [0.1, 1], reno: [0.45, 1], ciervopantano: [0.15, 0.5], mapache: [0.8, 0.7], pandarojo: [0.8, 0.75], koala: [0.6, 0.35], lemur: [0.6, 0.5], burro: [0.35, 0.4],
  tigre: [0.12, 0.35], leon: [0.1, 0.1], nu: [0.12, 0.55], canguro: [0.25, 0.25], conejo: [0.7, 0.6], suricata: [0.35, 0.3], hormiguero: [0.9, 0.5], puercoespin: [0.4, 0.8], puma: [0.12, 0.25], ibice: [0.4, 0.75], irbis: [0.5, 0.6], okapi: [0.06, 0.12], lince: [0.22, 0.5],
};
const TWO_LOOKS = new Set(["leon", "ibice", "okapi"]);
const GRAIN = 1.6;
const ease = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function comb(geometry, b, [body, neck]) {
  const { array: at } = geometry.attributes.position;
  const { array: out } = geometry.attributes.shag;
  const [cos, sin] = [Math.cos(b.pitch), Math.sin(b.pitch)];
  const from = b.neckBase[0];
  const belly = Math.min(...b.sections.map(([, , low]) => low));
  for (let i = 0; i < out.length; i++) {
    if (b.pelt[i * 2] <= 0 || b.pelt[i * 2 + 1] > 0.1) continue;
    const [x, y] = [at[i * 3], at[i * 3 + 1]];
    const ahead = ((x - b.hx) * cos + (y - b.hy) * sin) / b.hs;
    const throat = ease(from - 0.22, from - 0.02, x);
    out[i] = (body + (neck - body) * throat) * ease(0.06, -0.05, ahead) * (0.15 + 0.85 * ease(belly * 0.55, belly * 1.02, y));
  }
}
function outline({ attributes: { position, skinIndex, skinWeight } }, b) {
  const owners = new Set(["head", "jaw"].map((name) => b.byName.get(name)));
  const spots = [];
  for (let i = 0; i < position.count; i++) if (owners.has(skinIndex.getX(i)) && skinWeight.getX(i) > 0.8) spots.push([position.getX(i), position.getY(i)]);
  const edge = [];
  for (let k = 0; k < 24 && spots.length; k++) {
    const [x, y] = [Math.cos((k * Math.PI) / 12), Math.sin((k * Math.PI) / 12)];
    edge.push(spots.reduce((far, p) => (p[0] * x + p[1] * y > far[0] * x + far[1] * y ? p : far)));
  }
  return edge;
}
const YOUNG = { leg: 1.15, muzzle: 0.8, eye: 1.2 };
function grownDown(b) {
  const P = b.position,
    [cos, sin] = [Math.cos(b.pitch), Math.sin(b.pitch)];
  const own = (i) => {
    let most = 0;
    for (let k = 1; k < 4; k++) if (b.skinWeight[i * 4 + k] > b.skinWeight[i * 4 + most]) most = k;
    return b.bones[b.skinIndex[i * 4 + most]].name;
  };
  const start = 0.1 * b.hs;
  const snub = b.byName.has("trunk0") ? null : (x, y) => {
    const ahead = (x - b.hx) * cos + (y - b.hy) * sin,
      back = Math.max(0, ahead - start) * (YOUNG.muzzle - 1);
    return [x + back * cos, y + back * sin];
  };
  for (let i = 0; i < P.length / 3; i++) {
    const name = own(i);
    if (name.startsWith("eye")) {
      const at = b.bones[b.byName.get(name)].at;
      for (let a = 0; a < 3; a++) P[i * 3 + a] = at[a] + (P[i * 3 + a] - at[a]) * YOUNG.eye;
    }
    if (snub && /^(head|jaw|eye|nape)/.test(name)) [P[i * 3], P[i * 3 + 1]] = snub(P[i * 3], P[i * 3 + 1]);
  }
  if (snub)
    for (const bone of b.bones) if (/^(eye|jaw)/.test(bone.name)) bone.at = [...snub(bone.at[0], bone.at[1]), bone.at[2]];
  const legs = b.legs.filter((l) => l.kneeY && !l.splay && !l.hop && !l.waddle);
  if (!legs.length || legs.some((l) => l.bird)) return;
  const top = Math.min(...legs.map((l) => l.top)),
    tall = (y) => (y <= 0 ? y : Math.min(y, top) * YOUNG.leg + Math.max(0, y - top));
  for (let i = 1; i < P.length; i += 3) P[i] = tall(P[i]);
  for (const bone of b.bones) bone.at = [bone.at[0], tall(bone.at[1]), bone.at[2]];
  for (const l of legs) {
    const knee = tall(l.top + l.kneeY);
    l.top = tall(l.top);
    l.kneeY = knee - l.top;
    l.len = knee;
  }
  const rise = top * (YOUNG.leg - 1);
  b.sections = b.sections.map(([x, back, low, wide]) => [x, back + rise, tall(low), wide]);
  const H = b.H.bind(b);
  b.hy += rise;
  b.H = b.hy === H([0, 0])[1] ? H : (at) => H(at).map((v, i) => (i === 1 ? v + rise : v));
}
const BABY_HEAD = { four: 1.3, splay: 1.25, bird: 1.35, waddle: 1.12, hop: 1.25, fin: 1.3, seal: 1.12 };

function cast(sp, baby, male, fine) {
  const key = [sp, baby, male, fine].join();
  if (casts.has(key)) return casts.get(key);
  const b = new Beast({ seed: 11, grain: fine ? 1 : GRAIN });
  FAUNA[sp](b, { baby, male });
  if (b.maskOf) {
    const P = b.position,
      N = b.normal,
      F = b.pelt;
    for (let i = 0, j = 0; i < P.length; i += 3, j += 2)
      if (F[j] > 0) F[j] *= b.maskOf([P[i], P[i + 1], P[i + 2]], [N[i], N[i + 1], N[i + 2]]);
  }
  if (baby) grownDown(b);
  const baked = b.bake();
  if (COAT[sp]) comb(baked.geometry, b, COAT[sp]);
  const made = { ...baked, beast: { legs: b.legs, sections: b.sections, pitch: b.pitch, hx: b.hx, hy: b.hy, H: b.H, face: outline(baked.geometry, b), fan: b.fan, bones: b.bones, byName: b.byName } };
  casts.set(key, made);
  return made;
}
export const ORDER = Object.keys(FAUNA);
export function buildAnimal(sp, seed = 1, baby = false, fine = false) {
  const R = luck(seed),
    male = R() < 0.55,
    made = cast(sp, !!baby, TWO_LOOKS.has(sp) && male && !baby, fine);
  const { mesh, bone } = pose(made, pelt((baby && sp === "gallina" ? "" : PRINT[sp]) || "", Math.abs(seed) % 3, SMOOTH.has(sp) ? 0.15 : 1));
  const root = new THREE.Group();
  root.add(mesh);
  const kind = made.beast.legs.find((l) => l.waddle || l.splay || l.bird || l.hop || l.fin || l.seal),
    head = baby ? BABY_HEAD[kind ? ["waddle", "splay", "bird", "hop", "fin", "seal"].find((k) => kind[k]) : "four"] : 0.985 + R() * 0.045;
  root.userData = rig(root, made.beast, bone, sp, R, { head, young: baby });
  root.userData.male = male;
  root.scale.setScalar(baby ? 0.57 : 0.965 + R() * 0.07);
  bone.head.scale.setScalar(head);
  animate(root, 0.001);
  return root;
}
export function release(root) {
  root.traverse((m) => m.isSkinnedMesh && m.skeleton.dispose());
}
export { animate, bowReach, mouthOf };
