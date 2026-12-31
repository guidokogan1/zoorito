import * as THREE from "three";
import { createPacer, MAP_RATIOS, mapRatioFor } from "./quality.js";
import { whenCompiled } from "./warm.js";
import { landmarkFor, hasLandmark } from "./landmarks.js";
import { ISLAND_RADIUS, ISLAND_DEPTH, PEN_RADIUS, PEN_SPOTS, decorSpots, planFor, seeded } from "./island-layout.js";
import { createLand, reshape, terrainFor } from "./map-terrain.js";
import { stillness } from "./stillness.js";

export { ISLAND_RADIUS, ISLAND_DEPTH, PEN_RADIUS, PEN_SPOTS, decorSpots };

const WORLD_GAP = 46;
export const FIELD_FRAME = { halfWidth: 7.4, depth: 12.2 };
const FIELD_LEVEL = 0.552;
const TILT_WIDE = (28 * Math.PI) / 180;
const TILT_TALL = (62 * Math.PI) / 180;
export const tiltFor = (aspect) => (aspect >= 1 ? TILT_WIDE : TILT_TALL + (TILT_WIDE - TILT_TALL) * Math.max(0, (aspect - 0.5) / 0.5));
const SOIL_BUDGET = 6;
const KEEP_NEAR = 2;
const QUIET = 0.1;
const CLAY = "#efe9dc";
const CLAY_GROUND = "#f4efe5";
const CLAY_DIRT = "#e2dace";
const PROP_HEIGHT = { palmera: 3.2, arbol: 3, pino: 3.4, arbusto: 1.3, flores: 0.55, banco: 0.85, fuente: 1.7, piedra: 0.7, tronco: 0.6 };
const DECOR = {
  pradera: ["arbol", "arbusto", "flores", "arbol", "flores", "arbusto", "tronco"],
  zoo: ["pino", "banco", "flores", "pino", "arbusto", "banco", "flores"],
  desierto: ["piedra", "tronco", "piedra", "arbusto", "piedra", "tronco"],
  sabana: ["arbol", "arbusto", "piedra", "arbol", "flores", "arbusto"],
  rio: ["arbusto", "arbol", "flores", "piedra", "arbusto", "flores"],
  selva: ["pino", "arbol", "arbusto", "flores", "pino", "arbusto"],
  pantano: ["arbusto", "tronco", "arbol", "arbusto", "flores", "tronco"],
  polo: ["pino", "piedra", "pino", "tronco", "piedra", "pino"],
  jungla: ["arbol", "arbusto", "arbol", "flores", "arbol", "arbusto"],
  granzoo: ["fuente", "banco", "flores", "arbol", "banco", "flores"],
  islas: ["palmera", "piedra", "palmera", "arbusto", "palmera", "tronco"],
  montana: ["pino", "piedra", "pino", "flores", "piedra", "arbusto"],
  refugio: ["arbol", "arbusto", "arbol", "tronco", "flores", "arbusto"],
  noche: ["pino", "arbusto", "flores", "pino", "arbol", "arbusto"],
  huerta: ["arbusto", "arbol", "flores", "arbusto", "tronco", "flores"],
};
export const BIOME_LOOK = {
  pradera: { sky: "#e4ecd3", grass: "#8cc152", pad: "#d5e6a8" },
  zoo: { sky: "#d7e9e1", grass: "#6fb35f", pad: "#cfe5b4" },
  desierto: { sky: "#f2e8d2", grass: "#e0c184", pad: "#f1dfb5" },
  sabana: { sky: "#efe4c7", grass: "#c3b85e", pad: "#e6dda2" },
  rio: { sky: "#d6e9ef", grass: "#7cc07a", pad: "#cfe7bf" },
  selva: { sky: "#dcd9ec", grass: "#55a35a", pad: "#c3e0ad" },
  pantano: { sky: "#d8e4dc", grass: "#6f9a58", pad: "#c9dcb4" },
  polo: { sky: "#e6eef3", grass: "#e9f1f4", pad: "#b9d6e2" },
  jungla: { sky: "#d5e6d6", grass: "#3f9a48", pad: "#b9dca2" },
  granzoo: { sky: "#f1e7d0", grass: "#7cbf5c", pad: "#e8dcae" },
  islas: { sky: "#d9ecec", grass: "#b9b068", pad: "#efe3b8" },
  montana: { sky: "#cfe0ee", grass: "#8fb36a", pad: "#dfe9cf" },
  refugio: { sky: "#dcebe0", grass: "#5fa873", pad: "#cde6c4" },
  huerta: { sky: "#f0ead0", grass: "#93bf56", pad: "#dfe8b0" },
  noche: { sky: "#4a5a98", grass: "#4f7f6c", pad: "#a9cbb0" },
};




export const fullBleed = (aspect) => aspect < 1;

export function cameraDistance(aspect, fov, fill = 1, tilt = tiltFor(aspect), field = fullBleed(aspect)) {
  const half = (fov * Math.PI) / 360;
  const halfWidth = field ? FIELD_FRAME.halfWidth : ISLAND_RADIUS * 1.04;
  const depth = field ? FIELD_FRAME.depth : ISLAND_DEPTH;
  const wide = halfWidth / (Math.tan(half) * aspect);
  const tall = (depth * Math.sin(tilt) + 2.4 * Math.cos(tilt)) / (Math.tan(half) * fill);
  return Math.max(wide, tall);
}

export function fieldSpots(world, count = 8, allowed = () => true) {
  const rand = seeded(world * 131 + 7);
  const spots = [];
  for (let tries = 0; spots.length < count && tries < 600; tries++) {
    const x = (rand() * 2 - 1) * 12;
    const z = (rand() * 2 - 1) * 22;
    const outside = (x / ISLAND_RADIUS) ** 2 + (z / ISLAND_DEPTH) ** 2 > 1.12;
    const nearOther = spots.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < 3.2);
    if (outside && !nearOther && allowed(x, z)) spots.push([x, z]);
  }
  return spots;
}

function mergeParts(parts) {
  const positions = [];
  const normals = [];
  const normalMatrix = new THREE.Matrix3();
  for (const [source, matrix] of parts) {
    const flat = source.index ? source.toNonIndexed() : source;
    flat.applyMatrix4(matrix);
    normalMatrix.getNormalMatrix(matrix);
    positions.push(...flat.attributes.position.array);
    normals.push(...flat.attributes.normal.array);
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return merged;
}

function placed(x, y, z, rx = 0, ry = 0) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0)), new THREE.Vector3(1, 1, 1));
}

function bridgePart(x, z, heading) {
  const across = (side, y) => placed(x + Math.cos(heading) * side, y, z - Math.sin(heading) * side, 0, heading);
  return [
    [new THREE.BoxGeometry(1.15, 0.09, 0.64), across(0, 0.66)],
    ...[-0.55, 0.55].flatMap((side) => [
      [new THREE.BoxGeometry(0.1, 0.95, 0.1), across(side, 0.6)],
      [new THREE.BoxGeometry(0.08, 0.08, 0.74), across(side, 1.05)],
    ]),
  ];
}

function fitHeight(object, height) {
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object, true);
  const size = box.getSize(new THREE.Vector3());
  if (size.y > 0) object.scale.multiplyScalar(height / size.y);
  object.updateMatrixWorld(true);
  const after = new THREE.Box3().setFromObject(object, true);
  object.position.y -= after.min.y;
  return object;
}

const TYPICAL_SPAN = 2.2;
const SPAN_POWER = 0.55;
const PEN_FILL = { base: 1.18, least: 0.58, most: 1.36 };

function fitPen(object) {
  object.updateMatrixWorld(true);
  const size = new THREE.Box3().setFromObject(object, true).getSize(new THREE.Vector3());
  const span = Math.max(size.x, size.z, size.y * 0.75);
  const share = PEN_FILL.base * (span / TYPICAL_SPAN) ** SPAN_POWER;
  return fitLength(object, PEN_RADIUS * Math.min(PEN_FILL.most, Math.max(PEN_FILL.least, share)));
}

function fitLength(object, length) {
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object, true);
  const size = box.getSize(new THREE.Vector3());
  const span = Math.max(size.x, size.z, size.y * 0.75);
  if (span > 0) object.scale.multiplyScalar(length / span);
  object.updateMatrixWorld(true);
  const after = new THREE.Box3().setFromObject(object, true);
  const center = after.getCenter(new THREE.Vector3());
  object.position.x -= center.x;
  object.position.z -= center.z;
  object.position.y -= after.min.y;
  return object;
}

function remember(root) {
  root.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
    node.userData.paint = node.material;
  });
  return root;
}

function setClay(root, clay, material) {
  root.traverse((node) => {
    if (node.isMesh) node.material = clay ? material : node.userData.paint;
  });
}

export function createIslandMap({ renderer, props, modelOf, worlds }) {
  const pacer = createPacer();
  let sharpness = 0;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 400);
  const clay = new THREE.MeshLambertMaterial({ color: CLAY });
  const clayGround = new THREE.MeshLambertMaterial({ color: CLAY_GROUND });
  const clayDirt = new THREE.MeshLambertMaterial({ color: CLAY_DIRT });
  const wood = new THREE.MeshLambertMaterial({ color: "#9a6a3f" });
  const sand = new THREE.MeshLambertMaterial({ color: "#f3e3bd" });
  const ring = new THREE.MeshBasicMaterial({ color: "#ff6a2b" });
  const hitMaterial = new THREE.MeshBasicMaterial({ visible: false });
  const hemi = new THREE.HemisphereLight("#fffaf0", "#b5a98e", 1.5);
  const sun = new THREE.DirectionalLight("#fff4e2", 2.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 90 });
  sun.shadow.bias = -0.0006;
  scene.add(hemi, sun, sun.target);

  const mixers = [];
  let clock = 0;
  const stillMotion = stillness;
  const bounces = [];
  const arrivals = [];
  const islands = worlds.map((world, w) => buildIsland(world, w));
  const focus = new THREE.Vector3(islands[0].center.x, 0, 0);
  const focusGoal = focus.clone();
  const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(PEN_RADIUS + 0.28, 0.13, 8, 64), ring);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.66;
  ringMesh.visible = false;
  scene.add(ringMesh);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let world = 0;
  let time = 0;

  function buildIsland(worldInfo, w) {
    const look = BIOME_LOOK[worldInfo.biome] || BIOME_LOOK.pradera;
    const group = new THREE.Group();
    group.position.x = w * WORLD_GAP;
    const { seed = w } = worldInfo;
    const kinds = DECOR[worldInfo.biome] || DECOR.pradera;
    const tall = Array.from({ length: kinds.length + 3 }, (_, i) => PROP_HEIGHT[kinds[i % kinds.length]] || 1);
    const plan = planFor(worldInfo.biome);
    const site = terrainFor(worldInfo.biome, plan);
    const { clear = () => true, rim } = site;
    const ashore = (x, z) => Math.hypot(x / ISLAND_RADIUS, z / ISLAND_DEPTH) < 0.9 * rim((Math.atan2(z / ISLAND_DEPTH, x / ISLAND_RADIUS) + Math.PI * 2) % (Math.PI * 2));
    const spots = decorSpots(seed, tall.length, hasLandmark(worldInfo.biome), { tall, plan, allowed: (x, z) => clear(x, z) && ashore(x, z) });
    const farSpots = fieldSpots(seed, 8, clear);
    const land = createLand({ biome: worldInfo.biome, plan, spots: [...spots, ...farSpots] }, look.grass, WORLD_GAP / 2, 60);
    const { terrain } = land;
    const groundAt = (x, z) => FIELD_LEVEL + terrain.height(x, z);
    const { top, field } = land;
    top.position.y = 0;
    const dirt = new THREE.Mesh(
      reshape(new THREE.CylinderGeometry(ISLAND_RADIUS * 0.98, ISLAND_RADIUS * 0.36, 5.6, 40, 2), rim),
      new THREE.MeshLambertMaterial({ color: "#8a5a36" }),
    );
    dirt.position.y = -3.35;
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 2), new THREE.MeshLambertMaterial({ color: "#9b6a44" }));
    rock.position.set(-1.6, -6.6, 2.2);
    rock.rotation.set(0.4, 0.7, 0.2);
    const base = new THREE.Group();
    base.add(top, dirt, rock);
    base.scale.z = ISLAND_DEPTH / ISLAND_RADIUS;
    top.scale.z = 1 / base.scale.z;
    remember(base);
    top.castShadow = false;
    group.add(base);
    const pens = worldInfo.levels.map((level, i) => {
      const [x, z] = plan.pens[i] || plan.pens.at(-1);
      const pen = new THREE.Group();
      pen.position.set(x, 0.55, z);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(PEN_RADIUS, PEN_RADIUS, 0.08, 48), new THREE.MeshLambertMaterial({ color: look.pad }));
      pad.position.y = 0.04;
      const fenceParts = [];
      const posts = 14;
      for (let k = 0; k < posts; k++) {
        const angle = (k / posts) * Math.PI * 2;
        fenceParts.push([new THREE.BoxGeometry(0.16, 0.95, 0.16), placed(Math.cos(angle) * PEN_RADIUS, 0.47, Math.sin(angle) * PEN_RADIUS)]);
      }
      for (const height of [0.42, 0.78]) fenceParts.push([new THREE.TorusGeometry(PEN_RADIUS, 0.055, 5, 56), placed(0, height, 0, Math.PI / 2)]);
      const fence = new THREE.Mesh(mergeParts(fenceParts), wood);
      const body = new THREE.Group();
      body.rotation.y = (i % 2 ? -0.55 : 0.55) + Math.PI * 0.08;
      const hit = new THREE.Mesh(new THREE.CylinderGeometry(PEN_RADIUS + 0.4, PEN_RADIUS + 0.4, 3.6, 16), hitMaterial);
      hit.position.y = 1.8;
      hit.userData.level = level.index;
      const art = new THREE.Group();
      art.add(pad, fence, body);
      remember(art);
      pad.castShadow = false;
      pen.add(art, hit);
      group.add(pen);
      const spot = { level: level.index, pen, art, hit, painted: true, local: new THREE.Vector3(x, 0.55, z) };
      arrivals.push({ world: w, spot, body, animal: level.animal });
      return spot;
    });
    const tiles = [];
    const planks = [];
    plan.pens.slice(0, worldInfo.levels.length).forEach(([x, z], i, list) => {
      const next = list[i + 1];
      if (!next) return;
      const dx = next[0] - x;
      const dz = next[1] - z;
      const length = Math.hypot(dx, dz);
      const steps = Math.floor((length - PEN_RADIUS * 2 - 0.4) / 0.7);
      for (let step = 0; step < steps; step++) {
        const t = (PEN_RADIUS + 0.45 + step * 0.7) / length;
        const at = [x + dx * t, z + dz * t];
        const heading = Math.atan2(dx, dz);
        if (terrain.wet(...at)) planks.push(...bridgePart(...at, heading));
        else tiles.push([new THREE.BoxGeometry(0.42, 0.06, 0.62), placed(at[0], 0.58, at[1], 0, heading)]);
      }
    });
    const path = new THREE.Mesh(mergeParts(tiles), sand);
    path.receiveShadow = true;
    if (planks.length) path.add(new THREE.Mesh(mergeParts(planks), wood));
    group.add(path);
    const decor = new THREE.Group();
    spots.forEach(([x, z], i) => {
      const make = props[kinds[i % kinds.length]];
      if (!make) return;
      const prop = fitHeight(make(), PROP_HEIGHT[kinds[i % kinds.length]] || 1);
      const holder = new THREE.Group();
      holder.add(prop);
      holder.position.set(x, groundAt(x, z), z);
      holder.rotation.y = i * 1.7;
      decor.add(holder);
    });
    const landmark = landmarkFor(worldInfo.biome);
    if (landmark) decor.add(landmark);
    remember(decor);
    group.add(decor);
    field.position.y = FIELD_LEVEL;
    field.receiveShadow = true;
    remember(field);
    field.castShadow = false;
    group.add(field);
    const outer = new THREE.Group();
    farSpots.forEach(([x, z], i) => {
      const kind = kinds[(i + 2) % kinds.length];
      const make = props[kind];
      if (!make) return;
      const holder = new THREE.Group();
      holder.add(fitHeight(make(), PROP_HEIGHT[kind] || 1));
      holder.position.set(x, groundAt(x, z), z);
      holder.rotation.y = i * 2.3;
      outer.add(holder);
    });
    remember(outer);
    group.add(outer);
    scene.add(group);
    return { group, base, top, dirt, rock, pens, decor, path, field, outer, look, landmark, land, open: false, center: group.position.clone(), biome: worldInfo.biome };
  }

  function paint(progress) {
    islands.forEach((island, w) => {
      const open = progress.worldOpen(w);
      island.open = open;
      setClay(island.decor, !open, clay);
      setClay(island.outer, !open, clay);
      island.field.material = open ? island.field.userData.paint : clayGround;
      island.top.material = open ? island.top.userData.paint : clayGround;
      island.dirt.material = open ? island.dirt.userData.paint : clayDirt;
      island.rock.material = open ? island.rock.userData.paint : clayDirt;
      for (const pen of island.pens) {
        const won = progress.won(pen.level);
        pen.painted = won;
        setClay(pen.art, !won, clay);
      }
    });
  }

  function celebrate(level) {
    const pen = penOf(level);
    if (!pen) return;
    if (stillness.matches) return;
    setClay(pen.art, true, clay);
    pen.painted = false;
    bounces.push({ pen, t: -0.55 });
  }

  function penOf(level) {
    for (const island of islands) for (const pen of island.pens) if (pen.level === level) return pen;
    return null;
  }

  function worldOf(level) {
    return islands.findIndex((island) => island.pens.some((pen) => pen.level === level));
  }

  function tillSoil() {
    if (time < quietTill) return;
    const near = [world, world + 1, world - 1].map((w) => islands[w]).filter(Boolean);
    const flat = near.find(({ land }) => !land.raised);
    if (flat) flat.land.raise();
    near.find(({ land, open }) => open && !land.painted)?.land.paint(SOIL_BUDGET);
  }

  function show(w, instant = false) {
    pacer.rest();
    quietTill = time + QUIET;
    world = Math.max(0, Math.min(islands.length - 1, w));
    focusGoal.set(islands[world].center.x, 0, 0);
    islands.forEach(({ land }, i) => Math.abs(i - world) > KEEP_NEAR && land.forget());
    if (instant) focus.copy(focusGoal);
    scene.background = new THREE.Color(islands[world].look.sky);
    return world;
  }

  function mark(level) {
    const pen = penOf(level);
    ringMesh.visible = !!pen;
    if (pen) pen.pen.getWorldPosition(ringMesh.position).setY(0.66);
  }

  let settling = false;
  let quietTill = 0;
  function settle() {
    if (!arrivals.length || settling || time < quietTill) return;
    let next = 0;
    arrivals.forEach((a, i) => {
      if (Math.abs(a.world - world) < Math.abs(arrivals[next].world - world)) next = i;
    });
    const [{ world: home, spot, body, animal }] = arrivals.splice(next, 1),
      model = modelOf(animal);
    if (!model) return;
    fitPen(model.object);
    remember(model.object);
    if (!spot.painted) setClay(model.object, true, clay);
    renderer.compile(model.object, camera, scene);
    settling = true;
    whenCompiled(renderer).then(() => {
      settling = false;
      body.add(model.object);
    });
    if (model.mixer) mixers.push({ mixer: model.mixer, world: home });
  }

  function sharpen(width, height) {
    if (document.visibilityState !== "visible") pacer.rest();
    else sharpness = Math.min(MAP_RATIOS.length - 1, sharpness + pacer.stepsDown(performance.now() / 1000));
    const ratio = mapRatioFor(sharpness, width, height, devicePixelRatio);
    if (Math.abs(ratio - renderer.getPixelRatio()) > 0.001) renderer.setPixelRatio(ratio);
  }

  function frame(dt, view) {
    time += dt;
    settle();
    const width = renderer.domElement.clientWidth || innerWidth;
    const height = renderer.domElement.clientHeight || innerHeight;
    sharpen(width, height);
    tillSoil();
    camera.aspect = width / height;
    const usable = Math.max(0.35, (height - view.top - view.bottom) / height);
    const tilt = tiltFor(camera.aspect);
    const distance = cameraDistance(camera.aspect, camera.fov, usable * 0.98, tilt);
    focus.lerp(focusGoal, Math.min(1, dt * 4.5));
    camera.position.set(focus.x, Math.sin(tilt) * distance, Math.cos(tilt) * distance);
    camera.lookAt(focus.x, -1.2, 0);
    camera.setViewOffset(width, height, 0, -(view.top - view.bottom) / 2, width, height);
    camera.updateProjectionMatrix();
    sun.position.set(focus.x - 14, 34, 22);
    sun.target.position.set(focus.x, 0, 0);
    const field = fullBleed(camera.aspect);
    islands.forEach((island) => {
      island.group.visible = Math.abs(island.center.x - focus.x) < WORLD_GAP * 0.9;
      island.field.visible = field;
      island.base.visible = !field;
      island.outer.visible = field;
    });
    for (const { mixer, world: home } of mixers) if (islands[home].group.visible) mixer.update(dt);
    clock += dt;
    if (!stillMotion.matches) for (const island of islands) if (island.open && island.group.visible) island.landmark?.userData.tick?.(clock);
    const pulse = 1 + Math.sin(time * 3.2) * 0.035;
    ringMesh.scale.set(pulse, pulse, pulse);
    for (let i = bounces.length - 1; i >= 0; i--) {
      const bounce = bounces[i];
      bounce.t += dt;
      if (bounce.t < 0) continue;
      if (!bounce.pen.painted) {
        setClay(bounce.pen.art, false, clay);
        bounce.pen.painted = true;
      }
      const k = Math.min(1, bounce.t / 0.6);
      const s = 1 + Math.sin(k * Math.PI) * 0.18;
      bounce.pen.art.scale.set(s, s, s);
      if (k >= 1) bounces.splice(i, 1);
    }
    renderer.render(scene, camera);
  }

  function project(level) {
    const pen = penOf(level);
    if (!pen) return null;
    const point = pen.pen.getWorldPosition(new THREE.Vector3());
    point.z += PEN_RADIUS;
    point.y += 0.5;
    point.project(camera);
    const width = renderer.domElement.clientWidth || innerWidth;
    const height = renderer.domElement.clientHeight || innerHeight;
    return { x: (point.x * 0.5 + 0.5) * width, y: (-point.y * 0.5 + 0.5) * height, behind: point.z > 1 };
  }

  function pick(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(islands[world].pens.map((pen) => pen.hit), false);
    return hits.length ? hits[0].object.userData.level : null;
  }

  function settled() {
    return focus.distanceTo(focusGoal) < 0.05 && !bounces.length;
  }

  return { paint, celebrate, show, mark, frame, project, pick, worldOf, settled, get world() { return world; }, get count() { return islands.length; }, scene, camera };
}
