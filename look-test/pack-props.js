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

const vec = (p) => new THREE.Vector3(...p);
const turnOf = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
function moved(m, at, spin = [0, 0, 0], k = 1) {
  const turn = turnOf(...spin), inner = Object.create(m);
  inner.add = (geometry, color, x, y, z, a = 1, b = 1, c = 1, rx = 0, ry = 0, rz = 0) => {
    const p = vec([x, y, z]).multiplyScalar(k).applyQuaternion(turn).add(vec(at));
    const e = new THREE.Euler().setFromQuaternion(turn.clone().multiply(turnOf(rx, ry, rz)));
    m.add(geometry, color, p.x, p.y, p.z, a * k, b * k, c * k, e.x, e.y, e.z);
  };
  return inner;
}
function hose(m, color, points, thick, thin = thick, steps = 18, turns = 8) {
  const path = new THREE.CatmullRomCurve3(points.map(vec)), g = new THREE.TubeGeometry(path, steps, thick, turns);
  const { position: p, normal: n } = g.attributes;
  for (let i = 0; i < p.count; i++) {
    const cut = ((thick - thin) * Math.floor(i / (turns + 1))) / steps;
    p.setXYZ(i, p.getX(i) - n.getX(i) * cut, p.getY(i) - n.getY(i) * cut, p.getZ(i) - n.getZ(i) * cut);
  }
  m.add(g, color, 0, 0, 0);
  m.oval(color, ...points[0], thick, thick, thick);
  m.oval(color, ...points.at(-1), thin, thin, thin);
  return path;
}
function cane(m, points, r, tones, count) {
  const at = new THREE.CatmullRomCurve3(points.map(vec)).getSpacedPoints(count).map((p) => p.toArray());
  for (let i = 0; i < count; i++) limb(m, tones[i % tones.length], at[i], at[i + 1], r, r);
  for (const end of [0, count]) m.oval(tones[(end ? count - 1 : 0) % tones.length], ...at[end], r, r, r);
}
function plate(outline, deep, bevel = 0.015, hole) {
  const face = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  if (hole) face.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y))));
  return new THREE.ExtrudeGeometry(face, { depth: deep - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, bevel - deep / 2);
}
function soft(w, h, d, r = 0.04) {
  const [x, y, c] = [w / 2, h / 2, r * 0.8];
  return plate([[-x + c, -y], [x - c, -y], [x, -y + c], [x, y - c], [x - c, y], [-x + c, y], [-x, y - c], [-x, -y + c]], d, r);
}
const arch = (w, h, peak = 1, n = 9) => [[-w / 2, 0], [w / 2, 0], ...Array.from({ length: n + 1 }, (_, i) => { const a = (Math.PI * i) / n; return [(Math.cos(a) * w) / 2, h - (w / 2) * peak + Math.sin(a) * (w / 2) * peak]; })];
const disc = (r, n = 20) => Array.from({ length: n }, (_, i) => [Math.cos((tau * i) / n) * r, Math.sin((tau * i) / n) * r]);
const starry = (r, inner = 0.45, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + (Math.PI * i) / n, k = i % 2 ? r * inner : r; return [Math.cos(a) * k, Math.sin(a) * k]; });
function gores(m, rings, tones, count, at = [0, 0, 0], from = 0, to = tau, each = 2) {
  const wide = (to - from) / count, line = rings.map(([x, y]) => new THREE.Vector2(x, y));
  for (let i = 0; i < count; i++) m.add(new THREE.LatheGeometry(line, each, from + i * wide, wide), tones[i % tones.length], ...at);
}
const ring = (r, thick, turns = 26, sidesOf = 7) => new THREE.TorusGeometry(r, thick, sidesOf, turns);
function wheel(m, x, y, z, r, rim, spoke, count, wide = 0.08) {
  m.add(ring(r - 0.045, 0.045, 28), rim, x, y, z, 1, 1, wide / 0.09);
  m.add(ring(r - 0.012, 0.03, 28, 5), "#4a4a52", x, y, z, 1, 1, wide / 0.075);
  for (let i = 0; i < count; i++) { const a = (tau * i) / count; limb(m, spoke, [x, y, z], [x + Math.cos(a) * (r - 0.05), y + Math.sin(a) * (r - 0.05), z], 0.03, 0.022); }
  m.pole(rim, x, y, z, r * 0.2, wide * 1.9, r * 0.2, Math.PI / 2);
  for (const s of sides) m.oval("#f0c05a", x, y, z + s * wide, r * 0.1, r * 0.1, 0.03);
}
function shell(m, x, y, z, k, tones, spin = [0, 0, 0]) {
  const s = moved(m, [x, y, z], spin, k);
  for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.32; s.oval(tones[i % 2], Math.sin(a) * 0.55, Math.cos(a) * 0.6, 0, 0.16, 0.5, 0.15, 0, 0, -a); }
  s.oval(tones[1], 0, 0.08, 0, 0.3, 0.13, 0.13);
}
function starfish(m, color, x, y, z, k, spin) {
  const s = moved(m, [x, y, z], spin, k);
  for (let i = 0; i < 5; i++) { const a = (tau * i) / 5; s.oval(color, Math.sin(a) * 0.5, Math.cos(a) * 0.5, 0, 0.21, 0.55, 0.17, 0, 0, -a); for (const u of [0.3, 0.58]) s.oval("#fff0d8", Math.sin(a) * u, Math.cos(a) * u, 0.15, 0.05, 0.05, 0.05); }
}
function gumdrop(m, color, x, y, z, k) {
  m.add(lathe([[0.98, 0], [1, 0.2], [0.86, 0.75], [0.55, 1.12], [0, 1.25]], 10), color, x, y, z, k, k, k);
}
function eyes(m, x, y, z, apart, k, ink = "#2a2430") {
  for (const s of sides) {
    m.oval("#ffffff", x + s * apart, y, z, k, k * 1.12, k * 0.7);
    m.oval(ink, x + s * apart * 0.92, y, z + k * 0.5, k * 0.56, k * 0.7, k * 0.34);
    m.oval("#ffffff", x + s * apart * 0.92 + k * 0.2, y + k * 0.28, z + k * 0.78, k * 0.17, k * 0.2, k * 0.1);
  }
}
function breaker(m, x, k, s, i) {
  const w = moved(m, [x, 4.85, 0], [0, s > 0 ? 0 : Math.PI, 0], k);
  hose(w, i % 2 ? "#3fa3bd" : "#58bccb", [[-0.2, 0.06, 0], [0.02, 0.2, 0], [0.12, 0.42, 0], [-0.04, 0.54, 0], [-0.16, 0.44, 0]], 0.13, 0.05, 14, 8);
  for (const [px, y, r] of [[-0.03, 0.57, 0.07], [-0.13, 0.52, 0.06], [-0.18, 0.43, 0.05]]) w.oval("#f4fcfc", px, y, 0, r, r, r * 1.3);
}
function pennant(m, x, y, z, w, color, turn = 0) {
  const g = new THREE.BoxGeometry(w, w * 0.62, 0.024, 8, 1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / w + 0.5;
    p.setXYZ(i, p.getX(i) + w / 2, p.getY(i) * (1 - u * 0.94) - Math.sin(u * 2.4) * w * 0.05, p.getZ(i) + Math.sin(u * 6) * w * 0.07);
  }
  g.computeVertexNormals();
  m.add(g, color, x, y, z, 1, 1, 1, 0, turn);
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
  playa: (m) => {
    for (let i = 0; i < 13; i++) { const a = Math.PI * (0.04 + (i / 12) * 0.92); m.add(new THREE.ConeGeometry(0.12, i % 2 ? 0.34 : 0.48, 4), i % 2 ? "#ffd257" : "#ff9a4a", Math.cos(a) * (i % 2 ? 0.87 : 0.93), 4.9 + Math.sin(a) * (i % 2 ? 0.87 : 0.93), 0, 1, 1, 0.5, 0, 0, a - Math.PI / 2); }
    m.add(plate(Array.from({ length: 19 }, (_, i) => [Math.cos((Math.PI * i) / 18) * 0.8, Math.sin((Math.PI * i) / 18) * 0.8]), 0.36, 0.08), "#ffc23c", 0, 4.85, 0);
    for (const s of sides) {
      const face = moved(m, [0, 4.85, 0], [0, s > 0 ? 0 : Math.PI, 0]);
      for (const e of sides) { face.add(plate([[-0.25, 0.1], [0.23, 0.12], [0.2, -0.08], [0.05, -0.15], [-0.17, -0.12]].map(([x, y]) => [x * e, y]), 0.07, 0.02), "#26313d", e * 0.28, 0.48, 0.2); face.oval("#8fd0dc", e * 0.28 - 0.08, 0.53, 0.238, 0.05, 0.018, 0.008, 0, 0, 0.5); }
      face.add(soft(0.16, 0.04, 0.05, 0.012), "#26313d", 0, 0.55, 0.2);
      hose(face, "#c9622c", [[-0.2, 0.22, 0.19], [-0.08, 0.155, 0.2], [0.08, 0.155, 0.2], [0.2, 0.22, 0.19]], 0.026, 0.026, 10, 6);
      for (let i = 0; i < 5; i++) {
        breaker(m, s * (1.15 + i * 0.36), 1 - i * 0.12, s, i);
      }
    }
  },
  circo: (m) => {
    const tones = ["#cf352f", "#fff2da"];
    gores(m, [[0.82, 4.86], [0.8, 5.2]], tones, 12);
    gores(m, [[0.95, 5.18], [0.66, 5.36], [0.4, 5.62], [0.2, 5.95], [0.06, 6.12]], tones, 14);
    for (let i = 0; i < 14; i++) { const a = (tau * (i + 0.5)) / 14; m.oval(tones[(i + 1) % 2], Math.sin(a) * 0.93, 5.15, Math.cos(a) * 0.93, 0.15, 0.12, 0.05, 0, a); }
    m.oval("#f2b632", 0, 6.16, 0, 0.08, 0.08, 0.08);
    limb(m, "#8d5934", [0, 6.1, 0], [0, 6.6, 0], 0.022, 0.018);
    pennant(m, 0.01, 6.47, 0, 0.42, "#2f8fa8");
    for (const s of sides) {
      const rope = new THREE.CatmullRomCurve3([[0.9 * s, 5.2, 0], [1.5 * s, 4.98, 0], [2.3 * s, 5.35, 0]].map(vec));
      hose(m, "#7a4a2c", [0, 1, 2, 3, 4, 5, 6].map((i) => rope.getPointAt(i / 6).toArray()), 0.018, 0.018, 14, 5);
      for (let i = 1; i < 8; i++) { const p = rope.getPointAt(i / 8); m.oval(["#ffe07a", "#ff8f7a", "#8fd8e0"][i % 3], p.x, p.y - 0.085, 0, 0.07, 0.09, 0.07); m.pole("#4a4a52", p.x, p.y - 0.005, 0, 0.035, 0.05, 0.035); }
    }
    for (const s of sides) m.add(plate(starry(0.3), 0.1, 0.03), "#f2b632", 0, 5.34, s * 0.78, 1, 1, 1, s * -0.72);
  },
  medieval: (m) => {
    const stone = ["#aaa49a", "#bab4a9", "#99938a"];
    for (let i = 0; i < 9; i++) if (i !== 4) m.add(soft(0.46, 0.44, 0.62, 0.05), stone[i % 3], -2.6 + i * 0.65, 5.07, 0);
    for (const s of sides) {
      const f = moved(m, [0, 5.42, s * 0.1], [0, s > 0 ? 0 : Math.PI, 0]);
      for (const e of sides) {
        const w = moved(f, [0, 0.04, -0.1], [0, 0, e * 0.82]);
        w.add(plate([[-0.06, -0.3], [0.06, -0.3], [0.05, 0.78], [0, 0.92], [-0.05, 0.78]], 0.05, 0.015), "#dfe5eb", 0, 0, 0);
        w.add(soft(0.38, 0.07, 0.09, 0.02), "#f0b93a", 0, -0.32, 0);
        limb(w, "#7b4a2c", [0, -0.34, 0], [0, -0.58, 0], 0.04, 0.04);
        w.oval("#f0b93a", 0, -0.62, 0, 0.065, 0.065, 0.065);
      }
      const crest = [[-0.42, 0.42], [0, 0.52], [0.42, 0.42], [0.42, -0.02], [0.27, -0.34], [0, -0.54], [-0.27, -0.34], [-0.42, -0.02]];
      f.add(plate(crest, 0.12, 0.035), "#f0b93a", 0, 0, 0.02);
      f.add(plate(crest.map(([x, y]) => [x * 0.84, y * 0.84]), 0.16, 0.03), "#2f5f9a", 0, 0, 0.03);
      f.add(plate(starry(0.24), 0.05, 0.015), "#fff2da", 0, 0, 0.125);
    }
  },
  dulces: (m) => {
    const ice = "#fff9f0";
    const drop = new THREE.SphereGeometry(1, 9, 6);
    for (let i = 0; i < 26; i++) {
      const x = -3.0 + i * 0.24;
      for (const s of sides) m.add(drop, i % 4 === 1 ? "#ffd9e4" : ice, x, 4.77 - (i % 3) * 0.045, s * 0.44, 0.14, 0.11 + (i % 3) * 0.045, 0.07);
      m.add(drop, ice, x, 4.86, 0, 0.17, 0.08, 0.44);
    }
    const pop = (x, y, r, tones) => {
      m.pole(ice, x, 4.86 + (y - 4.86) / 2, 0, 0.045, y - 4.86, 0.045);
      m.add(plate(disc(r, 28), r * 0.36, r * 0.12), tones[0], x, y + r * 0.8, 0);
      for (const s of sides) for (let arm = 0; arm < 2; arm++) hose(m, tones[1], Array.from({ length: 14 }, (_, i) => { const u = i / 13, a = arm * Math.PI + u * 7.6; return [x + Math.cos(a) * r * (0.04 + u * 0.82) * s, y + r * 0.8 + Math.sin(a) * r * (0.04 + u * 0.82), s * r * 0.17]; }), r * 0.05, r * 0.105, 40, 6);
    };
    pop(0, 5.12, 0.58, ["#ef5f7e", ice]);
    for (const s of sides) {
      pop(s * 1.05, 4.98, 0.36, ["#3fb3c9", "#ffe07a"]);
      for (let i = 0; i < 3; i++) gumdrop(m, ["#7cc04b", "#ffc93c", "#8f6cc9"][i], s * (1.65 + i * 0.4), 4.88, 0, 0.17);
      for (const e of sides) cane(m, [[s * 2.68, 0.9, e * 0.34], [s * 2.68, 2.0, e * 0.34], [s * 2.68, 3.3, e * 0.34]], 0.075, ["#d8322c", ice], 20);
    }
  },
  mar: (m) => {
    const blue = "#3d7fa8", pale = "#e6f1f2";
    m.oval(blue, 0.15, 5.38, 0, 1.12, 0.6, 0.52);
    m.oval(pale, 0.24, 5.2, 0, 0.98, 0.42, 0.46);
    hose(m, blue, [[-0.2, 5.38, 0], [-0.75, 5.32, 0], [-1.3, 5.22, 0], [-1.66, 5.42, 0], [-1.8, 5.8, 0]], 0.5, 0.11, 22, 14);
    for (const s of sides) {
      m.oval(blue, -1.85, 5.92, s * 0.24, 0.13, 0.09, 0.32, s * -0.5, s * 0.5);
      m.oval("#2f6689", 0.42, 5.0, s * 0.52, 0.32, 0.07, 0.16, s * 0.6, s * 0.35);
      m.oval("#ffffff", 0.86, 5.42, s * 0.39, 0.075, 0.08, 0.05, 0, s * -0.5);
      m.oval("#1e2b38", 0.885, 5.42, s * 0.425, 0.042, 0.054, 0.025, 0, s * -0.5);
      hose(m, "#2f6689", [[1.2, 5.2, s * 0.12], [1.02, 5.2, s * 0.34], [0.72, 5.27, s * 0.47]], 0.018, 0.012, 10, 5);
      for (let i = 0; i < 4; i++) hose(m, "#bcd3da", [[0.98 - i * 0.05, 5.06 - i * 0.05, s * (0.27 - i * 0.055)], [0.5, 4.94 - i * 0.035, s * (0.36 - i * 0.075)], [0, 4.93 - i * 0.025, s * (0.36 - i * 0.075)]], 0.014, 0.01, 8, 4);
      hose(m, "#a9dfe9", [[0.1, 5.9, 0], [0.13 + s * 0.03, 6.25, 0], [0.13 + s * 0.2, 6.46, s * 0.04], [0.13 + s * 0.42, 6.42, s * 0.07], [0.13 + s * 0.54, 6.26, s * 0.08]], 0.075, 0.03, 16, 8);
      for (const [x, y, r] of [[0.6, 6.12, 0.065], [0.74, 6.3, 0.05], [0.7, 5.98, 0.055], [0.44, 6.62, 0.045], [0.2, 6.62, 0.055]]) m.oval("#d9f3f7", 0.13 + s * x, y, s * 0.08, r, r * 1.2, r);
      for (let i = 0; i < 3; i++) breaker(m, s * (1.72 + i * 0.38), 0.7 - i * 0.1, s, i);
    }
  },
  oeste: (m) => {
    const star6 = plate(starry(0.56, 0.52, 6), 0.16, 0.04);
    m.add(star6, "#f0b93a", 0, 5.42, 0);
    for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + (tau * i) / 6; m.oval("#f0b93a", Math.cos(a) * 0.57, 5.42 + Math.sin(a) * 0.57, 0, 0.075, 0.075, 0.075); }
    for (const s of sides) { m.add(ring(0.25, 0.022, 24, 6), "#b9822a", 0, 5.42, s * 0.08); m.add(plate(starry(0.16), 0.03, 0.01), "#b9822a", 0, 5.42, s * 0.085); }
    const hat = moved(m, [0.02, 5.9, 0], [0, 0.0, -0.1], 0.95), felt = "#7a4526";
    const brim = new THREE.CylinderGeometry(0.62, 0.62, 0.05, 34, 3), p = brim.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.62 * Math.max(0, Math.abs(p.getX(i)) - 0.24) ** 1.3);
    brim.computeVertexNormals();
    hat.add(brim, felt, 0, 0, 0, 1, 1, 0.8);
    hat.add(lathe([[0.32, 0], [0.3, 0.16], [0.27, 0.31], [0.2, 0.38], [0.1, 0.34], [0, 0.32]], 22), felt, 0, 0, 0);
    hat.add(ring(0.316, 0.032, 26, 6), "#e2b06a", 0, 0.05, 0, 1, 1, 1.4, Math.PI / 2);
    for (const s of sides) {
      wheel(m, s * 1.72, 5.36, 0, 0.52, "#8a5a34", "#a9754a", 10, 0.09);
      const shoe = moved(m, [s * 2.62, 5.12, 0], [0, 0, 0]);
      shoe.add(new THREE.TorusGeometry(0.19, 0.055, 6, 20, Math.PI * 1.35), "#8f979f", 0, 0, 0, 1, 1.1, 0.7, 0, 0, -Math.PI * 0.175);
      for (let i = 0; i < 5; i++) { const a = -0.3 + i * 0.94; for (const e of sides) shoe.oval("#4a4a52", Math.cos(a) * 0.19, Math.sin(a) * 0.2, e * 0.04, 0.014, 0.014, 0.01); }
      hose(m, "#dcc08a", [[s * 1.1, 4.9, 0.32], [s * 0.75, 5.02, 0.36], [s * 0.4, 4.92, 0.32]], 0.03, 0.03, 8, 6);
    }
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
  castilloArena: () =>
    cached("sand-castle", (m) => {
      const sand = ["#e3bd78", "#edcb8d", "#d8ae68"], wet = "#b98d50";
      m.add(lathe([[1.24, 0], [1.16, 0.07], [0.98, 0.1], [0, 0.11]], 26), sand[1], 0, 0, 0);
      m.add(ring(0.98, 0.1, 34), "#58bccb", 0, 0.085, 0, 1, 1, 0.45, Math.PI / 2);
      m.add(ring(0.86, 0.05, 34), sand[2], 0, 0.12, 0, 1, 1, 0.8, Math.PI / 2);
      const turret = (x, z, r, h, tone, low = 0.1) => {
        m.add(lathe([[r * 1.16, 0], [r * 1.12, h * 0.3], [r * 1.02, h * 0.62], [r * 0.92, h * 0.86], [r * 1.06, h * 0.88], [r * 1.04, h], [r * 0.72, h], [r * 0.7, h * 0.94], [0, h * 0.94]], 16), tone, x, low, z);
        for (let i = 0; i < 6; i++) { const a = (tau * i) / 6 + 0.3; m.add(soft(r * 0.42, r * 0.36, r * 0.3, 0.018), tone, x + Math.sin(a) * r * 0.88, low + h + r * 0.14, z + Math.cos(a) * r * 0.88, 1, 1, 1, 0, a); }
        m.add(ring(r * 1.1, 0.014, 18, 5), wet, x, low + h * 0.34, z, 1, 1, 1, Math.PI / 2);
      };
      for (const [x, z, turn] of [[0, 0.52, 0], [0, -0.52, 0], [0.52, 0, Math.PI / 2], [-0.52, 0, Math.PI / 2]]) {
        m.add(soft(1.04, 0.52, 0.2, 0.035), sand[0], x, 0.34, z, 1, 1, 1, 0, turn);
        for (let i = -2; i <= 2; i++) m.add(soft(0.12, 0.11, 0.17, 0.02), sand[0], x + (turn ? 0 : i * 0.19), 0.64, z + (turn ? i * 0.19 : 0), 1, 1, 1, 0, turn);
      }
      for (const [x, z, h] of [[0.55, 0.55, 0.92], [-0.55, 0.55, 0.92], [0.55, -0.55, 1.02], [-0.55, -0.55, 1.02]]) turret(x, z, 0.235, h, sand[1]);
      turret(0, -0.08, 0.4, 1.2, sand[0]);
      turret(0, -0.08, 0.27, 0.62, sand[1], 1.24);
      for (let i = 0; i < 9; i++) m.oval(sand[i % 3], Math.cos(i * 2.4) * 0.09 * (1 - i / 10), 1.84 + i * 0.05, -0.08 + Math.sin(i * 2.4) * 0.09 * (1 - i / 10), 0.13 - i * 0.011, 0.06, 0.13 - i * 0.011);
      limb(m, "#c99a63", [0, 2.1, -0.08], [0.02, 2.72, -0.08], 0.018, 0.014);
      pennant(m, 0.03, 2.57, -0.08, 0.42, "#ef6a55", -0.5);
      m.add(plate(arch(0.34, 0.42), 0.05), wet, 0, 0.11, 0.625);
      m.add(plate(arch(0.24, 0.34), 0.05), "#7d5a30", 0, 0.11, 0.64);
      for (let i = 0; i < 5; i++) m.add(soft(0.07, 0.03, 0.52, 0.012), i % 2 ? "#e9c58d" : "#f3d9a8", -0.16 + i * 0.08, 0.16, 0.95, 1, 1, 1, 0, (i % 3) * 0.05 - 0.05);
      for (const a of [0.55, 2.1, 3.7, 5.2]) for (const [r, y] of [[0.42, 0.95], [0.285, 1.6]]) m.oval("#8a6334", Math.sin(a) * r, y, -0.08 + Math.cos(a) * r, 0.045, 0.085, 0.045);
      for (const [x, z] of [[0.55, 0.79], [-0.55, 0.79]]) shell(m, x, 0.62, z, 0.13, ["#fff3e2", "#f7b9a6"], [-0.12, 0, 0]);
      for (let i = 0; i < 18; i++) { const a = (tau * i) / 18; if (Math.abs(Math.sin(a / 2)) > 0.2) m.oval(["#fbf0dc", "#f3b7a5", "#d8c7e8"][i % 3], Math.sin(a) * 1.13, 0.1, Math.cos(a) * 1.13, 0.045, 0.03, 0.04, 0, i); }
      const crab = moved(m, [-0.55, 1.12, -0.5], [0, 0.5, 0], 0.8), red = "#e2553d";
      crab.oval(red, 0, 0.1, 0, 0.17, 0.09, 0.12);
      eyes(crab, 0, 0.24, 0.07, 0.055, 0.04);
      for (const s of sides) {
        limb(crab, red, [s * 0.05, 0.15, 0.06], [s * 0.052, 0.22, 0.07], 0.014, 0.012);
        hose(crab, red, [[s * 0.14, 0.1, 0.06], [s * 0.27, 0.13, 0.12], [s * 0.26, 0.25, 0.15]], 0.028, 0.024, 6, 6);
        crab.oval(red, s * 0.22, 0.31, 0.16, 0.035, 0.075, 0.04, 0, 0, s * 0.35);
        crab.oval(red, s * 0.3, 0.31, 0.16, 0.035, 0.075, 0.04, 0, 0, -s * 0.35);
        for (let i = 0; i < 3; i++) limb(crab, "#c9452f", [s * 0.13, 0.08, 0.03 - i * 0.06], [s * 0.25, 0, 0.05 - i * 0.09], 0.018, 0.01);
      }
      const pail = moved(m, [0.86, 0.12, 0.88], [0, 0.4, 0.12], 0.9);
      pail.add(lathe([[0, 0], [0.13, 0], [0.19, 0.3], [0.205, 0.31], [0.205, 0.34], [0.17, 0.34], [0.12, 0.06]], 16), "#3f9fc4", 0, 0, 0);
      pail.pole("#ffd257", 0, 0.17, 0, 0.17, 0.05, 0.17);
      pail.oval(sand[1], 0, 0.3, 0, 0.17, 0.08, 0.17);
      pail.add(new THREE.TorusGeometry(0.2, 0.014, 5, 16, Math.PI), "#fff3e2", 0, 0.33, 0, 1, 1, 1, 0.5);
      limb(m, "#ffd257", [-0.86, 0.1, 0.92], [-0.7, 0.62, 0.86], 0.026, 0.022);
      m.add(ring(0.06, 0.02, 12, 6), "#ffd257", -0.685, 0.68, 0.855);
      m.add(soft(0.18, 0.24, 0.04, 0.018), "#ffd257", -0.89, 0.09, 0.93, 1, 1, 1, 0, 0, -0.3);
    }),
  sombrilla: () =>
    cached("beach-umbrella", (m) => {
      const wood = "#b98552", tones = ["#ef6a55", "#fff4e0"];
      m.add(lathe([[1.22, 0], [1.12, 0.06], [0.7, 0.09], [0, 0.12]], 26), "#edcf92", 0, 0, 0);
      for (let i = 0; i < 9; i++) m.oval("#e3bd78", Math.cos(i * 2.4) * (0.5 + (i % 3) * 0.24), 0.08, Math.sin(i * 2.4) * (0.5 + (i % 3) * 0.24), 0.2, 0.035, 0.1, 0, i);
      const top = moved(m, [0, 0.05, -0.32], [0.16, 0, -0.1]);
      top.pole("#fff4e0", 0, 1.25, 0, 0.038, 2.5, 0.038);
      gores(top, [[1.2, 1.98], [1.1, 2.12], [0.9, 2.28], [0.62, 2.42], [0.3, 2.51], [0.03, 2.54]], tones, 12);
      gores(top, [[0.03, 2.5], [0.3, 2.47], [0.62, 2.38], [0.9, 2.24], [1.1, 2.08], [1.2, 1.95]], ["#d85a47", "#ecdcc2"], 12);
      for (let i = 0; i < 12; i++) {
        const a = (tau * (i + 0.5)) / 12;
        top.add(plate(arch(0.6, 0.17, 0.5).map(([x, y]) => [x, -y]), 0.022, 0.008), tones[i % 2], Math.sin(a) * 1.163, 1.984, Math.cos(a) * 1.163, 1, 1, 1, 0, a, 0);
        const b = (tau * i) / 12;
        limb(top, "#c9b08a", [0, 2.02, 0], [Math.sin(b) * 0.72, 2.32, Math.cos(b) * 0.72], 0.012, 0.01);
      }
      top.oval("#ffd257", 0, 2.6, 0, 0.065, 0.085, 0.065);
      top.pole("#ffd257", 0, 2.0, 0, 0.055, 0.1, 0.055);
      const chair = (x, z, turn, cloth) => {
        const c = moved(m, [x, 0.1, z], [0, turn, 0]);
        for (const s of sides) {
          limb(c, wood, [s * 0.25, 0, 0.42], [s * 0.25, 0.86, -0.4], 0.026, 0.026);
          limb(c, "#a06f3f", [s * 0.21, 0, -0.34], [s * 0.21, 0.34, 0.38], 0.026, 0.026);
          limb(c, wood, [s * 0.265, 0.42, 0.04], [s * 0.265, 0.42, -0.26], 0.03, 0.03);
          limb(c, wood, [s * 0.265, 0.42, 0.04], [s * 0.255, 0.18, 0.24], 0.022, 0.022);
        }
        for (const [y, z] of [[0.86, -0.4], [0.34, 0.38], [0.02, -0.34]]) limb(c, wood, [-0.27, y, z], [0.27, y, z], 0.026, 0.026);
        const sag = (u) => [0.86 - u * 0.52 - Math.sin(u * Math.PI) * 0.16, -0.4 + u * 0.78 - Math.sin(u * Math.PI) * 0.05];
        for (let i = 0; i < 12; i++) {
          const [y, z] = sag(i / 12), [v, w] = sag((i + 1) / 12);
          for (let q = 0; q < 5; q++) c.block(q % 2 ? "#fff4e0" : cloth, (q - 2) * 0.082, (y + v) / 2, (z + w) / 2, 0.083, 0.018, Math.hypot(v - y, w - z) + 0.012, Math.atan2(y - v, w - z));
        }
        c.oval("#fff4e0", 0, 0.8, -0.33, 0.17, 0.065, 0.075, -0.8);
      };
      chair(-0.55, 0.32, 0.22, "#3fa3bd");
      chair(0.55, 0.32, -0.22, "#ffc24a");
      m.add(soft(0.3, 0.05, 0.3, 0.02), wood, 0, 0.4, 0.4);
      for (const s of sides) for (const q of sides) limb(m, wood, [s * 0.11, 0.38, 0.4 + q * 0.11], [s * 0.13, 0.08, 0.4 + q * 0.13], 0.018, 0.016);
      m.oval("#7a4a2c", 0, 0.52, 0.4, 0.105, 0.1, 0.105);
      m.pole("#fff8ea", 0, 0.6, 0.4, 0.07, 0.02, 0.07);
      limb(m, "#ef6a55", [0.01, 0.58, 0.4], [0.08, 0.76, 0.4], 0.01, 0.01);
      gores(m, [[0.09, 0.7], [0.0, 0.77]], ["#ffd257", "#ef5f7e"], 6, [-0.045, 0, 0.4]);
      limb(m, "#c99a63", [-0.03, 0.58, 0.4], [-0.045, 0.75, 0.4], 0.006, 0.006);
      for (const s of sides) { m.add(plate(disc(0.075, 14).map(([x, y]) => [x * 0.7, y * 1.3]), 0.025, 0.008), "#3fa3bd", 0.1 + s * 0.065, 0.12, 0.95, 1, 1, 1, Math.PI / 2, 0, s * 0.15); limb(m, "#ffd257", [0.1 + s * 0.065 - 0.04, 0.14, 0.95], [0.1 + s * 0.065, 0.17, 0.91], 0.01, 0.01); limb(m, "#ffd257", [0.1 + s * 0.065 + 0.04, 0.14, 0.95], [0.1 + s * 0.065, 0.17, 0.91], 0.01, 0.01); }
      starfish(m, "#ef8a4a", -0.78, 0.11, 0.88, 0.13, [-1.45, 0, 0.4]);
    }),
  tablas: () =>
    cached("surfboards", (m) => {
      m.add(lathe([[1.16, 0], [1.02, 0.09], [0.6, 0.17], [0, 0.2]], 24), "#edcf92", 0, 0, 0);
      const half = (u) => 0.255 * Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.9)) ** 0.62;
      const board = (x, z, turn, lean, tall, [base, stripe, line], bitten) => {
        const b = moved(m, [x, 0.02, z], [-0.16, turn, lean]);
        const bite = (u) => { let cut = 0; for (const at of bitten ? [0.5, 0.57, 0.64, 0.71] : []) cut = Math.max(cut, Math.sqrt(Math.max(0, 0.0017 - (u - at) ** 2)) * 1.1 + (Math.abs(u - 0.605) < 0.14 ? 0.13 * Math.cos((u - 0.605) * 11) : 0)); return cut; };
        const cutout = (from, to, grow, narrow = 1) => {
          const us = Array.from({ length: 41 }, (_, i) => from + ((to - from) * i) / 40);
          return plate([...us.map((u) => [(half(u) * narrow + grow) - bite(u) * (narrow === 1 ? 1 : 0), u * tall]), ...us.reverse().map((u) => [-(half(u) * narrow + grow), u * tall])], 0.06 + grow * 2, 0.018);
        };
        b.add(cutout(0.01, 0.995, 0), base, 0, 0, 0);
        if (stripe) for (const [u, v] of [[0.3, 0.42], [0.45, 0.475], [0.82, 0.9]]) b.add(cutout(u, v, 0.004), stripe, 0, 0, 0);
        b.add(cutout(0.04, 0.965, 0.008, 0.04), line, 0, 0, 0);
        for (const s of [0, ...sides]) b.add(plate([[0, 0], [0.13, 0.02], [0.15, 0.09], [0, 0.2]], 0.022, 0.008), line, s * 0.11, tall * (s ? 0.21 : 0.15), -0.03, 1, 1, 1, 0, Math.PI / 2);
        return b;
      };
      const beam = "#a87345";
      for (const s of sides) {
        limb(m, beam, [s * 0.86, 0, -0.52], [s * 0.86, 1.16, -0.12], 0.05, 0.045);
        limb(m, "#8f5f36", [s * 0.86, 0, 0.24], [s * 0.86, 1.16, -0.12], 0.05, 0.045);
        for (let i = 0; i < 4; i++) m.add(ring(0.075, 0.018, 12, 5), "#f3e2b8", s * 0.86, 1.02 + i * 0.03, -0.12, 1, 1, 1, Math.PI / 2, 0.1 * i);
      }
      limb(m, beam, [-1.02, 1.09, -0.13], [1.02, 1.09, -0.13], 0.045, 0.045);
      board(-0.56, 0.13, 0.08, 0.06, 2.35, ["#ffd257", "#ef6a55", "#fff8ea"]);
      board(0.02, 0.13, 0, -0.03, 2.65, ["#f7f3e8", null, "#3fa3bd"], true);
      board(0.58, 0.13, -0.08, -0.07, 2.2, ["#46b3b0", "#fff4e0", "#ef6a55"]);
      for (const [x, z, k] of [[-0.2, 0.62, 1], [0.44, 0.7, 0.85]]) for (let i = 0; i < 5; i++) { const a = (tau * i) / 5; m.oval(x < 0 ? "#ef5f7e" : "#ff9a4a", x + Math.cos(a) * 0.08 * k, 0.2, z + Math.sin(a) * 0.08 * k, 0.07 * k, 0.03, 0.05 * k, 0, -a, 0.35); m.oval("#ffe07a", x, 0.24, z, 0.03, 0.05, 0.03); }
      for (const [x, z, a] of [[-0.42, 0.7, 0.4], [0.1, 0.76, -0.6], [0.7, 0.58, 1.2], [-0.72, 0.5, -0.3]]) for (const s of sides) m.oval("#5fae5a", x + Math.cos(a) * s * 0.1, 0.17, z - Math.sin(a) * s * 0.1, 0.13, 0.02, 0.05, 0, a, s * 0.25);
      shell(m, -0.86, 0.14, 0.42, 0.16, ["#fff3e2", "#f7b9a6"], [-0.7, 0.4, 0]);
      starfish(m, "#ef6a55", 0.88, 0.13, 0.4, 0.13, [-1.2, 0.3, 0.2]);
    }),
  carpa: () =>
    cached("big-top", (m) => {
      const tones = ["#cf352f", "#fff2da"], gold = "#f2b632", gap = 0.42;
      m.add(new THREE.CylinderGeometry(1.3, 1.34, 0.08, 32), "#d9b27a", 0, 0.04, 0);
      gores(m, [[1.13, 0.06], [1.1, 0.5], [1.12, 1.04]], tones, 15, [0, 0, 0], gap, tau - gap);
      m.add(new THREE.CylinderGeometry(1.04, 1.04, 0.96, 24, 1, true, -gap - 0.1, gap * 2 + 0.2), "#4a1f26", 0, 0.55, -0.5, 1, 1, 0.9);
      m.add(plate(arch(0.92, 1), 0.04), "#4a1f26", 0, 0.05, 0.86);
      gores(m, [[1.3, 1.0], [1.18, 1.1], [0.86, 1.3], [0.58, 1.58], [0.36, 1.92], [0.2, 2.24], [0.1, 2.42]], tones, 18);
      m.add(lathe([[1.0, 1.06], [1.29, 0.99]], 24), "#e6cfae", 0, 0, 0);
      for (let i = 0; i < 18; i++) {
        const a = (tau * (i + 0.5)) / 18, x = Math.sin(a), z = Math.cos(a);
        m.add(plate(arch(0.44, 0.26, 0.7).map(([u, v]) => [u, -v]), 0.03, 0.01), tones[(i + 1) % 2], x * 1.28, 1.03, z * 1.28, 1, 1, 1, 0.08, a);
        m.oval(gold, x * 1.3, 0.79, z * 1.3, 0.035, 0.035, 0.035);
        m.oval("#ffe9a3", Math.sin((tau * i) / 18) * 1.31, 1.03, Math.cos((tau * i) / 18) * 1.31, 0.045, 0.045, 0.045);
      }
      for (const [r, y] of [[1.29, 1.02], [0.37, 1.92]]) m.add(ring(r, 0.022, 36, 6), gold, 0, y, 0, 1, 1, 1, Math.PI / 2);
      m.oval(gold, 0, 2.46, 0, 0.12, 0.1, 0.12);
      limb(m, "#8d5934", [0, 2.45, 0], [0, 3.02, 0], 0.025, 0.02);
      m.oval(gold, 0, 3.04, 0, 0.04, 0.04, 0.04);
      pennant(m, 0.01, 2.88, 0, 0.5, "#2f8fa8", -0.4);
      for (const s of sides) {
        const fold = moved(m, [0, 0, 0], [0, 0, 0]);
        for (let i = 0; i < 4; i++) hose(fold, i % 2 ? "#f0dcc0" : "#cf352f", [[s * (0.09 + i * 0.1), 1.0, 1.1], [s * (0.24 + i * 0.075), 0.76, 1.12 - i * 0.02], [s * (0.4 + i * 0.025), 0.46, 1.1 - i * 0.03], [s * (0.37 + i * 0.045), 0.08, 1.12 - i * 0.03]], 0.075, 0.07, 10, 6);
        m.add(ring(0.12, 0.028, 14, 6), gold, s * 0.43, 0.47, 1.06, 1, 0.8, 1, Math.PI / 2, 0, 0);
        limb(m, "#8d5934", [s * 0.62, 0.06, 1.08], [s * 0.62, 0.62, 1.08], 0.03, 0.026);
        m.oval(gold, s * 0.62, 0.66, 1.08, 0.05, 0.05, 0.05);
      }
      const grey = "#98a0ad";
      m.oval(grey, 0, 0.49, 1.0, 0.215, 0.215, 0.19);
      for (const s of sides) m.oval("#838b99", s * 0.235, 0.5, 0.97, 0.125, 0.17, 0.045, 0, s * 0.3);
      eyes(m, 0, 0.57, 1.165, 0.092, 0.036);
      const trunk = hose(m, grey, [[0, 0.47, 1.12], [0, 0.34, 1.27], [0.03, 0.18, 1.37], [0.12, 0.16, 1.45], [0.2, 0.28, 1.48]], 0.085, 0.045, 18, 9);
      for (let i = 2; i < 9; i++) { const p = trunk.getPointAt(i / 11), t = trunk.getTangentAt(i / 11), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), t)); m.add(ring(0.084 - i * 0.0035, 0.008, 12, 4), "#7e8694", p.x, p.y, p.z, 1, 1, 1, q.x, q.y, q.z); }
      gores(m, [[0.0, -0.13], [0.075, -0.106], [0.12, -0.05], [0.13, 0], [0.12, 0.05], [0.075, 0.106], [0, 0.13]], ["#ffc93c", "#3d95c4", "#fff2da"], 6, [0.2, 0.44, 1.49]);
      for (const a of [0.8, 1.7, 2.65, 3.6, 4.55, 5.45]) { const x = Math.sin(a), z = Math.cos(a); limb(m, "#f3e2b8", [x * 1.3, 1.0, z * 1.3], [x * 1.52, 0.05, z * 1.52], 0.01, 0.01); limb(m, "#8d5934", [x * 1.5, 0.15, z * 1.5], [x * 1.54, 0, z * 1.54], 0.024, 0.018); }
      m.add(plate(starry(0.2), 0.06, 0.02), gold, 0, 1.26, 1.05, 1, 1, 1, -0.95);
    }),
  canon: () =>
    cached("human-cannon", (m) => {
      const red = "#cf352f", gold = "#f2b632", navy = "#2d3f73";
      m.add(new THREE.CylinderGeometry(1.02, 1.1, 0.16, 28), navy, 0, 0.08, 0);
      m.add(new THREE.CylinderGeometry(0.98, 0.98, 0.03, 28), "#fff2da", 0, 0.17, 0);
      m.add(ring(1.03, 0.028, 32, 6), gold, 0, 0.16, 0, 1, 1, 1, Math.PI / 2);
      for (let i = 0; i < 14; i++) { const a = (tau * i) / 14; m.oval("#ffe9a3", Math.cos(a) * 1.08, 0.08, Math.sin(a) * 1.08, 0.035, 0.035, 0.035); }
      for (const s of sides) {
        wheel(m, -0.1, 0.62, s * 0.46, 0.44, gold, red, 8, 0.08);
        m.add(plate([[-0.62, -0.42], [-0.5, -0.42], [0.28, 0.1], [0.24, 0.3], [-0.12, 0.34], [-0.3, 0.12]], 0.1, 0.02), navy, -0.1, 0.62, s * 0.3);
      }
      limb(m, "#5b6478", [-0.1, 0.62, -0.52], [-0.1, 0.62, 0.52], 0.05, 0.05);
      const gun = moved(m, [-0.1, 0.86, 0], [0, 0, -0.82]);
      gun.add(lathe([[0, -0.62], [0.17, -0.6], [0.28, -0.48], [0.32, -0.28], [0.3, 0.2], [0.265, 0.74], [0.27, 0.86], [0.34, 0.92], [0.34, 1.02], [0.27, 1.04], [0.22, 1.0], [0.2, 0.7], [0, 0.7]], 24), red, 0, 0, 0);
      for (const [y, r] of [[-0.32, 0.325], [0.12, 0.31], [0.62, 0.283]]) gun.add(ring(r, 0.028, 26, 6), gold, 0, y, 0, 1, 1, 1, Math.PI / 2);
      gun.oval(gold, 0, -0.68, 0, 0.09, 0.09, 0.09);
      for (const s of sides) gun.add(plate(starry(0.16), 0.05, 0.015), "#fff2da", 0, 0.37, s * 0.288, 1, 1, 1, s * -0.045);
      gun.pole("#1e1d26", 0, 0.985, 0, 0.225, 0.02, 0.225);
      for (const s of sides) {
        const knee = [s * 0.02 - 0.04, 1.42, s * 0.15], foot = [0.02 + s * 0.13, 1.68, s * 0.13];
        const leg = new THREE.CatmullRomCurve3([[0, 0.9, s * 0.1], knee, foot].map(vec)).getPoints(9);
        for (let i = 0; i < 9; i++) limb(gun, i % 2 ? "#fff2da" : "#3d95c4", leg[i].toArray(), leg[i + 1].toArray(), 0.078 - i * 0.002, 0.076 - i * 0.002);
        gun.oval("#ffc93c", foot[0], foot[1] + 0.05, foot[2], 0.095, 0.11, 0.09);
        gun.oval("#ffc93c", foot[0] + 0.12, foot[1] + 0.13, foot[2], 0.17, 0.085, 0.09, 0, 0, 0.25);
        gun.oval("#7a4a2c", foot[0] + 0.1, foot[1] + 0.19, foot[2], 0.2, 0.035, 0.095, 0, 0, 0.25);
      }
      hose(m, "#f3e2b8", [[-0.52, 0.52, 0], [-0.72, 0.6, 0.06], [-0.8, 0.42, 0.14], [-0.92, 0.5, 0.18]], 0.022, 0.018, 12, 6);
      for (let i = 0; i < 7; i++) limb(m, i % 2 ? "#ffd34a" : "#ff8a2e", [-0.92, 0.5, 0.18], [-0.92 + Math.cos(i * 0.9) * 0.12, 0.52 + Math.sin(i * 0.9) * 0.12, 0.18 + Math.sin(i * 2.2) * 0.07], 0.02, 0.003);
      for (let i = 0; i < 4; i++) m.oval("#33323a", 0.62 + [-0.12, 0.12, 0, 0][i], [0.29, 0.29, 0.29, 0.46][i], 0.42 + [0.07, 0.07, -0.14, 0][i], 0.118, 0.118, 0.118);
    }),
  podio: () =>
    cached("acrobat-mouse", (m) => {
      const gold = "#f2b632", blue = "#2f6fa3";
      m.add(new THREE.CylinderGeometry(0.95, 1.0, 0.07, 28), "#d9b27a", 0, 0.035, 0);
      gores(m, [[0.72, 0.07], [0.56, 0.56]], ["#cf352f", "#fff2da"], 12);
      m.add(new THREE.CylinderGeometry(0.6, 0.6, 0.07, 28), blue, 0, 0.59, 0);
      for (const [r, y] of [[0.73, 0.09], [0.6, 0.6]]) m.add(ring(r, 0.034, 30, 7), gold, 0, y, 0, 1, 1, 1, Math.PI / 2);
      for (let i = 0; i < 6; i++) { const a = (tau * (i * 2 + 1.5)) / 12; m.add(plate(starry(0.105), 0.035, 0.01), gold, Math.sin(a) * 0.652, 0.33, Math.cos(a) * 0.652, 1, 1, 1, -0.31, a); }
      const line = Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / 10; return [Math.cos(a) * 0.47, Math.sin(a) * 0.47]; });
      const ball = moved(m, [0.02, 1.09, 0], [0.2, 0.2, 0.34]);
      gores(ball, line, ["#ffc93c", "#fff8ea", "#ef5f7e", "#fff8ea", "#3fb3c9", "#fff8ea"], 6, [0, 0, 0], 0, tau, 5);
      for (const s of sides) ball.oval("#cf352f", 0, s * 0.455, 0, 0.12, 0.03, 0.12);
      const fur = "#a9a4ad", pink = "#f4b3bd", mouse = moved(m, [0, 1.555, 0], [0, 0.35, 0]);
      limb(mouse, fur, [0.03, 0.18, 0], [0.02, 0.02, 0.02], 0.045, 0.036);
      mouse.oval(pink, 0.02, 0.02, 0.05, 0.042, 0.028, 0.09);
      hose(mouse, fur, [[-0.05, 0.19, -0.01], [-0.17, 0.15, -0.06], [-0.23, 0.04, -0.14]], 0.045, 0.034, 8, 7);
      mouse.oval(pink, -0.25, 0.01, -0.13, 0.034, 0.075, 0.04, 0.3, 0, -0.4);
      mouse.oval("#cf352f", 0, 0.31, 0, 0.145, 0.18, 0.13);
      mouse.oval("#fff2da", 0, 0.31, 0.055, 0.09, 0.13, 0.09);
      for (const y of [0.26, 0.34]) mouse.oval(gold, 0, y, 0.145, 0.016, 0.016, 0.01);
      mouse.oval(fur, 0, 0.58, 0.01, 0.16, 0.15, 0.145);
      mouse.oval("#c2bdc5", 0, 0.54, 0.12, 0.085, 0.07, 0.1);
      mouse.oval("#e2607a", 0, 0.565, 0.215, 0.028, 0.024, 0.022);
      for (const s of sides) {
        mouse.oval(fur, s * 0.155, 0.71, -0.02, 0.115, 0.115, 0.035, 0, s * -0.2);
        mouse.oval(pink, s * 0.155, 0.71, 0.008, 0.08, 0.08, 0.02, 0, s * -0.2);
        mouse.oval("#241f28", s * 0.066, 0.615, 0.125, 0.024, 0.032, 0.018);
        mouse.oval("#ffffff", s * 0.066 + 0.009, 0.627, 0.14, 0.008, 0.009, 0.006);
        for (const t of [-0.05, 0.05]) limb(mouse, "#e9e4ea", [s * 0.05, 0.54, 0.18], [s * 0.19, 0.54 + t, 0.16], 0.004, 0.003);
        hose(mouse, "#cf352f", [[s * 0.12, 0.38, 0], [s * 0.24, 0.36, 0.08], [s * 0.3, 0.44, 0.15]], 0.042, 0.03, 8, 7);
        mouse.oval(pink, s * 0.31, 0.46, 0.16, 0.036, 0.036, 0.036);
        for (let i = 0; i < 5; i++) limb(mouse, i % 2 ? "#fff2da" : blue, [s * (i * 0.16), 0.47 - (i * i) * 0.0045, 0.17], [s * (i * 0.16 + 0.16), 0.47 - (i + 1) ** 2 * 0.0045, 0.17], 0.017, 0.017);
        mouse.oval(gold, s * 0.82, 0.355, 0.17, 0.06, 0.06, 0.06);
      }
      hose(mouse, pink, [[0, 0.2, -0.11], [0.02, 0.12, -0.28], [0.12, 0.2, -0.4], [0.08, 0.36, -0.44], [-0.02, 0.36, -0.4]], 0.022, 0.009, 18, 6);
      const hat = moved(mouse, [0.02, 0.71, 0.01], [0, 0, -0.16]);
      hat.add(lathe([[0.0, 0.0], [0.13, 0.0], [0.13, 0.018], [0.082, 0.022], [0.078, 0.14], [0.095, 0.18], [0, 0.185]], 18), "#26242c", 0, 0, 0);
      hat.pole("#cf352f", 0, 0.045, 0, 0.085, 0.035, 0.085);
      const club = lathe([[0, 0], [0.035, 0.01], [0.035, 0.04], [0.02, 0.06], [0.028, 0.2], [0.075, 0.34], [0.08, 0.42], [0.05, 0.51], [0, 0.53]], 12);
      for (const [x, z, tone, lean, turn] of [[0.74, 0.44, "#3fb3c9", 0.28, 0.5], [0.86, 0.2, "#ffc93c", 0.24, 1.2], [0.6, 0.66, "#ef5f7e", 0.3, 0.1]]) { const c = moved(m, [x, 0.07, z], [0, turn, lean]); c.add(club, tone, 0, 0, 0); c.pole("#fff8ea", 0, 0.42, 0, 0.081, 0.035, 0.081); c.pole("#fff8ea", 0, 0.12, 0, 0.028, 0.06, 0.028); }
    }),
  torre: () =>
    cached("dragon-tower", (m) => {
      const stone = ["#aaa49a", "#bab4a9", "#99938a", "#b0a99c"], r = 0.62;
      m.add(lathe([[1.16, 0], [1.08, 0.07], [0.82, 0.12], [0, 0.13]], 24), "#7fae5a", 0, 0, 0);
      m.add(new THREE.CylinderGeometry(r - 0.03, r + 0.07, 2.0, 22), "#8a847b", 0, 1.05, 0);
      const brick = soft(0.31, 0.215, 0.12, 0.022);
      for (let row = 0; row < 9; row++) for (let i = 0; i < 13; i++) {
        const a = (tau * (i + (row % 2) * 0.5)) / 13, k = r + 0.055 - row * 0.011, y = 0.2 + row * 0.222;
        const front = Math.abs(Math.sin(a / 2)) < 0.26 && row < 4;
        if (!front) m.add(brick, stone[(i * 5 + row * 3) % 4], Math.sin(a) * k, y, Math.cos(a) * k, 0.98 - (i % 3) * 0.03, 1, 1, 0, a);
      }
      m.add(plate(arch(0.62, 0.95), 0.16, 0.03), stone[1], 0, 0.08, r + 0.03);
      m.add(plate(arch(0.46, 0.83), 0.12, 0.02), "#7b4a2c", 0, 0.08, r + 0.075);
      for (const x of [-0.115, 0, 0.115]) m.block("#5c3520", x, 0.45, r + 0.138, 0.014, 0.66, 0.012);
      for (const y of [0.28, 0.6]) m.block("#3a3842", 0, y, r + 0.142, 0.42, 0.045, 0.02);
      m.add(ring(0.045, 0.012, 12, 5), "#f2b632", 0.12, 0.44, r + 0.155);
      m.add(new THREE.CylinderGeometry(0.76, 0.64, 0.18, 22), stone[2], 0, 2.12, 0);
      m.add(new THREE.CylinderGeometry(0.76, 0.76, 0.1, 22), stone[1], 0, 2.25, 0);
      for (let i = 0; i < 9; i++) { const a = (tau * i) / 9 + 0.35; m.add(soft(0.29, 0.27, 0.16, 0.028), stone[i % 4], Math.sin(a) * 0.68, 2.41, Math.cos(a) * 0.68, 1, 1, 1, 0, a); }
      for (const a of [1.75, 5.2]) { m.add(soft(0.13, 0.4, 0.08, 0.02), stone[1], Math.sin(a) * (r + 0.05), 1.42, Math.cos(a) * (r + 0.05), 1, 1, 1, 0, a); m.oval("#2f2b33", Math.sin(a) * (r + 0.095), 1.42, Math.cos(a) * (r + 0.095), 0.028, 0.14, 0.028); }
      const flag = moved(m, [0, 0, 0], [0, 3.3, 0]);
      flag.add(plate([[-0.2, 0], [0.2, 0], [0.2, -0.62], [0, -0.8], [-0.2, -0.62]], 0.03, 0.01), "#b8322f", 0, 1.98, r + 0.1);
      flag.add(plate(starry(0.12), 0.03, 0.008), "#f2b632", 0, 1.62, r + 0.122);
      limb(flag, "#f2b632", [-0.24, 1.98, r + 0.1], [0.24, 1.98, r + 0.1], 0.018, 0.018);
      const skin = "#3f9c86", dark = "#2c7566", belly = "#f0dc9a";
      const coil = Array.from({ length: 22 }, (_, i) => { const u = i / 21, a = 2.6 + u * 7.0, far = 0.84 - Math.max(0, u - 0.62) * 0.75; return [Math.sin(a) * far, 0.62 + u * 1.72 + Math.max(0, u - 0.62) * 0.75, Math.cos(a) * far]; });
      const body = new THREE.CatmullRomCurve3(coil.map(vec)), steps = 74;
      for (let i = 0; i < steps; i++) {
        const u = i / steps, p = body.getPointAt(u), q = body.getPointAt((i + 1) / steps), k = 0.03 + 0.15 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.02)) ** 1.1;
        limb(m, skin, p.toArray(), q.toArray(), k, 0.03 + 0.15 * Math.sin(Math.PI * Math.min(1, ((i + 1) / steps) * 0.86 + 0.02)) ** 1.1);
        if (i % 3 === 1 && i > 5) { const out = new THREE.Vector3(p.x, 0, p.z).normalize(); m.add(new THREE.ConeGeometry(k * 0.42, k * 1.0, 4), "#f08a4a", p.x + out.x * k * 0.75, p.y + k * 0.95, p.z + out.z * k * 0.75, 1, 1, 0.5, 0, Math.atan2(out.x, out.z) + Math.PI / 2, 0); }
      }
      const tail = coil[0];
      m.add(plate([[0, 0.17], [0.11, 0], [0, -0.05], [-0.11, 0]], 0.05, 0.015), "#f08a4a", tail[0], tail[1] - 0.06, tail[2], 1, 1, 1, 0, 0.6, 2.6);
      const end = coil.at(-1), head = moved(m, [end[0], end[1] + 0.05, end[2]], [0.1, 0.35, 0], 1.12);
      head.oval(skin, 0, 0.06, 0.02, 0.2, 0.17, 0.2);
      head.oval(skin, 0, 0.0, 0.22, 0.14, 0.095, 0.19);
      head.oval(belly, 0, -0.06, 0.18, 0.12, 0.06, 0.18);
      eyes(head, 0, 0.13, 0.14, 0.1, 0.05);
      for (const s of sides) {
        head.oval(skin, s * 0.095, 0.185, 0.12, 0.07, 0.03, 0.06, 0.2, 0, s * -0.25);
        head.oval(dark, s * 0.06, 0.05, 0.385, 0.022, 0.018, 0.02);
        hose(head, belly, [[s * 0.1, 0.18, -0.04], [s * 0.17, 0.3, -0.12], [s * 0.15, 0.42, -0.16]], 0.036, 0.008, 8, 6);
        head.add(plate([[0, 0], [0.17, 0.1], [0.12, 0], [0.16, -0.09]], 0.03, 0.01), "#f08a4a", s * 0.17, 0.05, -0.06, 1, 1, 1, 0, s > 0 ? 0.4 : Math.PI - 0.4);
      }
      for (let i = 0; i < 4; i++) head.oval(["#f3efe8", "#dcd6cd"][i % 2], 0.09 + i * 0.075, 0.08 + i * 0.09, 0.44 + i * 0.05, 0.035 + i * 0.016, 0.03 + i * 0.013, 0.035 + i * 0.014);
      const mid = body.getPointAt(0.7), away = Math.atan2(mid.x, mid.z);
      for (const s of sides) {
        const w = moved(m, [mid.x * 0.98 + Math.cos(away) * s * 0.14, mid.y + 0.12, mid.z * 0.98 - Math.sin(away) * s * 0.14], [0, away + s * 0.75, 0], 1.1);
        w.add(plate([[0, 0], [0.12, 0.5], [0.3, 0.42], [0.36, 0.28], [0.56, 0.26], [0.5, 0.1], [0.6, -0.05], [0.3, -0.04]], 0.035, 0.012), "#f08a4a", 0, 0, 0, 1, 1, 1, 0, -Math.PI / 2);
        for (const tip of [[0.12, 0.52], [0.57, 0.27], [0.62, -0.05]]) limb(w, dark, [0, 0, 0], [0, tip[1], tip[0]], 0.035, 0.012);
      }
      for (let i = 0; i < 22; i++) { const a = i * 2.4; if (Math.abs(Math.sin(a / 2)) > 0.3) m.oval(["#5b8f45", "#74ab54", "#4d7d3d"][i % 3], Math.sin(a) * 0.86, 0.12 + (i % 3) * 0.04, Math.cos(a) * 0.86, 0.13, 0.1, 0.13); }
    }),
  trono: () =>
    cached("frog-throne", (m) => {
      const wood = "#8a4f2c", gold = "#f0b93a", red = "#b8322f", stone = "#b7b1a6";
      m.add(soft(2.0, 0.17, 1.86, 0.04), stone, 0, 0.085, 0.1);
      m.add(soft(1.56, 0.17, 1.4, 0.04), "#c8c2b6", 0, 0.255, -0.08);
      for (let i = 0; i < 3; i++) m.add(soft(0.62, 0.03, [0.3, 0.3, 0.5][i], 0.012), red, 0, [0.02, 0.19, 0.355][i], [1.14, 0.8, 0.42][i]);
      for (const [y, z] of [[0.1, 1.04], [0.27, 0.635]]) m.add(soft(0.62, 0.18, 0.03, 0.012), red, 0, y, z);
      for (const s of sides) for (const [y, z, d] of [[0.036, 1.14, 0.3], [0.206, 0.8, 0.3], [0.371, 0.42, 0.5]]) m.block(gold, s * 0.27, y, z, 0.03, 0.012, d);
      const at = -0.18;
      m.add(soft(1.0, 0.36, 0.86, 0.05), wood, 0, 0.62, at);
      m.add(soft(0.9, 0.15, 0.8, 0.06), red, 0, 0.86, at + 0.04);
      const crest = [[-0.5, 0], [0.5, 0], [0.5, 1.22], [0.42, 1.36], [0.27, 1.4], [0.14, 1.52], [0, 1.68], [-0.14, 1.52], [-0.27, 1.4], [-0.42, 1.36], [-0.5, 1.22]];
      m.add(plate(crest, 0.16, 0.035), gold, 0, 0.75, at - 0.4);
      m.add(plate(crest.map(([x, y]) => [x * 0.86, 0.1 + y * 0.9]), 0.2, 0.03), wood, 0, 0.75, at - 0.4);
      m.add(plate(crest.map(([x, y]) => [x * 0.68, 0.2 + y * 0.72]), 0.26, 0.05), red, 0, 0.75, at - 0.39);
      for (let row = 0; row < 3; row++) for (const x of row % 2 ? [0] : [-0.17, 0.17]) m.oval(gold, x, 1.3 + row * 0.24, at - 0.262, 0.03, 0.03, 0.018);
      m.add(plate(starry(0.17), 0.04, 0.012), gold, 0, 1.5, at - 0.525);
      for (const s of sides) {
        limb(m, gold, [s * 0.5, 0.34, at - 0.4], [s * 0.5, 2.0, at - 0.4], 0.055, 0.05);
        m.oval(gold, s * 0.5, 2.1, at - 0.4, 0.095, 0.105, 0.095);
        m.add(soft(0.15, 0.1, 0.84, 0.035), wood, s * 0.5, 1.13, at + 0.02);
        m.add(soft(0.12, 0.05, 0.56, 0.02), red, s * 0.5, 1.195, at + 0.02);
        limb(m, gold, [s * 0.5, 0.34, at + 0.42], [s * 0.5, 1.1, at + 0.42], 0.06, 0.05);
        m.oval(gold, s * 0.5, 1.17, at + 0.44, 0.095, 0.095, 0.095);
        m.oval(gold, s * 0.5, 0.38, at + 0.42, 0.09, 0.06, 0.09);
      }
      for (let i = 0; i < 5; i++) m.oval("#e2455f", 0, 2.4, at - 0.31, 0.06, 0.06, 0.03);
      const green = "#6fb04a", pale = "#dbe8a0", frog = moved(m, [0, 0.93, at + 0.08], [0, 0.12, 0], 1.12);
      frog.oval(green, 0, 0.2, -0.02, 0.23, 0.22, 0.21);
      frog.oval(pale, 0, 0.17, 0.09, 0.17, 0.17, 0.12);
      frog.oval(green, 0, 0.42, 0.06, 0.25, 0.155, 0.2);
      frog.oval(pale, 0, 0.365, 0.1, 0.215, 0.09, 0.175);
      hose(frog, "#3f6d33", [[-0.17, 0.4, 0.205], [-0.08, 0.375, 0.262], [0, 0.37, 0.275], [0.08, 0.375, 0.262], [0.17, 0.4, 0.205]], 0.01, 0.01, 12, 5);
      for (const s of sides) {
        frog.oval(green, s * 0.14, 0.55, 0.1, 0.085, 0.085, 0.08);
        frog.oval("#fff8e2", s * 0.145, 0.56, 0.15, 0.062, 0.062, 0.045);
        frog.oval("#241f28", s * 0.145, 0.56, 0.185, 0.042, 0.026, 0.022);
        frog.oval(green, s * 0.22, 0.1, 0.03, 0.11, 0.1, 0.19, 0, s * 0.45);
        for (const t of [-0.35, 0, 0.35]) limb(frog, "#5f9a40", [s * 0.23, 0.03, 0.2], [s * (0.25 + t * 0.17) + t * 0.05, 0.02, 0.33], 0.026, 0.02);
        hose(frog, green, [[s * 0.17, 0.27, 0.05], [s * 0.23, 0.17, 0.17], [s * 0.13, 0.06, 0.22]], 0.045, 0.032, 8, 7);
        for (const t of [-0.05, 0, 0.05]) frog.oval("#5f9a40", s * 0.13 + t, 0.035, 0.26, 0.02, 0.018, 0.045);
      }
      const crown = moved(frog, [0.03, 0.57, 0.02], [0, 0, -0.14]);
      crown.add(lathe([[0.1, 0], [0.105, 0.05], [0.11, 0.08], [0.09, 0.08], [0.085, 0]], 15), gold, 0, 0, 0);
      for (let i = 0; i < 5; i++) { const a = (tau * i) / 5; crown.add(new THREE.ConeGeometry(0.036, 0.11, 4), gold, Math.sin(a) * 0.1, 0.125, Math.cos(a) * 0.1, 1, 1, 0.6, 0, a); crown.oval("#e2455f", Math.sin(a) * 0.1, 0.19, Math.cos(a) * 0.1, 0.018, 0.018, 0.018); }
    }),
  armadura: () =>
    cached("armor", (m) => {
      const steel = "#b9c2cc", dark = "#7f8995", gold = "#f0b93a", blue = "#2f5f9a", red = "#b8322f";
      m.add(soft(1.3, 0.16, 1.1, 0.04), "#8d5934", 0, 0.08, 0);
      m.add(soft(1.14, 0.12, 0.94, 0.03), "#a9754a", 0, 0.2, 0);
      m.add(soft(0.44, 0.09, 0.03, 0.01), gold, 0, 0.08, 0.555);
      for (const s of sides) {
        m.oval(steel, s * 0.18, 0.31, 0.09, 0.105, 0.07, 0.2);
        for (let i = 0; i < 3; i++) m.add(new THREE.TorusGeometry(0.085, 0.014, 5, 12, Math.PI), dark, s * 0.18, 0.3, 0.08 + i * 0.07, 1.1, 0.95, 1);
        m.add(lathe([[0.09, 0], [0.125, 0.12], [0.12, 0.28], [0.095, 0.4]], 14), steel, s * 0.18, 0.32, 0);
        m.oval(gold, s * 0.18, 0.76, 0.04, 0.1, 0.1, 0.1);
        m.oval(steel, s * 0.18, 0.76, 0.1, 0.055, 0.075, 0.055);
        m.add(lathe([[0.105, 0], [0.14, 0.18], [0.145, 0.34]], 14), steel, s * 0.17, 0.8, 0);
      }
      for (let i = 0; i < 9; i++) { const a = (tau * i) / 9; m.add(plate([[-0.115, 0], [0.115, 0], [0.12, -0.26], [0, -0.33], [-0.12, -0.26]], 0.03, 0.01), i % 2 ? red : steel, Math.sin(a) * 0.29, 1.22, Math.cos(a) * 0.22, 1, 1, 1, -0.2, a); }
      m.add(lathe([[0.27, 0], [0.26, 0.08], [0.33, 0.28], [0.36, 0.46], [0.3, 0.6], [0.16, 0.66], [0, 0.66]], 20), steel, 0, 1.18, 0, 1, 1, 0.78);
      m.add(ring(0.275, 0.032, 24, 6), "#7b4a2c", 0, 1.22, 0, 1, 0.8, 1, Math.PI / 2);
      m.add(soft(0.12, 0.1, 0.04, 0.012), gold, 0, 1.22, 0.235);
      m.add(plate([[0, 0.22], [0.13, 0.1], [0.1, -0.12], [0, -0.2], [-0.1, -0.12], [-0.13, 0.1]], 0.04, 0.012), gold, 0, 1.56, 0.265, 1, 1, 1, 0.12);
      const hand = [0, 1.18, 0.46];
      for (const s of sides) {
        for (let i = 0; i < 3; i++) m.add(new THREE.SphereGeometry(1, 14, 7, 0, tau, 0, Math.PI * 0.55), i ? steel : gold, s * (0.365 + i * 0.012), 1.62 - i * 0.1, 0, 0.195 - i * 0.022, 0.17, 0.195 - i * 0.022, 0, 0, s * -0.35);
        hose(m, steel, [[s * 0.4, 1.58, 0], [s * 0.45, 1.34, 0.1], [s * 0.4, 1.2, 0.2]], 0.085, 0.075, 10, 9);
        m.oval(gold, s * 0.42, 1.24, 0.17, 0.095, 0.09, 0.095);
        limb(m, steel, [s * 0.4, 1.22, 0.2], [s * 0.09, hand[1] + 0.03, 0.43], 0.085, 0.07);
        limb(m, dark, [s * 0.15, 1.19, 0.4], [s * 0.1, hand[1] + 0.03, 0.43], 0.09, 0.085);
        m.oval(dark, s * 0.04, hand[1] + (s > 0 ? 0.05 : -0.01), hand[2], 0.085, 0.05, 0.065);
      }
      m.add(plate([[-0.05, 0.86], [-0.042, 0.1], [0, 0], [0.042, 0.1], [0.05, 0.86]], 0.03, 0.01), "#dfe5eb", 0, 0.25, 0.46);
      m.add(soft(0.36, 0.055, 0.06, 0.018), gold, 0, 1.08, 0.46);
      m.oval(gold, 0, 1.28, 0.46, 0.055, 0.055, 0.055);
      m.add(ring(0.15, 0.04, 20, 6), dark, 0, 1.84, 0, 1, 0.9, 1, Math.PI / 2);
      m.add(lathe([[0.17, 0], [0.205, 0.1], [0.215, 0.24], [0.185, 0.37], [0.1, 0.45], [0, 0.47]], 20), steel, 0, 1.86, 0, 1, 1, 1.08);
      m.add(new THREE.LatheGeometry([[0.17, 0], [0.205, 0.01], [0.24, 0.1], [0.228, 0.205], [0.18, 0.21]].map(([x, y]) => new THREE.Vector2(x, y)), 12, -1.25, 2.5), dark, 0, 1.88, 0, 1, 1, 1.18);
      m.oval("#1e1d26", 0, 2.125, 0.06, 0.2, 0.032, 0.186);
      m.add(soft(0.045, 0.34, 0.05, 0.015), gold, 0, 2.05, 0.265);
      for (const s of sides) { for (let i = 0; i < 3; i++) m.oval("#1e1d26", s * Math.sin(0.3 + i * 0.2) * 0.238, 1.985, Math.cos(0.3 + i * 0.2) * 0.281, 0.012, 0.03, 0.01, 0, s * (0.3 + i * 0.2)); m.pole(gold, s * 0.215, 2.1, 0.02, 0.05, 0.04, 0.05, 0, 0, Math.PI / 2); }
      for (let i = 0; i < 9; i++) { const u = i / 8, y = 2.34 + Math.sin(u * 2.5) * 0.26, z = 0.05 - u * 0.4; m.oval(i % 2 ? "#cf4a40" : red, 0, y, z, 0.052, 0.1, 0.09, -u * 1.7); }
      const guard = moved(m, [0.5, 0.26, 0.42], [-0.2, 0.42, 0]);
      const crest = [[-0.27, 0.62], [0, 0.68], [0.27, 0.62], [0.27, 0.32], [0.17, 0.12], [0, 0], [-0.17, 0.12], [-0.27, 0.32]];
      guard.add(plate(crest, 0.06, 0.02), gold, 0, 0, 0);
      guard.add(plate(crest.map(([x, y]) => [x * 0.86, 0.05 + y * 0.86]), 0.085, 0.02), blue, 0, 0, 0);
      guard.add(plate(starry(0.15), 0.12, 0.015), "#fff2da", 0, 0.37, 0);
    }),
  casaJengibre: () =>
    cached("gingerbread", (m) => {
      const bread = "#b56f3a", crust = "#9a5a2c", ice = "#fff9f0", pink = "#f58fb0", mint = "#86d3c2", lemon = "#ffd35c";
      m.add(lathe([[1.28, 0], [1.24, 0.07], [1.05, 0.11], [0, 0.13]], 28), ice, 0, 0, 0);
      for (let i = 0; i < 16; i++) { const a = (tau * i) / 16; if (i) gumdrop(m, [pink, mint, lemon, "#b79ae0"][i % 4], Math.sin(a) * 1.13, 0.07, Math.cos(a) * 1.13, 0.085); }
      m.add(soft(1.36, 0.94, 1.12, 0.05), bread, 0, 0.58, 0);
      for (const s of sides) m.add(plate([[-0.7, 0], [0.7, 0], [0, 0.72]], 0.1, 0.02), bread, 0, 1.02, s * 0.5);
      const slope = Math.atan2(0.72, 0.7);
      for (const s of sides) {
        const roof = moved(m, [s * 0.4, 1.42, 0], [0, 0, -s * slope]);
        roof.add(soft(1.18, 0.09, 1.42, 0.03), crust, s * 0.02, 0, 0);
        roof.add(soft(1.1, 0.05, 1.34, 0.025), ice, s * -0.02, 0.06, 0);
        for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
          const x = s * (-0.4 + row * 0.26), z = -0.55 + i * 0.22 + (row % 2 ? 0.04 : -0.04);
          roof.add(new THREE.CylinderGeometry(0.105, 0.115, 0.05, 12), [pink, ice, mint, ice, lemon, ice][(i + row * 2) % 6], x, 0.095, z);
          if ((i + row) % 2 === 0) roof.oval("#ffffff", x, 0.12, z, 0.035, 0.02, 0.035);
        }
        for (let i = 0; i < 15; i++) roof.oval(ice, s * 0.6, 0.02 - (i % 3) * 0.02, -0.7 + i * 0.1, 0.055, 0.065 + (i % 3) * 0.03, 0.058);
      }
      for (const s of sides) for (const e of sides) for (let i = 0; i < 9; i++) { const u = i / 8; m.oval(ice, e * (0.02 + u * 0.8), 1.86 - u * 0.82, s * 0.71, 0.075, 0.065 + (i % 2) * 0.03, 0.05); }
      for (let i = 0; i < 7; i++) gumdrop(m, [pink, mint, lemon][i % 3], 0, 1.83, -0.6 + i * 0.2, 0.085);
      for (const s of sides) for (const e of sides) cane(m, [[s * 0.7, 0.1, e * 0.58], [s * 0.7, 0.55, e * 0.58], [s * 0.7, 1.0, e * 0.58]], 0.05, ["#d8322c", ice], 10);
      m.add(plate(arch(0.42, 0.68), 0.07, 0.02), ice, 0, 0.12, 0.56);
      m.add(plate(arch(0.33, 0.6), 0.09, 0.02), "#6b3a22", 0, 0.12, 0.565);
      for (const [x, y] of [[-0.075, 0.3], [0.075, 0.3], [-0.075, 0.48], [0.075, 0.48]]) m.add(soft(0.11, 0.13, 0.03, 0.012), "#824a2c", x, y, 0.612);
      m.oval(lemon, 0.12, 0.38, 0.625, 0.024, 0.024, 0.02);
      const pane = (x, y, z, turn, k = 1) => {
        const w = moved(m, [x, y, z], [0, turn, 0], k);
        w.add(soft(0.34, 0.34, 0.05, 0.02), ice, 0, 0, 0);
        w.add(soft(0.25, 0.25, 0.06, 0.012), "#ffd98a", 0, 0, 0.005);
        w.block(ice, 0, 0, 0.032, 0.025, 0.26, 0.02);
        w.block(ice, 0, 0, 0.032, 0.26, 0.025, 0.02);
        for (let i = 0; i < 4; i++) w.oval([pink, mint][i % 2], -0.12 + i * 0.08, -0.2, 0.04, 0.045, 0.04, 0.045);
      };
      for (const s of sides) { pane(s * 0.43, 0.55, 0.565, 0); for (const z of [-0.27, 0.27]) pane(s * 0.69, 0.58, z, (s * Math.PI) / 2); pane(s * 0.33, 0.58, -0.565, Math.PI); }
      m.add(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 16), ice, 0, 1.36, 0.56, 1, 1, 1, Math.PI / 2);
      for (let i = 0; i < 6; i++) m.oval(i % 2 ? "#d8322c" : ice, Math.cos((tau * i) / 6) * 0.075, 1.36 + Math.sin((tau * i) / 6) * 0.075, 0.585, 0.05, 0.05, 0.02);
      const heartY = 1.4;
      for (const s of sides) m.oval(pink, s * 0.075, heartY, -0.57, 0.1, 0.16, 0.04, 0, 0, s * -0.6);
      m.add(soft(0.24, 0.66, 0.24, 0.03), crust, 0.42, 1.72, -0.3);
      for (let i = 0; i < 8; i++) { const a = (tau * i) / 8; m.oval(ice, 0.42 + Math.cos(a) * 0.11, 2.05 - (i % 2) * 0.04, -0.3 + Math.sin(a) * 0.11, 0.065, 0.075, 0.065); }
      for (let i = 0; i < 4; i++) m.oval([ice, "#ffdbe6"][i % 2], 0.42 + [0, 0.05, 0.17, 0.36][i], 2.17 + [0, 0.13, 0.27, 0.36][i], -0.3, 0.102 + i * 0.022, 0.09 + i * 0.012, 0.102 + i * 0.02);
      for (let i = 0; i < 3; i++) m.add(new THREE.CylinderGeometry(0.13, 0.14, 0.04, 14), ["#c98a4a", "#dba35f", "#c98a4a"][i], (i % 2) * 0.1 - 0.05, 0.125, 0.76 + i * 0.2);
      const man = moved(m, [-0.62, 0.1, 0.86], [0, 0.3, 0], 0.95), dough = "#c9823f";
      man.oval(dough, 0, 0.46, 0, 0.125, 0.125, 0.06);
      man.oval(dough, 0, 0.24, 0, 0.115, 0.16, 0.06);
      for (const s of sides) { limb(man, dough, [s * 0.05, 0.3, 0], [s * 0.21, s > 0 ? 0.42 : 0.22, 0], 0.052, 0.05); man.oval(dough, s * 0.21, s > 0 ? 0.42 : 0.22, 0, 0.055, 0.055, 0.052); limb(man, dough, [s * 0.05, 0.16, 0], [s * 0.1, 0.03, 0], 0.06, 0.056); man.oval("#3a2418", s * 0.043, 0.485, 0.058, 0.016, 0.02, 0.012); }
      for (let i = 0; i < 5; i++) man.oval(ice, (i - 2) * 0.026, 0.425 + Math.abs(i - 2) * 0.012, 0.062, 0.014, 0.01, 0.01);
      for (const [y, c] of [[0.31, pink], [0.22, mint]]) man.oval(c, 0, y, 0.062, 0.025, 0.025, 0.016);
    }),
  helado: () =>
    cached("ice-cream", (m) => {
      const wafer = "#dba052", line = "#b87632", stand = "#f7f1e6";
      m.add(new THREE.CylinderGeometry(0.72, 0.78, 0.1, 28), "#ef7f9f", 0, 0.05, 0);
      m.add(ring(0.72, 0.03, 30, 6), stand, 0, 0.1, 0, 1, 1, 1, Math.PI / 2);
      for (let i = 0; i < 3; i++) { const a = (tau * i) / 3 + 0.5; hose(m, stand, [[Math.cos(a) * 0.6, 0.1, Math.sin(a) * 0.6], [Math.cos(a) * 0.5, 0.4, Math.sin(a) * 0.5], [Math.cos(a) * 0.34, 0.86, Math.sin(a) * 0.34]], 0.045, 0.036, 10, 7); }
      m.add(ring(0.33, 0.045, 26, 7), stand, 0, 0.88, 0, 1, 1, 1, Math.PI / 2);
      const wide = (y) => 0.03 + (y - 0.12) * 0.385;
      m.add(lathe([[0, 0.1], [0.04, 0.13], [wide(1.42), 1.42], [wide(1.42) + 0.05, 1.45], [wide(1.42) + 0.05, 1.56], [0, 1.56]], 26), wafer, 0, 0, 0);
      for (const s of sides) for (let i = 0; i < 7; i++) {
        const pts = Array.from({ length: 7 }, (_, q) => { const y = 0.2 + q * 0.2, a = (tau * i) / 7 + s * q * 0.24; return [Math.cos(a) * wide(y), y, Math.sin(a) * wide(y)]; });
        hose(m, line, pts, 0.016, 0.018, 12, 4);
      }
      const scoop = (x, y, z, r, tone, deep, skirt) => {
        m.oval(tone, x, y, z, r, r * 0.92, r);
        for (let i = 0; i < 17; i++) { const a = (tau * i) / 17; m.oval(i % 3 ? tone : deep, x + Math.cos(a) * r * 0.93, y - r * 0.5 + (i % 2) * 0.03, z + Math.sin(a) * r * 0.93, r * 0.24, r * (0.2 + (i % 4) * 0.03), r * 0.2, 0, -a); }
        for (let i = 0; i < skirt; i++) { const a = i * 2.4 + 0.4, long = 0.16 + (i % 3) * 0.1; limb(m, tone, [x + Math.cos(a) * r * 0.98, y - r * 0.5, z + Math.sin(a) * r * 0.98], [x + Math.cos(a) * r * 0.99, y - r * 0.5 - long, z + Math.sin(a) * r * 0.99], 0.055, 0.045); m.oval(tone, x + Math.cos(a) * r * 0.99, y - r * 0.5 - long, z + Math.sin(a) * r * 0.99, 0.052, 0.07, 0.052); }
      };
      scoop(0, 1.82, 0, 0.58, "#f7a8bd", "#ec8fa9", 6);
      scoop(0.03, 2.46, 0, 0.49, "#bfe3b0", "#a5d095", 4);
      const choc = "#6b3a26";
      m.add(new THREE.SphereGeometry(1, 20, 9, 0, tau, 0, Math.PI * 0.36), choc, 0.03, 2.475, 0, 0.505, 0.47, 0.505);
      for (let i = 0; i < 11; i++) { const a = (tau * i) / 11, k = 0.09 + (i % 3) * 0.075; m.oval(choc, 0.03 + Math.cos(a) * 0.465, 2.635 - k * 0.55, Math.sin(a) * 0.465, 0.075, k, 0.06, 0, -a); }
      for (let i = 0; i < 26; i++) { const a = i * 2.4, up = 0.25 + ((i * 7) % 26) / 38, r = Math.cos(up) * 0.512; m.pole(PARTY[i % 6], 0.03 + Math.cos(a) * r, 2.475 + Math.sin(up) * 0.478 + 0.06 * up, Math.sin(a) * r, 0.014, 0.075, 0.014, i, a, i * 1.7); }
      m.oval("#d3273f", 0.05, 3.03, 0.02, 0.115, 0.108, 0.115);
      m.oval("#ffb9c4", 0.09, 3.08, 0.1, 0.025, 0.02, 0.015);
      hose(m, "#4f7a35", [[0.05, 3.12, 0.02], [0.08, 3.24, 0.02], [0.17, 3.32, 0.03]], 0.013, 0.011, 8, 5);
      for (const [x, turn, lean] of [[-0.36, 0.3, 0.42], [-0.42, -0.35, 0.62]]) { const roll = moved(m, [x, 2.72, -0.12 + turn * 0.35], [0, turn, lean]); roll.pole(wafer, 0, 0.12, 0, 0.055, 0.78, 0.055); for (let i = 0; i < 8; i++) roll.add(ring(0.055, 0.01, 10, 4), choc, 0, -0.18 + i * 0.09, 0, 1, 1, 1, Math.PI / 2 + 0.35); roll.pole(choc, 0, 0.512, 0, 0.035, 0.01, 0.035); }
      for (const [x, z, r] of [[0.42, 0.42, 0.12], [0.3, 0.56, 0.07], [-0.46, 0.38, 0.09]]) m.oval("#f7a8bd", x, 0.105, z, r, 0.02, r * 0.85);
    }),
  piruletas: () =>
    cached("lollipops", (m) => {
      const ice = "#fff9f0";
      m.add(lathe([[0.98, 0], [0.94, 0.08], [0.7, 0.15], [0, 0.19]], 24), "#f9c6d6", 0, 0, 0);
      for (let i = 0; i < 20; i++) { const a = (tau * i) / 20; m.oval(ice, Math.cos(a) * 0.93, 0.05, Math.sin(a) * 0.93, 0.13, 0.07 + (i % 3) * 0.015, 0.1, 0, -a); }
      const pop = (x, z, tall, r, turn, tones, lean = 0) => {
        const p = moved(m, [x, 0.1, z], [0, turn, lean]);
        p.pole(ice, 0, tall / 2, 0, 0.034, tall, 0.034);
        p.add(plate(disc(r, 26), r * 0.36, r * 0.12), tones[0], 0, tall + r * 0.8, 0);
        for (const s of sides) for (let arm = 0; arm < 2; arm++) {
          const pts = Array.from({ length: 14 }, (_, i) => { const u = i / 13, a = arm * Math.PI + u * 7.6; return [Math.cos(a) * r * (0.04 + u * 0.82) * s, tall + r * 0.8 + Math.sin(a) * r * (0.04 + u * 0.82), s * r * 0.17]; });
          hose(p, tones[1], pts, r * 0.05, r * 0.105, 40, 6);
        }
        const bow = tones[2];
        for (const s of sides) { p.oval(bow, s * 0.085, tall - r * 0.33, 0.04, 0.085, 0.052, 0.035, 0, 0, s * 0.35); limb(p, bow, [0, tall - r * 0.33, 0.04], [s * 0.09, tall - r * 0.33 - 0.17, 0.05], 0.02, 0.026); }
        p.oval(bow, 0, tall - r * 0.33, 0.05, 0.034, 0.034, 0.034);
      };
      pop(0, -0.18, 1.62, 0.5, 0.2, ["#ef5f7e", ice, "#3fb3c9"]);
      pop(-0.56, 0.14, 0.98, 0.37, 0.5, ["#3fb3c9", "#ffe07a", "#ef5f7e"], 0.08);
      pop(0.58, 0.12, 1.14, 0.35, -0.35, ["#8f6cc9", "#f9c6d6", "#ffc93c"], -0.07);
      pop(0.12, 0.5, 0.5, 0.27, 0.1, ["#ffa63d", ice, "#7cc04b"], -0.04);
      pop(-0.3, -0.62, 0.8, 0.29, 0.9, ["#7cc04b", ice, "#ef5f7e"], 0.05);
      for (const [x, z, c, k] of [[-0.24, 0.62, "#7cc04b", 0.12], [0.62, 0.5, "#ef5f7e", 0.1], [0.46, -0.5, "#ffc93c", 0.13], [-0.7, -0.24, "#8f6cc9", 0.1], [0.78, -0.12, "#3fb3c9", 0.09], [-0.48, 0.5, "#ffa63d", 0.08]]) gumdrop(m, c, x, 0.1, z, k);
      const sweet = moved(m, [-0.02, 0.22, 0.84], [0, 0.35, 0.1]);
      gores(sweet, [[0, -0.1], [0.07, -0.08], [0.1, 0], [0.07, 0.08], [0, 0.1]], ["#d8322c", ice], 8);
      for (const s of sides) for (let i = 0; i < 5; i++) limb(sweet, i % 2 ? ice : "#d8322c", [s * 0.09, 0, 0], [s * 0.2, (i - 2) * 0.045, ((i % 2) - 0.5) * 0.05], 0.014, 0.028);
    }),
  submarino: () =>
    cached("submarine", (m) => {
      const red = "#e0583c", cream = "#fff0d6", brass = "#e2a93c", deep = "#b8412b";
      m.add(lathe([[1.2, 0], [1.1, 0.08], [0.7, 0.14], [0, 0.16]], 26), "#e8cd93", 0, 0, 0, 1.12, 1, 0.8);
      for (const x of [-0.45, 0.45]) for (const s of sides) limb(m, "#8d5934", [x, 0.1, s * 0.5], [x, 0.6, s * 0.2], 0.05, 0.05);
      const hull = moved(m, [0, 1.0, 0], [0, 0, -Math.PI / 2]);
      hull.add(lathe([[0, -1.18], [0.16, -1.12], [0.3, -0.94], [0.44, -0.6], [0.52, -0.2], [0.53, 0.2], [0.48, 0.6], [0.36, 0.92], [0.2, 1.08], [0, 1.14]], 28), red, 0, 0, 0);
      for (const [y, r] of [[-0.78, 0.385], [0.78, 0.43]]) hull.add(ring(r, 0.026, 30, 6), brass, 0, y, 0, 1, 1, 1, Math.PI / 2);
      for (const [y, r] of [[-0.78, 0.415], [0.78, 0.458]]) for (let i = 0; i < 14; i++) { const a = (tau * i) / 14; hull.oval("#c98f2c", Math.cos(a) * r, y, Math.sin(a) * r, 0.022, 0.022, 0.022); }
      hull.add(new THREE.LatheGeometry([[0.38, -0.78], [0.44, -0.6], [0.52, -0.2], [0.53, 0.2], [0.48, 0.6], [0.423, 0.78]].map(([x, y]) => new THREE.Vector2(x + 0.012, y)), 12, Math.PI / 2 - 1.22, 2.44), cream, 0, 0, 0);
      const tower = lathe([[0.3, 0], [0.28, 0.36], [0.31, 0.38], [0.31, 0.43], [0, 0.45]], 20);
      m.add(tower, red, 0.06, 1.42, 0, 1.3, 1, 0.86);
      m.add(ring(0.3, 0.026, 26, 6), brass, 0.06, 1.8, 0, 1.3, 0.87, 1, Math.PI / 2);
      m.add(lathe([[0.17, 0], [0.17, 0.05], [0.1, 0.1], [0, 0.11]], 16), brass, -0.12, 1.86, 0);
      hose(m, brass, [[0.26, 1.82, 0], [0.26, 2.16, 0], [0.28, 2.32, 0], [0.42, 2.36, 0]], 0.045, 0.045, 14, 8);
      m.add(lathe([[0.05, 0], [0.085, 0.1], [0.085, 0.13], [0, 0.13]], 14), brass, 0.4, 2.36, 0, 1, 1, 1, 0, 0, -Math.PI / 2);
      m.oval("#9fdbe6", 0.53, 2.36, 0, 0.02, 0.07, 0.07);
      const fish = (p, tone, look) => { p.oval(tone, 0, -0.02, 0.005, 0.105, 0.095, 0.05); p.oval("#ffffff", look * 0.035, 0.012, 0.045, 0.036, 0.04, 0.022); p.oval("#241f28", look * 0.045, 0.012, 0.062, 0.018, 0.024, 0.01); p.oval("#f4756a", look * 0.075, -0.045, 0.05, 0.02, 0.013, 0.012); };
      for (const s of sides) for (const [x, k, tone] of [[-0.46, 0.84, "#ffc24a"], [0, 1, "#7ed0a8"], [0.46, 0.84, "#f59a8c"]]) {
        const p = moved(m, [x, 1.1, s * (0.515 - Math.abs(x) * 0.075)], [s * -0.2, s > 0 ? 0 : Math.PI, 0], k);
        p.add(new THREE.CylinderGeometry(0.175, 0.19, 0.06, 20), brass, 0, 0, 0, 1, 1, 1, Math.PI / 2);
        p.add(new THREE.CylinderGeometry(0.135, 0.135, 0.02, 18), "#2b7f9a", 0, 0, 0.026, 1, 1, 1, Math.PI / 2);
        if (tone) fish(p, tone, s * (x < 0 ? 1 : -1));
        for (let i = 0; i < 8; i++) p.oval("#b07b20", Math.cos((tau * i) / 8) * 0.157, Math.sin((tau * i) / 8) * 0.157, 0.033, 0.015, 0.015, 0.01);
        p.oval("#e8fbff", -0.06, 0.075, 0.04, 0.03, 0.016, 0.008, 0, 0, 0.6);
      }
      for (const a of [0, 1, 2, 3]) { const f = moved(m, [-0.92, 1.0, 0], [(Math.PI / 2) * a, 0, 0]); f.add(plate([[-0.24, 0.1], [0.2, 0.1], [0.04, 0.5], [-0.26, 0.54]], 0.06, 0.02), deep, 0, 0, 0); }
      const prop = moved(m, [-1.26, 1.0, 0], [0, Math.PI / 2, 0]);
      prop.oval(brass, 0, 0, 0, 0.08, 0.08, 0.13);
      for (let i = 0; i < 4; i++) { const a = (tau * i) / 4 + 0.4; prop.oval("#f0c05a", Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0, 0.15, 0.075, 0.022, 0.4, 0, a); }
      m.add(lathe([[0.14, 0], [0.17, 0.08], [0.13, 0.12], [0, 0.12]], 18), brass, 1.06, 1.0, 0, 1, 1, 1, 0, 0, -Math.PI / 2);
      m.oval("#fff3b0", 1.18, 1.0, 0, 0.035, 0.12, 0.12);
      for (const [x, z, k, c] of [[0.78, 0.55, 1, "#ef7f8f"], [-0.82, 0.5, 0.8, "#f2a24a"], [-0.7, -0.56, 1, "#b98ad8"], [0.72, -0.5, 0.75, "#ef7f8f"]]) for (let i = 0; i < 5; i++) { const a = i * 1.3; hose(m, c, [[x, 0.08, z], [x + Math.cos(a) * 0.08 * k, 0.28 * k, z + Math.sin(a) * 0.08 * k], [x + Math.cos(a) * 0.2 * k, (0.4 + (i % 3) * 0.1) * k, z + Math.sin(a) * 0.17 * k]], 0.045 * k, 0.035 * k, 7, 6); }
      for (const [x, y, z, r] of [[-1.38, 1.35, 0.06, 0.07], [-1.46, 1.58, -0.04, 0.1], [-1.36, 1.86, 0.04, 0.06]]) m.oval("#d9f3f7", x, y, z, r, r, r);
      starfish(m, "#f2a24a", 0.12, 0.15, 0.68, 0.15, [-1.35, 0, 0.3]);
    }),
  pulpo: () =>
    cached("octopus", (m) => {
      const skin = "#d8587a", dark = "#b63f63", pale = "#ffd3d3";
      m.add(lathe([[1.22, 0], [1.1, 0.08], [0.6, 0.16], [0, 0.2]], 26), "#e8cd93", 0, 0, 0);
      m.add(new THREE.SphereGeometry(1, 26, 18), skin, 0, 1.5, -0.1, 0.6, 0.68, 0.58, -0.12);
      m.oval(skin, 0, 0.92, 0, 0.47, 0.42, 0.45);
      for (const [x, y, z, r] of [[-0.3, 1.95, 0.16, 0.115], [0.12, 2.12, 0.08, 0.11], [0.36, 1.86, 0.14, 0.105], [0.5, 1.6, -0.22, 0.12], [-0.52, 1.62, -0.2, 0.13], [0.1, 1.8, -0.6, 0.12], [-0.24, 1.45, -0.63, 0.115], [0.26, 1.3, -0.57, 0.105]]) m.oval(dark, x, y, z, r, r, r * 0.8);
      for (const s of sides) {
        m.oval(skin, s * 0.24, 1.24, 0.38, 0.2, 0.22, 0.14);
        m.oval("#fff8ea", s * 0.24, 1.24, 0.45, 0.155, 0.175, 0.11);
        m.oval("#241f28", s * 0.21, 1.22, 0.535, 0.075, 0.1, 0.045);
        m.oval("#ffffff", s * 0.21 + 0.03, 1.265, 0.572, 0.024, 0.028, 0.012);
        m.oval(skin, s * 0.24, 1.37, 0.46, 0.17, 0.065, 0.12, 0.35, 0, s * 0.18);
        m.oval("#f28fa5", s * 0.35, 1.0, 0.36, 0.08, 0.05, 0.04, 0, s * 0.7);
      }
      m.add(new THREE.TorusGeometry(0.09, 0.02, 6, 12, Math.PI), "#8a2745", 0, 1.03, 0.445, 1, 0.8, 1, 0.1, 0, Math.PI);
      const arm = (pts, thick = 0.17) => {
        const path = hose(m, skin, pts, thick, 0.035, 34, 10);
        for (let i = 4; i < 17; i++) {
          const u = i / 17.5, p = path.getPointAt(u), t = path.getTangentAt(u), k = thick - (thick - 0.035) * u;
          const down = new THREE.Vector3(0, -1, 0).addScaledVector(t, t.y).normalize(), side = new THREE.Vector3().crossVectors(t, down);
          for (const s of sides) { const at = p.clone().addScaledVector(down, k * 0.72).addScaledVector(side, s * k * 0.55); m.oval(pale, at.x, at.y, at.z, k * 0.32, k * 0.32, k * 0.32); }
        }
      };
      for (const [a, reach, wave] of [[0.55, 1.06, 0.3], [1.35, 1.12, -0.35], [2.25, 1.1, 0.4], [3.1, 1.08, -0.35], [4.0, 1.12, 0.35], [5.65, 1.04, -0.3]]) {
        const at = (r, turn, y) => [Math.sin(a + turn) * r, y, Math.cos(a + turn) * r];
        arm([at(0.2, 0, 0.72), at(0.48, 0, 0.5), at(0.76, wave * 0.4, 0.26), at(reach, wave, 0.25), at(reach + 0.02, wave * 2.0, 0.36), at(reach - 0.2, wave * 2.2, 0.5), at(reach - 0.26, wave * 1.45, 0.42)]);
      }
      arm([[0.22, 0.75, 0.05], [0.62, 0.72, 0.12], [0.98, 1.0, 0.18], [1.0, 1.42, 0.2], [0.82, 1.72, 0.22], [0.92, 1.96, 0.24]], 0.16);
      arm([[-0.22, 0.75, 0.05], [-0.62, 0.7, 0.14], [-0.98, 0.92, 0.22], [-1.06, 1.3, 0.24], [-0.9, 1.52, 0.24], [-0.76, 1.42, 0.26]], 0.16);
      const boot = moved(m, [0.94, 1.94, 0.25], [0, -0.55, 0.42], 1.15), rubber = "#3f7f56";
      boot.add(lathe([[0.1, 0], [0.11, 0.12], [0.115, 0.36], [0.13, 0.38], [0.13, 0.43], [0.095, 0.43], [0.09, 0.2]], 14), rubber, 0, 0, 0);
      boot.oval(rubber, 0.09, 0.02, 0, 0.19, 0.095, 0.105);
      boot.add(soft(0.36, 0.045, 0.2, 0.02), "#e8cf6a", 0.08, -0.07, 0);
      for (let i = 0; i < 3; i++) boot.oval("#bfe6ee", 0.21 + (i % 2) * 0.03, -0.16 - i * 0.12, 0.02, 0.022, 0.036, 0.022);
      starfish(m, "#ffb03c", -0.7, 1.4, 0.4, 0.17, [0, 0.2, 0.3]);
      const cap = moved(m, [0.06, 2.12, -0.14], [-0.14, 0, -0.16], 1.12);
      cap.add(lathe([[0.3, 0], [0.31, 0.1], [0.36, 0.15], [0.32, 0.24], [0, 0.28]], 22), "#fff8ea", 0, 0, 0);
      cap.add(lathe([[0.312, 0.0], [0.318, 0.09]], 22), "#26426e", 0, 0, 0);
      cap.add(plate([[-0.27, 0], [-0.24, -0.1], [-0.14, -0.18], [0, -0.21], [0.14, -0.18], [0.24, -0.1], [0.27, 0], [0, 0.08]], 0.03, 0.01), "#1d2f4f", 0, -0.01, 0.24, 1, 1, 1, -Math.PI / 2 + 0.3);
      cap.add(ring(0.045, 0.012, 12, 5), "#f2b632", 0, 0.1, 0.345);
      limb(cap, "#f2b632", [0, 0.12, 0.35], [0, 0.02, 0.35], 0.012, 0.012);
    }),
  ancla: () =>
    cached("anchor", (m) => {
      const iron = "#43566b", light = "#5d7389", rope = "#dcc08a";
      m.add(lathe([[1.0, 0], [0.92, 0.08], [0.5, 0.17], [0, 0.2]], 24), "#e8cd93", 0, 0, 0);
      const a = moved(m, [-0.12, 0.52, -0.16], [-0.12, 0.2, 0.2]);
      a.add(lathe([[0.1, 0], [0.085, 0.4], [0.07, 1.45], [0, 1.47]], 14), iron, 0, 0, 0);
      a.add(new THREE.TorusGeometry(0.62, 0.095, 9, 26, Math.PI * 0.86), iron, 0, 0.56, 0, 1, 1, 0.85, 0, 0, Math.PI * 1.07);
      a.oval(iron, 0, -0.07, 0, 0.12, 0.14, 0.1);
      for (const s of sides) a.add(plate([[0, 0.34], [0.2, -0.06], [0.05, 0.0], [-0.05, 0.0], [-0.2, -0.06]], 0.12, 0.03), light, s * 0.6, 0.36, 0, 1, 1, 1, 0, 0, s * -0.2);
      limb(a, "#8d5934", [-0.42, 1.2, 0], [0.42, 1.2, 0], 0.065, 0.065);
      for (const s of sides) { a.oval("#f0b93a", s * 0.44, 1.2, 0, 0.085, 0.085, 0.085); a.add(ring(0.07, 0.018, 12, 5), "#f0b93a", s * 0.16, 1.2, 0, 1, 1, 1, 0, Math.PI / 2); }
      a.add(ring(0.15, 0.042, 20, 7), light, 0, 1.6, 0);
      const eye = vec([0, 1.6, 0]).applyQuaternion(turnOf(-0.12, 0.2, 0.2)).add(vec([-0.12, 0.52, -0.16])), by = (x, y, z) => [eye.x + x, eye.y + y, eye.z + z];
      const line = new THREE.CatmullRomCurve3([by(0.1, -0.62, -0.13), by(0.05, -0.34, -0.15), by(0.01, -0.12, -0.13), by(0, -0.03, 0), by(0.05, -0.14, 0.13), [0.08, 1.5, 0.16], [-0.3, 1.1, 0.12], [-0.5, 1.0, -0.3], [-0.05, 0.8, -0.32], [0.2, 0.68, 0.1], [-0.1, 0.42, 0.34], [-0.56, 0.24, 0.4], [-0.82, 0.16, 0.1], [-0.62, 0.17, -0.42]].map(vec)).getSpacedPoints(60);
      for (let i = 2; i < 60; i++) limb(m, i % 2 ? rope : "#c7a468", line[i].toArray(), line[i + 1].toArray(), 0.044, 0.044);
      const coral = (x, z, k, tone, turn) => {
        const grow = (from, dir, long, r, depth) => {
          const to = from.map((v, i) => v + dir[i] * long);
          limb(m, tone, from, to, r, r * 0.82);
          m.oval(tone, ...to, r * 0.86, r * 0.86, r * 0.86);
          if (depth) for (const s of sides) { const b = [dir[0] * 0.78 + Math.cos(turn) * s * 0.55, dir[1] * 0.92, dir[2] * 0.78 + Math.sin(turn) * s * 0.55 + (depth % 2) * 0.12]; const n = Math.hypot(...b); grow(to, b.map((v) => v / n), long * 0.78, r * 0.8, depth - 1); }
        };
        grow([x, 0.1, z], [0, 1, 0], 0.26 * k, 0.062 * k, 3);
      };
      coral(0.6, -0.3, 1.25, "#ef6a6f", 0.5);
      coral(-0.62, -0.48, 0.9, "#f2a24a", -0.4);
      for (let i = 0; i < 6; i++) { const x = 0.72 + Math.cos(i * 2.4) * 0.09, z = 0.24 + Math.sin(i * 2.4) * 0.09, h = 0.2 + (i % 3) * 0.09; m.add(lathe([[0.05, 0], [0.065, h], [0.04, h], [0.035, h * 0.6]], 9), i % 2 ? "#8f6cc9" : "#a585da", x, 0.09, z); }
      const clam = moved(m, [0.24, 0.19, 0.52], [0, -0.15, 0], 1.1);
      for (const [open, tone, inside] of [[0, "#f3b7a5", "#fff0ea"], [1, "#ec9f8e", "#ffe3db"]]) {
        const h = moved(clam, [0, open ? 0.06 : 0, -0.17], [open ? -1.05 : 0.1, 0, 0]);
        for (let i = 0; i < 7; i++) { const t = (i - 3) * 0.33; h.oval(i % 2 ? tone : "#f9cdbd", Math.sin(t) * 0.18, 0, 0.17 + Math.cos(t) * 0.1, 0.06, 0.055, 0.2, 0, t); h.oval(inside, Math.sin(t) * 0.16, open ? -0.03 : 0.035, 0.17 + Math.cos(t) * 0.08, 0.055, 0.035, 0.17, 0, t); }
      }
      clam.oval("#fdfaf6", 0, 0.12, 0.05, 0.085, 0.085, 0.085);
      clam.oval("#ffffff", 0.03, 0.17, 0.1, 0.02, 0.02, 0.012);
      starfish(m, "#ffc24a", -0.22, 0.17, 0.72, 0.15, [-1.3, 0, 0.2]);
      shell(m, 0.0, 0.14, -0.74, 0.17, ["#fff3e2", "#d8c7e8"], [0.9, Math.PI, 0]);
      for (let i = 0; i < 4; i++) hose(m, i % 2 ? "#5fae7a" : "#4a9468", [[-0.72 + i * 0.07, 0.08, 0.36 - i * 0.05], [-0.78 + i * 0.09, 0.32, 0.4 - i * 0.05], [-0.68 + i * 0.06, 0.55 + i * 0.05, 0.36 - i * 0.05], [-0.77 + i * 0.09, 0.8 + (i % 2) * 0.13, 0.4 - i * 0.04]], 0.035, 0.012, 14, 5);
    }),
  diligencia: () =>
    cached("stagecoach", (m) => {
      const body = "#a8392e", wood = "#7b4a2c", gold = "#f0b93a", cream = "#f6e6c4", leather = "#5c3520";
      m.add(lathe([[1.4, 0], [1.3, 0.04], [0, 0.06]], 24), "#dcb57c", 0, 0, 0, 1, 1, 0.72);
      for (const s of sides) { wheel(m, -0.62, 0.52, s * 0.56, 0.5, gold, "#c9742f", 12, 0.075); wheel(m, 0.72, 0.4, s * 0.56, 0.38, gold, "#c9742f", 10, 0.075); }
      limb(m, "#4a4a52", [-0.62, 0.52, -0.6], [-0.62, 0.52, 0.6], 0.04, 0.04);
      limb(m, "#4a4a52", [0.72, 0.4, -0.6], [0.72, 0.4, 0.6], 0.04, 0.04);
      for (const s of sides) hose(m, wood, [[-0.78, 0.62, s * 0.34], [-0.2, 0.5, s * 0.34], [0.4, 0.5, s * 0.34], [0.95, 0.66, s * 0.34]], 0.045, 0.045, 14, 6);
      limb(m, wood, [0.7, 0.44, 0], [1.42, 0.34, 0], 0.045, 0.035);
      const side = [[-0.56, 0.16], [-0.34, 0.02], [0.34, 0.02], [0.56, 0.16], [0.62, 0.5], [0.58, 0.98], [-0.58, 0.98], [-0.62, 0.5]];
      m.add(plate(side, 0.84, 0.05), body, 0, 0.6, 0);
      for (const s of sides) {
        const z = s * 0.425;
        m.add(plate([[-0.22, 0.08], [0.22, 0.08], [0.22, 0.92], [-0.22, 0.92]], 0.03, 0.01), "#8e2d25", 0, 0.6, z);
        for (const [x, w] of [[-0.41, 0.24], [0, 0.32], [0.41, 0.24]]) {
          m.add(soft(w + 0.06, 0.36, 0.03, 0.012), gold, x, 1.32, z + s * 0.008);
          m.add(soft(w, 0.3, 0.03, 0.01), "#3a2620", x, 1.32, z + s * 0.014);
          for (const e of sides) for (let i = 0; i < 2; i++) m.oval(cream, x + e * (w * 0.42 - i * 0.035), 1.37 - i * 0.02, z + s * 0.03, 0.025, 0.12 - i * 0.03, 0.012, 0, 0, e * -0.15);
          m.oval(cream, x, 1.455, z + s * 0.03, w * 0.48, 0.025, 0.014);
        }
        m.add(plate(starry(0.12), 0.03, 0.01), gold, 0, 0.92, z + s * 0.02);
        m.oval(gold, 0.17, 1.08, z + s * 0.03, 0.025, 0.02, 0.02);
        for (const e of sides) hose(m, gold, [[e * 0.28, 0.98, z + s * 0.008], [e * 0.4, 0.82, z + s * 0.008], [e * 0.52, 0.94, z + s * 0.008], [e * 0.44, 1.02, z + s * 0.008]], 0.014, 0.01, 12, 5);
        m.add(soft(0.36, 0.03, 0.15, 0.01), wood, 0, 0.5, s * 0.5);
        for (const x of [-0.12, 0.12]) limb(m, "#4a4a52", [x, 0.62, s * 0.42], [x, 0.51, s * 0.5], 0.014, 0.014);
        m.add(soft(0.1, 0.15, 0.1, 0.02), "#ffe08a", 0.68, 1.3, s * 0.4);
        m.add(new THREE.ConeGeometry(0.085, 0.09, 6), "#4a4a52", 0.68, 1.42, s * 0.4);
        m.block("#4a4a52", 0.68, 1.21, s * 0.4, 0.12, 0.03, 0.12);
      }
      m.add(soft(1.42, 0.09, 0.98, 0.035), wood, 0, 1.63, 0);
      for (const s of sides) { for (let i = 0; i < 5; i++) limb(m, gold, [-0.6 + i * 0.3, 1.67, s * 0.43], [-0.6 + i * 0.3, 1.83, s * 0.43], 0.014, 0.014); limb(m, gold, [-0.62, 1.83, s * 0.43], [0.62, 1.83, s * 0.43], 0.018, 0.018); }
      for (const x of [-0.62, 0.62]) limb(m, gold, [x, 1.83, -0.43], [x, 1.83, 0.43], 0.018, 0.018);
      const trunk = (x, z, w, h, d, tone, turn) => { const t = moved(m, [x, 1.68, z], [0, turn, 0]); t.add(soft(w, h, d, 0.03), tone, 0, h / 2, 0); for (const e of sides) t.add(soft(0.05, h + 0.02, d + 0.02, 0.012), "#e2b06a", e * w * 0.3, h / 2, 0); t.add(soft(0.08, 0.07, 0.03, 0.01), gold, 0, h * 0.62, d / 2 + 0.01); };
      trunk(-0.3, -0.08, 0.52, 0.3, 0.42, leather, 0.12);
      trunk(0.26, 0.1, 0.44, 0.22, 0.34, "#3f7f7a", -0.2);
      trunk(-0.28, -0.04, 0.36, 0.52, 0.28, "#c98a4a", -0.1);
      m.add(new THREE.CylinderGeometry(0.1, 0.1, 0.42, 14), "#d9c08c", 0.28, 2.0, 0.08, 1, 1, 1, 0, 0.5, Math.PI / 2);
      for (const e of sides) m.add(ring(0.1, 0.018, 14, 5), leather, 0.28 + e * 0.1, 2.0, 0.08 - e * 0.05, 1, 1, 1, 0, 0.5 + Math.PI / 2);
      m.add(soft(0.32, 0.08, 0.8, 0.03), wood, 0.86, 1.04, 0);
      m.add(soft(0.26, 0.09, 0.68, 0.04), leather, 0.84, 1.11, 0);
      m.add(soft(0.07, 0.3, 0.68, 0.03), leather, 0.7, 1.28, 0);
      for (const s of sides) limb(m, wood, [0.62, 0.72, s * 0.32], [0.9, 1.02, s * 0.36], 0.03, 0.03);
      m.add(soft(0.07, 0.34, 0.74, 0.02), body, 1.24, 0.8, 0, 1, 1, 1, 0, 0, -0.45);
      m.add(soft(0.62, 0.05, 0.7, 0.018), wood, 0.88, 0.66, 0);
      m.add(plate([[-0.32, 0], [0.32, 0], [0.32, 0.5], [-0.32, 0.4]], 0.34, 0.04), leather, -0.78, 0.78, 0, 1, 1, 1, 0, Math.PI / 2);
      for (const s of sides) { m.add(soft(0.03, 0.47, 0.06, 0.01), "#c98a4a", -0.957, 1.0, s * 0.17); m.add(soft(0.03, 0.08, 0.09, 0.01), gold, -0.968, 1.02, s * 0.17); }
      const bird = moved(m, [0.86, 1.15, 0.06], [0, Math.PI / 2 - 0.25, 0], 0.95), white = "#fdf6ea";
      bird.oval(white, 0, 0.16, 0, 0.13, 0.13, 0.17);
      bird.oval(white, 0, 0.22, -0.15, 0.07, 0.12, 0.07, -0.6);
      bird.oval(white, 0, 0.33, 0.09, 0.08, 0.12, 0.08);
      bird.oval("#f0a43a", 0, 0.35, 0.18, 0.025, 0.02, 0.05);
      bird.oval("#d8322c", 0, 0.29, 0.165, 0.02, 0.035, 0.018);
      for (const s of sides) { bird.oval("#ece0cc", s * 0.115, 0.17, -0.02, 0.035, 0.085, 0.12); bird.oval("#241f28", s * 0.05, 0.385, 0.14, 0.013, 0.016, 0.01); }
      const brim = moved(bird, [0, 0.42, 0.08], [-0.05, 0, 0]);
      brim.oval("#7a4a2a", 0, 0, 0, 0.155, 0.014, 0.13);
      brim.add(lathe([[0.08, 0], [0.074, 0.08], [0.05, 0.11], [0, 0.095]], 14), "#7a4a2a", 0, 0, 0);
      for (const s of sides) brim.oval("#7a4a2a", s * 0.14, 0.02, 0, 0.03, 0.03, 0.1);
    }),
  molino: () =>
    cached("windpump", (m) => {
      const wood = "#8a5a34", pale = "#a9754a", tin = "#c4cad0", red = "#c0402f";
      m.add(lathe([[1.1, 0], [1.0, 0.05], [0, 0.07]], 22), "#dcb57c", 0, 0, 0);
      const at = (i, y) => { const k = 0.56 - (y / 2.6) * 0.42, [x, z] = [[1, 1], [1, -1], [-1, -1], [-1, 1]][i % 4]; return [x * k - 0.12, y, z * k - 0.12]; };
      const levels = [0.04, 0.9, 1.62, 2.18, 2.6];
      for (let i = 0; i < 4; i++) {
        limb(m, wood, at(i, 0.02), at(i, 2.64), 0.05, 0.036);
        for (let q = 1; q < levels.length; q++) limb(m, pale, at(i, levels[q]), at(i + 1, levels[q]), 0.026, 0.026);
        for (let q = 0; q < 3; q++) { limb(m, pale, at(i, levels[q]), at(i + 1, levels[q + 1]), 0.02, 0.02); limb(m, pale, at(i + 1, levels[q]), at(i, levels[q + 1]), 0.02, 0.02); }
      }
      for (let i = 0; i < 5; i++) m.add(soft(0.12, 0.05, 0.6, 0.015), i % 2 ? pale : wood, -0.36 + i * 0.125, 2.2, -0.12);
      for (let i = 0; i < 10; i++) limb(m, "#6d747c", [-0.24 + 0, 0.2 + i * 0.2, 0.42 - i * 0.031], [0.0, 0.2 + i * 0.2, 0.42 - i * 0.031], 0.012, 0.012);
      limb(m, "#6d747c", [-0.12, 0.05, -0.12], [-0.12, 2.7, -0.12], 0.018, 0.018);
      const top = moved(m, [-0.12, 2.76, -0.12], [0, 0.5, 0]);
      top.add(soft(0.17, 0.17, 0.3, 0.035), red, 0, 0, 0);
      limb(top, "#6d747c", [0, 0, -0.1], [0, 0, -0.98], 0.022, 0.018);
      top.add(plate([[-0.2, -0.1], [0.12, -0.21], [0.24, -0.21], [0.16, 0], [0.24, 0.21], [0.12, 0.21], [-0.2, 0.1]], 0.03, 0.01), red, 0, 0.0, -1.05, 1, 1, 1, 0, Math.PI / 2);
      for (const s of sides) top.add(plate(starry(0.095), 0.02, 0.006), "#fff2da", s * 0.02, 0, -1.07, 1, 1, 1, 0, Math.PI / 2);
      const far = 0.68;
      for (let i = 0; i < 14; i++) {
        const a = (tau * i) / 14, blade = moved(top, [0, 0, 0.27], [0, 0, a]);
        blade.add(plate([[-0.045, 0.16], [0.045, 0.16], [0.125, far], [-0.125, far]], 0.018, 0.005), i % 2 ? tin : i % 4 ? "#e9ecee" : red, 0, 0, 0, 1, 1, 1, 0, 0.42);
      }
      for (const r of [0.3, 0.56]) top.add(ring(r, 0.013, 34, 5), "#6d747c", 0, 0, 0.25);
      top.oval("#f0b93a", 0, 0, 0.3, 0.085, 0.085, 0.07);
      const tank = moved(m, [0.58, 0.05, 0.46], [0, 0.3, 0]);
      for (let i = 0; i < 14; i++) { const a = (tau * i) / 14; tank.add(soft(0.165, 0.5, 0.055, 0.014), i % 2 ? pale : "#966540", Math.sin(a) * 0.35, 0.25, Math.cos(a) * 0.35, 1, 1, 1, 0, a); }
      for (const y of [0.12, 0.4]) tank.add(ring(0.378, 0.018, 26, 5), "#6d747c", 0, y, 0, 1, 1, 1, Math.PI / 2);
      tank.pole("#4fb3cc", 0, 0.42, 0, 0.33, 0.03, 0.33);
      tank.add(ring(0.12, 0.008, 18, 4), "#c9edf4", 0.02, 0.438, 0.02, 1, 1, 1, Math.PI / 2);
      hose(m, "#6d747c", [[-0.12, 0.72, -0.12], [0.2, 0.78, 0.14], [0.46, 0.76, 0.36], [0.54, 0.62, 0.42]], 0.032, 0.032, 14, 7);
      m.oval("#a9e3ee", 0.55, 0.55, 0.43, 0.022, 0.09, 0.022);
      const duck = moved(m, [0.66, 0.5, 0.5], [0, 0.9, 0], 0.8);
      duck.oval("#ffd257", 0, 0.05, 0, 0.09, 0.075, 0.13); duck.oval("#ffd257", 0, 0.17, 0.08, 0.068, 0.068, 0.068); duck.oval("#f08a2e", 0, 0.16, 0.155, 0.035, 0.016, 0.035);
      for (const s of sides) duck.oval("#241f28", s * 0.036, 0.19, 0.135, 0.01, 0.012, 0.008);
      for (let i = 0; i < 16; i++) { const a = i * 2.4, x = Math.cos(a) * (0.72 + (i % 3) * 0.1), z = Math.sin(a) * (0.72 + (i % 3) * 0.1); m.add(new THREE.ConeGeometry(0.03, 0.18 + (i % 3) * 0.05, 4), i % 2 ? "#a8a04a" : "#8c8f43", x, 0.13, z, 1, 1, 1, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); }
    }),
  cactusVaquero: () =>
    cached("cowboy-cactus", (m) => {
      const green = "#4f9a5a", dark = "#3d7f49", felt = "#8a5530", spine = "#fff3cf";
      m.add(lathe([[0.92, 0], [0.82, 0.08], [0.4, 0.14], [0, 0.16]], 22), "#dcb57c", 0, 0, 0);
      const ribbed = (x, y, z, r, h, k = 11) => {
        m.add(lathe([[r * 0.8, 0], [r * 0.95, h * 0.12], [r * 0.95, h * 0.72], [r * 0.78, h * 0.9], [r * 0.4, h * 0.985], [0, h]], 18), dark, x, y, z);
        for (let i = 0; i < k; i++) { const a = (tau * i) / k, c = Math.cos(a), s = Math.sin(a); hose(m, green, [[x + c * r * 0.82, y + 0.02, z + s * r * 0.82], [x + c * r * 0.95, y + h * 0.14, z + s * r * 0.95], [x + c * r * 0.96, y + h * 0.7, z + s * r * 0.96], [x + c * r * 0.76, y + h * 0.9, z + s * r * 0.76], [x + c * r * 0.3, y + h, z + s * r * 0.3]], r * 0.2, r * 0.13, 14, 6); }
      };
      ribbed(0, 0.08, 0, 0.4, 1.86);
      for (const [s, low, up, tall] of [[1, 0.78, 1.0, 0.66], [-1, 1.0, 1.2, 0.5]]) {
        hose(m, green, [[s * 0.34, low, 0], [s * 0.58, low + 0.01, 0], [s * 0.72, low + 0.08, 0], [s * 0.76, up, 0]], 0.165, 0.17, 12, 12);
        ribbed(s * 0.76, up - 0.06, 0, 0.185, tall, 9);
        for (let i = 0; i < 6; i++) { const a = (tau * i) / 6; m.oval(["#ff7aa0", "#ffa3bd"][i % 2], s * 0.76 + Math.cos(a) * 0.065, up - 0.03 + tall, Math.sin(a) * 0.065, 0.06, 0.03, 0.04, 0, -a, 0.6); }
        m.oval("#ffd257", s * 0.76, up + tall, 0, 0.04, 0.04, 0.04);
      }
      for (let i = 0; i < 54; i++) {
        const a = (tau * (i * 4 + 0.5)) / 11, y = 0.26 + ((i * 7) % 54) / 54 * 1.1;
        if (Math.sin(a) > 0.55 && y > 0.94) continue;
        for (const t of [-0.5, 0.5]) limb(m, spine, [Math.cos(a) * 0.4, y, Math.sin(a) * 0.4], [Math.cos(a + t * 0.18) * 0.52, y + 0.03, Math.sin(a + t * 0.18) * 0.52], 0.009, 0.003);
      }
      eyes(m, 0, 1.42, 0.43, 0.135, 0.085);
      for (const s of sides) { m.oval(dark, s * 0.14, 1.53, 0.45, 0.1, 0.026, 0.03, 0, 0, s * -0.2); hose(m, "#4a2c1c", [[0, 1.215, 0.5], [s * 0.1, 1.2, 0.53], [s * 0.21, 1.17, 0.49], [s * 0.27, 1.25, 0.44]], 0.055, 0.012, 12, 7); }
      m.oval("#f28f7a", 0, 1.3, 0.48, 0.05, 0.045, 0.05);
      m.add(ring(0.465, 0.07, 26, 7), "#c0402f", 0, 0.98, 0, 1, 1, 0.8, Math.PI / 2);
      m.add(plate([[-0.3, 0.05], [0.3, 0.05], [0, -0.34]], 0.05, 0.02), "#c0402f", 0, 0.98, 0.5, 1, 1, 1, -0.06);
      for (const [x, y] of [[-0.14, 0.95], [0.14, 0.95], [0, 0.95], [-0.07, 0.86], [0.07, 0.86], [0, 0.77]]) m.oval("#fff2da", x, y, 0.53 + (0.95 - y) * 0.06, 0.021, 0.021, 0.012);
      const hat = moved(m, [0, 1.8, 0], [-0.1, 0, 0.09], 1.2);
      const brim = (r) => { const g = new THREE.CylinderGeometry(r, r, 0.035, 34, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.42 * Math.max(0, Math.abs(p.getX(i)) - 0.24) ** 1.3 - 0.12 * Math.max(0, Math.abs(p.getZ(i)) - 0.3)); g.computeVertexNormals(); return g; };
      hat.add(brim(0.62), felt, 0, 0, 0, 1, 1, 0.84);
      const crown = lathe([[0.33, 0], [0.31, 0.14], [0.285, 0.3], [0.22, 0.38], [0.1, 0.35], [0, 0.33]], 24), p = crown.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.12) p.setX(i, p.getX(i) * (1 - 0.32 * Math.max(0, p.getZ(i) / 0.3) * ((p.getY(i) - 0.12) / 0.26)));
      crown.computeVertexNormals();
      hat.add(crown, felt, 0, 0, 0);
      hat.add(ring(0.325, 0.03, 26, 6), "#3a2418", 0, 0.05, 0, 1, 1, 1.4, Math.PI / 2);
      hat.add(plate(starry(0.095), 0.04, 0.012), "#f0b93a", 0, 0.1, 0.335, 1, 1, 1, -0.1);
      for (const [x, z, k] of [[0.52, 0.42, 0.13], [-0.56, 0.3, 0.1], [0.34, -0.6, 0.12], [-0.4, -0.5, 0.09]]) m.add(new THREE.DodecahedronGeometry(k), k > 0.11 ? "#c08a5a" : "#a87345", x, 0.12, z, 1, 0.75, 1, k * 9, k * 30);
    }),
});
