import * as THREE from "three";
import { Beast, luck } from "./anatomy.js";
import { FAUNA } from "./fauna-index.js";
import { pose } from "./clay.js";
import { pelt } from "./pelt.js";
import { animate, rig } from "./gait.js";

const PRINT = { elefante: "hide", rinoceronte: "hide", hipopotamo: "hide", cocodrilo: "scales", komodo: "scales", tortuga: "scales", avestruz: "feathers", flamenco: "feathers", pinguino: "feathers", tigre: "tigre", jaguar: "jaguar", guepardo: "guepardo", vaca: "vaca", jirafa: "jirafa", nu: "nu", cebra: "cebra", ciervo: "ciervo", nessie: "nessie", pony: "pinto" };
const SMOOTH = new Set(["elefante", "rinoceronte", "hipopotamo", "cocodrilo", "komodo", "tortuga", "avestruz", "flamenco", "pinguino", "nessie"]);
const casts = new Map();

const GRAIN = 1.32;
const BABY_HEAD = { four: 1.3, splay: 1.25, bird: 1.35, waddle: 1.12, hop: 1.25, fin: 1.3 };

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
  const made = { ...b.bake(), beast: { legs: b.legs, sections: b.sections, pitch: b.pitch, hx: b.hx, hy: b.hy, H: b.H, bones: b.bones, byName: b.byName } };
  casts.set(key, made);
  return made;
}
export const ORDER = Object.keys(FAUNA);
export function buildAnimal(sp, seed = 1, baby = false, fine = false) {
  const R = luck(seed),
    male = R() < 0.55,
    made = cast(sp, !!baby, sp === "leon" && male && !baby, fine);
  const { mesh, bone } = pose(made, pelt(PRINT[sp] || "", Math.abs(seed) % 3, SMOOTH.has(sp) ? 0.15 : 1));
  const root = new THREE.Group();
  root.add(mesh);
  root.userData = rig(root, made.beast, bone, sp, R);
  root.scale.setScalar(baby ? 0.57 : 0.965 + R() * 0.07);
  bone.head.scale.setScalar(baby ? BABY_HEAD[root.userData.kind] : 0.985 + R() * 0.045);
  animate(root, 0.001);
  return root;
}
export function release(root) {
  root.traverse((m) => m.isSkinnedMesh && m.skeleton.dispose());
}
export { animate };
