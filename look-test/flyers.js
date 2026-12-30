import * as THREE from "three";
import { patch } from "./ground.js";
import { FLYERS } from "./content/flyers.js";

const TAU = Math.PI * 2;
const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));
const mix = (a, b, k) => a + (b - a) * k;
const ramp = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const rgb = (hex) => (Array.isArray(hex) ? hex : new THREE.Color(hex).toArray());

class Sheet {
  constructor() {
    Object.assign(this, { p: [], n: [], c: [], index: [] });
  }
  add(geometry, color, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], [rx, ry, rz] = [0, 0, 0]) {
    const spot = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
    const turn = new THREE.Matrix3().getNormalMatrix(spot);
    const { position, normal } = geometry.attributes;
    const from = this.p.length / 3;
    const v = new THREE.Vector3();
    const tint = typeof color === "function" ? null : rgb(color);
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i);
      this.c.push(...(tint || rgb(color(v.x, v.y, v.z))));
      v.applyMatrix4(spot);
      this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(normal, i).applyMatrix3(turn).normalize();
      this.n.push(v.x, v.y, v.z);
    }
    if (geometry.index) for (const i of geometry.index.array) this.index.push(i + from);
    else for (let i = 0; i < position.count; i++) this.index.push(i + from);
    return this;
  }
  oval(color, at, size, turn) {
    return this.add(Math.max(...size) < 0.13 ? bead : ball, color, at, size, turn);
  }
  box(color, at, size, turn) {
    return this.add(cube, color, at, size, turn);
  }
  rod(color, a, b, thick, thin = thick, sides = 6) {
    const [from, to] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
    const way = to.clone().sub(from);
    const turn = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize()));
    return this.add(new THREE.CylinderGeometry(thin, thick, way.length(), sides), color, from.add(to).multiplyScalar(0.5).toArray(), [1, 1, 1], [turn.x, turn.y, turn.z]);
  }
  skin(rows, sides, point, color, { smooth = true, from = 0, to = 1 } = {}) {
    const [p, tones, index] = [[], [], []];
    for (let i = 0; i <= rows; i++)
      for (let k = 0; k <= sides; k++) {
        const [u, w] = [i / rows, mix(from, to, k / sides)];
        p.push(...point(u, w));
        tones.push(...rgb(color(u, w)));
        if (i < rows && k < sides) {
          const a = i * (sides + 1) + k;
          index.push(a, a + 1, a + sides + 1, a + 1, a + sides + 2, a + sides + 1);
        }
      }
    let g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute("tones", new THREE.Float32BufferAttribute(tones, 3));
    g.setIndex(index);
    if (!smooth) g = g.toNonIndexed();
    g.computeVertexNormals();
    if (smooth && to - from === 1) {
      const n = g.attributes.normal;
      for (let i = 0; i <= rows; i++) {
        const [a, b] = [i * (sides + 1), i * (sides + 1) + sides];
        const v = new THREE.Vector3().fromBufferAttribute(n, a).add(new THREE.Vector3().fromBufferAttribute(n, b)).normalize();
        n.setXYZ(a, v.x, v.y, v.z);
        n.setXYZ(b, v.x, v.y, v.z);
      }
    }
    const start = this.c.length;
    this.add(g, "#ffffff");
    for (let i = 0; i < g.attributes.tones.array.length; i++) this.c[start + i] = g.attributes.tones.array[i];
    return this;
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    for (const [name, list] of [["position", this.p], ["normal", this.n], ["color", this.c]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
    g.setIndex(this.index);
    return g;
  }
}
const ball = new THREE.SphereGeometry(1, 14, 9);
const bead = new THREE.SphereGeometry(1, 8, 6);
const puffy = new THREE.SphereGeometry(1, 12, 8);
const cube = new THREE.BoxGeometry();
const shelf = new Map();
const shared = (key, draw) => {
  if (!shelf.has(key)) {
    const sheet = new Sheet();
    draw(sheet);
    shelf.set(key, sheet.geometry());
  }
  return shelf.get(key);
};
const slab = (points, thick, bevel = 0.02) => {
  const shape = new THREE.Shape();
  shape.moveTo(...points[0]);
  shape.splineThru(points.slice(1).map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 4 });
  return g.translate(0, 0, -thick / 2);
};

const paint = (options = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: THREE.DoubleSide, ...options });
function wavy(material, clock, { swing, side = "0.", bend, speed }) {
  return patch(material, "wavy" + [swing, side, bend, speed].join(), (shader) => {
    shader.uniforms.flown = clock;
    const wave = `float ride=position.x*${bend.toFixed(3)}+flown*${speed.toFixed(3)};float rise=${swing};float drift=${side};`;
    shader.vertexShader = "uniform float flown;\n" + shader.vertexShader
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\n${wave}objectNormal=normalize(objectNormal-vec3(${bend.toFixed(3)}*(cos(ride)*rise*objectNormal.y+cos(ride*.7+1.)*.7*drift*objectNormal.z),0.,0.));`)
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.y+=sin(ride)*rise;transformed.z+=sin(ride*.7+1.)*drift;");
  });
}
const cloth = (geometry, material, name = "") => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.raycast = () => {};
  mesh.frustumCulled = false;
  return mesh;
};

const BALLOON = ["#e4483b", "#fff2d2", "#f5b32e", "#fff2d2", "#2f9fa5", "#fff2d2"];
function balloon(m) {
  const gores = 12;
  const girth = (u) => (u < 0.62 ? 1.25 * Math.sqrt(Math.max(0, 1 - ((0.62 - u) / 0.62) ** 2.3)) : mix(1.25, 0.34, ((u - 0.62) / 0.38) ** 1.35));
  for (let g = 0; g < gores; g++)
    m.skin(22, 4, (u, w) => {
      const a = ((g + w) / gores) * TAU;
      const r = girth(u) * (0.965 + 0.045 * Math.sin(Math.PI * w));
      return [Math.cos(a) * r, 3.86 - u * 2.62, Math.sin(a) * r];
    }, () => BALLOON[g % 6]);
  for (const [low, high] of [[0.515, 0.585], [0.92, 1]])
    m.skin(3, 48, (u, w) => {
      const at = mix(low, high, u);
      const r = girth(at) * (0.978 + 0.045 * Math.abs(Math.sin(Math.PI * w * gores)));
      return [Math.cos(w * TAU) * r, 3.86 - at * 2.62, Math.sin(w * TAU) * r];
    }, () => "#a92f2c");
  m.oval("#f5b32e", [0, 3.86, 0], [0.16, 0.05, 0.16]);
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU;
    m.oval("#ffd76a", [Math.cos(a) * 1.25, 2.42, Math.sin(a) * 1.25], [0.06, 0.06, 0.06]);
  }
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    m.rod("#7a5433", [x * 0.2, 0.5, z * 0.2], [x * 0.235, 1.27, z * 0.235], 0.012);
    m.oval("#c9a873", [x * 0.3, 0.26, z * 0.12], [0.05, 0.08, 0.05]);
  }
  for (let i = 0; i < 5; i++) m.add(new THREE.CylinderGeometry(0.29 + i * 0.006, 0.283 + i * 0.006, 0.082, 18, 1, i > 0 && i < 4), i % 2 ? "#c58d4e" : "#a86f38", [0, 0.045 + i * 0.082, 0]);
  m.add(new THREE.TorusGeometry(0.31, 0.03, 6, 18), "#7a4b26", [0, 0.44, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  m.add(new THREE.CylinderGeometry(0.07, 0.09, 0.09, 10), "#59606b", [0, 1.02, 0]);
  for (const s of [-1, 1]) m.rod("#59606b", [s * 0.09, 1.02, 0], [s * 0.22, 1.02, 0], 0.012);
  m.oval("#8a5a35", [0, 0.44, 0], [0.13, 0.14, 0.12]);
  m.oval("#8a5a35", [0.02, 0.66, 0], [0.125, 0.115, 0.125]);
  m.oval("#d8a877", [0.125, 0.635, 0], [0.055, 0.046, 0.055]);
  m.oval("#2b1c17", [0.175, 0.65, 0], [0.018, 0.014, 0.02]);
  for (const s of [-1, 1]) {
    m.oval("#8a5a35", [0, 0.76, s * 0.09], [0.026, 0.042, 0.042]);
    m.oval("#2b1c17", [0.125, 0.69, s * 0.045], [0.013, 0.016, 0.013]);
  }
  m.rod("#8a5a35", [0.04, 0.5, -0.1], [0.2, 0.48, -0.2], 0.035, 0.032);
  m.rod("#e4483b", [0, 0.55, 0], [0, 0.575, 0], 0.12, 0.115, 12);
}
function globo() {
  const root = new THREE.Group();
  const clock = { value: 0 };
  const body = cloth(shared("globo", balloon), paint());
  const flame = cloth(shared("flame", (m) => m.add(new THREE.ConeGeometry(0.075, 0.34, 8), (x, y) => (y > 0 ? "#ff8a2a" : "#ffe27a"), [0, 0.17, 0])), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  const paw = cloth(shared("bearPaw", (m) => m.rod("#8a5a35", [0, 0, 0], [0.03, 0.2, 0.1], 0.036, 0.034).oval("#8a5a35", [0.03, 0.21, 0.105], [0.042, 0.045, 0.042])), paint());
  flame.position.y = 1.07;
  paw.position.set(0.02, 0.52, 0.1);
  root.add(body, flame, paw);
  return finished(root, clock, (t) => {
    const burn = ramp(0.55, 0.75, Math.sin(t * 0.7)) * 0.9 + 0.12;
    flame.scale.set(0.7 + burn * 0.5, burn * (1 + 0.16 * Math.sin(t * 31)), 0.7 + burn * 0.5);
    paw.rotation.x = 0.25 + 0.35 * Math.sin(t * 5) * ramp(-0.2, 0.3, Math.sin(t * 0.45));
  });
}

function airship(m) {
  const long = 2.3;
  const girth = (u) => 0.86 * Math.sin(Math.PI * clamp(u, 0.0001, 0.9999) ** 0.84) ** 0.62;
  for (let g = 0; g < 12; g++)
    m.skin(26, 3, (u, w) => {
      const a = ((g + w) / 12) * TAU;
      const r = girth(u) * (0.975 + 0.03 * Math.sin(Math.PI * w));
      return [long - u * 2 * long, 1.35 + Math.sin(a) * r, Math.cos(a) * r];
    }, () => (g % 6 === 0 || g % 6 === 5 ? "#2c8f9c" : "#fff0cf"));
  for (const [low, high] of [[0, 0.09], [0.91, 1]])
    m.skin(8, 36, (u, w) => {
      const at = mix(low, high, u);
      const r = girth(at) * 1.012 + 0.004;
      return [long - at * 2 * long, 1.35 + Math.sin(w * TAU) * r, Math.cos(w * TAU) * r];
    }, () => "#d8453a");
  for (let i = 1; i < 6; i++) {
    const u = i / 6;
    m.add(new THREE.TorusGeometry(girth(u) * 1.003, 0.014, 3, 40), "#d9b77c", [long - u * 2 * long, 1.35, 0], [1, 1, 1], [0, Math.PI / 2, 0]);
  }
  const fin = slab([[0, 0], [-0.32, 0.5], [-0.62, 0.62], [-0.86, 0.52], [-0.84, 0.05], [0, 0]], 0.03);
  for (let i = 0; i < 4; i++) m.add(fin, "#d8453a", [-1.32, 1.35 + Math.sin((i * TAU) / 4) * 0.42, Math.cos((i * TAU) / 4) * 0.42], [1, 1, 1], [Math.PI / 2 - (i * TAU) / 4, 0, 0]);
  m.add(new THREE.CapsuleGeometry(0.19, 0.95, 5, 14), "#a9683a", [0.1, 0.3, 0], [1, 1, 1], [0, 0, Math.PI / 2]);
  m.box("#fff0cf", [0.1, 0.33, 0], [1.02, 0.17, 0.375]);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) m.box("#4b7f95", [-0.3 + i * 0.2, 0.335, s * 0.187], [0.13, 0.11, 0.012]);
    for (const x of [-0.35, 0.55]) m.rod("#7a4b26", [x, 0.44, s * 0.12], [x, 0.62, s * 0.22], 0.016);
    m.rod("#7a4b26", [-0.2, 0.3, s * 0.18], [-0.2, 0.34, s * 0.5], 0.02);
    m.add(new THREE.CapsuleGeometry(0.075, 0.17, 4, 10), "#d8453a", [-0.2, 0.34, s * 0.52], [1, 1, 1], [0, 0, Math.PI / 2]);
    paw(m, s, "#d8453a");
  }
}
function paw(m, s, color) {
  const spot = (x, y, size) => {
    const r = 0.862 * 0.985;
    m.oval(color, [x, 1.35 + y, s * Math.sqrt(r * r - y * y) * (1 - 0.02 * x * x)], [size[0], size[1], 0.05], [-Math.asin(y / r) * s, 0, 0]);
  };
  spot(0.12, -0.12, [0.2, 0.15]);
  for (const [x, y] of [[-0.14, 0.06], [0.02, 0.19], [0.22, 0.19], [0.38, 0.06]]) spot(x, y, [0.075, 0.09]);
}
const blades = (key, reach, color) =>
  shared(key, (m) => {
    for (const s of [-1, 1]) m.add(new THREE.SphereGeometry(1, 10, 6), color, [0, s * reach * 0.52, 0], [0.018, reach * 0.52, reach * 0.13], [0, s * 0.35, 0]);
    m.oval("#f5b32e", [0.02, 0, 0], [reach * 0.18, reach * 0.14, reach * 0.14]);
  });
function dirigible() {
  const root = new THREE.Group();
  const clock = { value: 0 };
  const spins = [-1, 1].map((s) => {
    const one = cloth(blades("smallProp", 0.27, "#7a4b26"), paint());
    one.position.set(-0.4, 0.34, s * 0.52);
    one.rotation.y = Math.PI;
    return one;
  });
  root.add(cloth(shared("dirigible", airship), paint()), ...spins);
  return finished(root, clock, (t) => {
    spins.forEach((one, i) => (one.rotation.x = t * 9 * (i ? 1 : -1)));
  });
}

function biplane(m) {
  const red = "#d63d32", cream = "#fff0cf", dark = "#4a2c22";
  m.skin(22, 20, (u, w) => {
    const a = w * TAU;
    const r = u < 0.08 ? mix(0.2, 0.3, Math.sqrt(u / 0.08)) : mix(0.3, 0.07, ((u - 0.08) / 0.92) ** 1.5);
    return [0.95 - u * 2.15, 0.62 + Math.sin(a) * r * 1.06 + u * 0.1, Math.cos(a) * r];
  }, (u) => (u < 0.2 ? "#f5b32e" : u > 0.2 && u < 0.24 ? cream : red));
  m.add(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20), dark, [0.952, 0.62, 0], [1, 1, 1], [0, 0, Math.PI / 2]);
  for (let i = 0; i < 7; i++) m.oval("#8d8f97", [0.955, 0.62 + Math.sin((i * TAU) / 7) * 0.13, Math.cos((i * TAU) / 7) * 0.13], [0.03, 0.035, 0.035]);
  const wing = slab([[-0.26, -1.3], [0.2, -1.36], [0.28, -1.1], [0.28, 1.1], [0.2, 1.36], [-0.26, 1.3], [-0.3, 1], [-0.3, -1], [-0.26, -1.3]], 0.035, 0.025);
  m.add(wing, red, [0.42, 1.24, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  m.add(wing, red, [0.3, 0.46, 0], [0.94, 0.9, 1], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) {
    for (const [z, wide, tone] of [[1.06, 0.2, cream], [0.9, 0.05, "#f5b32e"]]) m.box(tone, [0.412, 1.24, s * z], [0.625, 0.105, wide]);
    m.box(cream, [0.292, 0.46, s * 0.95], [0.59, 0.105, 0.18]);
    m.add(new THREE.CylinderGeometry(0.17, 0.17, 0.01, 20), cream, [0.41, 1.288, s * 0.55]);
    m.add(new THREE.CylinderGeometry(0.1, 0.1, 0.014, 18), "#2c8f9c", [0.41, 1.289, s * 0.55]);
    for (const x of [-0.12, 0.16]) m.rod(dark, [0.32 + x, 0.48, s * 0.8], [0.42 + x, 1.22, s * 0.8], 0.018);
    for (const x of [-0.08, 0.16]) m.rod(dark, [0.4 + x, 0.86, s * 0.17], [0.42 + x, 1.22, s * 0.3], 0.015);
    m.rod(dark, [0.42, 0.42, s * 0.12], [0.5, 0.12, s * 0.34], 0.022);
    m.add(new THREE.CylinderGeometry(0.13, 0.13, 0.07, 14), "#33312f", [0.5, 0.13, s * 0.37], [1, 1, 1], [Math.PI / 2, 0, 0]);
    m.add(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 10), "#f5b32e", [0.5, 0.13, s * 0.37], [1, 1, 1], [Math.PI / 2, 0, 0]);
  }
  m.rod(dark, [0.5, 0.13, -0.34], [0.5, 0.13, 0.34], 0.016);
  m.add(slab([[0, 0], [-0.1, 0.28], [-0.26, 0.42], [-0.42, 0.34], [-0.42, 0], [0, 0]], 0.03), red, [-0.8, 0.74, 0]);
  m.add(slab([[-0.02, 0], [-0.12, 0.42], [-0.28, 0.5], [-0.38, 0.44], [-0.4, 0], [-0.38, -0.44], [-0.28, -0.5], [-0.12, -0.42], [-0.02, 0]], 0.03), red, [-0.8, 0.74, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  m.add(new THREE.TorusGeometry(0.15, 0.03, 6, 18), dark, [-0.12, 0.92, 0], [1.2, 1, 1], [Math.PI / 2, 0, 0]);
  m.oval("#5b3a26", [-0.13, 1.06, 0], [0.13, 0.13, 0.125]);
  m.oval("#f0bf94", [-0.07, 1.04, 0], [0.105, 0.1, 0.1]);
  for (const s of [-1, 1]) m.oval("#9ed3e0", [0.02, 1.07, s * 0.042], [0.022, 0.034, 0.036]);
  m.oval("#2c8f9c", [-0.12, 0.95, 0], [0.12, 0.045, 0.12]);
  m.add(new THREE.SphereGeometry(0.16, 12, 5, 0, TAU, 0, Math.PI / 2.4), "#bfe3ea", [0.1, 0.84, 0], [0.5, 1.3, 1]);
}
const FONT = "'Lilita One', system-ui, sans-serif";
const BANNER = { long: 3.6, tall: 0.86, from: -2.1, y: 0.86 };
function lettering(name) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [1024, 244];
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const write = () => {
    ctx.fillStyle = "#fff6df";
    ctx.fillRect(0, 0, 1024, 244);
    ctx.fillStyle = "#d63d32";
    ctx.fillRect(0, 0, 1024, 20);
    ctx.fillRect(0, 224, 1024, 20);
    const words = String(name).trim().slice(0, 28) || "Zoorito";
    let size = 150;
    const face = (px) => (ctx.font = `400 ${px}px ${FONT}`);
    face(size);
    while (size > 44 && ctx.measureText(words).width > 920) face((size -= 4));
    ctx.fillStyle = "#4a2c22";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(words, 512, 128, 940);
    texture.needsUpdate = true;
  };
  write();
  document.fonts?.load?.(`400 100px ${FONT}`).then(write, () => {});
  return texture;
}
function ribbon(side) {
  const { long, tall, from, y } = BANNER;
  const g = new THREE.PlaneGeometry(long, tall, 28, 2);
  if (side < 0) g.rotateY(Math.PI);
  return g.translate(from - long / 2, y, side * 0.006);
}
function avioneta({ name = "Zoorito" } = {}) {
  const root = new THREE.Group();
  const clock = { value: 0 };
  const spin = cloth(blades("bigProp", 0.52, "#7a4b26"), paint());
  spin.position.set(1.0, 0.62, 0);
  const wave = { swing: ".05*smoothstep(-1.,-3.,position.x)", side: ".17*smoothstep(-1.4,-3.4,position.x)", bend: 2.6, speed: 5 };
  const { long, tall, from, y } = BANNER;
  const words = lettering(name);
  const print = wavy(new THREE.MeshStandardMaterial({ map: words, color: words ? "#ffffff" : "#fff6df", roughness: 0.8 }), clock, wave);
  const sheets = [1, -1].map((s) => cloth(ribbon(s), print, "banner"));
  const ropes = cloth(shared("ropes", (m) => {
    m.rod("#4a2c22", [from, y - tall / 2, 0], [from, y + tall / 2, 0], 0.026);
    m.rod("#4a2c22", [-1.18, 0.74, 0], [-1.7, 0.84, 0], 0.012);
    for (const s of [-1, 1]) m.rod("#4a2c22", [-1.7, 0.84, 0], [from, y + (s * tall) / 2, 0], 0.012);
    m.add(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, 0.43, 0, 0, -0.43, 0, -0.46, 0.43, 0, 0, -0.43, 0, -0.46, -0.43, 0, -0.2, 0, 0, 0, 0.43, 0, 0, -0.43, 0, -0.2, 0, 0], 3)).setAttribute("normal", new THREE.Float32BufferAttribute(Array.from({ length: 27 }, (_, i) => (i % 3 === 2 ? 1 : 0)), 3)), "#d63d32", [from - long, y, 0]);
  }), wavy(paint(), clock, wave));
  root.add(cloth(shared("avioneta", biplane), paint()), spin, ...sheets, ropes);
  return finished(root, clock, (t) => (spin.rotation.x = t * 22), () => {
    words?.dispose();
    for (const sheet of sheets) sheet.geometry.dispose();
  });
}

const PAPERS = [["#fff4dc", "#e4574a"], ["#f7b733", "#fff4dc"], ["#3aa6a0", "#fff4dc"], ["#ef7f86", "#fff4dc"], ["#5b84c4", "#fff4dc"]];
const fold = (m, color, ...corners) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(corners.flat(), 3));
  g.computeVertexNormals();
  m.add(g, color);
};
const craneBody = (i) =>
  shared("crane" + i, (m) => {
    const [main, tip] = PAPERS[i];
    const shade = rgb(main).map((v) => v * 0.8);
    for (const s of [-1, 1]) {
      const c = s > 0 ? main : shade;
      fold(m, c, [0.3, 0, 0], [0, -0.2, 0], [0, 0.03, s * 0.13]);
      fold(m, c, [-0.32, 0, 0], [0, -0.2, 0], [0, 0.03, s * 0.13]);
      fold(m, c, [0.3, 0, 0], [0, 0.17, 0], [0, 0.03, s * 0.13]);
      fold(m, c, [-0.32, 0, 0], [0, 0.17, 0], [0, 0.03, s * 0.13]);
      fold(m, c, [0.2, 0.06, 0], [0.24, -0.08, s * 0.03], [0.68, 0.42, 0]);
      fold(m, c, [0.2, 0.06, 0], [0.24, -0.02, s * 0.05], [0.68, 0.42, 0]);
      fold(m, tip, [0.6, 0.42, 0], [0.7, 0.4, s * 0.028], [0.92, 0.27, 0]);
      fold(m, tip, [0.6, 0.32, 0], [0.7, 0.4, s * 0.028], [0.92, 0.27, 0]);
      fold(m, c, [-0.2, 0.06, 0], [-0.24, -0.06, s * 0.05], [-0.85, 0.36, 0]);
    }
  });
const craneWing = (i) =>
  shared("wing" + i, (m) => {
    const [main, tip] = PAPERS[i];
    fold(m, main, [0.22, 0, 0], [-0.24, 0, 0], [-0.05, 0.03, 0.52]);
    fold(m, main, [0.22, 0, 0], [-0.05, 0.03, 0.52], [0.1, 0.0, 0.5]);
    fold(m, main, [-0.24, 0, 0], [-0.22, 0, 0.48], [-0.05, 0.03, 0.52]);
    fold(m, tip, [0.1, 0, 0.5], [-0.05, 0.03, 0.52], [-0.16, 0.0, 0.98]);
    fold(m, tip, [-0.22, 0, 0.48], [-0.05, 0.03, 0.52], [-0.16, 0.0, 0.98]);
  });
const FLOCK = [[1.2, 0.35, 0], [0.1, 0.1, 1.15], [0, 0.55, -1.2], [-1.15, 0.3, 2.2], [-1.3, 0.05, -2.25]];
function grullas() {
  const root = new THREE.Group();
  const clock = { value: 0 };
  const paper = paint({ flatShading: true, roughness: 0.9 });
  const birds = FLOCK.map((at, i) => {
    const bird = new THREE.Group();
    const wings = [1, -1].map((s) => {
      const wing = cloth(craneWing(i), paper);
      wing.scale.z = s;
      wing.position.y = 0.06;
      return wing;
    });
    bird.add(cloth(craneBody(i), paper), ...wings);
    bird.position.set(...at);
    bird.scale.setScalar(i ? 0.95 : 1.15);
    root.add(bird);
    return { bird, wings, at };
  });
  return finished(root, clock, (t) => {
    birds.forEach(({ bird, wings, at }, i) => {
      const beat = t * 4.2 - i * 0.9;
      const glide = ramp(-0.2, 0.5, Math.sin(t * 0.5 - i * 0.35));
      const lift = mix(0.2, 0.5 * Math.sin(beat) + 0.12, glide);
      wings.forEach((wing, k) => (wing.rotation.x = (k ? 1 : -1) * lift));
      bird.position.y = at[1] - 0.07 * Math.sin(beat - 0.5) * glide + 0.12 * Math.sin(t * 0.6 + i * 1.4);
      bird.position.z = at[2] + 0.1 * Math.sin(t * 0.4 + i * 2);
      bird.rotation.z = 0.06 * Math.sin(t * 0.6 + i * 1.4 + 1);
    });
  });
}

function paperDragon(m) {
  const red = "#d9382f", gold = "#f6b42c", cream = "#fff0cf", teal = "#2b9a96", dark = "#3a1c1a";
  const folds = 26;
  const head = 1.7;
  const x = (u) => head - u * 5;
  const girth = (u) => mix(0.31, 0.06, u ** 1.3) * (0.82 + 0.18 * ramp(0, 0.12, u));
  m.skin(folds * 2, 14, (u, w) => {
    const pleat = Math.round(u * folds * 2) % 2 ? 1.09 : 0.86;
    const a = w * TAU;
    return [x(u), Math.sin(a) * girth(u) * pleat, Math.cos(a) * girth(u) * pleat];
  }, (u, w) => {
    const under = Math.sin(w * TAU) < -0.45;
    return under ? cream : Math.round(u * folds * 2) % 8 < 2 ? gold : red;
  }, { smooth: false });
  for (let i = 1; i < 17; i++) {
    const u = i / 17.5;
    const tall = mix(0.24, 0.1, u);
    for (const s of [-1, 1]) fold(m, i % 2 ? teal : gold, [x(u) + 0.13, girth(u) * 0.9, s * 0.012], [x(u) - 0.13, girth(u) * 0.9, s * 0.012], [x(u) - 0.18, girth(u) + tall, 0]);
  }
  for (const [u, long] of [[0.2, 0.62], [0.52, 0.46]])
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++) fold(m, k === 1 ? gold : teal, [x(u) + 0.16 - k * 0.12, 0, s * girth(u)], [x(u) + 0.03 - k * 0.12, 0, s * girth(u)], [x(u) - 0.24 - k * 0.16, 0.1 - k * 0.06, s * (girth(u) + long - k * 0.12)]);
  for (let k = 0; k < 5; k++) fold(m, [gold, red, teal, red, gold][k], [x(1) + 0.14, 0.07, 0.05], [x(1) + 0.1, -0.07, -0.05], [x(1) - 0.75 + Math.abs(k - 2) * 0.12, (k - 2) * 0.2, (k - 2) * 0.13]);
  const at = head + 0.16;
  m.oval(red, [at, 0.08, 0], [0.34, 0.29, 0.3]);
  m.oval(red, [at + 0.34, 0.03, 0], [0.3, 0.15, 0.21]);
  m.oval(gold, [at + 0.56, 0.12, 0.09], [0.07, 0.06, 0.06]).oval(gold, [at + 0.56, 0.12, -0.09], [0.07, 0.06, 0.06]);
  m.oval(dark, [at + 0.3, -0.11, 0], [0.26, 0.05, 0.16]);
  m.oval(gold, [at + 0.24, -0.2, 0], [0.27, 0.065, 0.17], [0, 0, -0.18]);
  for (const s of [-1, 1]) {
    m.oval(cream, [at + 0.13, 0.27, s * 0.15], [0.12, 0.13, 0.11]);
    m.oval(dark, [at + 0.21, 0.29, s * 0.19], [0.055, 0.07, 0.055]);
    m.oval(teal, [at + 0.1, 0.38, s * 0.16], [0.15, 0.04, 0.12], [0, 0, 0.35]);
    m.rod(gold, [at - 0.08, 0.3, s * 0.13], [at - 0.36, 0.56, s * 0.22], 0.05, 0.034);
    m.rod(gold, [at - 0.36, 0.56, s * 0.22], [at - 0.62, 0.62, s * 0.2], 0.034, 0.008);
    m.rod(gold, [at - 0.3, 0.52, s * 0.21], [at - 0.28, 0.72, s * 0.28], 0.026, 0.008);
    for (let k = 0; k < 5; k++) fold(m, k % 2 ? gold : teal, [at - 0.02, 0.26 - k * 0.12, s * 0.24], [at - 0.06, 0.14 - k * 0.12, s * 0.26], [at - 0.46, 0.32 - k * 0.17, s * (0.44 + 0.05 * (k % 2))]);
    for (const [tx, ty] of [[0.5, -0.09], [0.38, -0.1], [0.25, -0.11]]) m.add(new THREE.ConeGeometry(0.028, 0.08, 5), cream, [at + tx, ty, s * 0.13], [1, 1, 1], [Math.PI, 0, 0]);
    const wire = new THREE.CatmullRomCurve3([[0.5, 0.05, 0.17], [0.62, -0.02, 0.36], [0.4, -0.12, 0.56], [0.05, -0.02, 0.7], [-0.3, -0.12, 0.72]].map(([a, b, c]) => new THREE.Vector3(at + a, b, s * c)));
    m.add(new THREE.TubeGeometry(wire, 14, 0.016, 5), gold);
  }
}
function dragon() {
  const root = new THREE.Group();
  const clock = { value: 0 };
  const wave = { swing: ".34*smoothstep(2.3,-.6,position.x)", side: ".3*smoothstep(1.9,-1.,position.x)", bend: 1.75, speed: 2.6 };
  const body = cloth(shared("dragon", paperDragon), wavy(paint({ roughness: 0.8 }), clock, wave));
  root.add(body);
  return finished(root, clock, (t) => (body.rotation.z = 0.07 * Math.sin(t * 1.3)));
}

function whale(m) {
  const deep = rgb("#2f6f9f"), light = rgb("#5da3c4"), cream = rgb("#fff3dc"), line = rgb("#c9b9a2");
  const x = (u) => 1.75 - u * 3.7;
  const wide = (u) => 0.82 * Math.sin(Math.PI * clamp(u, 0.0001, 0.9999) ** 0.62) ** 0.66 * mix(1, 0.62, ramp(0.45, 1, u)) + 0.02;
  const middle = (u) => 0.16 * ramp(0.5, 1, u);
  m.skin(44, 40, (u, w) => {
    const a = w * TAU;
    const low = Math.sin(a) < 0;
    const groove = low && u > 0.04 && u < 0.56 ? 0.02 * Math.cos(a * 22) * ramp(-0.35, -0.6, Math.sin(a)) : 0;
    return [x(u), middle(u) + Math.sin(a) * wide(u) * (low ? 0.8 : 0.84) * (1 + groove), Math.cos(a) * wide(u) * (1 + groove)];
  }, (u, w) => {
    const up = Math.sin(w * TAU);
    const lip = -0.1 - 0.3 * ramp(0.42, 0.8, u);
    if (up < lip) return up < -0.4 && u < 0.56 && Math.cos(w * TAU * 22) < -0.7 ? line : cream;
    const k = ramp(lip, 1, up);
    return light.map((v, i) => mix(v, deep[i], k));
  });
  const spots = [[0.3, 0.9, 0.05], [0.36, 0.6, 0.035], [0.42, 1.1, 0.045], [0.5, 0.75, 0.04], [0.55, 1.35, 0.05], [0.62, 0.95, 0.03], [0.24, 1.25, 0.035], [0.7, 1.2, 0.035], [0.47, 1.5, 0.03]];
  const on = (u, a, s, out = 1) => [x(u), middle(u) + Math.sin(a) * wide(u) * 0.84 * out, s * Math.cos(a) * wide(u) * out];
  for (const s of [-1, 1]) {
    for (const [u, a, r] of spots) m.oval("#a9dbe6", on(u, a, s, 0.985), [r, r * 0.6, r], [s * (Math.PI / 2 - a), 0, 0]);
    m.oval("#fffaf0", on(0.2, 0.3, s, 0.965), [0.13, 0.13, 0.08]);
    m.oval("#1f2733", on(0.193, 0.31, s, 1.01), [0.078, 0.09, 0.07]);
    m.oval("#ffffff", on(0.18, 0.4, s, 1.075), [0.026, 0.028, 0.026]);
    m.oval("#f3a59a", on(0.28, 0.04, s, 0.985), [0.12, 0.07, 0.045]);
    m.add(slab([[0.2, 0], [0.06, 0.42], [-0.2, 0.86], [-0.42, 1.02], [-0.44, 0.7], [-0.3, 0.3], [-0.2, 0], [0.2, 0]], 0.06, 0.035), (px, py) => (py > 0.86 ? cream : deep), [0.32, -0.32, s * 0.56], [1, 1, 1], [s * (Math.PI / 2 + 0.42), 0, 0]);
    m.add(slab([[0.3, 0], [0.12, 0.3], [-0.12, 0.72], [-0.4, 0.98], [-0.46, 0.66], [-0.34, 0.26], [-0.3, 0], [0.3, 0]], 0.05, 0.035), deep, [-1.98, 0.17, s * 0.03], [1, 1, 1], [s * Math.PI / 2, 0, 0]);
  }
  m.add(slab([[0.2, 0], [0.02, 0.2], [-0.22, 0.3], [-0.2, 0.08], [-0.24, 0], [0.2, 0]], 0.05, 0.03), deep, [-0.75, 0.62, 0]);
}
function ballena() {
  const root = new THREE.Group();
  const clock = { value: 0 };
  const swim = { swing: ".26*smoothstep(.6,-2.2,position.x)+.13*smoothstep(.5,1.4,abs(position.z))", bend: 0.75, speed: 1.7 };
  const body = cloth(shared("ballena", whale), wavy(paint({ roughness: 0.5 }), clock, swim));
  const cloud = shared("cloud", (m) => {
    for (const [px, py, pz, r] of [[0, 0, 0, 0.3], [0.3, -0.04, 0.05, 0.22], [-0.32, -0.05, -0.02, 0.2], [0.12, 0.13, -0.06, 0.2]]) m.add(puffy, "#fffdf8", [px, py, pz], [r, r * 0.72, r]);
  });
  const white = paint({ roughness: 1, emissive: "#5d6b7a", emissiveIntensity: 0.35 });
  const puffs = [[1.5, -0.62, 1.15, 0.9], [-0.7, -0.75, -1.2, 1.05], [-2.1, -0.35, 1.15, 0.7]].map(([px, py, pz, k]) => {
    const puff = cloth(cloud, white);
    puff.position.set(px, py, pz);
    puff.scale.setScalar(k);
    return { puff, px, py };
  });
  root.add(body, ...puffs.map(({ puff }) => puff));
  return finished(root, clock, (t) => {
    body.rotation.z = 0.06 * Math.sin(t * 0.85);
    body.position.y = 0.08 * Math.sin(t * 0.85 + 1.2);
    puffs.forEach(({ puff, px, py }, i) => puff.position.set(px + 0.16 * Math.sin(t * 0.5 + i * 2), py + 0.05 * Math.sin(t * 0.9 + i), puff.position.z));
  });
}

function finished(root, clock, move, clean = () => {}) {
  root.userData.tick = (dt) => {
    clock.value = (clock.value + dt) % 3600;
    move(clock.value);
  };
  root.userData.dispose = () => {
    const used = new Set();
    root.traverse((part) => part.material && used.add(part.material));
    for (const material of used) material.dispose();
    clean();
  };
  root.userData.tick(0.8);
  return root;
}
const builders = { globo, dirigible, avioneta, grullas, dragon, ballena };
export const flyers = Object.fromEntries(Object.keys(FLYERS).map((id) => [id, (options = {}) => builders[id](options || {})]));

const FLIGHT = {
  globo: { height: 5.2, speed: 0.7, size: 1.15, shade: [1.5, 1.5], bob: 0.3, pivot: 1.9 },
  dirigible: { height: 7.5, speed: 1, size: 1.25, shade: [3.1, 1.2], bob: 0.2, pivot: 1.2 },
  avioneta: { height: 6.5, speed: 2.3, size: 1.2, shade: [2.6, 1.3], bob: 0.16, pivot: 0.8 },
  grullas: { height: 5.5, speed: 1.6, size: 1.2, shade: [2, 2.6], bob: 0.15, pivot: 0 },
  dragon: { height: 6, speed: 1.7, size: 1.4, shade: [3.2, 0.8], bob: 0.25, pivot: 0 },
  ballena: { height: 7.5, speed: 1, size: 1.35, shade: [2.8, 1.5], bob: 0.35, pivot: 0 },
};
const SUN = [-0.7, 0.38];
const DOWNHILL = 0.82;
const INSIDE = 0.5;
const extents = (half) => {
  if (Array.isArray(half)) return [half[0] || 12, half[1] || half[0] || 12];
  if (half && typeof half === "object") return [half.x || half.width || 12, half.z || half.y || half.depth || 12];
  return [half || 12, half || 12];
};
export function pathAt(angle, [wide, deep]) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const square = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** (-1 / 5);
  return [c * square * wide, s * square * deep];
}
function soft() {
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: "varying vec2 vAt;void main(){vAt=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec2 vAt;void main(){gl_FragColor=vec4(.07,.1,.13,.2*smoothstep(1.,.25,length(vAt)));}",
  });
  const mesh = cloth(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), material, "flyerShade");
  mesh.position.y = 0.09;
  return mesh;
}

export function createFlyer(scene) {
  const root = new THREE.Group();
  root.name = "flyer";
  root.visible = false;
  const craft = new THREE.Group();
  const shade = soft();
  root.add(craft, shade);
  scene.add(root);
  let id = null;
  let label = "";
  let angle = -2.6;
  let time = 0;
  let yaw = null;
  const place = (dt, half, still, az) => {
    const { height, bob, size, pivot, shade: spread } = FLIGHT[id];
    const reach = extents(half).map((v) => Math.max(4, v - INSIDE));
    const nearer = height / DOWNHILL;
    const [toX, toZ] = [Math.sin(az) * nearer, Math.cos(az) * nearer];
    if (still) angle = Math.atan2(-Math.cos(az), -Math.sin(az));
    const [x, z] = pathAt(angle, reach);
    const [nx, nz] = pathAt(angle + 0.02, reach);
    if (!still) angle = (angle + (FLIGHT[id].speed * dt * 0.02) / Math.max(1e-4, Math.hypot(nx - x, nz - z))) % TAU;
    const [aheadX, aheadZ] = pathAt(angle + 0.12, reach);
    const wanted = Math.atan2(z - aheadZ, aheadX - x);
    const off = yaw === null ? 0 : Math.atan2(Math.sin(wanted - yaw), Math.cos(wanted - yaw));
    const step = yaw === null ? wanted : off * (1 - Math.exp(-dt * 1.4));
    yaw = (yaw ?? 0) + step;
    craft.position.set(x + toX, height - pivot * size + (still ? 0 : bob * Math.sin(time * 0.7)), z + toZ);
    craft.rotation.set(still || id === "globo" ? 0 : clamp(-off * 0.35, -0.3, 0.3), yaw, 0, "YXZ");
    craft.scale.setScalar(size);
    shade.position.set(x + toX + SUN[0] * height, 0.09, z + toZ + SUN[1] * height);
    shade.rotation.y = yaw;
    shade.scale.set(spread[0] * size, 1, spread[1] * size);
  };
  const clear = () => {
    for (const model of [...craft.children]) {
      craft.remove(model);
      model.userData.dispose();
    }
  };
  return {
    root,
    get id() {
      return id;
    },
    set(next, { name = "Zoorito" } = {}) {
      const known = Object.hasOwn(flyers, next ?? "") ? next : null;
      if (known === id && (known !== "avioneta" || name === label)) return;
      if (known !== id) {
        angle = -2.6;
        yaw = null;
      }
      clear();
      [id, label] = [known, name];
      if (id) craft.add(flyers[id]({ name }));
      root.visible = false;
    },
    frame(dt, { half = 12, still = false, hidden = false, az = Math.PI / 4 } = {}) {
      root.visible = !!id && !hidden;
      if (!root.visible) return;
      const step = Math.min(dt, 0.1);
      if (!still) {
        time += step;
        craft.children[0].userData.tick(step);
      }
      place(step, half, still, az);
    },
    dispose() {
      clear();
      id = null;
      shade.geometry.dispose();
      shade.material.dispose();
      root.removeFromParent();
    },
  };
}
