import * as THREE from "three";
import { lookoutsOf, routeOnFoot, slide, turnTo, viewpoints } from "./walk-ground.js";

const EYE = 2.05;
const PACE = 4.2;
const SPRINT = 1.7;
const BODY = 0.42;
const TILT = { low: -0.75, high: 0.85 };
const LENS = { wide: 74, base: 60, tight: 24 };
const ARRIVE = 0.3;
const DROP_SECONDS = 2.1;
const NICE_VIEW = 5.5;
const CLOSE_LOW = 0.6;
const ASIDE = { tall: 0.62, low: 0.3 };
const LEAN = { back: -1.4, over: 2.9 };
const OVER_RAIL = 0.2;
const STEEP = -1.05;

const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);

const CRANE = { up: 4.6, away: 6.2, swing: 1.3 };

export function createWalk({ cine, canStand, onPath, encAt, tileOf, toWorld, rise, beastsIn, mood, still = false }) {
  const eye = new THREE.Vector3();
  const ray = new THREE.Raycaster();
  const point = new THREE.Vector2();
  const spot = new THREE.Vector3();
  const drop = { left: 0, from: new THREE.Vector3(), at: new THREE.Vector3() };
  let active = false;
  let yaw = 0;
  let tilt = 0;
  let fov = LENS.base;
  let steps = [];
  let facing = null;
  let gaze = null;
  let room = 0;
  let trunked = false;
  let lean = 0;
  let lift = 0;
  let aside = 0;
  let twist = 0;
  const head = new THREE.Vector3();
  const crane = new THREE.Vector3();
  let back = null;
  let bob = 0;
  let speed = 0;
  const push = { x: 0, z: 0, fast: false };

  const fits = (x, z) => [[BODY, 0], [-BODY, 0], [0, BODY], [0, -BODY]].every(([a, b]) => canStand(...tileOf(x + a, z + b)));
  const goTo = (goals) => {
    const found = routeOnFoot(tileOf(eye.x, eye.z), goals, canStand);
    if (!found) return false;
    steps = found.slice(1).map(([c, r]) => toWorld(c, r));
    return true;
  };
  const heroOf = (pen) => {
    let best = null;
    for (const beast of beastsIn(pen)) {
      const { x, z } = beast.root.position;
      const far = Math.hypot(x - eye.x, z - eye.z);
      if (!best || far < best.far) best = { beast, far };
    }
    return best?.beast ?? null;
  };
  const beside = ([c, r]) => {
    const [x, z] = toWorld(c, r);
    const far = (cell) => { const [a, b] = toWorld(...cell); return Math.hypot(a - x, b - z) + Math.hypot(a - eye.x, b - eye.z) * 0.2; };
    const ring = Array.from({ length: 49 }, (_, i) => [c - 3 + (i % 7), r - 3 + Math.floor(i / 7)]);
    return ring.filter((cell) => canStand(...cell)).sort((p, q) => far(p) - far(q))[0];
  };
  const steer = (dt, x, z, pull) => {
    yaw += turnTo(yaw, Math.atan2(x - eye.x, z - eye.z)) * (1 - Math.exp(-dt * pull));
  };

  const place = () => {
    const [c, r] = tileOf(eye.x, eye.z);
    const ground = rise(c, r);
    eye.y += (ground + EYE + Math.sin(bob) * 0.028 * Math.min(1, speed / PACE) - eye.y) * 0.35;
    head.set(eye.x + Math.sin(yaw) * lean + Math.cos(yaw) * aside, eye.y + lift, eye.z + Math.cos(yaw) * lean - Math.sin(yaw) * aside);
    const look = yaw + twist;
    spot.set(head.x + Math.sin(look) * Math.cos(tilt), head.y + Math.sin(tilt), head.z + Math.cos(look) * Math.cos(tilt));
    if (drop.left > 0) {
      const t = ease(1 - drop.left / DROP_SECONDS);
      const from = drop.from.clone().lerp(head, t);
      const at = drop.at.clone().lerp(spot, Math.min(1, t * 1.15));
      cine.open({ eye: from.toArray(), at: at.toArray(), fov: fov - (1 - t) * 14, blur: 0, mood: mood(), haze: [34, 215], near: 0.2 });
      return;
    }
    if (back) {
      const away = back.from ?? Math.atan2(head.x - back.at[0], head.z - back.at[1]);
      const up = ease(Math.min(1, (back.all - back.left) / CRANE.swing, back.left / CRANE.swing));
      head.lerp(crane.set(back.at[0] + Math.sin(away) * CRANE.away * back.wide, head.y - lift + CRANE.up * back.wide, back.at[1] + Math.cos(away) * CRANE.away * back.wide), up);
      spot.lerp(crane.set(back.at[0], 0.4, back.at[1]), up);
    }
    cine.open({ eye: head.toArray(), at: spot.toArray(), fov, blur: 0, mood: mood(), haze: [34, 215], near: 0.2 });
  };

  return {
    get active() {
      return active;
    },
    get at() {
      return eye;
    },
    get yaw() {
      return yaw;
    },
    approach(pen) {
      if (!goTo(lookoutsOf(pen, canStand, onPath))) return false;
      facing = pen;
      return true;
    },
    lookAt(at, distance = 0, trunk = false) {
      gaze = at;
      trunked = trunk;
      room = distance;
    },
    glance(at, seconds, { from = null, wide = 1 } = {}) {
      back = { at, left: seconds, all: seconds, from, wide };
      steps = [];
      facing = null;
    },
    get glancing() {
      return !!back;
    },
    get moving() {
      return steps.length > 0 || speed > 0.2;
    },
    get watching() {
      return facing;
    },
    get hero() {
      return active && facing && !steps.length ? heroOf(facing) : null;
    },
    start([c, r], toward) {
      const [x, z] = toWorld(c, r);
      eye.set(x, rise(c, r) + EYE, z);
      yaw = Math.atan2(toward[0] - x, toward[1] - z);
      tilt = -0.02;
      fov = innerWidth < innerHeight ? LENS.wide : LENS.base;
      steps = [];
      facing = null;
      speed = 0;
      active = true;
      drop.left = still ? 0 : DROP_SECONDS;
      drop.from.set(x - Math.sin(yaw) * 20, 24, z - Math.cos(yaw) * 20);
      drop.at.set(x + Math.sin(yaw) * 9, 0, z + Math.cos(yaw) * 9);
      place();
    },
    visit(pen) {
      const around = lookoutsOf(pen, canStand, onPath);
      const hero = heroOf(pen);
      const near = hero ? viewpoints(around, ([c, r]) => { const [x, z] = toWorld(c, r); return Math.hypot(x - hero.root.position.x, z - hero.root.position.z); }, NICE_VIEW) : around;
      if (!goTo(near) && !goTo(around)) return false;
      facing = pen;
      return true;
    },
    go(cell) {
      facing = null;
      const near = canStand(...cell) ? cell : beside(cell);
      return !!near && goTo([near]);
    },
    tap(nx, ny, leads = false) {
      ray.setFromCamera(point.set(nx, ny), cine.camera);
      const { origin, direction } = ray.ray;
      if (direction.y > -0.02) return false;
      const far = Math.min(26, -origin.y / direction.y);
      const reach = tileOf(origin.x + direction.x * far, origin.z + direction.z * far);
      const pen = encAt(...reach);
      return pen && !leads ? this.visit(pen) : this.go(reach);
    },
    turn(dx, dy) {
      const grip = (fov / LENS.base) * 0.0042;
      yaw += dx * grip;
      tilt = THREE.MathUtils.clamp(tilt + dy * grip, TILT.low, TILT.high);
      back = null;
      facing = null;
    },
    zoom(factor) {
      fov = THREE.MathUtils.clamp(fov * factor, LENS.tight, LENS.wide);
    },
    press(x, z, fast) {
      Object.assign(push, { x, z, fast });
      if (x || z) {
        steps = [];
        facing = null;
      }
    },
    frame(dt) {
      if (!active) return;
      if (drop.left > 0) drop.left -= dt;
      const wantsKeys = push.x || push.z;
      let wanted = 0;
      let heading = yaw;
      if (wantsKeys) {
        wanted = PACE * (push.fast ? SPRINT : 1);
        heading = yaw + Math.atan2(-push.x, push.z);
      } else if (steps.length && drop.left <= DROP_SECONDS * 0.25) {
        const [x, z] = steps[0];
        wanted = PACE * (steps.length > 6 ? 1.35 : 1);
        heading = Math.atan2(x - eye.x, z - eye.z);
      }
      speed += (wanted - speed) * (1 - Math.exp(-dt * 9));
      if (speed > 0.02) {
        const stride = speed * dt;
        const [x, z] = slide([eye.x, eye.z], [Math.sin(heading) * stride, Math.cos(heading) * stride], fits);
        eye.x = x;
        eye.z = z;
        bob += stride * 2.7;
      }
      if (back) {
        back.left -= dt;
        if (back.left <= 0) back = null;
      } else if (steps.length) {
        const [x, z] = steps[0];
        if (Math.hypot(x - eye.x, z - eye.z) < (steps.length > 1 ? 0.9 : ARRIVE)) steps.shift();
        const ahead = steps[Math.min(1, steps.length - 1)];
        if (ahead) steer(dt, ...ahead, 3.2);
      } else if (facing) {
        const hero = heroOf(facing);
        const [x, z] = hero ? [hero.root.position.x, hero.root.position.z] : toWorld(facing.c0 + (facing.w - 1) / 2, facing.r0 + (facing.h - 1) / 2);
        steer(dt, ...(gaze ? [gaze[0], gaze[2]] : [x, z]), gaze ? 5 : 2.4);
      }
      const near = gaze && !steps.length;
      const far = near ? Math.hypot(gaze[0] - eye.x, gaze[2] - eye.z) : 0;
      const ease = 1 - Math.exp(-dt * 4);
      const bent = near && room > 0;
      const low = bent && !trunked && gaze[1] - eye.y < -0.6;
      lean += ((bent ? THREE.MathUtils.clamp(far - (low ? CLOSE_LOW : room), LEAN.back, LEAN.over) : 0) - lean) * ease;
      const reach = low ? CLOSE_LOW : room;
      aside += ((bent ? reach * (low ? ASIDE.low : ASIDE.tall) : 0) - aside) * ease;
      twist = bent || Math.abs(aside) > 0.02 ? -Math.atan2(aside, Math.max(0.5, near ? far - lean : reach || 1)) : 0;
      lift += ((low ? OVER_RAIL : 0) - lift) * ease;
      const level = near ? Math.max(bent ? STEEP : TILT.low, Math.atan2(gaze[1] - eye.y - lift, Math.max(0.5, far - lean))) : -0.03;
      if (!back && (facing || steps.length)) tilt += (level - tilt) * (1 - Math.exp(-dt * (near ? 4 : 2)));
      place();
    },
    close() {
      active = false;
      gaze = null;
      lean = lift = aside = twist = 0;
      steps = [];
      facing = null;
      push.x = push.z = 0;
      cine.close();
    },
  };
}
