import * as THREE from "three";
import { rng } from "./rng.js";

const tau = Math.PI * 2;
const seed = rng(417);
export const windTime = { value: 0 };

export function rounded(geometry) {
  geometry.computeVertexNormals();
  const { position, normal } = geometry.attributes;
  const sums = new Map();
  const spot = (i) => [position.getX(i), position.getY(i), position.getZ(i)].map((v) => Math.round(v * 1e3)).join();
  for (let i = 0; i < position.count; i++) {
    const id = spot(i);
    if (!sums.has(id)) sums.set(id, new THREE.Vector3());
    sums.get(id).add(new THREE.Vector3().fromBufferAttribute(normal, i));
  }
  for (const sum of sums.values()) sum.normalize();
  for (let i = 0; i < position.count; i++) normal.setXYZ(i, ...sums.get(spot(i)));
  return geometry;
}

const softest = (values, blend) => -Math.log(values.reduce((sum, v) => sum + Math.exp(-v * blend), 0)) / blend;

export function boulder(detail, salt, cuts = 9) {
  const random = rng(salt);
  const planes = Array.from({ length: cuts }, () => {
    const up = random() * 1.7 - 0.7;
    const turn = random() * tau;
    const flat = Math.sqrt(Math.max(0, 1 - up * up));
    return [new THREE.Vector3(Math.cos(turn) * flat, up, Math.sin(turn) * flat).normalize(), 0.7 + random() * 0.2];
  });
  const geometry = new THREE.IcosahedronGeometry(1, detail);
  const position = geometry.attributes.position;
  const point = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i).normalize();
    const reaches = planes.map(([normal, distance]) => distance / Math.max(0.05, point.dot(normal))).filter((reach) => reach < 3);
    point.multiplyScalar(softest([1, ...reaches], 9) * 1.2);
    position.setXYZ(i, point.x, point.y, point.z);
  }
  return rounded(geometry);
}

const up = new THREE.Vector3(0, 1, 0);
export function foliage(model, tones, x, y, z, a, b, c, count, size, { droop = 0.35, floor = -0.75, sway = 1 } = {}) {
  const shades = tones.map((tone) => new THREE.Color(tone));
  const out = new THREE.Vector3();
  const side = new THREE.Vector3();
  const tip = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const color = new THREE.Color();
  count = Math.round(count * 1.45);
  size *= 0.8;
  for (let i = 0; i < count; i++) {
    const height = 1 - ((i + 0.5) / count) * (1 - floor);
    const turn = i * 2.39996 + seed() * 0.5;
    const flat = Math.sqrt(1 - height * height);
    out.set(Math.cos(turn) * flat, height, Math.sin(turn) * flat);
    side.crossVectors(up, out);
    if (side.lengthSq() < 0.01) side.set(1, 0, 0);
    side.normalize().applyAxisAngle(out, (seed() - 0.5) * 2.2);
    tip.crossVectors(out, side).multiplyScalar(-1).addScaledVector(out, 0.55 - droop + seed() * 0.4).normalize();
    const reach = 0.86 + seed() * 0.2;
    const center = [x + out.x * a * reach, y + out.y * b * reach, z + out.z * c * reach];
    const length = size * (0.75 + seed() * 0.55);
    const width = length * 0.42;
    normal.set(out.x / a, out.y / b, out.z / c).normalize();
    const light = THREE.MathUtils.clamp((height + 0.8) / 1.8 + (seed() - 0.5) * 0.2, 0, 0.999) * (shades.length - 1);
    const step = Math.floor(light);
    const offset = model.p.length / 3;
    const corners = [
      [tip, -length * 0.55, 0, 0.72],
      [side, -width, 0, 0.94],
      [side, width, 0, 0.94],
      [tip, length * 0.75, 0, 1.12],
    ];
    for (const [axis, along, , gain] of corners) {
      model.p.push(center[0] + axis.x * along, center[1] + axis.y * along, center[2] + axis.z * along);
      model.n.push(normal.x, normal.y, normal.z);
      color.copy(shades[step]).lerp(shades[Math.min(step + 1, shades.length - 1)], light - step).multiplyScalar(gain);
      model.color.push(color.r, color.g, color.b);
      model.sway[model.p.length / 3 - 1] = sway;
    }
    model.indices.push(offset, offset + 1, offset + 2, offset + 1, offset + 3, offset + 2);
    const [p, q, s] = [1, 2, 3].map((k) => new THREE.Vector3().fromArray(model.p, (offset + k) * 3));
    if (q.sub(p).cross(s.sub(p)).dot(out) > 0) {
      const last = model.indices.length;
      model.indices.splice(last - 6, 6, offset, offset + 2, offset + 1, offset + 1, offset + 2, offset + 3);
    }
  }
}

export function breeze(material, amount = "sway", strength = 0.05) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    before?.call(material, shader, renderer);
    shader.uniforms.windTime = windTime;
    shader.vertexShader = `uniform float windTime;\n${amount === "sway" ? "attribute float sway;\n" : ""}` +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `vec4 windAt=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        windAt=instanceMatrix*windAt;
        #endif
        windAt=modelMatrix*windAt;
        float gust=sin(windTime*1.3+windAt.x*.35+windAt.z*.22)*.65+sin(windTime*2.9+windAt.x*1.7-windAt.z*1.3)*.35;
        transformed.x+=gust*(${amount})*${strength.toFixed(3)};
        transformed.z+=gust*(${amount})*${(strength * 0.6).toFixed(3)};
        #include <project_vertex>`,
      );
  };
  material.customProgramCacheKey = () => "breeze" + amount + strength;
  return material;
}

export function grassTuft(blades = 9) {
  const position = [];
  const normal = [];
  const color = [];
  const index = [];
  const root = new THREE.Color("#4c7d2a");
  const middle = new THREE.Color("#79ad38");
  const ends = ["#c3dc58", "#aacf4a", "#d6e272"].map((tone) => new THREE.Color(tone));
  for (let i = 0; i < blades; i++) {
    const turn = (tau * i) / blades + seed() * 0.6;
    const [dx, dz] = [Math.cos(turn), Math.sin(turn)];
    const height = 0.2 + seed() * 0.26;
    const lean = 0.08 + seed() * 0.16;
    const start = seed() * 0.13;
    const width = 0.026 + seed() * 0.014;
    const offset = position.length / 3;
    for (const [t, half, tone] of [[0, width, root], [0.55, width * 0.8, middle], [1, 0, ends[i % 3]]]) {
      const along = start + lean * t * t;
      for (const s of half ? [-1, 1] : [0]) {
        position.push(dx * along - dz * half * s, -0.17 + height * t, dz * along + dx * half * s);
        normal.push(dx * 0.25, 1, dz * 0.25);
        color.push(tone.r, tone.g, tone.b);
      }
    }
    index.push(offset, offset + 1, offset + 2, offset + 1, offset + 3, offset + 2, offset + 2, offset + 3, offset + 4);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  geometry.setIndex(index);
  return geometry;
}

export function skirt(radius, height, points, drop = 0.16) {
  const geometry = new THREE.ConeGeometry(radius, height, points * 2, 2, true);
  const position = geometry.attributes.position;
  const columns = points * 2 + 1;
  for (let i = 0; i < columns; i++) {
    const spike = (i % (points * 2)) % 2 === 0;
    const rim = i + columns * 2;
    const k = spike ? 1.1 : 0.8;
    position.setXYZ(rim, position.getX(rim) * k, position.getY(rim) + (spike ? -drop : drop) * height, position.getZ(rim) * k);
    const mid = i + columns;
    position.setXYZ(mid, position.getX(mid) * 0.86, position.getY(mid), position.getZ(mid) * 0.86);
  }
  const normal = geometry.attributes.normal;
  const face = new THREE.Vector3();
  const tone = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const row = Math.floor(i / columns);
    const spike = (i % columns) % 2 === 0;
    const lift = row === 0 ? 0.95 : row === 1 ? 0.84 : spike ? 0.02 : 0.24;
    const turn = ((i % columns) / (points * 2)) * tau;
    const out = Math.sqrt(1 - lift * lift);
    face.set(Math.sin(turn) * out, lift, Math.cos(turn) * out);
    normal.setXYZ(i, face.x, face.y, face.z);
    tone.fill(row === 0 ? 0.7 : row === 1 ? 0.72 : spike ? 1.5 : 1.12, i * 3, i * 3 + 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(tone, 3));
  return geometry;
}

export function daisies() {
  const position = [];
  const normal = [];
  const color = [];
  const push = (x, y, z, tone) => {
    position.push(x, y, z);
    normal.push(0, 1, 0);
    color.push(tone.r, tone.g, tone.b);
  };
  const petal = new THREE.Color("#ffffff");
  const heart = new THREE.Color("#ffc23a");
  for (let i = 0; i < 5; i++) {
    const [cx, cz] = [(seed() - 0.5) * 0.9, (seed() - 0.5) * 0.9];
    const y = 0.05 + seed() * 0.07;
    const size = 0.07 + seed() * 0.03;
    for (const [reach, tone, lift] of [[size, petal, 0], [size * 0.42, heart, 0.012]])
      for (let k = 0; k < 6; k++) {
        const [a, b] = [(tau * k) / 6, (tau * (k + 1)) / 6];
        push(cx, y + lift, cz, tone);
        push(cx + Math.cos(b) * reach, y + lift, cz + Math.sin(b) * reach, tone);
        push(cx + Math.cos(a) * reach, y + lift, cz + Math.sin(a) * reach, tone);
      }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  return geometry;
}
