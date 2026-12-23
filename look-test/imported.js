import * as THREE from "three";
import { GLTFLoader, SkeletonUtils } from "./lib/addons.js";
import { groom, finish } from "./finish.js";
import { ager, babyStage, STAGES } from "./ager.js";

import {rigs} from "./content/rigs.js"
export {rigs}
const AGES = {
  cria: { size: 0.57, tone: [-0.05, 0.05] },
  joven: { size: 0.8, tone: [-0.02, 0.025] },
  adulto: { size: 1, tone: [0, 0] },
  viejo: { size: 0.98, tone: [-0.1, 0.035] },
};
const params = new URLSearchParams(location.search);
if (params.has("viejos")) rigs.caballo[0] = "Horse";
else rigs.cebra = ["Zebra", "Cebra", "sabana"];
export const TINT = { reno: [0.01, -0.22, 0.12], ciervopantano: [-0.025, 0.14, -0.03] };
const cache = new Map(),
  loader = new GLTFLoader(),
  remodeled = {
    ...(params.has("v2") ? { caballo: "HorseV2" } : {}),
    ...Object.fromEntries(params.getAll("m").map((pair) => pair.split(":"))),
  };
async function recoat(scene, url) {
  const coat = await new THREE.TextureLoader().loadAsync(url);
  coat.flipY = false;
  coat.colorSpace = THREE.SRGBColorSpace;
  coat.anisotropy = 4;
  scene.traverse((m) => {
    if (m.isMesh && m.material.map) m.material.map = coat;
  });
}
export function preload(id) {
  if (!cache.has(id))
    cache.set(
      id,
      loader
        .loadAsync("./m/" + (remodeled[id] || rigs[id][0]) + ".glb")
        .then(async (asset) => {
          groom(asset.scene);
          if (id === "cebra" && !remodeled[id]) await recoat(asset.scene, "./m/zebra-coat.webp");
          return asset;
        })
        .catch((err) => {
          cache.delete(id);
          throw err;
        }),
    );
  return cache.get(id);
}
export function rigged(asset, seed, baby, age = params.get("edad"), species) {
  const key = baby ? "cria" : AGES[age] ? age : "adulto";
  const stage = AGES[key];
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
  const pose = ager(model, key === "cria" ? babyStage(species) : STAGES[key]);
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
      .offsetHSL(TINT[species]?.[0] || 0, ((seed % 7) - 3) * 0.015 + stage.tone[0] + (TINT[species]?.[1] || 0), stage.tone[1] + (TINT[species]?.[2] || 0))
      .multiplyScalar(0.94 + (seed % 5) * 0.032);
  });
  root.scale.setScalar(scale);
  const namedActions = new Map(asset.animations.map(a => [a.name, mixer.clipAction(a)]));
  root.userData.update = (dt, moving, eating, action) => {
    const name = action === 'Low' ? 'Idle_Headlow' : action;
    const next = namedActions.get(name) || (moving ? walk : eating ? eat : idle);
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
