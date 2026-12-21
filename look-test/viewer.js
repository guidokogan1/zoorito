import {SpeciesChip} from "./ui/assets.js";
import * as THREE from "three";
import { speciesCard } from "./species-card.js";
import { SP } from "./animal-catalog.js";
import { loadCoats } from "./coats.js";
import { rigs, preload, rigged } from "./imported.js?v=lab-activity-1";
import { activities } from "./activities.js";
import { habitatGesture } from "./activity-gestures.js";
import { labHabitat, sampleActivity } from "./lab-habitat.js";
import { SPEC as generated, ORDER as order, animate, buildAnimal, release } from "./animals.js";
const SPEC = { ...generated };
for (const [id, [, n, hab]] of Object.entries(rigs)) SPEC[id] = { n, hab };
const ORDER = [...new Set([...order, ...Object.keys(rigs)])],
  assets = {};
const create = (sp, seed, baby = false, detail = false) =>
  rigs[sp] ? rigged(assets[sp], seed, baby, undefined, sp) : buildAnimal(sp, seed, baby, detail);
function dispose(model) {
  if (!model.userData.update) return release(model);
  model.traverse((o) => {
    if (o.isMesh) {
      o.skeleton?.dispose();
      o.material.dispose();
    }
  });
}
const $ = (id) => document.getElementById(id);
const host = $("stage"),
  scene = new THREE.Scene(),
  cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.append(renderer.domElement);
const light = (color, power, x, y, z) => {
  const sun = new THREE.DirectionalLight(color, power);
  sun.position.set(x, y, z);
  scene.add(sun);
  return sun;
};
scene.add(new THREE.HemisphereLight("#fffdfa", "#ffd5b0", 1.07));
const key = light("#fff0d4", 2.29, 4, 6, 3);
key.castShadow = true;
key.shadow.mapSize.set(1536, 1536);
Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.1, far: 20 });
key.shadow.normalBias = 0.012;
key.shadow.bias = -0.00015;
key.shadow.camera.updateProjectionMatrix();
light("#ffda96", 2.4, -3, 4, -4);
light("#c9ddff", 0.89, -4, 2, 5);
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(32, 32),
  new THREE.ShadowMaterial({ color: "#3e201a", opacity: 0.32 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
const gradient = document.createElement("canvas");
gradient.width = gradient.height = 128;
const ctx = gradient.getContext("2d"),
  shade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
shade.addColorStop(0, "#49281788");
shade.addColorStop(0.48, "#582f1d44");
shade.addColorStop(1, "#48291b00");
ctx.fillStyle = shade;
ctx.fillRect(0, 0, 128, 128);
const ao = new THREE.MeshBasicMaterial({
  map: new THREE.CanvasTexture(gradient),
  transparent: true,
  depthWrite: false,
});
const pivot = new THREE.Group();
scene.add(pivot);
const preview = labHabitat();
scene.add(preview.group);
const habitats = {
  sabana: "Sabana",
  granja: "Granja",
  bosque: "Bosque",
  selva: "Selva",
  desierto: "Desierto",
  rio: "Río",
  montana: "Montaña",
  bambu: "Bosque de bambú",
};
let id = ORDER.includes(location.hash.slice(1)) ? location.hash.slice(1) : "leon",
  seed = 1,
  baby = false,
  walk = false,
  eat = false,
  ideal = false,
  previewTime = 0,
  displayedSpecies, adultLength, adultOrigin,
  offsetX = 0,
  offsetY = 0,
  yaw = -0.61,
  zoom = 1,
  pitch = 0.134,
  span,
  height,
  models = [];
const fit = () => {
  const w = host.clientWidth,
    h = host.clientHeight;
  if (!w || !h || span === undefined) return;
  renderer.setSize(w, h);
  const portrait = w < h;
  const half =
    Math.max((height + span * 0.11) / (portrait ? 1.02 : 1.35), (span * h) / (w * (portrait ? 1.89 : 1.34))) /
    zoom * (ideal ? 1.65 : 1);
  cam.top = half;
  cam.bottom = -half;
  cam.right = (half * w) / h;
  cam.left = -cam.right;
  const limit = Math.max(0, zoom - 1);
  offsetX = THREE.MathUtils.clamp(offsetX, -span * 0.4 * limit, span * 0.4 * limit);
  offsetY = THREE.MathUtils.clamp(offsetY, -height * 0.44 * limit, height * 0.44 * limit);
  const cy = height * 0.5 - half * (portrait ? 0.045 : 0.08) + offsetY;
  cam.position.set(offsetX, cy + Math.sin(pitch) * 10, Math.cos(pitch) * 10);
  cam.lookAt(offsetX, cy, 0);
  cam.updateProjectionMatrix();
};
new ResizeObserver(fit).observe(host);
let selection = 0;
async function display() {
  const seq = ++selection;
  if (rigs[id]) {
    $("loading").textContent = "Preparando el laboratorio…";
    $("loading").hidden = false;
    try {
      assets[id] = await preload(id);
    } catch (e) {
      if (seq === selection) $("loading").textContent = "No se pudo cargar el animal.";
      return;
    }
    if (seq !== selection) return;
  }
  $("loading").hidden = true;
  for (const item of pivot.children) dispose(item);
  pivot.clear();
  models = [];
  host.parentElement.classList.toggle(
    "meadow",
    ["granja", "montana", "bambu", "bosque", "selva"].includes(SPEC[id].hab),
  );
  const adult = create(id, seed, false, true);
  const box = new THREE.Box3().setFromObject(adult, true);
  const mid = box.getCenter(new THREE.Vector3()),
    size = box.getSize(new THREE.Vector3());
  const scale = 2.8 / Math.max(size.x, size.y);
  pivot.scale.setScalar(scale);
  height = size.y * scale;
  displayedSpecies = id;
  adultLength = size.x * scale;
  adultOrigin = baby ? -.236 : 0;
  span = size.x * scale * (baby ? 1.49 : 1);
  function add(m, x, z, k) {
    m.position.set(x - mid.x * k, 0, z);
    models.push(m);
    pivot.add(m);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(size.x * k * 0.98, size.z * k * 1.95), ao);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x - mid.x * k, 0.002, z);
    pivot.add(shadow);
  }
  add(adult, baby ? -size.x * 0.236 : 0, baby ? -0.1 : 0, 1);
  if (baby) add(create(id, seed + 17, true, true), size.x * 0.42, size.z * 0.68, 0.57);
  $("animal").textContent = SPEC[id].n;
  $("habitat").textContent = habitats[SPEC[id].hab];
  for (const el of $("strip").children) el.setAttribute("aria-pressed", el.dataset.id === id);
  updatePreview();
  fit();
}
function select(sp) {
  id = sp;
  zoom = 1;
  offsetX = offsetY = 0;
  yaw = -0.61;
  pitch = 0.134;
  display();
  history.replaceState(null, "", "#" + id);
  document.querySelector('[data-id="' + id + '"]').scrollIntoView({ inline: "center", block: "nearest" });
}
const step = (d) => select(ORDER[(ORDER.indexOf(id) + d + ORDER.length) % ORDER.length]);
$("prev").onclick = () => step(-1);
$("next").onclick = () => step(1);
$("seed").onclick = () => {
  seed = (seed * 7919 + 13) % 1000003;
  display();
};
$("baby").onclick = () => {
  $("baby").setAttribute("aria-pressed", (baby = !baby));
  display();
};
function updatePreview() {
  previewTime = 0;
  preview.group.visible = ideal && !!displayedSpecies;
  $("activityCaption").hidden = !ideal;
  if (ideal && displayedSpecies) {
    preview.show(displayedSpecies,adultLength,height,adultOrigin);
    $("activityCaption").textContent = activities[displayedSpecies][2];
  }
}
function pose(moving, eating, exceptional = false) {
  ideal = exceptional;
  walk = moving;
  eat = eating;
  $("ideal").setAttribute("aria-pressed",ideal);
  $("walk").setAttribute("aria-pressed", walk);
  $("eat").setAttribute("aria-pressed", eat);
  $("walk").textContent = walk ? "Detener" : "Caminar";
  updatePreview();
  fit();
}
$("walk").onclick = () => pose(!walk, false);
$("eat").onclick = () => pose(false, !eat);
$("ideal").onclick = () => pose(false, false, !ideal);
// Keep the point under the pointer or between the fingers in focus.
const adjust = (k, x, y) => {
  const rect = host.getBoundingClientRect();
  const previous = zoom;
  zoom = THREE.MathUtils.clamp(k * zoom, 0.65, 2.8);
  if (x !== undefined) {
    const step = ((2 * cam.top) / rect.height) * (1 - previous / zoom);
    offsetX += (x - rect.left - rect.width * 0.5) * step;
    offsetY -= (y - rect.top - rect.height * 0.5) * step;
  }
  fit();
};
const pan = (dx, dy) => {
  const k = (2 * cam.top) / host.clientHeight;
  offsetX -= dx * k;
  offsetY += dy * k;
  fit();
};
$("in").onclick = () => adjust(1.2);
$("out").onclick = () => adjust(1 / 1.2);
$("reset").onclick = () => select(id);
const speciesDialog = $("speciesDialog");
$("openCard").onclick = () => {
  $("cardHeading").textContent = SP[id]?.name || "Ficha de especie";
  $("cardBody").innerHTML = speciesCard(id);
  speciesDialog.showModal();
  speciesDialog.scrollTop = 0;
};
$("closeCard").onclick = () => speciesDialog.close();
addEventListener("keydown", (e) => {
  if (speciesDialog.open) return;
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "Escape") select(id);
});
const pts = new Map();
host.onpointerdown = (e) => {
  pts.set(e.pointerId, e);
  host.setPointerCapture(e.pointerId);
};
const distance = () => {
  const [a, b] = pts.values();
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
};
host.onpointermove = (e) => {
  if (!pts.has(e.pointerId)) return;
  const p = pts.get(e.pointerId),
    d = pts.size === 2 ? distance() : 0;
  pts.set(e.pointerId, e);
  if (d > 0) {
    const [a, b] = pts.values();
    adjust(distance() / d, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    pan((e.clientX - p.clientX) / 2, (e.clientY - p.clientY) / 2);
  } else if (e.shiftKey) pan(e.clientX - p.clientX, e.clientY - p.clientY);
  else {
    yaw += (e.clientX - p.clientX) * 0.011;
    pitch = THREE.MathUtils.clamp(pitch + (e.clientY - p.clientY) * 0.004, 0.035, 0.73);
    fit();
  }
};
host.onlostpointercapture = (e) => pts.delete(e.pointerId);
host.onwheel = (e) => {
  e.preventDefault();
  adjust(Math.exp(-e.deltaY * 0.0013), e.clientX, e.clientY);
};
$("strip").onwheel = (e) => {
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) $("strip").scrollLeft += e.deltaY;
};
const clock = new THREE.Clock();
function render() {
  const dt = Math.min(0.05, clock.getDelta());
  previewTime += dt;
  const frame = ideal && displayedSpecies ? sampleActivity(displayedSpecies,previewTime) : null;
  preview.group.rotation.y = yaw;
  pivot.rotation.y = yaw + (frame?.heading || 0);
  pivot.position.set(0,0,0);
  if (frame) {
    const x = frame.x * adultLength, z = frame.z * adultLength;
    pivot.position.set(x*Math.cos(yaw)+z*Math.sin(yaw),frame.depth*height,z*Math.cos(yaw)-x*Math.sin(yaw));
    preview.pushToy(frame.push);
  }
  const action = frame?.action;
  const stride = action==='Gallop' ? 1.45 : Number(action==='Walk' || walk);
  const grazing = eat || action==='Eating' || action==='Low';
  for (const model of models) {
    const rig = model.userData;
    if (rig.update) rig.update(dt,stride,grazing,action);
    else {
      animate(model,dt,stride,Number(grazing),generated[rig.sp].walk);
      if (frame?.interacting) {
        habitatGesture(rig,displayedSpecies,previewTime);
        if (frame.push) {
          rig.nb.rotation.z -= .45*frame.push;
          rig.flex?.(rig.nb.rotation.z);
        }
      }
    }
  }
  renderer.render(scene, cam);
  requestAnimationFrame(render);
}
await loadCoats();
for (const sp of ORDER) {
  const b=SpeciesChip({id:sp,name:SPEC[sp].n,compact:true});
  b.onclick = () => select(sp);
  $("strip").append(b);
}
select(id);
render();
