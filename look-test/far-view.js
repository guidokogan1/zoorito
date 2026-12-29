import * as THREE from "three";
import { coarseIndex, worthCoarse } from "./coarse.js";

const BEAST_CELLS = 13;
const THING_DETAIL = 0.3;
const CUT_SHARE = 0.25;
const MOST_CUT_MS = 40;
const WARM_EVERY = 6;
const cuts = new WeakMap();

const trianglesOf = (geometry) => (geometry.index || geometry.attributes.position).count / 3;

export function lighterOf(geometry) {
  return cut(geometry, THING_DETAIL);
}

function cut(geometry, cells) {
  if (cuts.has(geometry)) return cuts.get(geometry);
  let light = geometry;
  if (worthCoarse(trianglesOf(geometry))) {
    light = new THREE.BufferGeometry();
    for (const [name, attribute] of Object.entries(geometry.attributes)) if (!name.startsWith("skin")) light.setAttribute(name, attribute);
    light.setIndex(coarseIndex(geometry.attributes.position.array, geometry.index?.array, cells));
  }
  cuts.set(geometry, light);
  if (light !== geometry) geometry.addEventListener("dispose", () => light.dispose());
  return light;
}

function createFlock(scene, cells) {
  const flocks = new Map();
  return {
    begin() {
      for (const flock of flocks.values()) flock.used = 0;
    },
    put(id, geometry, material, matrix, casts) {
      let flock = flocks.get(id);
      if (!flock || flock.used === flock.mesh.instanceMatrix.count) flock = this.widen(id, flock, geometry, material, casts);
      flock.mesh.setMatrixAt(flock.used++, matrix);
    },
    widen(id, old, geometry, material, casts) {
      const mesh = new THREE.InstancedMesh(old ? old.mesh.geometry : cuts.get(geometry) || geometry, old ? old.mesh.material : material, (old?.used || 8) * 2);
      mesh.frustumCulled = false;
      mesh.castShadow = casts;
      mesh.receiveShadow = true;
      if (old) {
        mesh.instanceMatrix.array.set(old.mesh.instanceMatrix.array);
        scene.remove(old.mesh);
        old.mesh.dispose();
      }
      scene.add(mesh);
      const flock = { mesh, casts, used: old?.used || 0, whole: old ? old.whole : geometry };
      flocks.set(id, flock);
      return flock;
    },
    end() {
      for (const [id, { mesh, used }] of flocks) {
        mesh.count = used;
        mesh.instanceMatrix.needsUpdate = true;
        if (used) continue;
        scene.remove(mesh);
        mesh.dispose();
        flocks.delete(id);
      }
    },
    refine(until) {
      for (const { mesh, whole } of flocks.values()) {
        if (performance.now() > until) return;
        mesh.geometry = cut(whole, cells);
      }
    },
    show(on) {
      for (const { mesh } of flocks.values()) mesh.visible = on;
    },
    shade(on) {
      for (const { mesh, casts } of flocks.values()) mesh.castShadow = on && casts;
    },
    list: () => [...flocks].map(([id, { mesh, whole }]) => [id, mesh.count, trianglesOf(whole), trianglesOf(mesh.geometry)]),
    get kinds() {
      return flocks.size;
    },
    get rough() {
      return [...flocks.values()].filter(({ mesh, whole }) => !cuts.has(whole) || mesh.geometry !== cuts.get(whole)).length;
    },
  };
}

const showBranch = (branch, on) => {
  branch.visible = on;
  branch.matrixWorldAutoUpdate = on;
};

const place = new THREE.Matrix4();
const seat = new THREE.Vector3();
const lean = new THREE.Quaternion();
const upright = new THREE.Vector3(0, 1, 0);
const whole = new THREE.Vector3(1, 1, 1);

function bodyIn(beast) {
  if (beast.body) return beast.body;
  const inner = beast.root.children[0];
  let mesh = null;
  beast.go.traverse((node) => (mesh ||= node.isSkinnedMesh ? node : null));
  if (!mesh) return null;
  const local = new THREE.Matrix4();
  for (let node = mesh; node && node !== inner; node = node.parent) {
    node.updateMatrix();
    local.premultiply(node.matrix);
  }
  const size = inner.userData.size || inner.scale.x;
  local.premultiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2).scale(new THREE.Vector3(size, size, size)));
  return (beast.body = { mesh, local });
}

export function createFarView(scene) {
  const herd = createFlock(scene, BEAST_CELLS);
  const stock = createFlock(scene, THING_DETAIL);
  let on = false;
  let stale = true;
  let calm = 0;
  let lastFrame = 0;

  function firstThing(groups) {
    for (const { group } of groups)
      for (const root of group.children) {
        let found = null;
        root.traverse((node) => (found ||= node.isMesh && !cuts.has(node.geometry) ? node.geometry : null));
        if (found) return found;
      }
    return null;
  }

  function warm(beasts, groups) {
    if (calm++ % WARM_EVERY) return;
    const next = beasts.find((beast) => bodyIn(beast) && !cuts.has(beast.body.mesh.geometry));
    if (next) return cut(next.body.mesh.geometry, BEAST_CELLS);
    const thing = firstThing(groups);
    if (thing) cut(thing, THING_DETAIL);
  }

  function placeHerd(beasts, sees) {
    herd.begin();
    for (const beast of beasts) {
      const body = sees(beast.root.position) && bodyIn(beast);
      if (!body) continue;
      seat.copy(beast.root.position);
      lean.setFromAxisAngle(upright, beast.root.rotation.y);
      place.compose(seat, lean, whole).multiply(body.local);
      herd.put(beast.sp + (beast.baby ? "'" : "") + body.mesh.geometry.id, body.mesh.geometry, body.mesh.material, place, true);
    }
    herd.end();
  }

  function placeStock(groups) {
    stock.begin();
    for (const { group, kindOf } of groups) {
      group.updateMatrixWorld(true);
      for (const root of group.children) {
        const kind = kindOf?.(root);
        let part = 0;
        root.traverseVisible((node) => {
          if (node.isMesh) stock.put(kind ? kind + ":" + part++ : node.geometry.id + "/" + node.material.id, node.geometry, node.material, node.matrixWorld, node.castShadow);
        });
      }
    }
    stock.end();
  }

  return {
    get on() {
      return on;
    },
    get kinds() {
      return herd.kinds + stock.kinds;
    },
    get rough() {
      return herd.rough + stock.rough;
    },
    list: () => [herd.list(), stock.list()],
    touch() {
      stale = true;
    },
    frame(wanted, { beasts, groups, busy, sees, grand, shaded = true }) {
      if (wanted !== on) {
        on = wanted;
        stale = true;
        for (const { group } of groups) showBranch(group, !on);
        herd.show(on);
        stock.show(on);
      }
      const now = performance.now();
      const until = now + Math.min(MOST_CUT_MS, (now - lastFrame) * CUT_SHARE);
      lastFrame = now;
      if (!on) return grand && warm(beasts, groups);
      if (stale || busy) {
        for (const { group } of groups) group.visible = true;
        placeStock(groups);
        for (const { group } of groups) group.visible = false;
        stale = busy;
      }
      placeHerd(beasts, sees);
      herd.shade(shaded);
      stock.shade(shaded);
      herd.refine(until);
      stock.refine(until);
    },
  };
}
