import * as THREE from "three";
import { Beast, blend, step, tone } from "./anatomy.js";
import { pose } from "./clay.js";
import { pelt } from "./pelt.js";

const RED = "#c3262b", FLUFF = "#fbf7ef", SKIN = "#f0bd97", BOOT = "#241d1f", GOLD = "#e8b43c", SACK = "#7d5a34", LEAF = "#2f6b3c";

function sculpt() {
  const b = new Beast({ seed: 8, cell: 0.05, ao: 0.1, skinReach: 0.06 });
  b.bone("chest", "body", 0, 1.35).bone("head", "chest", 0.05, 2.2).bone("tip", "head", -0.02, 2.75).bone("sack", "chest", -0.3, 1.9);
  b.bone("hip", "body", 0, 0.98, 0.2, true).bone("knee", "hip", 0.02, 0.54, 0.21, true);
  b.bone("arm", "chest", 0.02, 1.95, 0.36, true).bone("elbow", "arm", 0, 1.63, 0.66, true);
  const cloth = { fur: 0.35 }, soft = { fur: 1, color: FLUFF, k: 0.02 };
  b.blob("body", [0.04, 1.3, 0], [0.52, 0.47, 0.53], { k: 0.12, color: RED, ...cloth });
  b.tube("chest", [[0.02, 1.4, 0, 0.45, 0.47], [0, 1.95, 0, 0.29, 0.37]], { k: 0.12, color: RED, ...cloth });
  b.tube("hip", [[0, 1.0, 0.2, 0.22, 0.21], [0.02, 0.5, 0.21, 0.17, 0.165]], { k: 0.05, color: RED, ...cloth });
  b.tube("knee", [[0.02, 0.44, 0.21, 0.165, 0.155], [0.02, 0.12, 0.21, 0.145, 0.135]], { k: 0.02, color: BOOT, fur: 0, gloss: 0.35 });
  b.blob("knee", [0.13, 0.1, 0.215], [0.22, 0.1, 0.13], { k: 0.05, color: BOOT, fur: 0, gloss: 0.35 });
  b.tube("arm", [[0, 1.93, 0.33, 0.16, 0.15], [0, 1.63, 0.66, 0.14, 0.135]], { k: 0.06, color: RED, ...cloth });
  b.tube("elbow", [[0, 1.63, 0.66, 0.14, 0.135], [0.1, 1.33, 0.82, 0.12, 0.115]], { k: 0.04, color: RED, ...cloth });
  b.blob("elbow", [0.15, 1.2, 0.87], [0.1, 0.12, 0.085], { k: 0.02, color: LEAF, fur: 0.3 });
  b.blob("elbow", [0.21, 1.25, 0.8], [0.05, 0.065, 0.045], { k: 0.03, color: LEAF, fur: 0.3 });
  b.blob("head", [0.03, 2.33, 0], [0.27, 0.285, 0.275], { k: 0.04, color: SKIN, fur: 0 });
  b.blob("head", [0.29, 2.31, 0], [0.075, 0.068, 0.075], { k: 0.02, color: "#e69a7e", fur: 0 });
  b.blob("head", [0.2, 2.265, 0.14], [0.085, 0.075, 0.08], { k: 0.04, color: "#eda588", fur: 0 });
  b.blob("head", [0.0, 2.32, 0.27], [0.05, 0.075, 0.035], { k: 0.02, color: SKIN, fur: 0 });
  b.blob("sack", [-0.47, 1.62, 0], [0.33, 0.47, 0.41], { k: 0.06, color: SACK, fur: 0.5 });
  b.tube("sack", [[-0.4, 1.98, 0.02, 0.2, 0.2], [-0.24, 2.13, 0.1, 0.1, 0.1]], { k: 0.09, color: SACK, fur: 0.5 });
  b.hx = 0.1; b.hy = 2.3; b.hs = 1;
  b.H = ([x, y, z = 0]) => [0.03 + x, 2.33 + y, z];
  b.D = (d) => d;
  const ring = (bone, x, y, z, rx, rz, r, tilt = 0) => b.surface(bone, 20, 8, (u, v) => {
    const a = u * Math.PI * 2, c = v * Math.PI * 2, w = r * (1 + 0.1 * Math.sin(a * 9) * Math.sin(c * 2));
    return [x + Math.cos(a) * (rx + Math.cos(c) * w), y + Math.sin(c) * w - Math.cos(a) * tilt, z + Math.sin(a) * (rz + Math.cos(c) * w)];
  }, FLUFF, { fur: 1, both: false });
  b.later(() => {
    ring("body", 0.03, 0.93, 0, 0.43, 0.45, 0.075);
    ring("head", 0.0, 2.52, 0, 0.255, 0.26, 0.068, 0.045);
    b.surface("body", 24, 6, (u, v) => {
      const a = u * Math.PI * 2, c = v * Math.PI * 2;
      return [0.035 + Math.cos(a) * (0.525 + Math.cos(c) * 0.02), 1.25 + Math.sin(c) * 0.062, Math.sin(a) * (0.535 + Math.cos(c) * 0.02)];
    }, BOOT, { fur: 0, gloss: 0.3, both: false });
    b.orb("body", [0.565, 1.25, 0], [0.03, 0.085, 0.1], GOLD, { rows: 6, sides: 12, both: false, gloss: 0.7 });
    b.orb("body", [0.585, 1.25, 0], [0.022, 0.045, 0.058], BOOT, { rows: 5, sides: 10, both: false, gloss: 0.3 });
    for (const y of [1.5, 1.66, 1.82]) b.orb("chest", [...b.settle(0.5, y, 0.001).slice(0, 2), 0], [0.035, 0.035, 0.035], GOLD, { rows: 6, sides: 8, both: false, gloss: 0.7 });
    const cuff = (bone, x, y, z, r, w, lean, yaw) => b.surface(bone, 16, 8, (u, v) => {
      const a = u * Math.PI * 2, c = v * Math.PI * 2, q = r + Math.cos(c) * w;
      return [x + Math.cos(a) * q + Math.sin(c) * w * lean, y + Math.sin(c) * w - Math.cos(a) * q * lean + Math.sin(a) * q * yaw, z + Math.sin(a) * q - Math.sin(c) * w * yaw];
    }, FLUFF, { fur: 1 });
    cuff("elbow", 0.11, 1.3, 0.835, 0.1, 0.05, -0.3, 0.5);
    cuff("knee", 0.02, 0.45, 0.21, 0.135, 0.058, 0, 0);
    b.surface("tip", 12, 12, (u, v) => {
      const a = v * Math.PI * 2, r = 0.262 * (1 - u) ** 0.72 + 0.02;
      const x = -0.02 - 0.42 * u * u, y = 2.54 + 0.52 * Math.sin(u * 1.75);
      return [x + Math.cos(a) * r, y + Math.cos(a) * r * u * 0.9, Math.sin(a) * r + 0.02 * Math.sin(u * 9)];
    }, (u) => blend(tone(RED), tone("#7f1218"), 0.35 * (0.5 + 0.5 * Math.sin(u * 21))), { fur: 0.35, both: false, bind: (u) => [[b.boneIndex("head"), b.boneIndex("tip"), 0, 0], [1 - step(0.15, 0.55, u), step(0.15, 0.55, u), 0, 0]] });
    b.orb("tip", [-0.46, 3.03, 0], [0.085, 0.085, 0.085], FLUFF, { rows: 8, sides: 10, both: false, fur: 1 });
    const curls = [];
    for (let row = 0; row < 5; row++)
      for (let i = 0; i <= 5; i++) {
        const a = ((i + (row % 2) * 0.5) / 5.5) * 1.75;
        curls.push([a, row]);
      }
    for (const [a, row] of curls) {
      const y = 2.24 - row * 0.062, r = 0.245 - row * 0.006;
      const z = Math.sin(a) * r, x = 0.05 + Math.cos(a) * r;
      const n = [Math.cos(a), -0.1, Math.sin(a)];
      b.lock("head", [x, y, Math.max(0.002, z)], n, [0.32 * Math.cos(a), -1, -0.3 * Math.sin(a)], 0.235 + 0.09 * Math.cos(a) * (1 + row * 0.12), 0.062, (u) => blend(tone("#e6dfd2"), tone(FLUFF), u * 0.8 + 0.2), { both: z > 0.01, lift: 0.34, thick: 0.75, curl: 0.35 });
    }
    b.lock("head", [0.3, 2.265, 0.02], [1, 0, 0.3], [-0.12, -0.32, 1], 0.2, 0.05, FLUFF, { both: true, thick: 0.75, lift: 0.3 });
    b.lock("head", [0.255, 2.45, 0.05], [1, 0.3, 0.2], [0, 0.05, 1], 0.11, 0.026, FLUFF, { both: true, thick: 0.8 });
    for (let i = 0; i < 5; i++) b.lock("head", [-0.05 - i * 0.045, 2.42, 0.255 - i * 0.03], [-0.2, 0, 1], [-0.25, -1, 0.1], 0.2, 0.055, FLUFF, { both: true, thick: 0.7 });
    b.cane("chest", [[0.2, 1.96, -0.25, 0.028], [0.02, 2.13, -0.27, 0.028], [-0.2, 2.1, -0.12, 0.028]], "#d8b27a", { sides: 6 });
  });
  b.eyes([0.24, 0.045, 0.1], 0.026, { iris: "#3a5a78", look: [1, 0, 0.35], lid: "#e5ad88", droop: 0.2 });
  return b.ball(0.12, 2.33, 0, 0.36, 0.03).done(RED);
}

let made = null;
export function createSanta() {
  made ||= sculpt().bake();
  const { mesh, bone } = pose(made, pelt("", 0, 0.8));
  const inner = new THREE.Group(),
    root = new THREE.Group();
  inner.rotation.y = -Math.PI / 2;
  inner.add(mesh);
  root.add(inner);
  root.userData.step = (p, left = 0) => {
    const s = Math.sin(p),
      wavePhase = ((left * 0.24) % 1 + 1) % 1,
      hi = step(0.55, 0.62, wavePhase) * step(0.98, 0.9, wavePhase);
    bone.body.position.y = 0.05 * Math.abs(Math.cos(p));
    bone.body.rotation.set(0.05 * s, 0.06 * Math.cos(p), 0);
    bone.chest.rotation.set(-0.05 * s, -0.12 * s, 0.025 * Math.sin(p * 2));
    for (const [side, k] of [["+", 1], ["-", -1]]) {
      const q = Math.sin(p + (k > 0 ? 0 : Math.PI));
      bone["hip" + side].rotation.z = 0.46 * q;
      bone["knee" + side].rotation.z = -0.55 * Math.max(0, Math.cos(p + (k > 0 ? 0 : Math.PI)));
      bone["arm" + side].rotation.set(k * 0.3, 0, -0.34 * q);
      bone["elbow" + side].rotation.set(0, 0, 0.18 + 0.12 * q);
    }
    bone["arm+"].rotation.x = 0.3 - 2.0 * hi;
    bone["arm+"].rotation.z *= 1 - hi;
    bone["elbow+"].rotation.x = -(0.35 + 0.4 * Math.sin(p * 2.6)) * hi;
    bone["arm-"].rotation.x = -0.3;
    bone["arm-"].rotation.z = 0.75;
    bone["elbow-"].rotation.z = 1.15;
    bone.head.rotation.set(0.04 * s, 0.25 * Math.sin(p * 0.23) + 0.35 * hi, 0.03 * Math.sin(p * 2) + 0.08 * hi);
    bone.tip.rotation.set(0.18 * s, 0, 0.12 * Math.sin(p * 2 - 0.8));
    bone.sack.rotation.set(-0.05 * s, 0, 0.05 * Math.sin(p * 2 - 1));
    for (const e of [bone["eye+"], bone["eye-"]]) e.scale.y = Math.sin(p * 0.41) ** 30 > 0.6 ? 0.1 : 1;
  };
  return root;
}
