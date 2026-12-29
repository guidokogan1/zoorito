import * as THREE from "three";
import { RAINBOW } from "./content/skins.js";

const tau = Math.PI * 2;
const sides = [-1, 1];
const leaf = new THREE.OctahedronGeometry(1, 0);

function cloud(m, puff, tones, spots, leaf = 0.24) {
  for (const [x, y, z, a, b = a * 0.8] of spots) puff(m, tones, x, y, z, a, b, a, Math.round(34 + a * 62), leaf);
}
export function limb(m, color, from, to, thick, thin = thick * 0.6) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), d = b.clone().sub(a), long = d.length();
  const turn = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  m.add(new THREE.CylinderGeometry(thin, thick, long, 8), color, ...a.add(b).multiplyScalar(0.5).toArray(), 1, 1, 1, turn.x, turn.y, turn.z);
}
function petals(m, tones, radius, count, y = 0.035) {
  for (let i = 0; i < count; i++) {
    const turn = i * 2.4, far = radius * Math.sqrt((i + 0.5) / count);
    m.oval(tones[i % tones.length], Math.cos(turn) * far, y, Math.sin(turn) * far, 0.055, 0.014, 0.04, 0, turn);
  }
}
function blade(m, color, [x, y, z], turn, reach, rise, fall, wide, steps = 6) {
  const p = [], n = [], index = [], cx = Math.cos(turn), cz = Math.sin(turn);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, w = wide * Math.sin(Math.PI * Math.min(0.98, 0.12 + u * 0.86));
    const far = reach * u, up = rise * u - fall * u * u;
    for (const s of [-1, 0, 1]) {
      p.push(x + cx * far - cz * s * w, y + up - Math.abs(s) * w * 0.4, z + cz * far + cx * s * w);
      n.push(-cz * s * 0.45, 0.9, cx * s * 0.45);
    }
    if (i < steps) for (const s of [0, 1]) {
      const a = i * 3 + s;
      index.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 3, a + 1, a, a + 3, a + 4, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
  g.setIndex(index);
  const first = m.p.length / 3;
  m.add(g, color, 0, 0, 0);
  for (let i = 0; i < p.length / 3; i++) m.sway[first + i] = Math.floor(i / 3) / steps;
}
function flower(m, x, y, z, r, color, heart, count = 7) {
  for (let i = 0; i < count; i++) {
    const a = (tau * i) / count;
    m.oval(color, x + Math.cos(a) * r, y, z + Math.sin(a) * r, r * 0.62, r * 0.22, r * 0.62);
  }
  m.oval(heart, x, y + r * 0.12, z, r * 0.62, r * 0.4, r * 0.62);
}
export const garden = ({ cached, puff, bark, timber, cream, metal }) => ({
  palmera: () =>
    cached("palm", (m) => {
      const lean = (u) => 0.42 * u * u;
      for (let i = 0; i < 13; i++) {
        const u = i / 12;
        m.add(new THREE.CylinderGeometry(0.2 - 0.075 * u, 0.165 - 0.075 * u, 0.3, 9), i % 2 ? "#a67c52" : "#8d6540", lean(u) - 0.2, 0.14 + u * 3.05, 0);
      }
      const top = [0.22, 3.36, 0];
      for (let i = 0; i < 15; i++) blade(m, ["#3c8a3e", "#58a044", "#7cba4c"][i % 3], top, i * 2.4, 1.5 - (i % 3) * 0.12, i < 5 ? 1.25 : 0.72, i < 5 ? 1.5 : 1.62, 0.24, 7);
      for (let i = 0; i < 4; i++) m.oval("#7a4f2c", top[0] + Math.cos(i * 1.7) * 0.17, 3.2, Math.sin(i * 1.7) * 0.17, 0.12, 0.13, 0.12);
      for (let i = 0; i < 5; i++) m.oval("#6da23f", Math.cos(i * 1.3) * 0.27 - 0.2, 0.07, Math.sin(i * 1.3) * 0.27, 0.15, 0.1, 0.12);
    }),
  jacaranda: () =>
    cached("jacaranda", (m) => {
      const tones = ["#5a3f97", "#7455b8", "#8f70d0", "#ac92e4", "#c9b6f2"];
      m.add(new THREE.CylinderGeometry(0.12, 0.23, 1.5, 9), "#7b5a45", 0, 0.75, 0);
      for (const [x, y, z] of [[-0.85, 2.5, 0.2], [0.8, 2.55, -0.25], [0.1, 2.75, 0.75], [-0.1, 2.8, -0.65]]) limb(m, "#7b5a45", [0, 1.35, 0], [x, y, z], 0.11, 0.05);
      cloud(m, puff, tones, [[-0.88, 2.72, 0.2, 0.74, 0.5], [0.86, 2.76, -0.25, 0.78, 0.52], [0.1, 2.98, 0.72, 0.72, 0.5], [-0.12, 3.02, -0.68, 0.72, 0.5], [0, 3.36, 0, 0.88, 0.56]]);
      petals(m, ["#8f70d0", "#ac92e4", "#7455b8"], 1.15, 30);
    }),
  cerezo: () =>
    cached("cherry", (m) => {
      const tones = ["#d97a9e", "#ea98b6", "#f5b5cb", "#fbd0de", "#ffe6ee"];
      m.add(new THREE.CylinderGeometry(0.13, 0.21, 1.1, 9), "#5e4038", -0.03, 0.55, 0, 1, 1, 1, 0, 0, 0.08);
      for (const [x, y, z] of [[-0.75, 2.05, 0.25], [0.78, 2.15, 0.1], [0.05, 2.35, -0.6]]) limb(m, "#5e4038", [-0.05, 1.0, 0], [x, y, z], 0.12, 0.05);
      cloud(m, puff, tones, [[-0.82, 2.25, 0.28, 0.72], [0.84, 2.36, 0.12, 0.76], [0.05, 2.5, -0.62, 0.72], [0.0, 2.34, 0.72, 0.58], [0, 2.92, 0, 0.86]]);
      petals(m, ["#f5b5cb", "#fbd0de", "#ea98b6"], 1.1, 28);
    }),
  sauce: () =>
    cached("willow", (m) => {
      const tones = ["#4c7f35", "#6b9e3e", "#8fba4d", "#b4d165", "#cfe283"];
      m.add(new THREE.CylinderGeometry(0.15, 0.27, 1.9, 9), "#7a6147", 0, 0.95, 0);
      for (const [x, z] of [[-0.6, 0.2], [0.6, -0.15], [0.1, 0.6], [-0.1, -0.6]]) limb(m, "#7a6147", [0, 1.75, 0], [x, 2.6, z], 0.12, 0.05);
      cloud(m, puff, tones, [[0, 2.85, 0, 1.05, 0.68], [-0.55, 2.62, 0.2, 0.66, 0.5], [0.58, 2.64, -0.2, 0.66, 0.5]]);
      m.leaves(tones, 0, 2.88, 0, 1.04, 0.68, 1.04, 90, 0.26);
      for (let i = 0; i < 40; i++) {
        const a = i * 2.4, far = 0.86 + (i % 4) * 0.13, x = Math.cos(a) * far, z = Math.sin(a) * far, top = 2.82 - (i % 4) * 0.12, long = 1.35 + ((i * 7) % 5) * 0.14;
        for (let q = 0; q < 8; q++) {
          const u = q / 7, first = m.p.length / 3, out = 1 + 0.14 * Math.sin(u * 2.4);
          m.add(leaf, tones[1 + ((i + q) % 3)], x * out, top - long * u, z * out, 0.085 - u * 0.035, long * 0.1, 0.04, 0, -a + (q % 2 ? 0.7 : -0.7), q % 2 ? 0.35 : -0.35);
          for (let v = first; v < m.p.length / 3; v++) m.sway[v] = 0.3 + 1.3 * u;
        }
      }
    }),
  abedul: () =>
    cached("birch", (m) => {
      const tones = ["#6f9434", "#93b03c", "#b8c84a", "#dcd95e", "#f0e684"];
      for (const [x, z, tall, lean] of [[-0.18, 0.05, 2.9, 0.05], [0.24, -0.08, 2.4, -0.09]]) {
        m.add(new THREE.CylinderGeometry(0.07, 0.12, tall, 9), "#f2eee3", x - lean * tall * 0.5, tall / 2, z, 1, 1, 1, 0, 0, lean);
        for (let i = 0; i < 7; i++) {
          const y = 0.25 + i * tall * 0.115, turn = i * 2.1;
          m.block("#4a4542", x - lean * y + Math.cos(turn) * 0.095, y, z + Math.sin(turn) * 0.095, 0.05, 0.035, 0.09, 0, -turn);
        }
      }
      cloud(m, puff, tones, [[-0.32, 2.35, 0.1, 0.56, 0.62], [0.42, 2.2, -0.08, 0.54, 0.56], [-0.34, 3.1, 0.05, 0.62, 0.72], [0.1, 2.75, 0.22, 0.5, 0.56], [-0.32, 3.72, 0.05, 0.38, 0.46]], 0.2);
    }),
  palo: () =>
    cached("silk-floss", (m) => {
      const skin = "#9aa06e", tones = ["#4f8038", "#6f9c40", "#d2588e", "#ec84ae", "#f9b4cd"];
      m.add(new THREE.LatheGeometry([[0.29, 0], [0.3, 0.12], [0.43, 0.6], [0.47, 0.95], [0.38, 1.4], [0.2, 1.85], [0.13, 2.2]].map(([x, y]) => new THREE.Vector2(x, y)), 14), skin, 0, 0, 0);
      for (let i = 0; i < 26; i++) {
        const y = 0.3 + (i % 9) * 0.17, turn = i * 2.4, r = y < 0.95 ? 0.3 + (y - 0.1) * 0.2 : 0.47 - (y - 0.95) * 0.27;
        m.add(new THREE.ConeGeometry(0.035, 0.1, 5), "#6d7050", Math.cos(turn) * r, y, Math.sin(turn) * r, 1, 1, 1, Math.sin(turn) * 1.5, 0, -Math.cos(turn) * 1.5);
      }
      for (const [x, y, z] of [[-0.8, 2.75, 0.15], [0.82, 2.85, -0.1], [0.1, 2.95, 0.65], [-0.05, 3, -0.6]]) limb(m, skin, [0, 2, 0], [x, y, z], 0.1, 0.05);
      cloud(m, puff, tones, [[-0.86, 2.9, 0.15, 0.62, 0.48], [0.88, 3.0, -0.1, 0.64, 0.5], [0.1, 3.1, 0.68, 0.6, 0.46], [-0.05, 3.15, -0.64, 0.6, 0.46], [0, 3.42, 0, 0.74, 0.52]]);
      petals(m, ["#ec84ae", "#f9b4cd"], 0.95, 14);
    }),
  otonal: () =>
    cached("autumn", (m) => {
      const tones = ["#a8371f", "#cf5524", "#e67a2a", "#f2a03a", "#f9c75c"];
      m.add(new THREE.CylinderGeometry(0.12, 0.23, 1.8, 9), "#6a4632", 0, 0.9, 0);
      for (const s of sides) limb(m, "#6a4632", [0, 1.4, 0], [s * 0.62, 2.3, s * 0.2], 0.1, 0.05);
      cloud(m, puff, tones, [[-0.62, 2.35, -0.15, 0.72], [0.64, 2.42, 0.18, 0.72], [0.02, 2.4, 0.62, 0.58], [0, 3.02, 0, 0.88, 0.8], [0, 3.62, 0, 0.5, 0.46]]);
      petals(m, tones.slice(1), 1.1, 30);
    }),
  bambu: () =>
    cached("bamboo", (m) => {
      const tones = ["#4c8a3a", "#74ab44", "#a5c957", "#c9de77"];
      for (let i = 0; i < 9; i++) {
        const turn = i * 2.4, far = 0.62 * Math.sqrt(i / 9), x = Math.cos(turn) * far, z = Math.sin(turn) * far, tall = 2.5 + ((i * 5) % 4) * 0.32, tilt = 0.05 + far * 0.1;
        const at = (y) => [x + Math.cos(turn) * tilt * y, y, z + Math.sin(turn) * tilt * y];
        const joints = 6;
        for (let q = 0; q < joints; q++) {
          limb(m, i % 3 ? "#8fae4a" : "#b3b957", at((tall * q) / joints), at((tall * (q + 1)) / joints - 0.03), 0.055, 0.05);
          m.pole("#5f7f33", ...at((tall * (q + 1)) / joints - 0.02), 0.06, 0.03, 0.06);
        }
        for (let q = 0; q < 3; q++) m.leaves(tones, ...at(tall * (0.62 + q * 0.17)), 0.34, 0.26, 0.34, 11, 0.36, { droop: 0.9 });
      }
    }),
  cactus: () =>
    cached("cactus", (m) => {
      const skin = "#4f8f56", light = "#6aa968";
      const ribbed = (x, y, z, r, tall) => {
        m.pole(skin, x, y + tall / 2, z, r, tall, r);
        m.oval(skin, x, y + tall, z, r, r * 0.9, r);
        for (let i = 0; i < 8; i++) {
          const a = (tau * i) / 8;
          m.pole(light, x + Math.cos(a) * r * 0.93, y + tall / 2, z + Math.sin(a) * r * 0.93, r * 0.17, tall, r * 0.17);
        }
      };
      ribbed(0, 0, 0, 0.25, 1.75);
      for (const [s, y, up] of [[-1, 0.72, 0.62], [1, 1.0, 0.5]]) {
        m.pole(skin, s * 0.38, y, 0, 0.14, 0.42, 0.14, 0, 0, Math.PI / 2);
        m.oval(skin, s * 0.58, y, 0, 0.15, 0.15, 0.15);
        ribbed(s * 0.58, y, 0, 0.145, up);
      }
      flower(m, 0.05, 1.98, 0.04, 0.1, "#ee6d8f", "#ffd45c", 6);
      flower(m, -0.58, 1.48, 0, 0.07, "#ee6d8f", "#ffd45c", 6);
      for (const [x, z, r] of [[0.42, 0.44, 0.17], [-0.36, 0.42, 0.13]]) {
        m.oval(light, x, r * 0.8, z, r, r, r);
        flower(m, x, r * 1.75, z, r * 0.36, "#ffb347", "#fff1b0", 5);
      }
      for (let i = 0; i < 6; i++) m.oval(i % 2 ? "#c9ab7d" : "#b0906a", Math.cos(i * 1.2) * 0.52, 0.05, Math.sin(i * 1.2) * 0.52 - 0.1, 0.11, 0.07, 0.09);
    }),
  hortensias: () =>
    cached("hydrangea", (m) => {
      puff(m, ["#2f6a3a", "#42853f", "#62a045"], 0, 0.36, 0, 0.72, 0.42, 0.66, 90, 0.27);
      const tones = [["#5f79d6", "#8aa2ec"], ["#a874cf", "#c9a0e6"], ["#e589b4", "#f6b3cf"]];
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4, far = i ? 0.24 + 0.13 * Math.sqrt(i) : 0, x = Math.cos(a) * far, z = Math.sin(a) * far, y = 0.82 - far * 0.55, [deep, pale] = tones[i % 3];
        m.oval(deep, x, y, z, 0.17, 0.14, 0.17);
        for (let q = 0; q < 13; q++) {
          const up = 1 - ((q + 0.5) / 13) * 1.2, w = Math.sqrt(1 - up * up), t = q * 2.4;
          m.oval(q % 3 ? pale : deep, x + Math.cos(t) * w * 0.17, y + up * 0.14, z + Math.sin(t) * w * 0.17, 0.05, 0.036, 0.05);
        }
      }
    }),
  girasoles: () =>
    cached("sunflowers", (m) => {
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4, far = 0.56 * Math.sqrt(i / 7), x = Math.cos(a) * far, z = Math.sin(a) * far - 0.05, tall = 1.15 + ((i * 3) % 4) * 0.16;
        m.pole("#4c8437", x, tall / 2, z, 0.032, tall, 0.032);
        for (const s of sides) blade(m, s > 0 ? "#5d9a3f" : "#4c8437", [x, tall * (0.42 + s * 0.09), z], a + s * 1.4, 0.36, 0.14, 0.24, 0.13, 3);
        const face = new THREE.Vector3(0.3 * Math.cos(a), 0.95, 0.8).normalize(), side = new THREE.Vector3(face.z, 0, -face.x).normalize(), up = new THREE.Vector3().crossVectors(face, side);
        for (let q = 0; q < 13; q++) {
          const t = (tau * q) / 13, d = side.clone().multiplyScalar(Math.cos(t)).addScaledVector(up, Math.sin(t));
          m.oval(q % 2 ? "#f5b829" : "#ffd24a", x + d.x * 0.23, tall + d.y * 0.23, z + d.z * 0.23, 0.095, 0.05, 0.095);
        }
        m.oval("#5b3820", x + face.x * 0.035, tall + face.y * 0.035, z + face.z * 0.035, 0.16, 0.1, 0.16);
      }
    }),
  lavanda: () =>
    cached("lavender", (m) => {
      puff(m, ["#6f8a63", "#8ba877", "#a9c08c"], 0, 0.2, 0, 0.62, 0.24, 0.62, 70, 0.22);
      for (let i = 0; i < 34; i++) {
        const a = i * 2.4, far = 0.58 * Math.sqrt((i + 0.5) / 34), x = Math.cos(a), z = Math.sin(a), tall = 0.62 + ((i * 5) % 6) * 0.045 - far * 0.12, first = m.p.length / 3;
        limb(m, "#7d9668", [x * far * 0.8, 0.2, z * far * 0.8], [x * far * 1.15, tall, z * far * 1.15], 0.014, 0.012);
        for (let q = 0; q < 4; q++) m.oval(["#6d55b0", "#8a72cc", "#a893e0"][(i + q) % 3], x * far * (1.15 + q * 0.03), tall + q * 0.065, z * far * (1.15 + q * 0.03), 0.052 - q * 0.007, 0.046, 0.052 - q * 0.007);
        for (let v = first; v < m.p.length / 3; v++) m.sway[v] = 0.5;
      }
    }),
  helecho: () =>
    cached("fern", (m) => {
      for (let i = 0; i < 17; i++) {
        const turn = i * 2.4, reach = 0.92 - (i % 4) * 0.15, rise = 1.15 + (i % 4) * 0.42, fall = 1.12 + (i % 4) * 0.2, tone = ["#2f7a3c", "#469444", "#69b04c", "#8fc65a"][i % 4];
        blade(m, tone, [0, 0.04, 0], turn, reach, rise, fall, 0.028, 6);
        for (let q = 2; q < 11; q++) {
          const u = q / 11, far = reach * u, y = 0.04 + rise * u - fall * u * u, first = m.p.length / 3;
          for (const s of sides) blade(m, tone, [Math.cos(turn) * far, y, Math.sin(turn) * far], turn + s * 1.15, 0.27 * Math.sin(Math.PI * (0.16 + u * 0.8)), 0.02, 0.06, 0.036, 1);
          for (let v = first; v < m.p.length / 3; v++) m.sway[v] = u;
        }
      }
    }),
  pastizal: () =>
    cached("pampas", (m) => {
      for (let i = 0; i < 28; i++) blade(m, ["#7f9c4a", "#9fb45a", "#bcc671"][i % 3], [0, 0.03, 0], i * 2.4, 0.66 - (i % 3) * 0.12, 1.35 + (i % 3) * 0.3, 1.1, 0.045, 5);
      for (let i = 0; i < 8; i++) {
        const a = i * 2.4 + 0.4, far = 0.16 + (i % 3) * 0.1, x = Math.cos(a) * far, z = Math.sin(a) * far, tall = 1.35 + (i % 4) * 0.16;
        limb(m, "#b9b277", [x * 0.4, 0, z * 0.4], [x, tall, z], 0.02, 0.014);
        for (let q = 0; q < 5; q++) {
          const first = m.p.length / 3;
          m.oval(q % 2 ? "#fff6e0" : "#efe0bf", x * (1 + q * 0.06), tall + q * 0.1, z * (1 + q * 0.06), 0.098 - Math.abs(q - 1.5) * 0.02, 0.099, 0.098 - Math.abs(q - 1.5) * 0.02);
          for (let v = first; v < m.p.length / 3; v++) m.sway[v] = 1;
        }
      }
    }),
  macetones: () =>
    cached("planters", (m) => {
      for (const [x, z, s, tone, heart] of [[-0.36, 0.1, 1, "#ef6a54", "#ffd45c"], [0.42, 0.26, 0.78, "#fff3e6", "#f2b233"], [0.24, -0.42, 0.88, "#e587b6", "#fff1b0"]]) {
        m.add(new THREE.CylinderGeometry(0.34 * s, 0.23 * s, 0.44 * s, 12), "#c8683f", x, 0.22 * s, z);
        m.pole("#dc8152", x, 0.45 * s, z, 0.37 * s, 0.09 * s, 0.37 * s);
        m.oval("#4c8a3f", x, 0.53 * s, z, 0.32 * s, 0.17 * s, 0.32 * s);
        for (let i = 0; i < 7; i++) {
          const a = i * 2.4, far = 0.27 * s * Math.sqrt(i / 7);
          flower(m, x + Math.cos(a) * far, (0.74 - far * 0.4) * s, z + Math.sin(a) * far, 0.08 * s, tone, heart, 5);
        }
      }
    }),
  topiario: () =>
    cached("topiary", (m) => {
      const tones = ["#2c6a38", "#3b8240", "#57a048"], hedge = (x, y, z, a, b, c) => puff(m, tones, x, y, z, a, b, c, Math.round(22 + (a + b) * 60), 0.13);
      m.block("#b98a5c", 0, 0.14, 0, 1.5, 0.28, 0.86);
      m.block("#d6a975", 0, 0.29, 0, 1.6, 0.06, 0.96);
      for (const x of [-0.42, 0.3]) for (const z of [-0.2, 0.2]) hedge(x, 0.62, z, 0.12, 0.38, 0.12);
      hedge(-0.06, 1.12, 0, 0.58, 0.34, 0.33);
      for (let i = 0; i < 5; i++) hedge(0.44 + i * 0.085, 1.4 + i * 0.27, 0, 0.19 - i * 0.012, 0.22, 0.18 - i * 0.012);
      hedge(0.98, 2.66, 0, 0.3, 0.16, 0.16);
      for (const s of sides) {
        hedge(0.76, 2.8, s * 0.17, 0.05, 0.05, 0.1);
        m.pole("#7a5638", 0.84, 2.9, s * 0.07, 0.02, 0.22, 0.02);
        m.oval("#e8b13d", 0.84, 3.02, s * 0.07, 0.045, 0.045, 0.045);
      }
      for (let i = 0; i < 9; i++) flower(m, -0.62 + (i % 5) * 0.31, 0.36, i < 5 ? 0.38 : -0.38, 0.07, i % 2 ? "#ffd45c" : "#ef6a54", "#fff6dc", 5);
    }),
  glorieta: () =>
    cached("gazebo", (m) => {
      m.add(new THREE.CylinderGeometry(1.5, 1.6, 0.22, 8), "#cdb898", 0, 0.11, 0);
      m.add(new THREE.CylinderGeometry(1.4, 1.4, 0.06, 8), "#b98455", 0, 0.25, 0);
      for (let i = 0; i < 8; i++) {
        const a = (tau * i) / 8, b = (tau * (i + 1)) / 8, r = 1.32, p = [Math.sin(a) * r, Math.cos(a) * r], q = [Math.sin(b) * r, Math.cos(b) * r];
        m.pole("#fffaf0", p[0], 1.33, p[1], 0.06, 2.15, 0.06);
        limb(m, "#fffaf0", [p[0], 2.3, p[1]], [q[0], 2.3, q[1]], 0.05, 0.05);
        if (i !== 7 && i !== 0) {
          for (const y of [0.55, 0.92]) limb(m, "#fffaf0", [p[0], y, p[1]], [q[0], y, q[1]], 0.035, 0.035);
          for (let k = 1; k < 5; k++) m.pole("#fffaf0", p[0] + ((q[0] - p[0]) * k) / 5, 0.72, p[1] + ((q[1] - p[1]) * k) / 5, 0.022, 0.38, 0.022);
        }
        for (const u of [0.2, 0.5, 0.8]) m.oval(["#ef8fb0", "#fff3e6", "#5f9a3f"][Math.round(u * 10 + i) % 3], p[0] + (q[0] - p[0]) * u, 2.34, p[1] + (q[1] - p[1]) * u, 0.1, 0.09, 0.1);
        m.add(new THREE.CylinderGeometry(0.62, 1.62, 0.66, 8, 1, false, a, tau / 8), i % 2 ? "#3f8f86" : "#4da398", 0, 2.7, 0);
        m.add(new THREE.CylinderGeometry(0.04, 0.6, 0.6, 8, 1, false, a, tau / 8), i % 2 ? "#4da398" : "#3f8f86", 0, 3.32, 0);
      }
      m.pole("#fffaf0", 0, 3.02, 0, 0.66, 0.07, 0.66);
      m.oval("#f2c14b", 0, 3.7, 0, 0.1, 0.14, 0.1);
    }),
  picnic: () =>
    cached("picnic", (m) => {
      for (let i = 0; i < 4; i++) m.block(i % 2 ? "#c98f58" : timber, 0, 0.78, -0.3 + i * 0.2, 1.6, 0.07, 0.18);
      for (const s of sides) {
        for (const z of [0, 0.19]) m.block(timber, 0, 0.46, s * (0.68 + z), 1.6, 0.07, 0.17);
        m.block(bark, s * 0.55, 0.4, 0, 0.09, 0.09, 1.7);
        for (const z of sides) limb(m, bark, [s * 0.55, 0, z * 0.62], [s * 0.55, 0.78, z * 0.2], 0.05, 0.05);
      }
      for (let i = 0; i < 6; i++) for (let q = 0; q < 4; q++) m.block((i + q) % 2 ? "#e4553f" : "#fff7e8", -0.4 + i * 0.16, 0.825, -0.24 + q * 0.16, 0.16, 0.015, 0.16);
      m.oval("#b5793f", 0.12, 0.92, 0.02, 0.23, 0.13, 0.17);
      m.add(new THREE.TorusGeometry(0.17, 0.022, 5, 10, Math.PI), "#8a5a2c", 0.12, 0.96, 0.02);
      for (const [x, z, c] of [[-0.24, 0.12, "#e23f34"], [-0.13, 0.17, "#f29b2f"], [-0.2, 0.02, "#8cc04a"]]) m.oval(c, x, 0.9, z, 0.066, 0.066, 0.066);
      m.pole("#7fc4d8", 0.48, 0.93, -0.12, 0.05, 0.2, 0.05);
    }),
  heladeria: () =>
    cached("ice-cream", (m) => {
      m.block("#fbe3e6", 0, 0.62, 0, 1.6, 0.94, 0.86);
      for (let i = 0; i < 8; i++) m.block(i % 2 ? "#fff8f0" : "#f29cb0", -0.7 + i * 0.2, 0.62, 0.435, 0.2, 0.94, 0.012);
      m.block("#fffaf0", 0, 1.12, 0, 1.72, 0.07, 0.98);
      for (const x of [-0.5, 0.5]) for (const z of sides) {
        m.pole("#4d4a52", x, 0.24, z * 0.45, 0.24, 0.09, 0.24, Math.PI / 2);
        m.pole("#f2c14b", x, 0.24, z * 0.5, 0.09, 0.05, 0.09, Math.PI / 2);
      }
      for (let i = 0; i < 4; i++) {
        m.pole("#d5dde0", -0.5 + i * 0.27, 1.18, 0.12, 0.11, 0.06, 0.11);
        m.oval(["#f9c4d0", "#f6e6b8", "#8a5638", "#b7dba0"][i], -0.5 + i * 0.27, 1.22, 0.12, 0.1, 0.08, 0.1);
      }
      for (const x of sides) m.pole("#fffaf0", x * 0.74, 1.75, 0, 0.035, 1.25, 0.035);
      for (let i = 0; i < 8; i++) {
        const x = -0.84 + i * 0.24, c = i % 2 ? "#fff8f0" : "#58bcae";
        m.block(c, x, 2.42, 0, 0.24, 0.07, 1.24);
        m.oval(c, x, 2.36, 0.62, 0.12, 0.12, 0.035);
      }
      m.add(new THREE.ConeGeometry(0.2, 0.62, 12), "#e0a458", 0, 2.74, 0, 1, 1, 1, Math.PI);
      for (const [x, y, c, r] of [[-0.13, 3.1, "#f58fab", 0.21], [0.14, 3.1, "#fff3d2", 0.21], [0, 3.34, "#8a5638", 0.2]]) m.oval(c, x, y, 0, r, r * 0.92, r);
      m.oval("#df3a3a", 0.02, 3.56, 0, 0.075, 0.075, 0.075);
    }),
  fotos: () =>
    cached("photo-spot", (m) => {
      m.block("#8b5e3c", 0, 0.07, 0, 1.8, 0.14, 0.7);
      m.block("#7cc4d6", 0, 1.3, -0.12, 1.72, 2.2, 0.08);
      m.oval("#ffd84f", -0.62, 2.12, -0.07, 0.19, 0.19, 0.02);
      for (let i = 0; i < 7; i++) m.oval(i % 2 ? "#5da04a" : "#478b40", -0.75 + i * 0.25, 0.42, -0.06, 0.27, 0.24, 0.05);
      m.oval("#e9a94a", 0.05, 0.62, 0, 0.42, 0.5, 0.07);
      m.oval("#f9dfa6", 0.05, 0.58, 0.06, 0.24, 0.36, 0.03);
      for (const s of sides) {
        m.oval("#e9a94a", 0.05 + s * 0.34, 0.27, 0.06, 0.2, 0.13, 0.06);
        m.oval("#dd9a3c", 0.05 + s * 0.4, 1.96, 0.02, 0.15, 0.15, 0.05);
        m.oval("#f7c9a0", 0.05 + s * 0.4, 1.96, 0.07, 0.08, 0.08, 0.02);
      }
      limb(m, "#e9a94a", [0.42, 0.4, -0.04], [0.72, 0.72, -0.04], 0.035, 0.03);
      m.oval("#8e4a22", 0.75, 0.78, -0.02, 0.1, 0.13, 0.06);
      for (let i = 0; i < 18; i++) {
        const a = (tau * i) / 18;
        m.add(new THREE.ConeGeometry(0.15, 0.36, 4), i % 2 ? "#8e4a22" : "#a85c2c", 0.05 + Math.cos(a) * 0.52, 1.5 + Math.sin(a) * 0.52, 0.04, 1, 1, 0.4, 0, 0, a - Math.PI / 2);
      }
      m.pole("#9c5327", 0.05, 1.5, 0.03, 0.5, 0.08, 0.5, Math.PI / 2);
      m.pole("#f0b64f", 0.05, 1.5, 0.08, 0.36, 0.06, 0.36, Math.PI / 2);
      m.pole("#2f2a33", 0.05, 1.5, 0.1, 0.25, 0.06, 0.25, Math.PI / 2);
      for (const x of [-0.92, 0.92]) m.pole("#fffaf0", x, 1.3, -0.12, 0.06, 2.4, 0.06);
      m.block("#fffaf0", 0, 2.46, -0.12, 1.9, 0.12, 0.12);
      for (let i = 0; i < 9; i++) m.oval(i % 2 ? "#ffd84f" : "#ff8a5c", -0.84 + i * 0.21, 2.46, -0.03, 0.05, 0.05, 0.04);
    }),
  reloj: () =>
    cached("flower-clock", (m) => {
      m.add(new THREE.CylinderGeometry(0.98, 1.06, 0.2, 24), "#d3c3a4", 0, 0.1, 0);
      const tilt = 0.34, at = (a, r, lift = 0) => [Math.sin(a) * r, 0.5 + Math.cos(a) * r * Math.sin(tilt) + lift * Math.cos(tilt), -Math.cos(a) * r * Math.cos(tilt) + lift * Math.sin(tilt)];
      m.pole("#6f4c33", 0, 0.42, 0, 0.94, 0.16, 0.94, tilt);
      m.pole("#5b9a45", 0, 0.5, 0.01, 0.88, 0.07, 0.88, tilt);
      for (let i = 0; i < 40; i++) { const a = (tau * i) / 40; m.oval(i % 2 ? "#ef6a54" : "#ffd45c", ...at(a, 0.82, 0.07), 0.065, 0.055, 0.065); }
      for (let i = 0; i < 12; i++) { const a = (tau * i) / 12; m.oval("#fffaf0", ...at(a, 0.62, 0.07), i % 3 ? 0.05 : 0.085, 0.05, i % 3 ? 0.05 : 0.085); }
      for (let i = 0; i < 18; i++) { const a = i * 2.4; m.oval(i % 2 ? "#a884d6" : "#c9aceb", ...at(a, 0.4 * Math.sqrt((i + 1) / 18), 0.05), 0.07, 0.05, 0.07); }
      limb(m, "#3b3338", at(0, 0, 0.12), at(5.24, 0.42, 0.12), 0.035, 0.022);
      limb(m, "#3b3338", at(0, 0, 0.14), at(1.05, 0.62, 0.14), 0.028, 0.016);
      m.oval("#f2c14b", ...at(0, 0, 0.14), 0.07, 0.06, 0.07);
    }),
  calesita: () =>
    cached("carousel", (m) => {
      m.add(new THREE.CylinderGeometry(1.7, 1.78, 0.2, 24), "#b9493f", 0, 0.1, 0);
      m.add(new THREE.CylinderGeometry(1.62, 1.62, 0.06, 24), "#e9c58e", 0, 0.22, 0);
      m.pole("#fff3dc", 0, 1.35, 0, 0.36, 2.2, 0.36);
      for (let i = 0; i < 8; i++) { const a = (tau * i) / 8; m.block(i % 2 ? "#4aa3b8" : "#f2c14b", Math.sin(a) * 0.35, 1.35, Math.cos(a) * 0.35, 0.16, 1.7, 0.03, 0, a); }
      const coats = ["#fffaf2", "#a9683c", "#5b4a48", "#e8c48e", "#fffaf2", "#8a5638"];
      for (let i = 0; i < 6; i++) {
        const a = (tau * i) / 6 + 0.3, x = Math.cos(a) * 1.18, z = Math.sin(a) * 1.18, y = 0.92 + (i % 2) * 0.22, face = a + Math.PI / 2, dx = Math.cos(face), dz = Math.sin(face), c = coats[i], saddle = RAINBOW[i];
        m.pole("#f2c14b", x, 1.35, z, 0.026, 2.2, 0.026);
        m.oval(c, x, y, z, 0.3, 0.155, 0.13, 0, -face);
        limb(m, c, [x + dx * 0.2, y + 0.05, z + dz * 0.2], [x + dx * 0.36, y + 0.34, z + dz * 0.36], 0.1, 0.07);
        m.oval(c, x + dx * 0.44, y + 0.36, z + dz * 0.44, 0.14, 0.075, 0.065, 0, -face, -0.5);
        m.oval(saddle, x + dx * 0.24, y + 0.3, z + dz * 0.24, 0.07, 0.17, 0.035, 0, -face, -0.5);
        m.oval(saddle, x, y + 0.11, z, 0.15, 0.07, 0.14, 0, -face);
        limb(m, saddle, [x - dx * 0.27, y + 0.06, z - dz * 0.27], [x - dx * 0.42, y - 0.18, z - dz * 0.42], 0.05, 0.02);
        for (const s of sides) for (const [f, k] of [[0.17, 0.16], [-0.18, -0.12]]) limb(m, c, [x + dx * f - dz * s * 0.07, y - 0.06, z + dz * f + dx * s * 0.07], [x + dx * (f + k) - dz * s * 0.07, y - 0.33, z + dz * (f + k) + dx * s * 0.07], 0.04, 0.03);
      }
      for (let i = 0; i < 16; i++) {
        const a = (tau * i) / 16, c = i % 2 ? "#fff3dc" : "#e4553f";
        m.add(new THREE.CylinderGeometry(0.1, 1.86, 0.95, 16, 1, false, a, tau / 16), c, 0, 2.94, 0);
        m.oval(c, Math.sin(a + tau / 32) * 1.8, 2.42, Math.cos(a + tau / 32) * 1.8, 0.33, 0.17, 0.05, 0, a + tau / 32);
        m.oval("#ffd84f", Math.sin(a) * 1.85, 2.5, Math.cos(a) * 1.85, 0.05, 0.05, 0.05);
      }
      m.oval("#f2c14b", 0, 3.5, 0, 0.13, 0.17, 0.13);
      m.add(new THREE.ConeGeometry(0.16, 0.42, 3), "#4aa3b8", 0.2, 3.78, 0, 1, 1, 0.12, 0, 0, -Math.PI / 2);
      m.pole("#7a5638", 0, 3.72, 0, 0.02, 0.44, 0.02);
    }),
  farolPapel: () =>
    cached("paper-lanterns", (m) => {
      for (const s of sides) {
        m.pole("#7a4b32", s * 0.86, 1.15, 0, 0.05, 2.3, 0.05);
        m.pole("#5d3826", s * 0.86, 0.07, 0, 0.13, 0.14, 0.13);
      }
      m.pole("#7a4b32", 0, 2.27, 0, 0.045, 2.0, 0.045, 0, 0, Math.PI / 2);
      for (const [x, drop, c, r] of [[-0.52, 0.34, "#ef6a4a", 0.22], [0, 0.52, "#ffcf5a", 0.25], [0.52, 0.34, "#ee85a5", 0.22]]) {
        const y = 2.24 - drop - r;
        m.pole("#4a3a32", x, 2.24 - drop / 2, 0, 0.01, drop, 0.01);
        m.oval(c, x, y, 0, r, r * 0.92, r);
        for (const k of [-0.45, 0, 0.45]) m.add(new THREE.TorusGeometry(r * Math.sqrt(1 - k * k), 0.01, 4, 16), "#fff1cf", x, y + r * 0.92 * k, 0, 1, 1, 1, Math.PI / 2);
        for (const s of sides) m.pole("#6a3d2a", x, y + s * r * 0.9, 0, r * 0.36, 0.05, r * 0.36);
        m.pole("#f2c14b", x, y - r - 0.1, 0, 0.022, 0.2, 0.022);
      }
    }),
  bienvenida: () =>
    cached("welcome", (m) => {
      for (const s of sides) {
        m.pole(bark, s * 0.82, 0.92, 0, 0.09, 1.84, 0.09);
        m.oval("#d9a441", s * 0.82, 1.9, 0, 0.12, 0.12, 0.12);
        for (let i = 0; i < 4; i++) m.oval(i % 2 ? "#5f9a3f" : "#478b40", s * 0.82 + Math.cos(i * 1.7) * 0.16, 0.1, Math.sin(i * 1.7) * 0.16, 0.15, 0.13, 0.14);
      }
      m.block("#7d5133", 0, 1.28, 0, 1.74, 0.78, 0.09);
      m.block("#c99058", 0, 1.28, 0.03, 1.58, 0.62, 0.09);
      for (const [y, w] of [[1.42, 1.5], [1.2, 1.5]]) m.block("#b67c48", 0, y - 0.05, 0.08, w, 0.012, 0.01);
      m.oval("#fff6e2", 0, 1.2, 0.085, 0.17, 0.14, 0.025);
      for (const [x, y] of [[-0.21, 1.37], [-0.08, 1.45], [0.08, 1.45], [0.21, 1.37]]) m.oval("#fff6e2", x, y, 0.085, 0.066, 0.078, 0.025);
      for (const s of sides) flower(m, s * 0.55, 1.02, 0.12, 0.08, "#ef6a54", "#ffd45c", 6);
      for (let i = 0; i < 6; i++) m.add(new THREE.ConeGeometry(0.1, 0.22, 3), RAINBOW[i], -0.62 + i * 0.25, 1.78 - 0.08 * Math.cos((i - 2.5) * 0.6), 0, 1, 1, 0.2, Math.PI);
    }),
  bicis: () =>
    cached("bikes", (m) => {
      for (const x of [-0.8, 0.8]) m.pole(metal, x, 0.3, 0.5, 0.035, 0.6, 0.035);
      m.pole(metal, 0, 0.58, 0.5, 0.035, 1.64, 0.035, 0, 0, Math.PI / 2);
      for (const [x, c] of [[-0.52, "#e4553f"], [0, "#f2b233"], [0.52, "#3d95c4"]]) {
        for (const z of [-0.45, 0.38]) {
          m.add(new THREE.TorusGeometry(0.29, 0.032, 6, 18), "#38343c", x, 0.32, z, 1, 1, 1, 0, Math.PI / 2);
          for (let i = 0; i < 4; i++) m.pole("#cfd6d8", x, 0.32, z, 0.007, 0.56, 0.007, (Math.PI * i) / 4);
          m.pole("#8b9296", x, 0.32, z, 0.04, 0.07, 0.04, 0, 0, Math.PI / 2);
        }
        const [back, seat, front, crank] = [[x, 0.32, -0.45], [x, 0.76, -0.2], [x, 0.8, 0.24], [x, 0.34, -0.08]];
        for (const [a, b] of [[back, crank], [back, [x, 0.68, -0.18]], [seat, crank], [[x, 0.68, -0.18], [x, 0.7, 0.27]], [crank, [x, 0.62, 0.3]], [front, [x, 0.32, 0.38]]]) limb(m, c, a, b, 0.028, 0.028);
        m.oval("#4a3730", x, 0.8, -0.22, 0.075, 0.035, 0.13);
        m.pole("#38343c", x, 0.86, 0.23, 0.022, 0.36, 0.022, 0, 0, Math.PI / 2);
        m.block("#c99058", x, 0.77, 0.37, 0.26, 0.18, 0.18);
        m.block("#38343c", x, 0.8, 0.27, 0.05, 0.04, 0.12);
      }
    }),
  molinetes: () =>
    cached("pinwheels", (m) => {
      const spots = [[-0.55, 0.15, 1.05], [-0.18, -0.25, 1.4], [0.22, 0.2, 1.15], [0.58, -0.12, 1.5]];
      spots.forEach(([x, z, y], k) => {
        m.pole("#fffaf0", x, y / 2, z, 0.022, y, 0.022);
        for (let i = 0; i < 6; i++) {
          const a = (tau * i) / 6 + k * 0.4;
          m.add(new THREE.ConeGeometry(0.1, 0.27, 3), RAINBOW[(i + k) % 6], x + Math.cos(a) * 0.15, y + Math.sin(a) * 0.15, z + 0.05, 1, 1, 0.24, 0, 0, a + Math.PI / 2);
        }
        m.oval("#ffd84f", x, y, z + 0.09, 0.05, 0.05, 0.035);
      });
      for (let i = 0; i < 9; i++) m.oval(i % 2 ? "#5f9a3f" : "#7bb34c", Math.cos(i * 2.4) * 0.6, 0.05, Math.sin(i * 2.4) * 0.38, 0.13, 0.09, 0.11);
    }),
  conejoArbusto: () =>
    cached("animal-hedge", (m) => {
      const tones = ["#2c6a38", "#3b8240", "#57a048"], hedge = (x, y, z, a, b, c) => puff(m, tones, x, y, z, a, b, c, Math.round(22 + (a + b) * 60), 0.12);
      m.block("#b98a5c", 0, 0.12, 0, 1.3, 0.24, 1);
      hedge(-0.05, 0.62, 0, 0.42, 0.44, 0.38);
      hedge(0.16, 1.2, 0, 0.35, 0.32, 0.33);
      for (const s of sides) {
        hedge(0.1, 1.68, s * 0.14, 0.09, 0.3, 0.08);
        m.oval("#2c2430", 0.47, 1.27, s * 0.14, 0.045, 0.05, 0.045);
        hedge(0.32, 0.32, s * 0.2, 0.15, 0.12, 0.12);
      }
      m.oval("#f08aa2", 0.52, 1.15, 0, 0.05, 0.04, 0.05);
      m.oval("#fffaf0", -0.5, 0.5, 0, 0.17, 0.17, 0.17);
      for (let i = 0; i < 8; i++) flower(m, -0.5 + (i % 4) * 0.33, 0.3, i < 4 ? 0.44 : -0.44, 0.065, i % 2 ? "#ffd45c" : "#f3a1c0", "#fff6dc", 5);
    }),
});
