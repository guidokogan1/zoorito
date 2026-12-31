import * as THREE from "three";
import { photoOrder } from "./photo-order.js";

const RAD = Math.PI / 180;
const TURNS = [38, -38, 60, -60, 18, -18, 84, -84];
const RISES = [9, 17, 28];
const CLEAR = 1.5;
const TRIES = 4;
const FLOOR_DETAIL = 20000;
const CORNERS = [[0, 0, 2], [0, 0.4, 1.4], [-0.3, 0.1, 1], [0.3, 0.1, 1], [0, -0.4, 0.8], [-0.7, -0.2, 0.3], [0.7, -0.2, 0.3]];

export function createPortrait({ scene, cine, beasts, sunOffset, mood, haze = [24, 190] }) {
  const ray = new THREE.Raycaster();
  const box = new THREE.Box3();
  const size = new THREE.Vector3();
  const look = new THREE.Vector3();
  const goal = new THREE.Vector3();
  const inward = new THREE.Matrix4();
  const line = new THREE.Ray();
  const touch = new THREE.Vector3();
  let hero = null;
  let view = null;
  let clock = 0;

  const bodyOf = (beast) => {
    box.setFromObject(beast.root).getSize(size);
    return { long: Math.hypot(size.x, size.z), tall: size.y };
  };
  const aimAt = (beast, tall, out) => {
    const { position, rotation } = beast.root;
    return out.set(position.x + Math.sin(rotation.y) * tall * 0.2, position.y + tall * 0.72, position.z + Math.cos(rotation.y) * tall * 0.2);
  };
  const eyeFor = (at, angle, rise, dist) =>
    new THREE.Vector3(at.x + Math.sin(angle) * Math.cos(rise) * dist, Math.max(2.1, at.y + Math.sin(rise) * dist), at.z + Math.cos(angle) * Math.cos(rise) * dist);
  const crosses = (body) => {
    if (!body.boundingBox) body.computeBoundingBox();
    line.copy(ray.ray).applyMatrix4(inward.copy(body.matrixWorld).invert());
    if (!line.intersectBox(body.boundingBox, touch)) return false;
    return touch.applyMatrix4(body.matrixWorld).distanceTo(ray.ray.origin) < ray.far;
  };
  const blockers = () => {
    const found = [];
    const own = hero.root;
    scene.traverseVisible((node) => {
      if (!node.isMesh || node.material?.fog === false || node.geometry.attributes.position.count > FLOOR_DETAIL) return;
      for (let up = node; up; up = up.parent) if (up === own) return;
      if (node.isInstancedMesh) node.boundingSphere = null;
      found.push(node);
    });
    return found;
  };

  const compose = () => {
    const { long, tall } = bodyOf(hero);
    const wide = innerWidth / innerHeight;
    const dist = Math.max((long * 1.9) / Math.min(1.25, Math.max(0.55, wide)), tall * 2.3) + 0.8;
    const all = blockers();
    const things = all.filter((node) => !node.isSkinnedMesh);
    const bodies = all.filter((node) => node.isSkinnedMesh);
    const others = beasts.filter((other) => other !== hero);
    aimAt(hero, tall, look);
    const front = hero.root.rotation.y;
    const span = Math.tan(16 * RAD) * dist;
    let best = null;
    for (const rise of RISES)
      for (const turn of TURNS) {
        const angle = front + turn * RAD;
        const eye = eyeFor(look, angle, rise * RAD, dist);
        let cost = Math.abs(Math.abs(turn) - 38) / 60 + rise / 60;
        if (best && cost >= best.cost) continue;
        for (const other of others) if (Math.hypot(other.root.position.x - eye.x, other.root.position.z - eye.z) < 3.6) cost += 2;
        ray.set(look, goal.copy(eye).sub(look).normalize());
        ray.near = dist * 0.45;
        ray.far = dist;
        if (ray.intersectObjects(things, false).length) cost += 5;
        for (const [u, v, weight] of CORNERS) {
          if (best && cost >= best.cost) break;
          goal.set(look.x + Math.cos(angle) * u * span, look.y + v * span, look.z - Math.sin(angle) * u * span).sub(eye);
          ray.set(eye, goal.normalize());
          ray.near = 0.2;
          ray.far = dist * 0.62;
          if (bodies.some(crosses) || ray.intersectObjects(things, false).length) cost += weight * 2;
        }
        if (!best || cost < best.cost) best = { cost, angle, rise: rise * RAD, side: Math.sign(turn) || 1 };
      }
    view = { ...best, dist, tall, at: look.clone(), swing: 0, reach: 1 };
  };

  const relight = () => {
    if (!view) return;
    const angle = view.angle - view.side * 62 * RAD;
    const lift = 36 * RAD;
    sunOffset.set(Math.sin(angle) * Math.cos(lift) * 98, Math.sin(lift) * 98, Math.cos(angle) * Math.cos(lift) * 98);
    place();
  };
  const place = () => {
    const eye = eyeFor(view.at, view.angle + view.swing + Math.sin(clock * 0.16) * 0.16, view.rise + Math.sin(clock * 0.11) * 0.03, view.dist * view.reach);
    cine.open({ eye: eye.toArray(), at: view.at.toArray(), fov: 32, blur: 0.75, mood: mood(), haze });
  };

  return {
    get hero() {
      return hero;
    },
    get at() {
      return view?.at;
    },
    show(beast, instead = []) {
      let best = null;
      for (const one of [beast, ...instead].slice(0, TRIES)) {
        hero = one;
        compose();
        if (!best || view.cost < best.view.cost) best = { hero, view };
        if (view.cost < CLEAR) break;
      }
      ({ hero, view } = best);
      relight();
    },
    step(way) {
      const posing = photoOrder(beasts.filter((beast) => beast.root.visible));
      if (!posing.length) return null;
      const now = posing.indexOf(hero);
      this.show(posing[(now + way + posing.length) % posing.length]);
      return hero;
    },
    relight,
    drag(dx, dy) {
      if (!view) return;
      view.swing -= dx * 0.006;
      view.rise = THREE.MathUtils.clamp(view.rise + dy * 0.004, 2 * RAD, 48 * RAD);
    },
    zoom(factor) {
      if (view) view.reach = THREE.MathUtils.clamp(view.reach * factor, 0.55, 2.2);
    },
    frame(dt) {
      if (!hero) return;
      if (!beasts.includes(hero)) {
        this.step(1) || this.close();
        return;
      }
      clock += dt;
      aimAt(hero, view.tall, goal);
      view.at.lerp(goal, 1 - Math.exp(-dt * 2.6));
      place();
    },
    close() {
      hero = view = null;
      cine.close();
    },
  };
}
