import * as THREE from "three";
import { Beast, luck } from "./anatomy.js";
import { FAUNA } from "./fauna-index.js";
import { pose } from "./clay.js";
import { animate, rig } from "./gait.js";
import { patch } from "./ground.js";
import { snowy } from "./snow.js";
import { openStatue } from "./statue-file.js";
import { STATUES } from "./content/statues.js";

const TAU = Math.PI * 2;
const PLINTH = { height: 0.46, foot: 0.86 };
const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));
const mix = (a, b, k) => a + (b - a) * k;
const ramp = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const rgb = (hex) => new THREE.Color(hex).toArray();
const lerp = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

const polished = (material) =>
  patch(material, "polished", (shader) => {
    shader.vertexShader = "attribute float shine;varying float vShine;varying vec3 vRock;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvShine=shine;vRock=position;");
    shader.fragmentShader = "varying float vShine;varying vec3 vRock;\n" + shader.fragmentShader
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float rock=smoothstep(.66,.5,vShine);
        vec3 q=vRock*2.6;
        q+=.42*vec3(sin(q.y*2.3+q.z),sin(q.z*2.9+q.x*1.3),sin(q.x*2.1+q.y*1.7));
        q+=.1*vec3(sin(q.z*7.1),sin(q.x*6.3),sin(q.y*8.3));
        float line=abs(sin(q.x*1.5-q.y*2.3+q.z*1.1)),thin=abs(sin(q.x*3.7+q.y*2.9-q.z*4.3));
        float cloud=.5+.5*sin(q.x*1.9+q.z*2.3+sin(q.y*2.));
        diffuseColor.rgb*=1.-rock*(.34*smoothstep(.09,.0,line)*cloud+.2*smoothstep(.07,.0,thin)*(1.-cloud)+.07*cloud);`,
      )
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(.82,.3,vShine);")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor=.38*smoothstep(.45,.9,vShine);")
      .replace(
        "#include <opaque_fragment>",
        `#if NUM_HEMI_LIGHTS > 0
        {vec3 to=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
        vec3 above=hemisphereLights[0].skyColor,below=hemisphereLights[0].groundColor;
        float bend=to.y+.1*sin(to.x*5.+to.z*3.);
        vec3 room=mix(below*.32,above*.2,smoothstep(-.5,-.02,bend));
        room=mix(room,above*.95,smoothstep(.02,.2,bend));
        room*=1.-.42*smoothstep(.34,.6,bend)*smoothstep(1.02,.8,bend);
        float edge=pow(1.-saturate(dot(normal,geometryViewDir)),3.);
        outgoingLight+=room*vShine*vShine*mix(diffuseColor.rgb*.62,vec3(.5),edge*.35);}
        #endif
        #include <opaque_fragment>`,
      );
  });
const material = snowy(polished(new THREE.MeshStandardMaterial({ vertexColors: true, shadowSide: THREE.DoubleSide })), 0.8);

const FINISH = {
  gold: { base: "#f2ab2a", deep: "#8a4a0c", high: "#ffd668", shine: 1, marks: 0.25 },
  bronze: { base: "#6f4326", deep: "#4f9c84", high: "#d29150", shine: 0.9, marks: 0.2, aged: "#58a68e" },
  copper: { base: "#62ab98", deep: "#6b4a34", high: "#a5d8c4", shine: 0.68, marks: 0.2 },
  silver: { base: "#aab6c4", deep: "#3d4a5a", high: "#f4f7fa", shine: 1, marks: 0.4 },
  obsidian: { base: "#3a3d4c", deep: "#1b1d27", high: "#747a90", shine: 0.95, marks: 0.1 },
  marble: { base: "#efe9dd", deep: "#8f867c", high: "#fffdf6", shine: 0.26, marks: 0.1, dark: "#4b4e58" },
  rose: { base: "#f0a5a4", deep: "#a3464f", high: "#ffdcd6", shine: 0.5, marks: 0.05 },
  jade: { base: "#4fa67a", deep: "#1f5a48", high: "#a4e0b4", shine: 0.5, marks: 0.45 },
  granite: { base: "#8b8f97", deep: "#4d525c", high: "#b9bdc2", shine: 0.16, marks: 0.2, speck: 0.2 },
};
for (const finish of Object.values(FINISH)) for (const key of ["base", "deep", "high", "dark", "aged"]) if (finish[key]) finish[key] = rgb(finish[key]);

function sculpt(sp, grain) {
  const beast = new Beast({ seed: 11, grain });
  FAUNA[sp](beast, { baby: false, male: true });
  const { mesh, bone } = pose(beast.bake(), material);
  const root = new THREE.Group();
  root.add(mesh);
  const joints = rig(root, beast, bone, sp, luck(13), { head: 1 });
  Object.assign(joints, { t: 0.4, timer: 0, mood: 0.8, lookTo: 0, nextLook: Infinity, phase: 0 });
  root.userData = joints;
  return { root, mesh, joints, bone };
}
function settle(root, low = 0, eat = 0) {
  for (let i = 0; i < 60; i++) {
    root.userData.t = 0.4;
    animate(root, 0.1, 0, eat, 1, { low });
  }
}
function reachTo({ joints }, id, x, y) {
  const l = joints.legs.find((leg) => leg.id === id);
  const { position: at, rotation: { z: tilt } } = joints.body;
  const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
  const bx = (x - at.x) * cos + (y - at.y) * sin - l.hx;
  const by = -(x - at.x) * sin + (y - at.y) * cos - l.top;
  const d = clamp(Math.hypot(bx, by), Math.abs(l.l1 - l.l2) + 0.02, l.l1 + l.l2 - 0.0005);
  const aim = Math.atan2(by, bx);
  const open = Math.acos(clamp((l.l1 ** 2 + d * d - l.l2 ** 2) / (2 * l.l1 * d), -1, 1));
  const upper = aim + (l.bend > 0 ? -open : open);
  const lower = Math.atan2(Math.sin(aim) * d - Math.sin(upper) * l.l1, Math.cos(aim) * d - Math.cos(upper) * l.l1);
  l.hip.rotation.z = upper - l.a1;
  l.knee.rotation.z = lower - upper - (l.a2 - l.a1);
  l.foot.rotation.z = -tilt - l.hip.rotation.z - l.knee.rotation.z;
  return l;
}
const home = (l) => l.hx + l.kneeX + l.dx;
const legOf = ({ joints }, id) => joints.legs.find((l) => l.id === id);
const nod = (joint, x = 0, y = 0, z = 0) => {
  joint.rotation.x += x;
  joint.rotation.y += y;
  joint.rotation.z += z;
};

const LOOKS = {
  estatuaLeon: { finish: "gold", size: 1.5 },
  estatuaElefante: { finish: "bronze", size: 1.55 },
  estatuaJirafa: { finish: "copper", size: 2.95, foot: 0.72 },
  estatuaGorila: { finish: "obsidian", size: 1.6 },
  estatuaOso: { finish: "granite", size: 2.1 },
  estatuaPanda: { finish: "marble", size: 1.5 },
  estatuaFlamenco: { finish: "rose", size: 2, foot: 0.62 },
  estatuaTortuga: { finish: "jade", size: 0.98 },
  estatuaPinguino: { finish: "silver", size: 1.6, foot: 0.72 },
  estatuaCapibara: { finish: "gold", size: 1.5 },
};
const MOST_FACES = 7600;
const GRAIN = 2;

const POSES = {
  estatuaLeon(made) {
    settle(made.root);
    const l = legOf(made, "F+");
    reachTo(made, "F+", home(l) + 0.1, 0.27);
    nod(made.joints.nb, 0, 0.18, 0.12);
    nod(made.joints.hg, 0, 0.12, 0);
    made.joints.tails.forEach((j, i) => (j.rotation.z = [0.75, 0.35, 0.1, -0.35, -0.5, -0.5][i] ?? 0));
    return () => [ball(home(l) + 0.14, 0.13, l.hip.position.z, 0.135)];
  },
  estatuaElefante(made) {
    settle(made.root);
    const l = legOf(made, "F+");
    reachTo(made, "F+", home(l) + 0.32, 0.34);
    nod(made.joints.hg, 0, 0, 0.22);
    made.joints.trunk.forEach((j, i, all) => (j.rotation.z = i / all.length < 0.45 ? 0.52 : 0.2));
    made.joints.ears.forEach((e, i) => (e.rotation.y = (i ? -1 : 1) * 0.42));
  },
  estatuaJirafa(made) {
    settle(made.root);
    nod(made.joints.nb, 0, 0.12, 0.12);
    nod(made.joints.nape, 0, 0.25, -0.12);
    nod(made.joints.hg, 0, 0.35, -0.12);
  },
  estatuaGorila(made) {
    settle(made.root, 1, 1);
    nod(made.joints.hg, 0, 0.2, 0);
  },
  estatuaOso(made) {
    settle(made.root);
    const { body } = made.joints;
    const back = legOf(made, "B+");
    const tilt = 1.12;
    body.rotation.z = tilt;
    body.position.set(back.hx - back.hx * Math.cos(tilt) + back.top * Math.sin(tilt), back.top * 0.93 - back.hx * Math.sin(tilt) - back.top * Math.cos(tilt), 0);
    for (const id of ["B+", "B-"]) reachTo(made, id, back.hx + 0.02, 0);
    nod(made.joints.nb, 0, 0, -0.35);
    nod(made.joints.hg, 0, 0.15, -0.55);
    for (const l of made.joints.legs) if (l.front) {
      l.hip.rotation.z = -0.35 + (l.side > 0 ? 0.35 : 0);
      l.knee.rotation.z = 0.7;
      l.foot.rotation.z = -0.5;
      l.hip.rotation.x = -l.side * 0.25;
    }
  },
  estatuaPanda(made) {
    settle(made.root, 1);
  },
  estatuaFlamenco(made) {
    settle(made.root);
    reachTo(made, "B+", home(legOf(made, "B+")) + 0.03, legOf(made, "B+").top * 0.62);
  },
  estatuaTortuga(made) {
    settle(made.root);
    nod(made.joints.nb, 0, 0.15, 0.3);
  },
  estatuaPinguino(made) {
    settle(made.root);
    made.joints.wings.forEach((w, i) => (w.rotation.x = (i ? 1 : -1) * 0.95));
    nod(made.joints.nb, 0, 0, 0.18);
    nod(made.joints.hg, 0, 0.2, 0.2);
  },
  estatuaCapibara(made) {
    settle(made.root, 1);
    nod(made.joints.nb, 0, 0, -0.12);
    nod(made.joints.hg, 0, 0.1, -0.12);
    return ({ p }) => {
      const at = made.joints.hg.getWorldPosition(new THREE.Vector3());
      let top = -Infinity;
      for (let i = 0; i < p.length; i += 3) if (Math.hypot(p[i] - at.x, p[i + 2] - at.z) < 0.06) top = Math.max(top, p[i + 1]);
      return [ball(at.x, top + 0.085, at.z, 0.1), part(new THREE.ConeGeometry(1, 1, 5), placed(at.x + 0.02, top + 0.195, at.z, 0.022, 0.05, 0.022, 0, 0, -0.4))];
    };
  },
};

const part = (geometry, matrix, color, shine) => ({ geometry, matrix, color, shine });
const placed = (x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
const ball = (x, y, z, r) => part(new THREE.SphereGeometry(1, 16, 11), placed(x, y, z, r));

function frozen({ root, mesh }) {
  root.updateMatrixWorld(true);
  mesh.skeleton.update();
  const { position, normal, color, pelt, skinIndex, skinWeight } = mesh.geometry.attributes;
  const bones = mesh.skeleton.boneMatrices;
  const out = { p: [], n: [], lum: [], eye: [], index: Array.from(mesh.geometry.index.array) };
  const m = new THREE.Matrix4();
  const [v, n] = [new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < position.count; i++) {
    m.elements.fill(0);
    for (let k = 0; k < 4; k++) {
      const w = skinWeight.getComponent(i, k);
      const from = skinIndex.getComponent(i, k) * 16;
      if (w) for (let e = 0; e < 16; e++) m.elements[e] += bones[from + e] * w;
    }
    v.fromBufferAttribute(position, i).applyMatrix4(m);
    n.fromBufferAttribute(normal, i).transformDirection(m);
    out.p.push(v.x, v.y, v.z);
    out.n.push(n.x, n.y, n.z);
    out.lum.push(0.3 * color.getX(i) + 0.59 * color.getY(i) + 0.11 * color.getZ(i));
    out.eye.push(pelt.getY(i));
  }
  mesh.skeleton.dispose();
  mesh.geometry.dispose();
  return out;
}
function lighter(shape, most) {
  const { p, n } = shape;
  let index = shape.index;
  const [ab, ac, across] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const facing = (a, b, c) => {
    ab.set(p[b * 3] - p[a * 3], p[b * 3 + 1] - p[a * 3 + 1], p[b * 3 + 2] - p[a * 3 + 2]);
    ac.set(p[c * 3] - p[a * 3], p[c * 3 + 1] - p[a * 3 + 1], p[c * 3 + 2] - p[a * 3 + 2]);
    return across.crossVectors(ab, ac).clone();
  };
  for (let pass = 0; pass < 12 && index.length / 3 > most; pass++) {
    const around = Array.from({ length: p.length / 3 }, () => []);
    for (let i = 0; i < index.length; i++) around[index[i]].push(Math.floor(i / 3));
    const edges = [];
    for (let i = 0; i < index.length; i += 3)
      for (let k = 0; k < 3; k++) {
        const [a, b] = [index[i + k], index[i + ((k + 1) % 3)]];
        const [x, y, z] = [p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]];
        const bend = 1 - (n[a * 3] * n[b * 3] + n[a * 3 + 1] * n[b * 3 + 1] + n[a * 3 + 2] * n[b * 3 + 2]);
        const paint = Math.abs(shape.lum[a] - shape.lum[b]) + (shape.eye[a] > 0.3 !== shape.eye[b] > 0.3 ? 4 : 0);
        edges.push([(x * x + y * y + z * z) * (0.02 + bend + paint * 0.3), a, b]);
      }
    edges.sort((one, two) => one[0] - two[0]);
    const busy = new Uint8Array(p.length / 3);
    const into = Int32Array.from(busy, (_, i) => i);
    let spare = index.length / 3 - most;
    for (const [, a, b] of edges) {
      if (spare <= 0) break;
      if (busy[a] || busy[b]) continue;
      const ring = new Set(around[a].flatMap((f) => [0, 1, 2].map((k) => index[f * 3 + k])));
      const shared = new Set(around[b].flatMap((f) => [0, 1, 2].map((k) => index[f * 3 + k])).filter((v) => ring.has(v)));
      if (shared.size !== 4) continue;
      const kept = around[b].map((f) => [0, 1, 2].map((k) => index[f * 3 + k])).filter((f) => !f.includes(a));
      const turned = kept.some((f) => {
        const [before, after] = [facing(...f), facing(...f.map((v) => (v === b ? a : v)))];
        return before.dot(after) < 0.5 * before.length() * after.length() || after.lengthSq() < 1e-14;
      });
      if (turned) continue;
      into[b] = a;
      for (const f of [...around[a], ...around[b]]) for (let k = 0; k < 3; k++) busy[index[f * 3 + k]] = 1;
      spare -= 2;
    }
    const next = [];
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [into[index[i]], into[index[i + 1]], into[index[i + 2]]];
      if (a !== b && b !== c && a !== c) next.push(a, b, c);
    }
    if (next.length === index.length) break;
    index = next;
  }
  const slot = new Map();
  const slim = { p: [], n: [], lum: [], eye: [], index: [] };
  for (const v of index) {
    if (!slot.has(v)) {
      slot.set(v, slot.size);
      slim.p.push(...p.slice(v * 3, v * 3 + 3));
      slim.n.push(...n.slice(v * 3, v * 3 + 3));
      slim.lum.push(shape.lum[v]);
      slim.eye.push(shape.eye[v]);
    }
    slim.index.push(slot.get(v));
  }
  return slim;
}
function hollows({ p, n, index }) {
  const count = p.length / 3;
  const [sum, near, far] = [new Float32Array(p.length), new Float32Array(count), new Float32Array(count)];
  for (let i = 0; i < index.length; i += 3)
    for (let k = 0; k < 3; k++) {
      const [a, b] = [index[i + k], index[i + ((k + 1) % 3)]];
      let long = 0;
      for (let c = 0; c < 3; c++) {
        sum[a * 3 + c] += p[b * 3 + c];
        sum[b * 3 + c] += p[a * 3 + c];
        long += (p[a * 3 + c] - p[b * 3 + c]) ** 2;
      }
      long = Math.sqrt(long);
      near[a]++;
      near[b]++;
      far[a] += long;
      far[b] += long;
    }
  let dip = Float32Array.from(near, (many, i) => {
    let along = 0;
    for (let c = 0; c < 3; c++) along += (sum[i * 3 + c] / many - p[i * 3 + c]) * n[i * 3 + c];
    return many ? (along / (far[i] / many)) * 4 : 0;
  });
  for (let pass = 0; pass < 2; pass++) {
    const [add, many] = [Float32Array.from(dip), new Float32Array(count).fill(1)];
    for (let i = 0; i < index.length; i += 3)
      for (let k = 0; k < 3; k++) {
        const [a, b] = [index[i + k], index[i + ((k + 1) % 3)]];
        add[a] += dip[b];
        many[a]++;
      }
    dip = add.map((v, i) => v / many[i]);
  }
  return dip;
}

const grit = (i) => ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1;
function colored(shape, finish) {
  const dip = hollows(shape);
  const color = [];
  const shine = [];
  const sorted = Float32Array.from(shape.lum).sort();
  const usual = sorted[sorted.length >> 1] || 0.5;
  for (let i = 0; i < shape.lum.length; i++) {
    const up = shape.n[i * 3 + 1];
    const deep = clamp(dip[i] * 1.5);
    const high = clamp(-dip[i] * 0.9 - 0.12);
    let tone = lerp(finish.base, finish.deep, deep * 0.85);
    tone = lerp(tone, finish.high, high * 0.7);
    if (finish.dark && shape.lum[i] < 0.22) tone = lerp(finish.dark, finish.high, high * 0.3);
    const [x, y, z] = shape.p.slice(i * 3, i * 3 + 3);
    const damp = 0.5 + 0.5 * Math.sin(x * 9 + Math.sin(z * 7) * 2) * Math.sin(z * 8 + Math.sin(y * 3) * 1.5);
    const rust = finish.aged ? clamp(ramp(0.45, 0.95, damp) * ramp(0.75, -0.3, up) * 0.75 + deep) : 0;
    if (rust) tone = lerp(tone, finish.aged, rust * 0.8);
    const mark = finish.dark ? 1 : mix(1, clamp(shape.lum[i] / usual, 0.25, 1.25), finish.marks);
    const eye = shape.eye[i] > 0.3 ? 0.42 : 1;
    const speck = finish.speck ? 1 + (grit(i) - 0.5) * finish.speck * 2 : 1;
    const k = mark * eye * speck * (0.94 + 0.06 * up);
    color.push(...tone.map((v) => v * k));
    shine.push(finish.shine * (1 - 0.55 * Math.max(deep, rust)));
  }
  return { ...shape, color, shine };
}

function band([r0, y0], [r1, y1]) {
  const [p, n, index] = [[], [], []];
  const [out, up] = [y1 - y0, r0 - r1];
  const long = Math.hypot(out, up);
  for (let i = 0; i <= SIDES; i++) {
    const [sin, cos] = [Math.sin((TAU * i) / SIDES), Math.cos((TAU * i) / SIDES)];
    p.push(sin * r0, y0, cos * r0, sin * r1, y1, cos * r1);
    for (let k = 0; k < 2; k++) n.push((sin * out) / long, up / long, (cos * out) / long);
    if (i === SIDES) break;
    const a = i * 2;
    index.push(a, a + 2, a + 3);
    if (r1 > 0) index.push(a, a + 3, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
  return g.setIndex(index);
}
const SIDES = 32;
function plinth(finish, foot) {
  const metal = finish.shine > 0.8 && finish !== FINISH.obsidian;
  const stone = metal ? "#d9d2c2" : finish === FINISH.obsidian ? "#cbb79a" : "#6d717b";
  const { height } = PLINTH;
  const top = foot - 0.1;
  const drum = top - 0.045;
  const rings = [[foot, 0], [foot, 0.1], [foot - 0.03, 0.125], [top - 0.02, 0.135], [drum, 0.16], [drum, height - 0.12], [top - 0.02, height - 0.09], [top + 0.02, height - 0.08], [top + 0.02, height - 0.02], [top, height], [0, height]];
  const parts = rings.slice(1).map((ring, i) => part(band(rings[i], ring), placed(0, 0, 0), stone, 0.12));
  const add = (geometry, color, shine, ...at) => parts.push(part(geometry, placed(...at), color, shine));
  const box = new THREE.BoxGeometry();
  const dot = new THREE.SphereGeometry(1, 6, 4);
  const y = 0.135 + (height - 0.09 - 0.135) / 2;
  const [brass, dark] = ["#d9a441", "#7c5418"];
  add(box, dark, 0.7, 0, y, drum - 0.012, 0.44, 0.19, 0.07);
  add(box, brass, 0.95, 0, y, drum + 0.026, 0.4, 0.15, 0.02);
  add(dot, dark, 0.7, 0, y - 0.018, drum + 0.036, 0.034, 0.026, 0.008);
  for (const [px, py] of [[-0.04, 0.012], [-0.015, 0.034], [0.015, 0.034], [0.04, 0.012]]) add(dot, dark, 0.7, px, y + py, drum + 0.036, 0.012, 0.014, 0.008);
  for (const side of [-1, 1]) add(box, dark, 0.7, side * 0.125, y, drum + 0.036, 0.09, 0.014, 0.006);
  return parts;
}

function joined(shapes, parts) {
  const all = { p: [], n: [], color: [], shine: [], index: [] };
  for (const shape of shapes) {
    const from = all.p.length / 3;
    for (const key of ["p", "n", "color", "shine"]) for (const v of shape[key]) all[key].push(v);
    for (const i of shape.index) all.index.push(i + from);
  }
  const v = new THREE.Vector3();
  for (const { geometry, matrix, color, shine } of parts) {
    const from = all.p.length / 3;
    const turn = new THREE.Matrix3().getNormalMatrix(matrix);
    const { position, normal } = geometry.attributes;
    const tint = rgb(color);
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(matrix);
      all.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(normal, i).applyMatrix3(turn).normalize();
      all.n.push(v.x, v.y, v.z);
      all.color.push(...tint);
      all.shine.push(shine);
    }
    for (const i of geometry.index.array) all.index.push(i + from);
  }
  const g = new THREE.BufferGeometry();
  for (const [name, key, size] of [["position", "p", 3], ["normal", "n", 3], ["color", "color", 3], ["shine", "shine", 1]]) g.setAttribute(name, new THREE.Float32BufferAttribute(all[key], size));
  g.setIndex(all.index);
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

function withParts(shape, parts) {
  const v = new THREE.Vector3();
  for (const { geometry, matrix } of parts) {
    const from = shape.p.length / 3;
    const turn = new THREE.Matrix3().getNormalMatrix(matrix);
    const { position, normal } = geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(matrix);
      shape.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(normal, i).applyMatrix3(turn).normalize();
      shape.n.push(v.x, v.y, v.z);
      shape.lum.push(shape.lum[0]);
      shape.eye.push(0);
    }
    for (const i of geometry.index.array) shape.index.push(i + from);
  }
  return shape;
}
function stood(shape, size, shift = 0) {
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < shape.p.length; i++) {
    low[i % 3] = Math.min(low[i % 3], shape.p[i]);
    high[i % 3] = Math.max(high[i % 3], shape.p[i]);
  }
  let [near, far] = [Infinity, -Infinity];
  for (let i = 0; i < shape.p.length; i += 3)
    if (shape.p[i + 1] < low[1] + (high[1] - low[1]) * 0.06) {
      near = Math.min(near, shape.p[i]);
      far = Math.max(far, shape.p[i]);
    }
  const k = size / (high[1] - low[1]);
  const middle = mix((near + far) / 2, (low[0] + high[0]) / 2, 0.45) + shift;
  for (let i = 0; i < shape.p.length; i += 3) {
    const [x, y, z] = [shape.p[i] - middle, shape.p[i + 1] - low[1], shape.p[i + 2]];
    shape.p[i] = z * k;
    shape.p[i + 1] = y * k + PLINTH.height - 0.012;
    shape.p[i + 2] = x * k;
    const [nx, nz] = [shape.n[i], shape.n[i + 2]];
    shape.n[i] = nz;
    shape.n[i + 2] = nx;
  }
  for (let i = 0; i < shape.index.length; i += 3) [shape.index[i], shape.index[i + 1]] = [shape.index[i + 1], shape.index[i]];
  return shape;
}

const shelf = new Map();
const keep = (id, geometry) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.name = id;
  shelf.set(id, mesh);
};
export function carve(id) {
  const { finish: name, size, shift, foot = PLINTH.foot } = LOOKS[id];
  const finish = FINISH[name];
  const made = sculpt(STATUES[id].sp, GRAIN);
  const extras = POSES[id](made);
  const body = lighter(frozen(made), MOST_FACES);
  const shape = stood(withParts(body, extras?.(body) || []), size, shift);
  return joined([colored(shape, finish)], plinth(finish, foot));
}
function statue(id) {
  if (!shelf.has(id)) keep(id, carve(id));
  return shelf.get(id).clone();
}
const coming = new Map();
export function bringStatue(id) {
  if (shelf.has(id)) return Promise.resolve();
  if (!coming.has(id))
    coming.set(
      id,
      fetch("m/estatuas/" + id + ".bin")
        .then((answer) => (answer.ok ? answer.arrayBuffer() : Promise.reject(new Error(answer.status))))
        .then((buffer) => shelf.has(id) || keep(id, openStatue(buffer)))
        .catch(() => coming.delete(id)),
    );
  return coming.get(id);
}
export const statues = Object.fromEntries(Object.keys(STATUES).map((id) => [id, () => statue(id)]));
