import * as THREE from "three";
import { GLTFLoader, SkeletonUtils } from "./lib/addons.js";
import { groom, finish } from "./finish.js";

export const rigs = {
  caballo: ["Horse", "Caballo", "granja"],
  burro: ["Donkey", "Burro", "granja"],
  alpaca: ["Alpaca", "Alpaca", "montana"],
  ciervo: ["Deer", "Ciervo", "bosque"],
  real: ["Stag", "Ciervo real", "bosque"],
  zorro: ["Fox", "Zorro", "bosque"],
  lobo: ["Wolf", "Lobo", "bosque"],
};
const AGES = {
  cria: { size: 0.57, head: 1.32, neck: 0.86, tail: 0.6, tone: [-0.05, 0.05] },
  joven: { size: 0.8, head: 1.13, neck: 0.94, tail: 0.85, tone: [-0.02, 0.025] },
  adulto: { size: 1, head: 1, neck: 1, tail: 1, tone: [0, 0] },
  viejo: { size: 0.98, head: 1, neck: 1, tail: 0.92, tone: [-0.1, 0.035], droop: 0.16 },
};
const params = new URLSearchParams(location.search);
const cache = new Map(),
  loader = new GLTFLoader(),
  remodeled = params.has("h") ? { caballo: "HorseH" } : params.has("v2") ? { caballo: "HorseV2" } : {};
export function preload(id) {
  if (!cache.has(id))
    cache.set(
      id,
      loader
        .loadAsync("./m/" + (remodeled[id] || rigs[id][0]) + ".glb")
        .then((asset) => {
          groom(asset.scene);
          return asset;
        })
        .catch((err) => {
          cache.delete(id);
          throw err;
        }),
    );
  return cache.get(id);
}
function ager(model, stage) {
  const bone = (name) => model.getObjectByName(name);
  const neck = bone("Neck1"),
    head = bone("Head"),
    tail = bone("Tail1");
  return () => {
    neck?.scale.setScalar(stage.neck);
    head?.scale.setScalar(stage.head / stage.neck);
    tail?.scale.setScalar(stage.tail);
    if (stage.droop) neck?.rotateX(stage.droop);
  };
}
export function rigged(asset, seed, baby, age = params.get("edad")) {
  const stage = AGES[baby ? "cria" : age] || AGES.adulto;
  const model = SkeletonUtils.clone(asset.scene),
    root = new THREE.Group();
  root.add(model);
  model.rotation.y = Math.PI / 2;
  const mixer = new THREE.AnimationMixer(model);
  const clip = (name) => mixer.clipAction(asset.animations.find((a) => a.name === name));
  const idle = clip("Idle"),
    walk = clip("Walk"),
    eat = clip("Eating");
  let current = idle;
  idle.play();
  const pose = ager(model, stage);
  mixer.update((seed % 11) * 0.13);
  pose();
  const box = new THREE.Box3().setFromObject(root, true);
  const scale = stage.size / box.getSize(new THREE.Vector3()).y;
  model.position.y -= box.min.y;
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    o.material = finish(o.material.clone());
    o.material.color
      .offsetHSL(0, ((seed % 7) - 3) * 0.015 + stage.tone[0], stage.tone[1])
      .multiplyScalar(0.94 + (seed % 5) * 0.032);
  });
  root.scale.setScalar(scale);
  root.userData.update = (dt, moving, eating) => {
    const next = moving ? walk : eating ? eat : idle;
    if (next !== current) {
      current.fadeOut(0.22);
      next.reset().fadeIn(0.22).play();
      current = next;
    }
    mixer.update(dt);
    pose();
  };
  return root;
}
