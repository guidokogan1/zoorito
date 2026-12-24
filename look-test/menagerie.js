import * as THREE from "three";
import { Beast, luck } from "./anatomy.js";
import { FAUNA } from "./fauna-index.js";
import { pose } from "./clay.js";
import { pelt } from "./pelt.js";

const PRINT = { elefante: "hide", rinoceronte: "hide", hipopotamo: "hide", cocodrilo: "scales", komodo: "scales", tortuga: "scales", avestruz: "feathers", flamenco: "feathers", pinguino: "feathers", tigre: "tigre", jaguar: "jaguar", guepardo: "guepardo", vaca: "vaca", jirafa: "jirafa", nu: "nu", cebra: "cebra" };
const SMOOTH = new Set(["elefante", "rinoceronte", "hipopotamo", "cocodrilo", "komodo", "tortuga", "avestruz", "flamenco", "pinguino"]);
const casts = new Map();

function cast(sp, baby, male) {
  const key = sp + (baby ? ":b" : "") + (male ? ":m" : "");
  if (casts.has(key)) return casts.get(key);
  const b = new Beast({ seed: 11 });
  FAUNA[sp](b, { baby, male });
  if (b.maskOf) {
    const P = b.position,
      N = b.normal,
      F = b.pelt;
    for (let i = 0, j = 0; i < P.length; i += 3, j += 2)
      if (F[j] > 0) F[j] *= b.maskOf([P[i], P[i + 1], P[i + 2]], [N[i], N[i + 1], N[i + 2]]);
  }
  const made = { ...b.bake(), beast: b };
  casts.set(key, made);
  return made;
}
export function sculptAnimal(sp, seed, baby = false) {
  const R = luck(seed),
    male = R() < 0.6,
    made = cast(sp, baby, sp === "leon" && male);
  const { mesh, bone } = pose(made, pelt(PRINT[sp] || "", seed % 3, SMOOTH.has(sp) ? 0.15 : 1));
  const root = new THREE.Group();
  root.add(mesh);
  root.userData = { sp, hg: bone.head, bone };
  return root;
}
