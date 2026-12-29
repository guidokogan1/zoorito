import * as THREE from "three";

const TAU = Math.PI * 2;
function shape(rings, sides = 12) {
  const at = [],
    index = [];
  const all = [{ ...rings[0], x: 0.001, d: 0.001 }, ...rings, { ...rings[rings.length - 1], x: 0.001, d: 0.001 }];
  const bulge = (v, boxy) => Math.sign(v) * Math.abs(v) ** boxy;
  for (const { y, x, d = x, z = 0, dx = 0, boxy = 1 } of all)
    for (let j = 0; j < sides; j++) at.push(dx + bulge(Math.cos((j / sides) * TAU), boxy) * x, y, z + bulge(Math.sin((j / sides) * TAU), boxy) * d);
  for (let i = 0; i < all.length - 1; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j,
        b = i * sides + ((j + 1) % sides);
      index.push(a, a + sides, b, b, a + sides, b + sides);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
const ball = (x, y, z, a, b = a, c = a, w = 8, h = 6) => new THREE.SphereGeometry(1, w, h).scale(a, b, c).translate(x, y, z);
function join(...parts) {
  const at = [],
    normal = [],
    index = [];
  let base = 0;
  for (const g of parts) {
    at.push(...g.attributes.position.array);
    normal.push(...g.attributes.normal.array);
    for (const i of g.index.array) index.push(i + base);
    base += g.attributes.position.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setIndex(index);
  return g;
}
const both = (make) => [make(1), make(-1)];
const cap = (r, from, tilt, x = 1) => {
  const g = new THREE.SphereGeometry(r, 12, 6, 0, TAU, 0, Math.PI * from).scale(x, 1, 1);
  return g.rotateX(tilt);
};

const PANELS = 8,
  DOME = 0.84,
  GRIP = 1.24;
function canopy() {
  const at = [],
    color = [],
    rows = 5;
  const point = (turn, t) => {
    const slack = Math.abs(Math.sin((turn * PANELS) / 2)),
      r = DOME * Math.sin(t * 1.42) * (1 - 0.09 * slack * t);
    return [Math.cos(turn) * r, GRIP + 0.4 * Math.cos(t * 1.42) + 0.075 * slack * t * t, Math.sin(turn) * r];
  };
  for (let j = 0; j < PANELS * 2; j++)
    for (let i = 0; i < rows; i++) {
      const [a, b] = [j, j + 1].map((n) => (n / (PANELS * 2)) * TAU),
        [t, u] = [i / rows, (i + 1) / rows];
      const quad = [point(a, t), point(b, t), point(b, u), point(a, u)];
      const lit = j >> 1 & 1 ? 1 : 0.8;
      for (const k of [0, 1, 2, 0, 2, 3]) {
        at.push(...quad[k]);
        color.push(lit, lit, lit);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  g.computeVertexNormals();
  return g;
}

const cone = (r, h, sides, y, z = 0, tilt = 0) => new THREE.ConeGeometry(r, h, sides).rotateX(tilt).translate(0, y, z);
const round = (...rings) => shape(rings.map(([y, x, d = x, z = 0]) => ({ y, x, d, z })), 18);
const fold = (g, k) => {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + k * Math.max(0, Math.hypot(p.getX(i), p.getZ(i)) - 0.32) * (1.15 - Math.abs(Math.atan2(p.getX(i), p.getZ(i))) / Math.PI));
  g.computeVertexNormals();
  return g;
};
const FESTIVE = ["#ef5f7e", "#ffc93c", "#3fb3c9", "#8f6cc9", "#7cc04b", "#ff8f4a"];
export const HATS = {
  navidad: {
    hat: join(round([0.14, 0.345], [0.3, 0.3], [0.46, 0.2, 0.2, -0.05], [0.58, 0.1, 0.1, -0.13], [0.62, 0.05, 0.05, -0.2])),
    trim: join(round([0.09, 0.35], [0.12, 0.385], [0.19, 0.38], [0.22, 0.33]), ball(0, 0.62, -0.25, 0.095)),
    tones: () => ["#c8302c", "#f7f3ea"],
  },
  piratas: {
    hat: join(fold(round([0.12, 0.5, 0.5], [0.15, 0.52, 0.52], [0.18, 0.34], [0.34, 0.31], [0.43, 0.2]), 1.25)),
    trim: join(ball(0, 0.33, 0.345, 0.085, 0.08, 0.04), ball(0, 0.255, 0.36, 0.05, 0.035, 0.03), ...both((s) => ball(s * 0.11, 0.26, 0.345, 0.05, 0.025, 0.03))),
    tones: () => ["#2b2932", "#f8f1dd"],
  },
  dinos: {
    hat: join(cap(0.375, 0.5, -0.42), ball(0, 0.27, 0.2, 0.2, 0.09, 0.14), ...both((s) => ball(s * 0.15, 0.36, 0.12, 0.085))),
    trim: join(...[[0.42, 0.06, 0.1], [0.42, -0.1, -0.25], [0.33, -0.26, -0.75], [0.17, -0.36, -1.2], [-0.02, -0.38, -1.6]].map(([y, z, tilt]) => cone(0.085, 0.2, 5, y, z, tilt))),
    tones: (i) => (i % 2 ? ["#5f9a4a", "#ffb03c"] : ["#e88a3c", "#5f9a4a"]),
  },
  brujas: {
    hat: join(round([0.13, 0.56], [0.16, 0.56], [0.175, 0.32], [0.36, 0.22], [0.56, 0.13, 0.13, -0.05], [0.7, 0.06, 0.06, -0.14], [0.74, 0.03, 0.03, -0.22])),
    trim: join(round([0.17, 0.335], [0.265, 0.295])),
    tones: (i) => ["#33283f", i % 2 ? "#e8782a" : "#8f6cc9"],
  },
  cumple: {
    hat: join(cone(0.22, 0.52, 14, 0.54)),
    trim: join(ball(0, 0.82, 0, 0.085), round([0.27, 0.235], [0.31, 0.24], [0.34, 0.205])),
    tones: (i) => [FESTIVE[i % 6], FESTIVE[(i + 2) % 6]],
  },
  espacio: {
    loose: true,
    hat: join(new THREE.TorusGeometry(0.345, 0.028, 6, 18, Math.PI).translate(0, 0.03, 0), ...both((s) => new THREE.CylinderGeometry(0.014, 0.014, 0.3, 5).rotateZ(-s * 0.3).translate(s * 0.2, 0.46, 0))),
    trim: join(...both((s) => ball(s * 0.25, 0.63, 0, 0.085))),
    tones: (i) => ["#c5ccd8", ["#7be04f", "#ff7ab0", "#ffd84f"][i % 3]],
  },
};
const strap = (s) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.15, -0.19, 0.02], [0.3, -0.2, 0.17], [0.322, -0.17, 0.31], [0.285, -0.1, 0.45], [0.23, 0.02, 0.53], [0.205, 0.17, 0.54], [0.2, 0.31, 0.5], [0.195, 0.42, 0.36], [0.185, 0.36, 0.17], [0.15, 0.2, 0.02]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z))), 14, 0.03, 4);
const EYES = both((s) => ball(s * 0.112, 0.03, 0.281, 0.034, 0.046, 0.022, 8, 6));
export const FACE = {
  eyes: join(...EYES, ...both((s) => ball(s * 0.115, 0.118, 0.277, 0.052, 0.013, 0.02, 7, 5))),
  smile: new THREE.TorusGeometry(0.075, 0.013, 5, 9, Math.PI * 0.72).rotateZ(Math.PI * 1.14).translate(0, -0.075, 0.262),
};
export const HIP = 1.05;
const THIGH = 0.5,
  SHIN = 0.47,
  UPPER = 0.4;
const SKULL = [
  { y: -0.264, x: 0.15, d: 0.15, z: 0.05 }, { y: -0.232, x: 0.2, d: 0.2, z: 0.055 }, { y: -0.16, x: 0.243, d: 0.24, z: 0.038 }, { y: -0.06, x: 0.278, d: 0.278, z: 0.016 },
  { y: 0.06, x: 0.299, d: 0.297, z: 0.003 }, { y: 0.18, x: 0.268, d: 0.268 }, { y: 0.28, x: 0.17, d: 0.17 }, { y: 0.33, x: 0.06, d: 0.06 },
];
export function closeUpHead() {
  const outline = new THREE.CatmullRomCurve3([{ y: -0.29, x: 0.05, z: 0.045 }, ...SKULL].map(({ x, y, z = 0 }) => new THREE.Vector3(x, y, z)));
  const rings = outline.getPoints(32).map(({ x, y, z }) => ({ x, y, z: z * 0.4, d: x }));
  return join(shape(rings, 40), ball(0, -0.035, 0.302, 0.04, 0.043, 0.05, 20, 14), ...both((s) => ball(s * 0.292, -0.02, -0.01, 0.045, 0.075, 0.055, 16, 12)));
}
export const FORMS = {
  torso: shape([
    { y: -0.55, x: 0.27, d: 0.215 }, { y: -0.4, x: 0.305, d: 0.24 }, { y: -0.16, x: 0.285, d: 0.225, z: 0.01 }, { y: 0.12, x: 0.325, d: 0.235, z: 0.01 },
    { y: 0.3, x: 0.338, d: 0.215 }, { y: 0.39, x: 0.31, d: 0.18 }, { y: 0.45, x: 0.22, d: 0.145 }, { y: 0.49, x: 0.12, d: 0.11 },
  ], 14),
  skirt: shape([{ y: -0.52, x: 0.45, d: 0.4 }, { y: -0.49, x: 0.455, d: 0.405 }, { y: -0.2, x: 0.345, d: 0.29 }, { y: 0.02, x: 0.292, d: 0.232 }], 16),
  thigh: shape([{ y: -THIGH - 0.03, x: 0.098 }, { y: -0.3, x: 0.12, d: 0.125 }, { y: -0.08, x: 0.145, d: 0.155 }, { y: 0.06, x: 0.12, d: 0.13 }], 9),
  shin: shape([{ y: -SHIN + 0.02, x: 0.075 }, { y: -0.3, x: 0.088, z: -0.01 }, { y: -0.14, x: 0.106, d: 0.112, z: -0.012 }, { y: 0.03, x: 0.098 }], 9),
  upper: shape([{ y: -UPPER - 0.02, x: 0.07 }, { y: -UPPER - 0.015, x: 0.09 }, { y: -UPPER + 0.03, x: 0.092 }, { y: -0.18, x: 0.094 }, { y: -0.02, x: 0.108 }, { y: 0.055, x: 0.088 }, { y: 0.09, x: 0.045 }], 9),
  fore: shape([{ y: -0.36, x: 0.056 }, { y: -0.18, x: 0.07 }, { y: 0.03, x: 0.066 }], 8),
  hand: join(ball(0, -0.43, 0.01, 0.062, 0.088, 0.08, 8, 6), ball(0, -0.4, 0.085, 0.032, 0.055, 0.03, 6, 5)),
  shoe: join(ball(0, -0.03, 0.055, 0.105, 0.085, 0.2), ball(0, 0.0, -0.05, 0.095, 0.1, 0.11)),
  head: join(
    shape([{ y: -0.46, x: 0.125 }, { y: -0.272, x: 0.112, z: 0.008 }, ...SKULL], 14),
    ball(0, -0.035, 0.302, 0.04, 0.043, 0.05, 7, 6), ...both((s) => ball(s * 0.292, -0.02, -0.01, 0.045, 0.075, 0.055, 7, 6)),
  ),
  eyes: join(...EYES),
  arc: new THREE.TorusGeometry(0.075, 0.013, 4, 8, Math.PI * 0.72).rotateZ(Math.PI * 1.14),
  short: join(cap(0.335, 0.47, -0.36), ball(-0.05, 0.215, 0.215, 0.18, 0.09, 0.1), ball(0.13, 0.225, 0.19, 0.12, 0.08, 0.1)),
  long: join(
    cap(0.34, 0.5, -0.42), ball(0, -0.12, -0.17, 0.3, 0.38, 0.19, 12, 9), ...both((s) => ball(s * 0.255, -0.1, -0.03, 0.09, 0.28, 0.13)),
    ball(-0.12, 0.21, 0.2, 0.16, 0.085, 0.1), ball(0.13, 0.215, 0.195, 0.14, 0.08, 0.1),
  ),
  bun: join(cap(0.335, 0.5, -0.5), ball(0, 0.27, -0.22, 0.14), ball(0, 0.235, 0.18, 0.2, 0.075, 0.1)),
  tuck: join(cap(0.322, 0.46, -0.95), ball(0, -0.14, -0.13, 0.27, 0.2, 0.17, 12, 8)),
  sunhat: join(shape([{ y: 0.12, x: 0.5, d: 0.52 }, { y: 0.145, x: 0.5, d: 0.52 }, { y: 0.17, x: 0.34 }, { y: 0.33, x: 0.29 }, { y: 0.4, x: 0.2 }], 18)),
  visor: join(cap(0.345, 0.42, -0.1), shape([{ y: 0.12, x: 0.22, d: 0.2, z: 0.31 }, { y: 0.15, x: 0.21, d: 0.19, z: 0.3 }], 12)),
  pack: join(
    shape([{ y: -0.27, x: 0.18, d: 0.09 }, { y: -0.24, x: 0.225, d: 0.13 }, { y: 0.02, x: 0.232, d: 0.14 }, { y: 0.19, x: 0.215, d: 0.125 }, { y: 0.27, x: 0.15, d: 0.08 }].map((ring) => ({ ...ring, z: -0.02, boxy: 0.5 })), 12),
    shape([{ y: -0.2, x: 0.13, d: 0.04 }, { y: -0.18, x: 0.155, d: 0.055 }, { y: -0.04, x: 0.155, d: 0.055 }, { y: -0.015, x: 0.13, d: 0.03 }].map((ring) => ({ ...ring, z: -0.16, boxy: 0.5 })), 8),
    ...both(strap),
  ),
  phone: new THREE.BoxGeometry(0.27, 0.15, 0.03),
  hat: HATS.navidad.hat,
  trim: HATS.navidad.trim,
  canopy: canopy(),
  shaft: join(shape([{ y: -0.16, x: 0.024 }, { y: GRIP + 0.52, x: 0.02 }], 6), ball(0, -0.17, 0.0, 0.045, 0.06, 0.045, 7, 5)),
};

const SHIRTS = ["#d96c4a", "#4f86a8", "#e3b347", "#6aa35a", "#efe8da", "#b8608f", "#5b5a9a", "#e89a5c", "#3f8f86", "#c94f5f"],
  PANTS = ["#33435c", "#4a3d33", "#6b6f78", "#2f3a2f", "#7a5a3a", "#3b3b46"],
  SKINS = ["#f1c8a5", "#d9a27a", "#a86b45", "#6e4429", "#f6d9bf", "#c58c62"],
  HAIRS = ["#2b1d14", "#5a3a1e", "#a8742e", "#e1c27a", "#1a1a1a", "#8a3a1e", "#d8d2c8"],
  UMBRELLAS = ["#d8433b", "#f0b429", "#2f7fb8", "#f3ede0", "#3f9a5b", "#8a5bb0", "#ef7f4d", "#33435c"],
  GREY = "#d8d2c8",
  PACKS = ["#d38235", "#298583", "#8d4435"];

export const twins = (i, j) => {
  const [a, b] = [looks(i), looks(j)];
  return a.shirt === b.shirt || (a.hair === b.hair && a.style === b.style);
};
const looks = (i) => {
  const style = ["short", "long", "short", "bun", "long"][i % 5];
  return {
    shirt: SHIRTS[(i * 3) % SHIRTS.length], pants: PANTS[(i * 5) % PANTS.length], skin: SKINS[(i * 7) % SKINS.length], hair: HAIRS[(i * 11) % HAIRS.length],
    style, skirt: style !== "short" && i % 2 === 0, shorts: i % 4 === 1, sleeves: i % 3 === 0,
    hat: i % 7 === 2 ? "sunhat" : i % 6 === 4 ? "visor" : null, tint: SHIRTS[(i * 3 + 4) % SHIRTS.length], pack: PACKS[i % 3], shoe: i % 2 ? "#402e2a" : "#ecdec5",
  };
};

const FACES = [
  { eyes: [1, 1, 0], brow: [0.62, 0.42, 0.122, 0.04], mouth: [1, 0.85] },
  { eyes: [0.92, 1.28, 0.004], brow: [0.52, 0.6, 0.142, -0.06], mouth: [0.62, 0.8] },
  { eyes: [1.1, 0.74, 0.004], brow: [0.78, 0.3, 0.106, -0.1], mouth: [1.32, 0.72] },
  { eyes: [1.02, 1.08, 0], brow: [0.6, 0.72, 0.128, 0.2], mouth: [0.98, 1.22] },
];
const KID = { size: 0.69, leg: 0.84, head: 1.2 };
const matrix = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
const faceFit = (i, kid) => {
  const { eyes, brow, mouth } = FACES[(i + (i >> 2)) % FACES.length],
    grow = kid ? KID.head : 1,
    wide = [1, 0.95, 1.05, 0.98, 1.03][(i * 2) % 5];
  const head = matrix(0, -0.3 * (1 - grow), 0, 0, 0, 0, grow * wide, grow, grow),
    on = (m) => new THREE.Matrix4().multiplyMatrices(head, m);
  const fit = Object.fromEntries(["head", ...STYLES, "sunhat", "visor", "hat", "trim"].map((name) => [name, head]));
  fit.eyes = on(matrix(0, 0.03 * (1 - eyes[1]) + eyes[2], 0, 0, 0, 0, eyes[0], eyes[1], 1));
  fit.mouth = on(matrix(0, -0.084, 0.294, 0.2, 0, 0, ...mouth, 1));
  for (const s of [-1, 1]) fit["brow" + s] = on(matrix(s * 0.115, brow[2] - 0.05 * brow[1], 0.27, -0.12, s * 0.38, Math.PI - s * brow[3], brow[0], brow[1], 1));
  if (kid) fit.thigh = fit.shin = matrix(0, 0, 0, 0, 0, 0, 1, KID.leg, 1);
  return fit;
};
const darker = (hex, k) => new THREE.Color(hex).multiplyScalar(k);
const STYLES = ["short", "long", "bun", "tuck"];
const euler = new THREE.Euler();
const at = (m, x, y, z, rx = 0, ry = 0, rz = 0) => m.makeRotationFromEuler(euler.set(rx, ry, rz)).setPosition(x, y, z);
const down = (x, y, z, len, rx, rz = 0) => {
  const c = Math.cos(rx) * len;
  return [x + Math.sin(rz) * c, y - Math.cos(rz) * c, z - Math.sin(rx) * len];
};

export function stance(p, swing = 1) {
  const leg = (q) => {
    const hip = 0.44 * Math.sin(q) * swing,
      knee = (0.08 + 0.95 * Math.max(0, -Math.cos(q)) ** 1.4) * swing;
    return { hip: hip - knee * 0.32, knee, foot: hip * 0.35 + knee * 0.35 };
  };
  const legs = [leg(p), leg(p + Math.PI)];
  const reach = Math.max(...legs.map((l) => THIGH * Math.cos(l.hip) + SHIN * Math.cos(l.hip + l.knee)));
  return { legs, drop: THIGH + SHIN - reach, arm: 0.5 * Math.sin(p) * swing, turn: 0.09 * Math.sin(p) * swing, lean: 0.045 * swing };
}

const SMOOTH = 0.12;
const ARMS = {
  look: () => [[0.05, 0.3, 0.13], [0.05, 0.3, 0.13], [-0.02, 0]],
  point: (t) => [[0.05, 0.3, 0.13], [-1.38 + 0.05 * Math.sin(t * 5), 0.08, 0.06], [-0.04, 0.1]],
  photo: () => [[-1.12, 1.15, -0.16], [-1.12, 1.15, -0.16], [-0.02, 0]],
  wave: (t) => [[0.05, 0.3, 0.13], [-2.5, 0.35, 0.42 + 0.3 * Math.sin(t * 9)], [-0.05, 0]],
  chat: (t) => [[-0.35 + 0.14 * Math.sin(t * 3.1), 0.95, 0.16], [-0.3 + 0.16 * Math.sin(t * 2.3 + 1), 1.0, 0.16], [0.03 * Math.sin(t * 3), 0.55]],
  hop: (t) => [[-2.3 + 0.3 * Math.sin(t * 11), 0.3, 0.3], [-2.3 - 0.3 * Math.sin(t * 11), 0.3, 0.3], [-0.12, 0]],
};

export const STRIDE = TAU / (4 * (THIGH + SHIN) * Math.sin(0.42));

export function createPeople(scene, count) {
  const meshes = {};
  const pairs = new Set(["thigh", "shin", "shoe", "upper", "fore", "hand"]),
    flat = new Set(["eyes", "arc", "phone", "hand", "trim", "fore", "shoe", "shaft"]);
  for (const [name, g] of Object.entries(FORMS)) {
    const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: name === "eyes" ? 0.3 : 0.86, vertexColors: name === "canopy", side: name === "canopy" ? THREE.DoubleSide : THREE.FrontSide }), count * (name === "arc" ? 3 : pairs.has(name) ? 2 : 1));
    m.castShadow = !flat.has(name);
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(m);
    meshes[name] = m;
  }
  const people = Array.from({ length: count }, (_, i) => ({ ...looks(i), phase: i * 1.7, cover: 0, x: null, z: 0 }));
  people.forEach((p, i) => {
    p.tone = {};
    const set = (name, hex) => (p.tone[name] = new THREE.Color(hex));
    for (const n of ["torso", "upper"]) set(n, p.shirt);
    set("skirt", p.skirt ? p.shirt : p.pants);
    set("fore", p.sleeves ? p.shirt : p.skin);
    set("thigh", p.skirt ? p.skin : p.pants);
    set("shin", p.skirt || p.shorts ? p.skin : p.pants);
    for (const n of ["head", "hand"]) set(n, p.skin);
    for (const n of STYLES) set(n, p.hair);
    set("sunhat", "#e8cf94");
    set("visor", p.tint);
    set("pack", p.pack);
    set("shoe", p.shoe);
    set("eyes", "#2a1a18");
    set("mouth", ["#a86b45", "#6e4429"].includes(p.skin) ? "#6b2a26" : "#9c4a3c");
    set("phone", "#23262f");
    p.tone["brow-1"] = p.tone.brow1 = darker(p.hair, 0.72);
    const young = p.hair === GREY ? new THREE.Color(HAIRS[i % 2]) : p.tone.short;
    p.tones = [p.tone, { ...p.tone, "brow-1": young, brow1: young, ...Object.fromEntries(STYLES.map((name) => [name, young])) }];
    p.fits = [faceFit(i, false), faceFit(i, true)];
    p.fit = p.fits[0];
    set("canopy", UMBRELLAS[(i * 5 + 2) % UMBRELLAS.length]);
    set("shaft", "#4a3a34");
  });
  const coverOf = (i) => {
    const t = Math.max(0, people[i].cover);
    return t * t * (3 - 2 * t);
  };
  let festive = "";
  const dressUp = (pack) => {
    festive = pack;
    if (!pack) return;
    const { hat, trim, tones } = HATS[pack];
    meshes.hat.geometry = hat;
    meshes.trim.geometry = trim;
    people.forEach((p, i) => {
      const [first, second] = tones(i).map((tone) => new THREE.Color(tone));
      for (const tone of p.tones) Object.assign(tone, { hat: first, trim: second });
    });
  };
  const base = new THREE.Matrix4(),
    local = new THREE.Matrix4(),
    world = new THREE.Matrix4(),
    turn = new THREE.Quaternion(),
    up = new THREE.Vector3(0, 1, 0),
    spot = new THREE.Vector3(),
    size = new THREE.Vector3();
  const used = {};
  const put = (name, p, ...where) => part(name, name, p, ...where);
  const part = (name, piece, p, ...where) => {
    const n = used[name] || 0;
    used[name] = n + 1;
    world.multiplyMatrices(base, at(local, ...where));
    if (p.fit[piece]) world.multiply(p.fit[piece]);
    meshes[name].setMatrixAt(n, world);
    meshes[name].setColorAt(n, p.tone[piece]);
  };
  const place = (x, y, z, r, k) => base.compose(spot.set(x, y, z), turn.setFromAxisAngle(up, r), size.set(k, k, k));
  const upper = (p, i, y, z, lean, twist, nod) => {
    put("torso", p, 0, y + 0.5, z, lean, twist);
    const [, , hz] = down(0, 0, 0, -1.28, lean),
      hy = y + 1.28;
    put("head", p, 0, hy, z - hz, nod[0], nod[1], nod[2]);
    put("eyes", p, 0, hy, z - hz, nod[0], nod[1], nod[2]);
    for (const n of ["mouth", "brow-1", "brow1"]) part("arc", n, p, 0, hy, z - hz, nod[0], nod[1], nod[2]);
    const cut = (festive ? !HATS[festive].loose : p.hat) ? "tuck" : p.style;
    for (const n of STYLES) if (n === cut) put(n, p, 0, hy + 0.03, z - hz, nod[0], nod[1], nod[2]);
    for (const n of ["sunhat", "visor"]) if (!festive && n === p.hat) put(n, p, 0, hy + 0.03, z - hz, nod[0], nod[1], nod[2]);
    if (festive) for (const n of ["hat", "trim"]) put(n, p, 0, hy, z - hz, nod[0], nod[1], nod[2]);
    if (i % 3 !== 1) put("pack", p, 0, y + 0.55, z - 0.31, lean, twist);
  };
  const limb = (p, side, y, z, swing, bend, out) => {
    const from = [side * 0.335, y + 0.86, z];
    put("upper", p, ...from, swing, 0, side * out);
    const elbow = down(...from, UPPER, swing, side * out);
    put("fore", p, ...elbow, swing - bend, 0, side * out * 0.2);
    put("hand", p, ...elbow, swing - bend, 0, side * out * 0.2);
    return down(...elbow, 0.47, swing - bend, side * out * 0.2);
  };
  const umbrella = (p, i, y, z, open) => {
    const shoulder = [0.335, y + 0.86, z],
      hold = -0.1 * open,
      elbow = down(...shoulder, UPPER, hold, 0.1),
      hand = down(...elbow, 0.43, hold - 2.2, 0.02);
    const tilt = [-0.2 + 0.03 * Math.sin(p.phase * 0.5 + i), 0, 0.17];
    put("shaft", p, ...hand, ...tilt);
    const n = used.canopy || 0;
    used.canopy = n + 1;
    const spread = 0.12 + 0.88 * open;
    meshes.canopy.setMatrixAt(n, world.multiplyMatrices(base, at(local, ...hand, ...tilt)).scale(size.set(spread, 1, spread)));
    meshes.canopy.setColorAt(n, p.tone.canopy);
  };
  return {
    meshes,
    festive: dressUp,
    rain(on, dt, has = () => true) {
      people.forEach((p, i) => {
        const late = -((i * 0.37) % 1) * 0.9;
        if (on && has(i)) p.cover = Math.min(1, (p.cover ?? late) + dt * 1.2);
        else p.cover = p.cover > 0 ? p.cover - dt * 1.2 : late;
      });
    },
    hide(i) {
      people[i].x = null;
    },
    walk(i, x, z, r, kid, act = null, dt = 0) {
      const p = people[i],
        k = kid ? KID.size : 1,
        leg = kid ? KID.leg : 1;
      p.fit = p.fits[kid ? 1 : 0];
      p.tone = p.tones[kid ? 1 : 0];
      const far = p.x === null ? 0 : Math.hypot(x - p.x, z - p.z);
      p.x = x;
      p.z = z;
      p.pace = (p.pace ?? 1) + ((far > 0.0005 ? 1 : 0) - (p.pace ?? 1)) * 0.15;
      if (far < 1) p.phase += (far / k / leg) * STRIDE;
      const s = stance(p.phase, p.pace);
      p.time = (p.time ?? i) + dt;
      const rest = 1 - p.pace;
      const [left, right, nod] = (ARMS[act] ?? ARMS.look)(p.time);
      const want = [...left, ...right, ...nod, act === "hop" ? 1 : 0];
      p.hold = p.hold ? p.hold.map((v, n) => v + (want[n] - v) * (dt ? SMOOTH : 0)) : want;
      const h = p.hold;
      const breath = 0.012 * Math.sin(p.time * 2.2) * rest;
      place(x, 0.055 + h[8] * rest * 0.16 * Math.abs(Math.sin(p.time * 7)), z, r, k);
      const y = HIP - (THIGH + SHIN) * (1 - leg) - s.drop * leg;
      s.legs.forEach((l, n) => {
        const side = n ? 1 : -1,
          hip = [side * 0.135, y, 0];
        put("thigh", p, ...hip, l.hip);
        const knee = down(...hip, THIGH * leg, l.hip);
        put("shin", p, ...knee, l.hip + l.knee);
        put("shoe", p, ...down(...knee, SHIN * leg, l.hip + l.knee), l.foot);
      });
      if (p.skirt) put("skirt", p, 0, y, 0, s.turn * 0.5, s.turn);
      const look = Math.sin(p.phase * 0.21 + i) * 0.35;
      upper(p, i, y, 0, s.lean + breath, -s.turn, [0.02 + h[6] * rest, look * p.pace + (h[7] + 0.22 * Math.sin(p.time * 0.8 + i * 2)) * rest, Math.sin(p.phase) * 0.02]);
      const mix = (a, b) => a * p.pace + b * rest;
      const handL = limb(p, -1, y, 0.02, mix(-s.arm, h[0]), mix(0.28 + Math.max(0, s.arm) * 0.7, h[1]), mix(0.13, h[2]));
      const open = coverOf(i),
        lift = Math.min(1, open * 3),
        raise = (a, b) => a + (b - a) * lift;
      const handR = limb(p, 1, y, 0.02, raise(mix(s.arm, h[3]), -0.1), raise(mix(0.28 + Math.max(0, -s.arm) * 0.7, h[4]), 2.2), raise(mix(0.13, h[5]), 0.1));
      if (open > 0.02) umbrella(p, i, y, 0.02, open);
      else if (act === "photo" && rest > 0.9 && h[0] < -0.95) put("phone", p, (handL[0] + handR[0]) / 2, (handL[1] + handR[1]) / 2 + 0.05, (handL[2] + handR[2]) / 2 + 0.04, -0.06, 0, 0);
    },
    sit(i, x, z, r, kid) {
      const p = people[i],
        k = kid ? KID.size : 1,
        leg = kid ? KID.leg : 1;
      p.fit = p.fits[kid ? 1 : 0];
      p.tone = p.tones[kid ? 1 : 0];
      p.x = null;
      p.phase += 0.012;
      place(x, 0.75 - 0.74 * k, z, r, k);
      const y = 0.84,
        open = coverOf(i);
      for (const side of [-1, 1]) {
        const hip = [side * 0.135, y, 0.02],
          swing = kid ? 0.18 * Math.sin(p.phase * 5 + side) : 0;
        put("thigh", p, ...hip, -1.42);
        const knee = down(...hip, THIGH * leg, -1.42);
        put("shin", p, ...knee, -0.08 + swing);
        put("shoe", p, ...down(...knee, SHIN * leg, -0.08 + swing), swing);
        if (side > 0 && open > 0.02) limb(p, side, y, 0, -0.1, 2.2, 0.1);
        else limb(p, side, y, 0, -0.42, 0.75, 0.12);
      }
      if (open > 0.02) umbrella(p, i, y, 0, open);
      if (p.skirt) put("skirt", p, 0, y + 0.03, 0.0, -1.22);
      upper(p, i, y, 0, -0.05, 0, [0.05, 0.5 * Math.sin(p.phase * 0.7 + i), 0]);
    },
    flush() {
      for (const [name, m] of Object.entries(meshes)) {
        m.count = used[name] || 0;
        m.visible = m.count > 0;
        used[name] = 0;
        if (!m.visible) continue;
        m.instanceMatrix.needsUpdate = true;
        m.instanceColor.needsUpdate = true;
      }
    },
  };
}

const ROLE = {
  keeper: { shirt: "#2f7d3a", trim: "#25632e", pants: "#6b5a3c", bag: "#e3b347" },
  cleaner: { shirt: "#3a6ea5", trim: "#2c5680", pants: "#33435c", bag: "#8a949c" },
  vet: { shirt: "#f3f5f2", trim: "#d8543f", pants: "#4b7f87", bag: "#d8543f" },
};
let hires = 0;
export function createCrew(role) {
  const look = ROLE[role] || ROLE.keeper,
    n = hires++,
    skin = SKINS[(n * 5 + 1) % SKINS.length],
    hair = HAIRS[(n * 3) % HAIRS.length];
  const paint = (hex, roughness = 0.86) => new THREE.MeshStandardMaterial({ color: hex, roughness });
  const cloth = paint(look.shirt),
    legs = paint(look.pants),
    flesh = paint(skin),
    trim = paint(look.trim),
    boot = paint("#3a2a22", 0.6);
  const root = new THREE.Group(),
    body = new THREE.Group();
  root.add(body);
  const add = (form, mat, parent, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(form, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  const joint = (parent, x, y, z) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  add(FORMS.torso, cloth, body, 0, 0.5, 0).scale.set(1.14, 1, 1.06);
  const head = joint(body, 0, 1.28, 0);
  add(FORMS.head, flesh, head);
  add(FACE.eyes, paint("#2a1a18", 0.3), head);
  add(FACE.smile, paint("#9c4a3c"), head, 0, -0.012, 0.024);
  add(FORMS[role !== "vet" ? "tuck" : n % 2 ? "long" : "short"], paint(hair), head, 0, 0.02, 0);
  if (role !== "vet") add(FORMS.visor, trim, head, 0, 0.05, 0).scale.setScalar(1.03);
  add(shape([{ y: 0, x: 0.333, d: 0.25 }, { y: 0.075, x: 0.344, d: 0.258 }], 14), boot, body, 0, -0.02, 0);
  if (role === "vet") {
    add(FORMS.skirt, cloth, body, 0, 0.02, 0).scale.set(0.86, 0.8, 0.86);
    add(new THREE.TorusGeometry(0.13, 0.016, 5, 14).rotateX(1.25), boot, body, 0, 0.86, 0.09);
  }
  const limbs = [-1, 1].map((side) => {
    const hip = joint(body, side * 0.135, 0, 0),
      knee = joint(hip, 0, -THIGH, 0),
      foot = joint(knee, 0, -SHIN, 0);
    add(FORMS.thigh, legs, hip);
    add(FORMS.shin, role === "vet" ? legs : boot, knee).scale.set(1.12, 1, 1.12);
    add(FORMS.shoe, boot, foot);
    const arm = joint(body, side * 0.375, 0.86, 0.02),
      elbow = joint(arm, 0, -UPPER, 0);
    arm.rotation.z = side * 0.13;
    add(FORMS.upper, cloth, arm);
    add(FORMS.fore, role === "vet" ? cloth : flesh, elbow);
    add(FORMS.hand, flesh, elbow);
    return { hip, knee, foot, arm, elbow };
  });
  const grip = joint(limbs[1].elbow, 0, -0.5, 0.02),
    bag = paint(look.bag, 0.55);
  if (role === "vet") {
    add(new THREE.BoxGeometry(0.16, 0.24, 0.36), bag, grip, 0, -0.14, 0);
    for (const w of [[0.17, 0.05, 0.15], [0.17, 0.15, 0.05]]) add(new THREE.BoxGeometry(...w), cloth, grip, 0.004, -0.14, 0);
  } else add(shape([{ y: -0.32, x: 0.125 }, { y: -0.05, x: 0.17 }, { y: -0.03, x: 0.18 }], 12), bag, grip);
  add(new THREE.TorusGeometry(0.12, 0.012, 5, 12, Math.PI).rotateY(role === "vet" ? Math.PI / 2 : 0), boot, grip, 0, -0.04, 0);
  root.scale.setScalar(1.08);
  root.userData.step = (dt, moved) => {
    const u = root.userData;
    u.pace = (u.pace || 0) + ((moved > 0.0005 ? 1 : 0) - (u.pace || 0)) * Math.min(1, dt * 9);
    if (moved < 1) u.phase = (u.phase || 0) + (moved / 1.08) * STRIDE;
    u.t = (u.t || 0) + dt;
    const s = stance(u.phase || 0, u.pace),
      busy = 1 - u.pace;
    body.position.y = HIP - s.drop;
    body.rotation.x = s.lean + busy * 0.12 * Math.max(0, Math.sin(u.t * 2.3));
    limbs.forEach((l, i) => {
      const leg = s.legs[i],
        swing = (i ? 1 : -1) * s.arm;
      l.hip.rotation.x = leg.hip - body.rotation.x;
      l.knee.rotation.x = leg.knee;
      l.foot.rotation.x = leg.foot - leg.hip - leg.knee;
      l.arm.rotation.x = i ? swing * 0.4 : swing - busy * (0.5 + 0.3 * Math.sin(u.t * 2.3));
      l.elbow.rotation.x = -0.25 - (i ? 0.1 : busy * 0.7);
    });
    grip.rotation.x = -(limbs[1].arm.rotation.x + limbs[1].elbow.rotation.x + body.rotation.x);
    head.rotation.set(0.03, 0.35 * Math.sin(u.t * 0.6), 0);
  };
  root.userData.step(0.01, 0);
  return root;
}
