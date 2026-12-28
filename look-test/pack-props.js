import * as THREE from "three";
import { RAINBOW } from "./content/skins.js";
import { limb } from "./garden.js";

const tau = Math.PI * 2;
const sides = [-1, 1];
const PARTY = ["#ef5f7e", "#ffc93c", "#3fb3c9", "#8f6cc9", "#7cc04b", "#ff8f4a"];
const BONE = ["#efe5cb", "#f8f1dd", "#d9c9a3"];
const lathe = (rings, turns = 18) => new THREE.LatheGeometry(rings.map(([x, y]) => new THREE.Vector2(x, y)), turns);

function star(m, color, x, y, z, r, thick = 0.08, points = 5) {
  for (let i = 0; i < points; i++) {
    const a = Math.PI / 2 + (tau * i) / points;
    m.add(new THREE.ConeGeometry(r * 0.42, r, 4), color, x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, z, 1, 1, thick / r, 0, 0, a - Math.PI / 2);
  }
  m.oval(color, x, y, z, r * 0.4, r * 0.4, thick * 0.6);
}
function skull(m, x, y, z, k) {
  m.oval(BONE[1], x, y, z, k, k * 0.92, k * 0.62);
  m.block(BONE[1], x, y - k * 0.86, z + k * 0.06, k * 1.05, k * 0.62, k * 0.8);
  for (const s of sides) m.oval("#2a2430", x + s * k * 0.4, y - k * 0.08, z + k * 0.52, k * 0.26, k * 0.29, k * 0.16);
  m.oval("#2a2430", x, y - k * 0.46, z + k * 0.58, k * 0.1, k * 0.14, k * 0.08);
  for (const s of [-0.26, 0, 0.26]) m.block("#2a2430", x + s * k, y - k * 1.0, z + k * 0.47, k * 0.05, k * 0.32, k * 0.03);
}
function crossbones(m, x, y, z, k) {
  for (const s of sides) {
    limb(m, BONE[0], [x - s * k, y - k * 0.7, z], [x + s * k, y + k * 0.7, z], k * 0.14, k * 0.14);
    for (const e of sides) for (const o of sides) m.oval(BONE[0], x + s * e * k + o * k * 0.1, y + e * k * 0.7 - o * e * s * k * 0.12, z, k * 0.19, k * 0.19, k * 0.16);
  }
}
function pumpkin(m, x, y, z, r, turn = 0, face = true) {
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9 + turn;
    m.oval(i % 2 ? "#e8782a" : "#f08f35", x + Math.sin(a) * r * 0.45, y + r * 0.8, z + Math.cos(a) * r * 0.45, r * 0.6, r * 0.8, r * 0.6);
  }
  limb(m, "#5c7a35", [x, y + r * 1.45, z], [x + r * 0.2, y + r * 2, z + r * 0.06], r * 0.15, r * 0.1);
  if (!face) return;
  const put = (geometry, side, up, a, b, spin = 0) => {
    const turned = turn + side, far = r * 1.035;
    m.add(geometry, "#ffe07a", x + Math.sin(turned) * far, y + up * r, z + Math.cos(turned) * far, a * r, b * r, r * 0.08, 0, turned, spin);
  };
  const tooth = new THREE.ConeGeometry(1, 1, 3);
  for (const s of sides) put(tooth, s * 0.36, 1.06, 0.2, 0.34);
  put(tooth, 0, 0.82, 0.1, 0.18);
  for (let i = -2; i <= 2; i++) put(new THREE.BoxGeometry(), i * 0.2, 0.5 + Math.abs(i) * 0.07, 0.24, i % 2 ? 0.14 : 0.24);
}
function balloon(m, color, x, y, z, r, tie) {
  m.oval(color, x, y, z, r, r * 1.18, r);
  m.oval("#ffffff", x + r * 0.42, y + r * 0.52, z + r * 0.68, r * 0.13, r * 0.2, r * 0.09);
  m.add(new THREE.ConeGeometry(r * 0.16, r * 0.2, 6), color, x, y - r * 1.23, z);
  if (tie) limb(m, "#f7f0e2", [x, y - r * 1.3, z], tie, 0.012, 0.012);
}
function present(m, x, y, z, w, h, d, paper, ribbon, turn = 0) {
  const c = Math.cos(turn), s = Math.sin(turn);
  m.block(paper, x, y + h / 2, z, w, h, d, 0, turn);
  m.block(paper, x, y + h * 0.94, z, w * 1.07, h * 0.16, d * 1.07, 0, turn);
  m.block(ribbon, x, y + h / 2 + 0.008, z, w * 0.17, h + 0.03, d * 1.09, 0, turn);
  m.block(ribbon, x, y + h / 2 + 0.008, z, w * 1.09, h + 0.03, d * 0.17, 0, turn);
  for (const e of sides) m.oval(ribbon, x + c * e * w * 0.15, y + h * 1.1, z - s * e * w * 0.15, w * 0.17, h * 0.13, w * 0.09, 0, turn, e * 0.45);
  m.oval(ribbon, x, y + h * 1.07, z, w * 0.07, w * 0.07, w * 0.07);
}
function saturn(m, x, y, z, r, tilt = 0.38) {
  m.oval("#e9a45c", x, y, z, r, r, r);
  for (const [k, tone] of [[-0.45, "#d98a48"], [0.05, "#f6c98a"], [0.5, "#d98a48"]]) {
    const wide = Math.sqrt(1 - k * k) * 1.012;
    m.pole(tone, x - Math.sin(tilt) * k * r, y + Math.cos(tilt) * k * r, z, r * wide, r * 0.16, r * wide, 0, 0, tilt);
  }
  for (const [far, thick, tone] of [[1.45, 0.13, "#f3e2b8"], [1.78, 0.1, "#c9a5dd"]]) m.add(new THREE.TorusGeometry(r * far, r * thick, 6, 34), tone, x, y, z, 1, 1, 0.3, Math.PI / 2, -tilt);
}

export const toppers = {
  piratas: (m) => {
    crossbones(m, 0, 5.35, 0, 0.72);
    skull(m, 0, 5.5, 0.16, 0.42);
  },
  dinos: (m) => {
    for (const s of sides) for (let i = 0; i < 6; i++) m.add(new THREE.ConeGeometry(0.17 + i * 0.035, 0.45 + i * 0.13, 5), i % 2 ? "#5f9a4a" : "#7fb552", s * (2.55 - i * 0.42), 5.05 + i * 0.06, 0, 1, 1, 0.45);
    m.oval(BONE[1], 0, 5.35, 0, 0.42, 0.55, 0.42);
    for (let i = 0; i < 7; i++) m.oval("#c98a4a", Math.cos(i * 2.4) * 0.34, 5.1 + i * 0.09, Math.sin(i * 2.4) * 0.34, 0.1, 0.09, 0.1);
  },
  brujas: (m) => {
    pumpkin(m, 0, 4.84, 0, 0.5);
    for (const s of sides) pumpkin(m, s * 1.25, 4.84, 0, 0.29, s * 0.3);
  },
  cumple: (m) => {
    for (const s of sides) for (let i = 0; i < 4; i++) balloon(m, PARTY[(i + (s > 0 ? 3 : 0)) % 6], s * (0.55 + i * 0.52), 5.72 - i * 0.13 + (i % 2) * 0.16, (i % 2) * 0.2 - 0.1, 0.27, [s * (0.55 + i * 0.52), 4.85, 0]);
    star(m, "#ffc93c", 0, 5.55, 0, 0.62, 0.2);
  },
  espacio: (m) => {
    saturn(m, 0, 5.62, 0, 0.5);
    for (const s of sides) star(m, "#ffd84f", s * 1.5, 5.2, 0, 0.3, 0.12);
  },
  nieve: (m) => {
    for (let i = 0; i < 13; i++) m.oval("#fbfdff", -2.95 + i * 0.49, 4.86, 0, 0.36, 0.15 + (i % 3) * 0.04, 0.46);
    for (let i = 0; i < 16; i++) m.add(new THREE.ConeGeometry(0.055, 0.2 + (i % 3) * 0.1, 5), "#e4f2f8", -2.85 + i * 0.38, 4.56 - (i % 3) * 0.05, 0.42, 1, 1, 1, Math.PI);
    star(m, "#f2b632", 0, 5.5, 0, 0.6, 0.2);
  },
};

export const packProps = ({ cached, metal }) => ({
  xmas: () =>
    cached("xmas", (m) => {
      m.pole("#6b4a2e", 0, 0.32, 0, 0.17, 0.64, 0.17);
      const at = (u) => 1.12 * (1 - u) ** 0.86 + 0.04, tall = (u) => 0.55 + u * 3;
      for (const [r, h, y] of [[1.02, 1.5, 1.2], [0.8, 1.35, 1.9], [0.55, 1.2, 2.6]]) m.add(new THREE.ConeGeometry(r, h, 12), "#22593a", 0, y, 0);
      for (let row = 0; row < 11; row++) {
        const u = row / 11, r = at(u), n = Math.max(5, Math.round(r * 15));
        for (let i = 0; i < n; i++) {
          const a = (tau * (i + (row % 2) * 0.5)) / n;
          m.add(new THREE.ConeGeometry(0.16, 0.42, 4), ["#2c7044", "#3a8751", "#51a062"][(i + row) % 3], Math.sin(a) * r * 0.9, tall(u), Math.cos(a) * r * 0.9, 1, 1, 0.55, Math.cos(a) * 2.2, 0, -Math.sin(a) * 2.2);
        }
      }
      for (let i = 0; i < 54; i++) { const u = i / 54, a = u * 22, r = at(u) * 1.12; m.oval("#ffdf7e", Math.sin(a) * r, tall(u) - 0.02, Math.cos(a) * r, 0.036, 0.036, 0.036); }
      for (let i = 0; i < 22; i++) { const u = (i + 0.5) / 24, a = i * 2.4, r = at(u) * 1.08; m.oval(["#d8322c", "#f2b632", "#3f86c9", "#fbf6ea"][i % 4], Math.sin(a) * r, tall(u) - 0.1, Math.cos(a) * r, 0.1, 0.1, 0.1); }
      star(m, "#f7c23c", 0, 3.78, 0, 0.36, 0.16);
      m.oval("#fbfdff", 0, 0.03, 0, 0.62, 0.08, 0.62);
    }),
  regalos: () =>
    cached("presents", (m) => {
      present(m, -0.36, 0, 0.02, 0.86, 0.66, 0.78, "#d8322c", "#f7c23c", 0.15);
      present(m, 0.48, 0, -0.22, 0.7, 0.52, 0.66, "#3f86c9", "#fbf6ea", -0.25);
      present(m, 0.4, 0, 0.56, 0.5, 0.36, 0.46, "#2f7a45", "#d8322c", 0.4);
      present(m, -0.3, 0.72, 0, 0.52, 0.42, 0.5, "#ee85a5", "#fff3e6", 0.55);
      for (const s of [0, 1]) for (let i = 0; i < 9; i++) {
        const a = Math.max(0, i - 4) * 0.62, y = 0.98 + Math.min(i, 4) * 0.12, r = 0.13;
        m.oval(i % 2 ? "#fbf6ea" : "#d8322c", 0.3 + s * 0.3 + r - Math.cos(a) * r, y - 0.42 + Math.sin(a) * r, -0.24 - s * 0.1, 0.05, 0.075, 0.05);
      }
    }),
  muneco: () =>
    cached("snowman", (m) => {
      const snow = "#f7f9fb", coal = "#2b2d33";
      m.oval("#eef4f8", 0, 0.05, 0, 0.92, 0.12, 0.92);
      m.oval(snow, 0, 0.62, 0, 0.7, 0.62, 0.7);
      m.oval(snow, 0, 1.42, 0, 0.51, 0.47, 0.51);
      m.oval(snow, 0, 2.08, 0, 0.38, 0.36, 0.38);
      for (const s of sides) {
        limb(m, "#6b4a2e", [s * 0.45, 1.5, 0.05], [s * 0.98, 1.92, 0.16], 0.04, 0.026);
        for (const [dx, dy] of [[0.16, 0.05], [0.05, 0.19]]) limb(m, "#6b4a2e", [s * 0.9, 1.86, 0.15], [s * (0.95 + dx), 1.92 + dy, 0.18], 0.024, 0.014);
        m.oval(coal, s * 0.14, 2.17, 0.34, 0.045, 0.055, 0.03);
      }
      m.add(new THREE.ConeGeometry(0.07, 0.42, 8), "#ee8a2f", 0, 2.07, 0.53, 1, 1, 1, Math.PI / 2);
      for (let i = 0; i < 5; i++) m.oval(coal, (i - 2) * 0.075, 1.94 + Math.abs(i - 2) * 0.028, 0.355, 0.026, 0.026, 0.02);
      for (const y of [1.28, 1.48, 1.66]) m.oval(coal, 0, y, y > 1.6 ? 0.45 : 0.5, 0.05, 0.05, 0.035);
      m.add(new THREE.TorusGeometry(0.34, 0.1, 8, 20), "#d8322c", 0, 1.8, 0, 1, 1, 1, Math.PI / 2);
      for (let i = 0; i < 4; i++) m.block(i % 2 ? "#fbf6ea" : "#d8322c", 0.22, 1.66 - i * 0.12, 0.43 + i * 0.022, 0.18, 0.125, 0.07, 0, 0.2);
      m.pole(coal, 0, 2.36, 0, 0.47, 0.055, 0.47);
      m.add(new THREE.CylinderGeometry(0.33, 0.29, 0.46, 16), coal, 0, 2.6, 0);
      m.pole("#d8322c", 0, 2.44, 0, 0.305, 0.1, 0.305);
    }),
  barcoPirata: () =>
    cached("pirate-ship", (m) => {
      const wood = ["#7b4a2c", "#8d5934", "#a06a40"], half = (u) => 0.46 * Math.sqrt(Math.max(0, 1 - Math.max(0, u) ** 2.6)) * (u < 0 ? 1 - 0.18 * -u : 1);
      m.oval("#4ea6bf", 0, 0.03, 0, 1.3, 0.05, 0.82);
      for (let i = 0; i < 18; i++) { const a = (tau * i) / 18; m.oval("#e9f7f7", Math.cos(a) * 1.16, 0.06, Math.sin(a) * 0.68, 0.14, 0.05, 0.08, 0, -a); }
      for (let i = 0; i < 20; i++) {
        const u = -1 + (i + 0.5) / 10, x = u * 1.02, w = half(u), sheer = 0.16 * u * u + (u < -0.45 ? 0.26 : 0);
        for (let q = 0; q < 5; q++) { const k = q / 4; m.block(wood[(q + (i >> 2)) % 3], x, 0.14 + k * (0.52 + sheer), 0, 0.106, 0.16, Math.max(0.06, 2 * w * (0.55 + 0.45 * k))); }
        m.block("#e2b04a", x, 0.7 + sheer, 0, 0.106, 0.05, Math.max(0.07, 2 * w + 0.06));
        m.block("#c99a63", x, 0.735 + sheer, 0, 0.106, 0.02, Math.max(0.03, 2 * w - 0.06));
      }
      for (const s of sides) for (const x of [-0.3, 0.05, 0.4]) {
        m.block("#e2b04a", x, 0.45, s * 0.455, 0.19, 0.19, 0.05);
        m.pole("#33323a", x, 0.45, s * 0.52, 0.055, 0.2, 0.055, Math.PI / 2);
      }
      for (const z of sides) m.block("#ffd97a", -1.04, 0.72, z * 0.16, 0.03, 0.17, 0.17);
      limb(m, wood[0], [0.9, 0.82, 0], [1.42, 1.12, 0], 0.045, 0.025);
      for (const [x, tall, wide] of [[-0.42, 2.35, 0.72], [0.36, 2.75, 0.86]]) {
        m.pole(wood[0], x, 0.7 + tall / 2 - 0.1, 0, 0.045, tall, 0.045);
        for (const [y, k] of [[0.55, 1], [0.86, 0.72]]) {
          const top = tall * y + 0.36, high = 0.68 * k;
          m.pole(wood[0], x, top + 0.02, 0, 0.026, wide * k * 1.95, 0.026, Math.PI / 2);
          for (let i = 0; i < 7; i++) {
            const a = (i - 3) / 3.5;
            for (let q = 0; q < 4; q++) { const v = (q + 0.5) / 4; m.block(i % 2 ? "#fbf3df" : "#c8453a", x + 0.05 + 0.2 * Math.sin(v * Math.PI) * (1 - a * a * 0.6), top - high * v, a * wide * k * 0.92, 0.03, high / 3.7, (wide * k * 1.84) / 6.9); }
          }
        }
        m.pole("#5d3826", x, 0.7 + tall * 0.88, 0, 0.12, 0.09, 0.12);
      }
      m.block("#26242c", 0.12, 3.22, 0, 0.46, 0.28, 0.03);
      skull(m, 0.12, 3.25, 0.012, 0.075);
      m.oval("#e2b04a", 0.36, 3.42, 0, 0.055, 0.055, 0.055);
      for (const s of sides) for (const x of [-0.75, 0.05]) limb(m, "#d9c08c", [x, 0.78, s * 0.4], [x < 0 ? -0.42 : 0.36, 2.35, 0], 0.012, 0.012);
    }),
  cofre: () =>
    cached("treasure", (m) => {
      const wood = ["#7b4a2c", "#94603a"], gold = "#f3bf3f";
      m.oval("#e6d09a", 0, 0.03, 0.08, 1.02, 0.09, 0.84);
      for (let i = 0; i < 6; i++) m.block(wood[i % 2], -0.5 + i * 0.2, 0.36, 0, 0.198, 0.6, 0.76);
      for (const x of [-0.56, 0, 0.56]) m.block(gold, x, 0.36, 0, 0.09, 0.63, 0.81);
      m.block(gold, 0, 0.66, 0, 1.24, 0.07, 0.8);
      const lid = new THREE.CylinderGeometry(0.39, 0.39, 1.2, 16, 1, false, 0, Math.PI);
      m.add(lid, wood[1], 0, 0.86, -0.4, 1, 1, 0.8, 0.95, 0, Math.PI / 2);
      for (const x of [-0.56, 0, 0.56]) m.add(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 16, 1, false, 0, Math.PI), gold, x, 0.86, -0.4, 1, 1, 0.8, 0.95, 0, Math.PI / 2);
      for (let i = 0; i < 46; i++) { const a = i * 2.4, k = Math.sqrt((i + 0.5) / 46); m.pole(i % 3 ? "#ffd257" : "#eeb02c", Math.cos(a) * k * 0.5, 0.7 + (1 - k) * 0.24, Math.sin(a) * k * 0.31, 0.09, 0.03, 0.09, (i % 5) * 0.2 - 0.4, 0, (i % 7) * 0.13 - 0.4); }
      for (const [x, y, z, c] of [[-0.24, 0.93, 0.13, "#e23f57"], [0.2, 0.95, 0.08, "#3fa6d8"], [0.03, 0.9, 0.28, "#4fb56a"]]) m.add(new THREE.OctahedronGeometry(0.11), c, x, y, z);
      m.block(gold, 0, 0.52, 0.42, 0.22, 0.24, 0.06);
      m.oval("#33261d", 0, 0.54, 0.455, 0.035, 0.05, 0.02);
      for (let i = 0; i < 12; i++) m.pole("#ffd257", Math.cos(i * 2.4) * 0.78, 0.13, 0.42 + Math.abs(Math.sin(i * 2.4)) * 0.3, 0.085, 0.028, 0.085, (i % 3) * 0.12);
    }),
  banderaPirata: () =>
    cached("jolly-roger", (m) => {
      for (let i = 0; i < 9; i++) m.oval(i % 2 ? "#a39e93" : "#8b867d", Math.cos(i * 2.4) * 0.3, 0.1, Math.sin(i * 2.4) * 0.3, 0.2, 0.15, 0.18);
      m.pole("#7b4a2c", 0, 1.75, 0, 0.055, 3.5, 0.055);
      m.oval("#f3bf3f", 0, 3.54, 0, 0.1, 0.1, 0.1);
      const wave = (u) => 0.1 * Math.sin(u * 5.2);
      for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12; m.block(i % 2 ? "#2a2830" : "#302e37", 0.08 + u * 1.4, 2.88, wave(u), 0.125, 0.98 - (i % 3) * 0.02, 0.035, 0, -0.5 * Math.cos(u * 5.2)); }
      crossbones(m, 0.78, 2.78, 0.1, 0.36);
      skull(m, 0.78, 2.95, 0.12, 0.2);
      for (let i = 0; i < 3; i++) m.add(new THREE.TorusGeometry(0.09, 0.022, 6, 12), "#d9c08c", 0, 0.8 + i * 0.05, 0, 1, 1, 1, Math.PI / 2);
    }),
  esqueleto: () =>
    cached("dino-bones", (m) => {
      m.block("#8f7a5a", 0, 0.1, 0, 1.76, 0.2, 0.86);
      m.block("#dcc48f", 0, 0.21, 0, 1.66, 0.05, 0.76);
      m.block("#f3bf3f", 0.42, 0.12, 0.44, 0.42, 0.13, 0.03);
      const spine = [];
      for (let i = 0; i <= 26; i++) { const u = i / 26; spine.push([-1.06 + u * 1.74, 1.12 + 0.2 * Math.sin(u * 3) + (u > 0.68 ? (u - 0.68) * 2.1 : 0) - (u < 0.2 ? (0.2 - u) * 0.8 : 0), 0]); }
      spine.forEach(([x, y], i) => {
        const k = 0.05 + 0.055 * Math.sin((Math.PI * i) / 26);
        m.oval(BONE[i % 2], x, y, 0, 0.05, k, k);
        if (i > 2) m.block(BONE[2], x, y + k + 0.03, 0, 0.028, 0.09, 0.028);
      });
      for (let i = 0; i < 6; i++) {
        const [x, y] = spine[12 + i], r = 0.32 - Math.abs(i - 2) * 0.03;
        for (const s of sides) m.add(new THREE.TorusGeometry(r, 0.026, 5, 10, Math.PI * 0.82), BONE[i % 2], x, y - r, 0, s, 1, 1, 0, Math.PI / 2);
      }
      const [hx, hy] = spine[10];
      for (const s of sides) {
        const step = s * 0.2;
        m.oval(BONE[0], hx, hy - 0.05, s * 0.11, 0.2, 0.13, 0.06);
        limb(m, BONE[1], [hx, hy - 0.06, s * 0.17], [hx + 0.2 + step * 0.5, 0.78, s * 0.21], 0.065, 0.048);
        limb(m, BONE[0], [hx + 0.2 + step * 0.5, 0.78, s * 0.21], [hx - 0.04 + step, 0.42, s * 0.21], 0.048, 0.036);
        limb(m, BONE[1], [hx - 0.04 + step, 0.42, s * 0.21], [hx + 0.06 + step, 0.26, s * 0.21], 0.038, 0.034);
        for (const t of [-0.08, 0, 0.08]) limb(m, BONE[0], [hx + 0.05 + step, 0.27, s * 0.21], [hx + 0.26 + step, 0.25, s * 0.21 + t], 0.03, 0.014);
        const [ax, ay] = spine[18];
        limb(m, BONE[1], [ax, ay - 0.3, s * 0.2], [ax + 0.15, ay - 0.46, s * 0.23], 0.032, 0.024);
        limb(m, BONE[0], [ax + 0.15, ay - 0.46, s * 0.23], [ax + 0.27, ay - 0.36, s * 0.22], 0.026, 0.012);
      }
      const [nx, ny] = spine[26];
      m.oval(BONE[1], nx + 0.1, ny + 0.1, 0, 0.24, 0.2, 0.17);
      m.block(BONE[1], nx + 0.38, ny + 0.08, 0, 0.44, 0.19, 0.22, 0, 0, -0.08);
      limb(m, BONE[0], [nx + 0.06, ny - 0.04, 0], [nx + 0.54, ny - 0.18, 0], 0.075, 0.055);
      for (const s of sides) {
        m.oval("#2a2430", nx + 0.14, ny + 0.15, s * 0.145, 0.065, 0.065, 0.045);
        m.oval("#2a2430", nx + 0.54, ny + 0.12, s * 0.1, 0.028, 0.03, 0.022);
        for (let i = 0; i < 6; i++) {
          m.add(new THREE.ConeGeometry(0.022, 0.085, 4), "#ffffff", nx + 0.24 + i * 0.064, ny - 0.05, s * 0.09, 1, 1, 1, Math.PI);
          if (i < 5) m.add(new THREE.ConeGeometry(0.018, 0.07, 4), "#ffffff", nx + 0.24 + i * 0.064, ny - 0.06 - i * 0.016, s * 0.055);
        }
      }
      for (const x of [-0.42, 0.42]) m.pole(metal, x, 0.7, 0, 0.018, 1.0, 0.018);
    }),
  volcan: () =>
    cached("volcano", (m) => {
      m.add(lathe([[1.12, 0], [0.98, 0.18], [0.72, 0.68], [0.5, 1.2], [0.4, 1.62], [0.3, 1.66], [0.24, 1.5]], 14), "#7a5848", 0, 0, 0);
      for (let i = 0; i < 46; i++) { const u = ((i * 7) % 46) / 46, a = i * 2.4, r = 1.02 - 0.62 * u ** 0.75; m.add(new THREE.DodecahedronGeometry(0.17 - u * 0.05), ["#6b4b3e", "#8a6552", "#96705a"][i % 3], Math.cos(a) * r, 0.1 + u * 1.4, Math.sin(a) * r, 1, 0.8, 1, 0, a); }
      m.pole("#ff9a2e", 0, 1.6, 0, 0.29, 0.06, 0.29);
      m.oval("#ffd34a", 0, 1.64, 0, 0.19, 0.05, 0.19);
      for (const [a, long] of [[0.7, 11], [0.05, 8], [1.7, 9], [3.6, 9], [5.0, 7]]) for (let i = 0; i < long; i++) {
        const u = 1 - i * 0.082, r = 1.14 - 0.72 * u ** 0.78, turn = a + 0.13 * Math.sin(i * 1.1);
        m.oval(i % 3 ? "#f4582a" : "#ffa12f", Math.sin(turn) * r, 0.1 + u * 1.52, Math.cos(turn) * r, 0.12, 0.1, 0.12);
      }
      for (let i = 0; i < 9; i++) m.oval(["#e9e4de", "#d6d0c9", "#f6f2ec"][i % 3], Math.cos(i * 2.4) * (0.08 + i * 0.035), 1.98 + i * 0.13, Math.sin(i * 2.4) * (0.08 + i * 0.03), 0.17 + i * 0.022, 0.15 + i * 0.018, 0.17 + i * 0.022);
      for (let i = 0; i < 6; i++) m.oval(i % 2 ? "#ffb13a" : "#f4582a", Math.cos(i * 2.4) * (0.32 + i * 0.04), 1.95 + (i % 3) * 0.17, Math.sin(i * 2.4) * (0.32 + i * 0.04), 0.055, 0.07, 0.055);
      for (let i = 0; i < 12; i++) m.oval(i % 2 ? "#5f9a4a" : "#7bb355", Math.cos(i * 2.4) * 1.05, 0.08, Math.sin(i * 2.4) * 1.05, 0.18, 0.13, 0.16);
    }),
  nidoDino: () =>
    cached("dino-nest", (m) => {
      for (let i = 0; i < 64; i++) { const a = i * 2.4, r = 0.72 + (i % 4) * 0.07, y = 0.08 + (i % 5) * 0.065; limb(m, ["#8c6239", "#a87b48", "#c39a5e"][i % 3], [Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a + 0.62) * r, y + 0.07, Math.sin(a + 0.62) * r], 0.045, 0.03); }
      m.oval("#b48b52", 0, 0.1, 0, 0.72, 0.12, 0.72);
      const egg = lathe([[0, -0.36], [0.17, -0.31], [0.27, -0.14], [0.28, 0.02], [0.21, 0.24], [0.1, 0.36], [0, 0.39]], 14);
      for (const [x, z, y, shell, dot, lean] of [[-0.4, 0.22, 0.46, "#f3ead0", "#6fae5a", 0.2], [0.05, -0.38, 0.5, "#dcefe4", "#4f9aa8", -0.12]]) {
        m.add(egg, shell, x, y, z, 1, 1, 1, 0, 0, lean);
        for (let i = 0; i < 11; i++) { const a = i * 2.4, up = -0.2 + (i % 6) * 0.08, r = 0.285 - Math.max(0, up) * 0.42 - Math.max(0, -up) * 0.16; m.oval(dot, x + Math.cos(a) * r - lean * up, y + up, z + Math.sin(a) * r, 0.05, 0.045, 0.05); }
      }
      m.add(lathe([[0.02, -0.34], [0.2, -0.29], [0.31, -0.1], [0.32, 0.03]], 14), "#fbeccb", 0.32, 0.44, 0.24);
      for (let i = 0; i < 10; i++) { const a = (tau * i) / 10; m.add(new THREE.ConeGeometry(0.1, 0.15, 3), "#fbeccb", 0.32 + Math.cos(a) * 0.3, 0.52, 0.24 + Math.sin(a) * 0.3, 1, 1, 0.4, 0, Math.PI / 2 - a); }
      const green = "#6fae4e", light = "#d7e59a", hx = 0.32, hz = 0.24;
      m.oval(green, hx, 0.62, hz, 0.21, 0.26, 0.21);
      m.oval(green, hx + 0.03, 1.0, hz + 0.03, 0.27, 0.24, 0.27);
      m.oval(green, hx + 0.19, 0.93, hz + 0.19, 0.19, 0.14, 0.19);
      m.oval(light, hx + 0.13, 0.68, hz + 0.13, 0.13, 0.19, 0.13);
      for (const s of sides) {
        const px = hx + 0.16 - s * 0.15, pz = hz + 0.16 + s * 0.15;
        m.oval("#ffffff", px, 1.08, pz, 0.08, 0.09, 0.08);
        m.oval("#2a2430", px + 0.045, 1.085, pz + 0.045, 0.047, 0.06, 0.047);
        m.oval("#3f6d33", hx + 0.33 - s * 0.05, 0.99, hz + 0.33 + s * 0.05, 0.02, 0.02, 0.02);
        limb(m, green, [hx + 0.08 - s * 0.16, 0.68, hz + 0.08 + s * 0.16], [hx + 0.24 - s * 0.13, 0.6, hz + 0.24 + s * 0.13], 0.05, 0.035);
      }
      for (let i = 0; i < 4; i++) m.add(new THREE.ConeGeometry(0.06, 0.15, 4), "#e88a3c", hx - 0.02 - i * 0.075, 1.24 - i * 0.1, hz - 0.02 - i * 0.075, 1, 1, 1, -0.3 * i, 0, 0.3 * i);
      for (let i = 0; i < 8; i++) m.oval(i % 2 ? "#4f8f45" : "#74b052", Math.cos(i * 2.4 + 1) * 0.98, 0.08, Math.sin(i * 2.4 + 1) * 0.98, 0.17, 0.12, 0.15);
    }),
  calabazas: () =>
    cached("pumpkins", (m) => {
      pumpkin(m, -0.22, 0, -0.1, 0.56, 0.5);
      pumpkin(m, 0.58, 0, 0.2, 0.34, 0.9);
      pumpkin(m, 0.02, 0, 0.68, 0.24, 0.6);
      pumpkin(m, 0.5, 0, -0.5, 0.26, 0, false);
      for (let i = 0; i < 9; i++) m.oval(["#5c7a35", "#7a9b45", "#c98a3a"][i % 3], Math.cos(i * 2.4) * 0.82, 0.04, Math.sin(i * 2.4) * 0.82, 0.16, 0.045, 0.12, 0, i);
      for (let i = 0; i < 9; i++) m.oval("#5c7a35", 0.05 + i * 0.09, 0.05 + 0.05 * Math.sin(i * 1.4), 0.42 + 0.1 * Math.sin(i), 0.055, 0.035, 0.035);
    }),
  caldero: () =>
    cached("cauldron", (m) => {
      const iron = "#38343f";
      for (let i = 0; i < 5; i++) { const a = (tau * i) / 5; limb(m, i % 2 ? "#7b4a2c" : "#5f3a25", [Math.cos(a) * 0.72, 0.07, Math.sin(a) * 0.72], [0, 0.17, 0], 0.085, 0.07); }
      for (let i = 0; i < 11; i++) m.add(new THREE.ConeGeometry(0.1, 0.36 + (i % 3) * 0.1, 5), ["#ff8a2e", "#ffc53a", "#f4582a"][i % 3], Math.cos(i * 2.4) * (0.16 + (i % 4) * 0.09), 0.3, Math.sin(i * 2.4) * (0.16 + (i % 4) * 0.09));
      m.add(lathe([[0.02, 0.38], [0.36, 0.44], [0.6, 0.68], [0.66, 0.95], [0.58, 1.2], [0.54, 1.27]], 20), iron, 0, 0, 0);
      m.add(new THREE.TorusGeometry(0.57, 0.065, 8, 22), "#4a4552", 0, 1.28, 0, 1, 1, 1, Math.PI / 2);
      for (let i = 0; i < 3; i++) { const a = (tau * i) / 3 + 0.5; limb(m, iron, [Math.cos(a) * 0.48, 0.55, Math.sin(a) * 0.48], [Math.cos(a) * 0.62, 0.02, Math.sin(a) * 0.62], 0.075, 0.05); }
      for (const s of sides) m.add(new THREE.TorusGeometry(0.12, 0.028, 6, 14), "#4a4552", s * 0.72, 1.06, 0);
      m.pole("#7ed348", 0, 1.25, 0, 0.54, 0.06, 0.54);
      for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.45 * Math.sqrt((i + 0.5) / 15), k = 0.07 + (i % 4) * 0.025; m.oval(["#a6ec62", "#8fe050", "#c9f78e"][i % 3], Math.cos(a) * r, 1.29 + (i % 3) * 0.03, Math.sin(a) * r, k, k, k); }
      for (let i = 0; i < 5; i++) m.oval("#c9f78e", 0.12 * Math.cos(i * 2.4), 1.55 + i * 0.17, 0.12 * Math.sin(i * 2.4), 0.075 - i * 0.009, 0.075 - i * 0.009, 0.075 - i * 0.009);
      for (let i = 0; i < 5; i++) m.oval("#8fe050", Math.sin(0.65) * 0.65, 1.2 - i * 0.09, Math.cos(0.65) * 0.65, 0.06 - i * 0.006, 0.09, 0.05);
      limb(m, "#c39a5e", [-0.1, 1.2, -0.1], [-0.44, 2.05, -0.38], 0.04, 0.035);
    }),
  espantapajaros: () =>
    cached("scarecrow", (m) => {
      const straw = "#e3bd5a", cloth = "#7a4fa0";
      for (let i = 0; i < 22; i++) { const a = i * 2.4; limb(m, i % 2 ? straw : "#cfa544", [Math.cos(a) * 0.12, 0.06, Math.sin(a) * 0.12], [Math.cos(a) * 0.55, 0.03 + (i % 3) * 0.05, Math.sin(a) * 0.55], 0.025, 0.012); }
      m.pole("#7b4a2c", 0, 0.9, -0.02, 0.055, 1.8, 0.055);
      m.pole("#7b4a2c", 0, 1.42, -0.02, 0.045, 1.75, 0.045, 0, 0, Math.PI / 2);
      m.add(new THREE.CylinderGeometry(0.24, 0.36, 0.82, 12), cloth, 0, 1.18, 0);
      for (const s of sides) {
        m.add(new THREE.CylinderGeometry(0.17, 0.13, 0.56, 10), cloth, s * 0.42, 1.42, 0, 1, 1, 1, 0, 0, s * Math.PI / 2);
        m.pole("#e8782a", s * 0.68, 1.42, 0, 0.18, 0.06, 0.18, 0, 0, Math.PI / 2);
        for (let i = 0; i < 8; i++) { const a = i * 2.4; limb(m, straw, [s * 0.68, 1.42, 0], [s * 0.95, 1.42 + Math.sin(a) * 0.14, Math.cos(a) * 0.14], 0.022, 0.01); }
      }
      for (let i = 0; i < 14; i++) { const a = (tau * i) / 14; limb(m, straw, [Math.cos(a) * 0.3, 0.8, Math.sin(a) * 0.3], [Math.cos(a) * 0.4, 0.56, Math.sin(a) * 0.4], 0.024, 0.01); }
      m.pole("#3a2c46", 0, 0.98, 0, 0.325, 0.08, 0.325);
      m.block("#f3bf3f", 0, 0.98, 0.33, 0.13, 0.12, 0.03);
      for (const [x, y] of [[-0.12, 1.3], [0.12, 1.14]]) m.block("#e8782a", x, y, 0.29, 0.13, 0.13, 0.05, -0.12);
      m.add(new THREE.TorusGeometry(0.17, 0.06, 6, 14), "#e8782a", 0, 1.62, 0, 1, 1, 1, Math.PI / 2);
      m.oval("#ecd3a0", 0, 1.9, 0, 0.27, 0.29, 0.26);
      for (const s of sides) m.oval("#2a2430", s * 0.1, 1.94, 0.23, 0.042, 0.055, 0.03);
      m.add(new THREE.ConeGeometry(0.045, 0.1, 3), "#e8782a", 0, 1.86, 0.28);
      for (let i = 0; i < 5; i++) m.oval("#8a3f2f", (i - 2) * 0.05, 1.77 + Math.abs(i - 2) * 0.022, 0.235, 0.024, 0.016, 0.02);
      m.pole("#33283f", 0, 2.15, -0.05, 0.42, 0.05, 0.42, -0.16);
      m.add(new THREE.CylinderGeometry(0.15, 0.29, 0.38, 14), "#3f324d", 0, 2.3, 0);
      m.add(new THREE.ConeGeometry(0.15, 0.4, 12), "#3f324d", -0.07, 2.63, 0, 1, 1, 1, 0, 0, 0.4);
      m.pole("#e8782a", 0, 2.17, 0, 0.292, 0.09, 0.292);
      m.oval("#33303c", 0.66, 1.62, 0, 0.11, 0.1, 0.16);
      m.oval("#33303c", 0.66, 1.76, 0.1, 0.08, 0.08, 0.08);
      m.add(new THREE.ConeGeometry(0.03, 0.1, 5), "#f0a43a", 0.66, 1.75, 0.22, 1, 1, 1, Math.PI / 2);
    }),
  torta: () =>
    cached("birthday-cake", (m) => {
      m.pole("#f3ead6", 0, 0.05, 0, 1.08, 0.1, 1.08);
      const tiers = [[0.94, 0.1, 0.62, "#f9b4c8", "#fff8ee"], [0.68, 0.72, 0.54, "#fff1d6", "#ef7f9f"], [0.42, 1.26, 0.48, "#a5dce0", "#fff8ee"]];
      tiers.forEach(([r, y, h, sponge, icing], t) => {
        m.add(new THREE.CylinderGeometry(r, r, h, 28), sponge, 0, y + h / 2, 0);
        m.add(new THREE.CylinderGeometry(r + 0.03, r + 0.03, 0.09, 28), icing, 0, y + h - 0.02, 0);
        const n = Math.round(r * 19);
        for (let i = 0; i < n; i++) {
          const a = (tau * i) / n, x = Math.cos(a), z = Math.sin(a);
          m.oval(icing, x * r, y + h - 0.1 - (i % 3) * 0.045, z * r, 0.085, 0.13 + (i % 3) * 0.045, 0.07);
          m.oval(icing, x * r, y + 0.05, z * r, 0.075, 0.075, 0.075);
          if (i % 2 === t % 2) m.oval(PARTY[i % 6], x * (r + 0.01), y + h * 0.33, z * (r + 0.01), 0.04, 0.04, 0.04);
        }
      });
      for (let i = 0; i < 5; i++) {
        const a = (tau * i) / 5, x = Math.cos(a) * 0.24, z = Math.sin(a) * 0.24;
        for (let q = 0; q < 4; q++) m.pole(q % 2 ? "#ffffff" : PARTY[i], x, 1.8 + q * 0.09, z, 0.036, 0.09, 0.036);
        m.oval("#ff8a2e", x, 2.2, z, 0.045, 0.085, 0.045);
        m.oval("#ffe68a", x, 2.18, z + 0.02, 0.028, 0.05, 0.03);
      }
      for (let i = 0; i < 6; i++) { const a = (tau * i) / 6 + 0.3; m.oval("#d8323f", Math.cos(a) * 0.55, 1.36, Math.sin(a) * 0.55, 0.085, 0.085, 0.085); }
    }),
  globos: () =>
    cached("balloons", (m) => {
      present(m, 0, 0, 0, 0.5, 0.36, 0.5, "#8f6cc9", "#ffc93c", 0.3);
      [[0, 2.75, 0], [-0.46, 2.4, 0.16], [0.46, 2.45, 0.1], [0.02, 2.2, 0.44], [-0.28, 2.92, -0.36], [0.32, 2.98, -0.28], [-0.55, 1.98, -0.24], [0.58, 1.95, -0.2], [0.05, 3.3, 0.02]].forEach(([x, y, z], i) => balloon(m, PARTY[i % 6], x, y, z, 0.31, [0, 0.42, 0]));
    }),
  pinata: () =>
    cached("pinata", (m) => {
      for (const s of sides) {
        for (let i = 0; i < 9; i++) m.pole(i % 2 ? "#fff8ee" : PARTY[(i >> 1) % 6], s * 0.98, 0.14 + i * 0.28, 0, 0.055, 0.28, 0.055);
        m.pole("#b98a5c", s * 0.98, 0.06, 0, 0.2, 0.12, 0.2);
        m.oval("#ffc93c", s * 0.98, 2.68, 0, 0.1, 0.1, 0.1);
      }
      for (let i = 0; i < 12; i++) {
        const u = (i + 0.5) / 12, x = -0.98 + u * 1.96, y = 2.55 - 0.26 * Math.sin(u * Math.PI);
        limb(m, "#8a6a48", [x - 0.085, y, 0], [x + 0.085, y, 0], 0.016, 0.016);
        if (i !== 5 && i !== 6) m.add(new THREE.ConeGeometry(0.09, 0.2, 3), PARTY[i % 6], x, y - 0.12, 0, 1, 1, 0.2, Math.PI);
      }
      limb(m, "#8a6a48", [0, 2.3, 0], [0, 1.85, 0], 0.018, 0.018);
      m.oval("#ffc93c", 0, 1.45, 0, 0.3, 0.3, 0.3);
      for (let i = 0; i < 7; i++) {
        const a = Math.PI / 2 + (tau * i) / 7, dx = Math.cos(a), dy = Math.sin(a);
        for (let q = 0; q < 5; q++) m.add(new THREE.CylinderGeometry(0.135 - q * 0.027, 0.16 - q * 0.027, 0.095, 8), q % 2 ? "#fff8ee" : PARTY[i % 6], dx * (0.29 + q * 0.09), 1.45 + dy * (0.29 + q * 0.09), 0, 1, 1, 1, 0, 0, a - Math.PI / 2);
        for (const t of sides) limb(m, PARTY[(i + 2) % 6], [dx * 0.72, 1.45 + dy * 0.72, 0], [dx * 0.8 + t * 0.05, 1.3 + dy * 0.8, t * 0.04], 0.018, 0.01);
      }
      for (let i = 0; i < 12; i++) m.oval(PARTY[i % 6], Math.cos(i * 2.4) * (0.2 + (i % 4) * 0.15), 0.05, Math.sin(i * 2.4) * (0.2 + (i % 4) * 0.12), 0.065, 0.045, 0.05);
    }),
  cohete: () =>
    cached("rocket", (m) => {
      m.pole("#5b6478", 0, 0.07, 0, 0.92, 0.14, 0.92);
      m.pole("#8b95aa", 0, 0.16, 0, 0.78, 0.06, 0.78);
      for (let i = 0; i < 12; i++) m.oval(i % 2 ? "#ffc93c" : "#ef5f4a", Math.cos((tau * i) / 12) * 0.86, 0.17, Math.sin((tau * i) / 12) * 0.86, 0.05, 0.05, 0.05);
      m.add(lathe([[0.26, 0.62], [0.4, 0.95], [0.46, 1.45], [0.43, 2.0], [0.33, 2.48]], 22), "#f4f5f7", 0, 0, 0);
      m.add(lathe([[0.335, 2.46], [0.24, 2.78], [0.11, 3.06], [0.0, 3.2]], 22), "#e4483c", 0, 0, 0);
      m.pole("#ffc93c", 0, 2.47, 0, 0.35, 0.07, 0.35);
      m.pole("#e4483c", 0, 0.98, 0, 0.425, 0.12, 0.425);
      m.pole(metal, 0, 3.3, 0, 0.018, 0.24, 0.018);
      m.oval("#ffc93c", 0, 3.43, 0, 0.055, 0.055, 0.055);
      m.add(new THREE.CylinderGeometry(0.25, 0.33, 0.22, 16), "#4a5266", 0, 0.54, 0);
      for (let i = 0; i < 9; i++) m.add(new THREE.ConeGeometry(0.09, 0.34, 5), i % 2 ? "#ffc53a" : "#ff8a2e", Math.cos(i * 2.4) * 0.14, 0.34, Math.sin(i * 2.4) * 0.14, 1, 1, 1, Math.PI);
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + (Math.PI / 2) * i, dx = Math.cos(a), dz = Math.sin(a);
        for (let q = 0; q < 5; q++) m.block("#e4483c", dx * (0.42 + q * 0.075), 1.02 - q * 0.13, dz * (0.42 + q * 0.075), 0.1, 0.52 - q * 0.05, 0.075, 0, -a);
        m.oval("#ffc93c", dx * 0.76, 0.24, dz * 0.76, 0.075, 0.06, 0.075);
      }
      for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
        const x = Math.sin(turn), z = Math.cos(turn);
        m.pole("#c5ccd8", x * 0.41, 1.78, z * 0.41, 0.19, 0.09, 0.19, Math.PI / 2, 0, -turn);
        m.oval("#46a9d6", x * 0.45, 1.78, z * 0.45, x ? 0.04 : 0.14, 0.14, x ? 0.14 : 0.04);
      }
    }),
  platillo: () =>
    cached("saucer", (m) => {
      for (let i = 0; i < 3; i++) { const a = (tau * i) / 3 + 0.4; limb(m, "#8b95aa", [Math.cos(a) * 0.42, 0.78, Math.sin(a) * 0.42], [Math.cos(a) * 0.74, 0.08, Math.sin(a) * 0.74], 0.045, 0.035); m.pole("#5b6478", Math.cos(a) * 0.74, 0.04, Math.sin(a) * 0.74, 0.14, 0.08, 0.14); }
      m.add(lathe([[0.1, 0.66], [0.52, 0.72], [0.98, 0.94], [1.06, 1.02], [0.98, 1.1], [0.55, 1.26], [0.42, 1.3]], 28), "#b9c3d3", 0, 0, 0);
      m.add(new THREE.TorusGeometry(1.03, 0.055, 8, 30), "#8f6cc9", 0, 1.02, 0, 1, 1, 1, Math.PI / 2);
      for (let i = 0; i < 12; i++) { const a = (tau * i) / 12; m.oval(["#ffe06a", "#ff7a6a", "#7be0c4"][i % 3], Math.cos(a) * 0.86, 1.17, Math.sin(a) * 0.86, 0.075, 0.065, 0.075); }
      m.pole("#8f6cc9", 0, 1.31, 0, 0.47, 0.07, 0.47);
      m.oval("#7ccb52", 0, 1.42, 0, 0.17, 0.2, 0.15);
      m.oval("#8fdc62", 0, 1.76, 0, 0.27, 0.24, 0.24);
      for (const s of sides) {
        const x = s * 0.115 + 0.07, z = 0.19 - s * 0.05;
        m.oval("#1f2a22", x, 1.78, z, 0.075, 0.095, 0.05);
        m.oval("#ffffff", x + 0.02, 1.82, z + 0.045, 0.022, 0.026, 0.014);
        limb(m, "#7ccb52", [s * 0.09, 1.95, 0], [s * 0.19, 2.2, 0], 0.02, 0.016);
        m.oval("#ffc93c", s * 0.2, 2.23, 0, 0.05, 0.05, 0.05);
      }
      limb(m, "#7ccb52", [0.14, 1.46, 0.04], [0.44, 1.72, 0.14], 0.045, 0.035);
      m.oval("#8fdc62", 0.46, 1.76, 0.15, 0.065, 0.07, 0.06);
      for (let i = 0; i < 18; i++) { const a = (tau * i) / 18; m.oval("#d5f1f5", Math.cos(a) * 0.45, 1.37, Math.sin(a) * 0.45, 0.085, 0.045, 0.085); }
    }),
  planeta: () =>
    cached("planet", (m) => {
      m.add(new THREE.CylinderGeometry(0.44, 0.62, 0.22, 10), "#5b6478", 0, 0.11, 0);
      m.pole("#8b95aa", 0, 0.55, 0, 0.07, 0.76, 0.07);
      saturn(m, 0, 1.5, 0, 0.56);
      for (const [x, y, z, r, c] of [[0.88, 2.25, 0.1, 0.13, "#cfd6e2"], [-0.86, 0.86, 0.3, 0.1, "#ef8f7a"]]) m.oval(c, x, y, z, r, r, r);
      limb(m, "#8b95aa", [0.2, 1.95, 0.02], [0.84, 2.2, 0.1], 0.014, 0.014);
      limb(m, "#8b95aa", [-0.06, 0.7, 0], [-0.82, 0.84, 0.28], 0.014, 0.014);
      for (let i = 0; i < 6; i++) { const a = (tau * i) / 6; star(m, RAINBOW[i], Math.cos(a) * 0.8, 0.14, Math.sin(a) * 0.8, 0.13, 0.07); }
    }),
});
