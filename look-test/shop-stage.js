import * as THREE from "three";
import { buildCharacter } from "./characters.js";
import { Model } from "./habitat.js";
import { createStand } from "./shop-stand.js";
import { stillness } from "./stillness.js";

const REACH = 2.25;
const TALL = 3.2;
const DISC = 0.34;
const FILL = "100%";
const KEPT = 8;
const TURN = 0.32;
const KEEPER = { skin: "#c58c62", hair: "#3a2516", style: "short", shirt: "#f3ead6", beard: "#3a2516" };
const PAPERS = ["#ef5f7e", "#ffc93c", "#3fb3c9", "#7cc04b", "#ff8f4a", "#fff8ee"];
const spring = (t) => (t >= 1 ? 1 : 1 - Math.cos(t * Math.PI * 2.2) * Math.exp(-t * 5.2) * (1 - t));

export function fitOf(box) {
  const size = box.getSize(new THREE.Vector3());
  const around = Math.hypot(Math.max(Math.abs(box.min.x), Math.abs(box.max.x)), Math.max(Math.abs(box.min.z), Math.abs(box.max.z)));
  return Math.min(REACH / Math.min(around, Math.max(size.x, size.z) * 0.56), TALL / size.y);
}

export function createShopStage({ renderer, build, ready = () => Promise.resolve(), finest = () => 2 }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#a9dcf2");
  scene.fog = new THREE.Fog("#c4e8f3", 26, 60);
  const camera = new THREE.PerspectiveCamera(25, 1, 1, 90);
  const hemi = new THREE.HemisphereLight("#fff8ea", "#a9a07f", 1.5);
  const sun = new THREE.DirectionalLight("#fff0d2", 2.3);
  sun.position.set(-7, 13, 11);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -6, near: 1, far: 40 });
  scene.add(hemi, sun, createStand());

  const keeper = buildCharacter(KEEPER);
  const apron = new Model();
  apron.block("#e2603f", 0, 0.32, 0.2, 0.5, 0.7, 0.12);
  apron.block("#ffc93c", 0, 0.42, 0.27, 0.2, 0.14, 0.02);
  keeper.add(apron.mesh());
  keeper.position.set(-2.95, 1.06, -2.75);
  keeper.scale.setScalar(1.22);
  scene.add(keeper);

  const disc = new THREE.Group();
  scene.add(disc);
  const papers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.02, 0.09), new THREE.MeshLambertMaterial(), 70);
  papers.setColorAt(0, new THREE.Color(PAPERS[0]));
  papers.count = 0;
  papers.frustumCulled = false;
  scene.add(papers);
  const bits = [];
  const pose = new THREE.Object3D();

  let shown = null;
  let wanted = null;
  let leaving = null;
  let home = null;
  let clock = 0;
  let turn = 0;
  let push = 0;
  let held = false;
  let joy = 0;
  const drawn = new THREE.Vector2();

  const cast = new Map();
  let coming = null;
  let lit = false;
  let beat = 0;

  const forget = (item) => {
    cast.delete(item.id);
    item.model.userData.free?.();
  };
  const drop = (item) => {
    disc.remove(item.root);
    for (const old of [...cast.values()].slice(0, Math.max(0, cast.size - KEPT))) if (old !== shown && old !== leaving && old.id !== coming) forget(old);
  };
  const compiled = (what) => renderer.compileAsync(what, camera, scene).catch(() => {});
  const fit = () => {
    const width = home.clientWidth, height = home.clientHeight;
    const { style } = renderer.domElement;
    renderer.getSize(drawn);
    if (!width || !height || (drawn.x === width && drawn.y === height && style.width === FILL)) return;
    style.width = style.height = FILL;
    const ratio = Math.min(devicePixelRatio, finest());
    if (Math.abs(renderer.getPixelRatio() - ratio) > 0.001) renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const span = Math.tan((camera.fov * Math.PI) / 360);
    const away = Math.max(2.72 / span, 3.05 / (span * camera.aspect));
    camera.position.set(0, 1.55 + away * 0.17, away);
    camera.lookAt(0, 1.92, 0);
    camera.updateProjectionMatrix();
  };
  const made = ({ id }) => {
    const model = build(id);
    const lift = model.userData.lift || 0;
    const root = new THREE.Group();
    const box = new THREE.Box3().setFromObject(model);
    const middle = box.getCenter(new THREE.Vector3());
    model.position.x -= middle.x;
    model.position.y = -box.min.y;
    model.position.z -= middle.z;
    root.add(model);
    return { id, model, root, lift, size: fitOf(box) };
  };
  const enter = (item, facing) => {
    cast.delete(item.id);
    cast.set(item.id, item);
    item.root.position.y = DISC + item.lift;
    item.root.scale.setScalar(0.001);
    item.t = 0;
    disc.add(item.root);
    shown = item;
    turn = facing;
    push = 0;
  };
  const bringOut = async ({ id, facing }) => {
    if (cast.has(id)) return enter(cast.get(id), facing);
    coming = id;
    await ready(id);
    if (coming !== id || !home) return;
    const item = made({ id });
    cast.set(id, item);
    await compiled(item.root);
    if (coming !== id || !home) return;
    coming = null;
    enter(item, facing);
  };
  const scatter = (dt) => {
    for (let i = bits.length - 1; i >= 0; i--) {
      const bit = bits[i];
      bit.t += dt;
      if (bit.t > 1.7) {
        bits.splice(i, 1);
        continue;
      }
      bit.vy -= 7.5 * dt;
      bit.vy = Math.max(bit.vy, -1.7);
      bit.x += bit.vx * dt;
      bit.y += bit.vy * dt;
      bit.z += bit.vz * dt;
    }
    bits.forEach((bit, i) => {
      pose.position.set(bit.x, bit.y, bit.z);
      pose.rotation.set(bit.t * bit.spin, bit.t * 3, bit.t * bit.spin * 0.7);
      pose.scale.setScalar(Math.min(1, (1.7 - bit.t) * 3));
      pose.updateMatrix();
      papers.setMatrixAt(i, pose.matrix);
      papers.setColorAt(i, bit.color);
    });
    papers.count = bits.length;
    papers.instanceMatrix.needsUpdate = true;
    if (papers.instanceColor) papers.instanceColor.needsUpdate = true;
  };

  return {
    get on() {
      return !!home;
    },
    open(container) {
      home = container;
      renderer.domElement.style.width = "";
      home.append(renderer.domElement);
      home.dataset.lit = lit;
      if (lit) return;
      fit();
      compiled(scene).then(() => {
        lit = true;
        if (home) home.dataset.lit = true;
      });
    },
    show(id, facing = 0) {
      if ((wanted?.id || coming || shown?.id) === id) return;
      coming = null;
      wanted = { id, facing };
      if (!shown) return;
      if (leaving) drop(leaving);
      leaving = shown;
      leaving.t = 0;
      shown = null;
    },
    cheer() {
      joy = 1;
      if (stillness.matches) return;
      for (let i = 0; i < 70; i++) {
        const a = Math.random() * 6.283, far = 0.6 + Math.random() * 2.1;
        bits.push({ x: Math.cos(a) * 0.5, y: 1.6 + Math.random(), z: Math.sin(a) * 0.5, vx: Math.cos(a) * far, vy: 3.2 + Math.random() * 3, vz: Math.sin(a) * far, spin: 4 + Math.random() * 6, t: -Math.random() * 0.12, color: new THREE.Color(PAPERS[i % PAPERS.length]) });
      }
    },
    hold(on) {
      held = on;
    },
    drag(dx) {
      turn += dx * 0.011;
      push = dx * 0.6;
    },
    frame(dt) {
      if (!home || !lit) return;
      fit();
      clock += dt;
      const still = stillness.matches;
      if (!held) {
        push *= Math.exp(-dt * 3);
        turn += push * dt + (still ? 0 : Math.sin(clock * TURN * 1.6) * 0.25 * dt);
      }
      if (leaving) {
        leaving.t += dt / 0.13;
        if (still || leaving.t >= 1) {
          drop(leaving);
          leaving = null;
        } else leaving.root.scale.setScalar(leaving.size * Math.max(0.001, 1 - leaving.t * leaving.t));
      }
      if (wanted && !leaving) {
        bringOut(wanted);
        wanted = null;
      }
      if (shown) {
        shown.t += Math.min(dt, 1 / 30) / 0.62;
        const k = still ? 1 : Math.max(0.001, spring(Math.min(1, shown.t)));
        shown.root.scale.set(shown.size * (2 - k), shown.size * k, shown.size * (2 - k));
        if (shown.lift && !still) shown.root.position.y = DISC + shown.lift + Math.sin(clock * 1.6) * 0.07;
      }
      disc.rotation.y = turn;
      if (!still) shown?.model.userData.tick?.(dt);
      joy = Math.max(0, joy - dt / 1.1);
      const hop = still ? 0 : Math.abs(Math.sin(joy * Math.PI * 3)) * joy * 0.3;
      keeper.position.y = 1.06 + hop + (still ? 0 : Math.sin(clock * 1.9) * 0.012);
      keeper.children[0].rotation.z = -0.05 + (still ? 0 : Math.sin(clock * 0.8) * 0.045);
      keeper.children[0].rotation.y = 0.12 + (still ? 0 : Math.sin(clock * 0.47) * 0.16);
      if (bits.length || papers.count) scatter(dt);
      renderer.shadowMap.autoUpdate = beat++ % 2 === 0;
      renderer.render(scene, camera);
    },
    close() {
      home = null;
      bits.length = 0;
      shown = leaving = wanted = coming = null;
      disc.clear();
      renderer.shadowMap.autoUpdate = true;
      [...cast.values()].forEach(forget);
    },
  };
}
