import * as THREE from "three";
import { bigWorks } from "./works-yard.js";
import { rng } from "./rng.js";
import { AUTHORED_SCALE } from "./scale.js";
import { boulder, breeze, foliage, grassTuft, skirt } from "./nature.js";
import { FACE, FORMS } from "./people.js";
import { snowy } from "./snow.js";
import { RAINBOW } from "./content/skins.js";
import { garden as greenhouse } from "./garden.js";
import { packProps, toppers } from "./pack-props.js";

const tau = Math.PI * 2;
const r = rng(915);
function paint(size, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  draw(ctx, size);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
// Layered ground cover, with matching edges so adjoining tiles can share a map.
export function surface(kind) {
  return paint(512, (ctx, full) => {
    const w = full / 2;
    ctx.scale(2, 2);
    const grass = kind === "grass",
      timber = kind === "wood",
      path = kind === "path";
    ctx.fillStyle = grass ? "#f3f7d9" : timber ? "#f6ebd9" : path ? "#ecd9b3" : "#f9eedb";
    ctx.fillRect(0, 0, w, w);
    for (let i = 0; i < 165; i++) {
      const x = r() * w,
        y = r() * w,
        d = 4 + r() * 43;
      for (const dx of [-w, 0, w])
        for (const dy of [-w, 0, w]) {
          if (x + dx < -d || x + dx > w + d || y + dy < -d || y + dy > w + d) continue;
          const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, d);
          g.addColorStop(0, i % 2 ? "#fffadd26" : grass ? "#28522e1e" : "#74402826");
          g.addColorStop(1, "#ffffff00");
          ctx.fillStyle = g;
          ctx.fillRect(x + dx - d, y + dy - d, 2 * d, 2 * d);
        }
    }
    if (path) {
      for (let row = 0; row < 8; row++)
        for (let col = -1; col < 4; col++) {
          const x = col * 64 + (row % 2) * 32,
            y = row * 32;
          ctx.beginPath();
          ctx.roundRect(x + 1, y + 1, 62, 30, 5);
          ctx.fillStyle = ["#bd7b4526", "#ffffff26", "#dba76831", "#ebbd8a45"][Math.floor(r() * 4)];
          ctx.fill();
          ctx.strokeStyle = "#99683c61";
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.fillStyle = "#fff6cb82";
          ctx.fillRect(x + 6, y + 3, 50, 1.8);
        }
    }
    for (let i = 0; i < (timber ? 830 : grass ? 9000 : 6500); i++) {
      const x = r() * w,
        y = r() * w;
      ctx.beginPath();
      ctx.moveTo(x, y);
      if (timber) ctx.bezierCurveTo(x + 12, y + 2, x + 17, y - 1, x + 18 + 45 * r(), y + r() * 2);
      else if (grass) {
        const h = 2 + r() * 4;
        ctx.lineTo(x + r() * 3, y - h);
        ctx.lineTo(x + 1.1, y);
      } else ctx.lineTo(x + 1 + r() * 2, y + r());
      ctx.strokeStyle = ctx.fillStyle = r() < 0.47 ? "#49361a28" : "#fffacd55";
      ctx.lineWidth = 0.35 + r();
      if (grass) ctx.fill();
      else ctx.stroke();
    }
  });
}
export const clump = () => grassTuft();

export function pond(capacity, tile) {
  const time = { value: 0 },
    waves = { value: Array.from({ length: 24 }, () => new THREE.Vector4(0, 0, -99, 0)) },
    edges = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4),
    murk = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
  const geo = new THREE.BoxGeometry(tile, 0.4, tile);
  geo.setAttribute("shore", edges);
  geo.setAttribute("murk", murk);
  const mat = new THREE.MeshPhongMaterial({ color: "#ffffff", shininess: 48, specular: "#72b5bc" });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.rippleTime = time;
    shader.uniforms.waves = waves;
    const vary = "varying vec2 vPond; varying float vSurface; varying vec4 vEdge; varying vec4 vShore; varying vec4 vMurk;\n";
    shader.vertexShader =
      vary +
      "attribute vec4 shore;\nattribute vec4 murk;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
 #include <begin_vertex>
 vPond = (instanceMatrix*vec4(position,1.)).xz;
 vShore=shore;
 vMurk=murk;
 vEdge=vec4(1.+position.x,1.-position.x,1.+position.z,1.-position.z);
 vSurface=normal.y;
 `,
      );
    // Compute the closest dry edge in the fragment, never along an internal tile seam.
    shader.fragmentShader =
      vary +
      "uniform float rippleTime;\nuniform vec4 waves[24];\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
 #include <color_fragment>
 vec4 dist=vEdge+3.*vShore;
 float d=min(min(dist.x,dist.y),min(dist.z,dist.w));
 vec2 p=vPond;
 float t=rippleTime;
 float ripple=sin(p.y*8.+p.x*2.+t*1.4+sin(p.x*3.-t*.55))*.5+.5;
 float wave=sin(p.x*2.8-p.y*1.65+t*.95+sin(p.y*2.6+t*.7))*.5+.5;
 float shimmer=sin(p.x*4.6+p.y*1.1+cos(p.y*5.-t)+t*.84)*.5+.5;
 float curl=.035*sin(p.y*5.+t)+.02*sin(p.x*6.-t);
 float beach=1.-smoothstep(.03,.56,d+curl);
 vec3 deep=mix(vec3(.018,.31,.42),vec3(.026,.48,.55),wave*.56+ripple*.24);
 deep=mix(deep,vMurk.rgb+vec3(.012,.022,.008)*wave,vMurk.a);
 vec3 water=mix(deep,mix(vec3(.21,.77,.66),vMurk.rgb*2.6+.02,vMurk.a),beach);
 water+=.265*smoothstep(.91,.987,ripple)*smoothstep(.67,.92,shimmer)*smoothstep(.2,.9,wave);
 water+=.27*(1.-smoothstep(.008,.031,abs(d+curl-.063)));
 float wk=0.;
 for(int i=0;i<24;i++){vec4 w=waves[i];float age=(t-w.z)/1.7;if(age<0.||age>1.)continue;float rad=w.w*(.18+age*.62);float dd=abs(length(p-w.xy)-rad);wk+=(1.-smoothstep(.0,.045+w.w*.02,dd))*(1.-age)*(1.-age);}
 water+=vec3(.55,.62,.6)*min(wk,1.)*.7;
 diffuseColor.rgb=mix(deep,water,max(0.,vSurface));
 `,
      ).replace(
        "#include <lights_fragment_end>",
        "#include <lights_fragment_end>\n reflectedLight.directSpecular*=1.-.8*vMurk.a;",
      );
  };
  const mesh = new THREE.InstancedMesh(geo, mat, capacity);
  mesh.frustumCulled = false;
  return { mesh, time, edges, murk, waves };
}

// Bake props into a single vertex-colored mesh. Identical placements reuse
// geometry, so adding a flower bed costs one draw, even with all the petals.
const propMaterial = snowy(breeze(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, shadowSide: THREE.DoubleSide })), 0.8);
const primitives = new Map();
export class Model {
  p = [];
  n = [];
  color = [];
  sway = [];
  indices = [];
  add(g, color, x, y, z, a = 1, b = 1, c = 1, rx = 0, ry = 0, rz = 0) {
    const p = g.attributes.position,
      n = g.attributes.normal;
    const offset = this.p.length / 3,
      turned = rx || ry || rz ? new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)) : null,
      v = new THREE.Vector3();
    const col = new THREE.Color(color);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      v.set(v.x * a, v.y * b, v.z * c);
      if (turned) v.applyQuaternion(turned);
      this.p.push(v.x + x, v.y + y, v.z + z);
      v.fromBufferAttribute(n, i);
      v.set(v.x / a, v.y / b, v.z / c).normalize();
      if (turned) v.applyQuaternion(turned);
      this.n.push(v.x, v.y, v.z);
      const k = (0.92 + 0.08 * v.y) * (g.attributes.color?.getX(i) ?? 1);
      this.color.push(col.r * k, col.g * k, col.b * k);
    }
    for (let i = 0; i < (g.index?.count || p.count); i++)
      this.indices.push(offset + (g.index ? g.index.getX(i) : i));
  }
  block(...v) {
    this.add(cube, ...v);
  }
  oval(...v) {
    this.add(Math.max(v[4] ?? 1, v[5] ?? 1, v[6] ?? 1) <= SMALL_PART_M ? pebble : ball, ...v);
  }
  leaves(...v) {
    foliage(this, ...v);
  }
  pole(...v) {
    this.add(Math.max(v[4] ?? 1, v[6] ?? 1) <= SMALL_PART_M ? twig : cylinder, ...v);
  }
  mesh() {
    const g = new THREE.BufferGeometry();
    for (const [k, v] of [
      ["position", this.p],
      ["normal", this.n],
      ["color", this.color],
    ])
      g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3));
    if (this.sway.length)
      g.setAttribute("sway", new THREE.Float32BufferAttribute(Float32Array.from({ length: this.p.length / 3 }, (_, i) => this.sway[i] || 0), 1));
    g.setIndex(this.indices);
    const o = new THREE.Mesh(g, propMaterial);
    o.castShadow = o.receiveShadow = true;
    return o;
  }
}
const SMALL_PART_M = 0.1;
const cube = new THREE.BoxGeometry(),
  ball = new THREE.SphereGeometry(1, 14, 10),
  pebble = new THREE.SphereGeometry(1, 6, 4),
  cylinder = new THREE.CylinderGeometry(1, 1, 1, 12),
  twig = new THREE.CylinderGeometry(1, 1, 1, 6),
  stone = boulder(2, 31),
  bigStone = boulder(3, 77, 13);
function cached(name, draw) {
  if (!primitives.has(name)) {
    const m = new Model();
    draw(m);
    primitives.set(name, m.mesh());
  }
  return primitives.get(name).clone();
}
const WAVE_EVERY = 23;
const CLERK = { y: 0.63, z: -0.12, arm: [0.335, 0.86, 0.02] };
function withClerk(stand, name, { shirt, apron, skin, hair, style, hat = null, turn = 0 }) {
  const body = cached("clerk-" + name, (m) => {
    m.add(FORMS.torso, shirt, 0, 0.5, 0, 1.12, 1, 1.04);
    m.block(apron, 0, 0.42, 0.235, 0.36, 0.62, 0.05);
    for (const s of sides) m.block(apron, s * 0.13, 0.8, 0.19, 0.05, 0.3, 0.05, -0.2, 0, 0);
    m.add(FORMS.head, skin, 0, 1.28, 0);
    m.add(FACE.eyes, "#2a1a18", 0, 1.28, 0);
    m.add(FACE.smile, "#9c4a3c", 0, 1.268, 0.024);
    m.add(FORMS[hat ? "tuck" : style], hair, 0, 1.3, 0);
    if (hat) m.add(FORMS.visor, hat, 0, 1.33, 0);
    m.add(FORMS.upper, shirt, -0.345, 0.86, 0.02, 1, 1, 1, -0.35, 0, -0.13);
    m.add(FORMS.fore, skin, -0.4, 0.49, 0.17, 1, 0.9, 1, -1.35, 0.35, 0);
    m.add(FORMS.hand, skin, -0.4, 0.49, 0.17, 1, 0.9, 1, -1.35, 0.35, 0);
  });
  const arm = cached("clerk-arm-" + name, (m) => {
    m.add(FORMS.upper, shirt, 0, 0, 0);
    m.add(FORMS.fore, skin, 0, -0.38, 0, 1, 0.9, 1, -1.15, 0, 0);
    m.add(FORMS.hand, skin, 0, -0.38, 0, 1, 0.9, 1, -1.15, 0, 0);
  });
  const clerk = new THREE.Group(),
    whole = new THREE.Group();
  arm.position.set(...CLERK.arm);
  arm.rotation.set(-0.35, 0, 0.13);
  clerk.position.set(0, CLERK.y, CLERK.z);
  clerk.scale.setScalar(0.85);
  clerk.add(body, arm);
  whole.add(stand, clerk);
  const offset = name.length * 5.3;
  whole.userData.greet = (t) => {
    const now = (t + offset) % WAVE_EVERY,
      up = Math.min(1, Math.max(0, Math.min(now, 2.6 - now) * 3)),
      lift = up * up * (3 - 2 * up);
    clerk.rotation.y = turn + 0.3 * Math.sin((t + offset) * 0.35);
    arm.rotation.set(-0.35 - 1.75 * lift, 0, 0.13 + lift * (0.35 + 0.22 * Math.sin(t * 9)));
  };
  whole.userData.greet(WAVE_EVERY - offset + 8);
  return whole;
}
const bark = "#875537",
  timber = "#c08850",
  cream = "#fff1c1",
  metal = "#35514a";
const sides = [-1, 1];
const summerLeaf = ["#2c6636", "#3f8439", "#5fa03b", "#8abb45", "#b3d05a"];
function puff(m, tones, x, y, z, a, b = a * 0.8, c = a, count = Math.round(70 + a * 60), size = 0.2 + a * 0.13, options) {
  m.oval(tones[0], x, y, z, a * 0.88, b * 0.88, c * 0.88);
  m.leaves(tones, x, y, z, a, b, c, count, size, options);
}
function crown(m, x, y, z, s) {
  puff(m, summerLeaf, x, y, z, s * 0.98, s * 0.78);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7 + x;
    puff(m, summerLeaf, x + Math.cos(a) * s * 0.52, y + s * (0.16 + (i % 2) * 0.24), z + Math.sin(a) * s * 0.52, s * 0.52, s * 0.46, s * 0.52, 38, 0.17 + s * 0.09);
  }
}
function petal(m, x, y, z, k, color) {
  m.pole("#478035", x, y * 0.5, z, 0.021, y, 0.021);
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5;
    m.oval(color, x + Math.cos(a) * k, y, z + Math.sin(a) * k, k * 0.88, k * 0.44, k * 0.88);
  }
  m.oval("#ffb435", x, y + 0.03, z, k * 0.82, k * 0.7, k * 0.82);
}
export const works = {
  build: (...order) => (yard ??= bigWorks({ cached, roof, rod, pawSign, bark, timber, cream, metal })).build(...order),
};
let yard = null;
export const props = {
  ...greenhouse({ cached, puff, bark, timber, cream, metal }),
  ...packProps({ cached, metal }),
  tronco: () =>
    cached("log", (m) => {
      m.pole("#674432", 0, 0.351, 0, 0.346, 1.781, 0.346, 0, 0, Math.PI / 2);
      for (let i = 0; i < 10; i++) {
        const a = (tau * i) / 10;
        m.pole(
          i % 2 ? bark : "#976445",
          0,
          0.354 + 0.301 * Math.sin(a),
          0.301 * Math.cos(a),
          0.062,
          1.76,
          0.062,
          0,
          0,
          Math.PI / 2,
        );
      }
      for (const side of sides)
        for (let i = 0; i < 5; i++) {
          const r = 0.303 - i * 0.064;
          m.pole(
            i % 2 ? "#c58d58" : "#edbe7c",
            side * (0.895 + i * 0.005),
            0.351,
            0,
            r,
            0.012,
            r,
            0,
            0,
            Math.PI / 2,
          );
        }
      m.pole(bark, -0.32, 0.703, 0, 0.109, 0.349, 0.106, 0, 0, -0.61);
      m.oval("#8bb343", -0.12, 0.812, 0, 0.159, 0.055, 0.081, 0.47);
    }),
  fuente: () =>
    cached("fountain", (m) => {
      const light = "#eee0bc",
        sandstone = "#c7a179",
        pool = "#45c8ce";
      for (const [r, y, h, c] of [
        [1, 0.084, 0.16, "#a77a58"],
        [0.935, 0.228, 0.18, sandstone],
        [0.953, 0.366, 0.143, light],
        [0.846, 0.451, 0.034, pool],
        [0.321, 0.508, 0.109, light],
        [0.177, 0.921, 0.822, sandstone],
        [0.224, 1.23, 0.13, light],
        [0.347, 1.336, 0.127, sandstone],
        [0.491, 1.446, 0.143, light],
        [0.43, 1.529, 0.028, pool],
      ])
        m.pole(c, 0, y, 0, r, h, r);
      m.oval("#77e6e9", 0, 1.706, 0, 0.057, 0.273, 0.055);
      for (let i = 0; i < 6; i++) {
        const a = (tau * i) / 6;
        const at = (d, y) => new THREE.Vector3(d * Math.cos(a), y, d * Math.sin(a));
        const flow = new THREE.CatmullRomCurve3([
          at(0.347, 1.52),
          at(0.542, 1.556),
          at(0.659, 1.327),
          at(0.74, 0.472),
        ]);
        m.add(new THREE.TubeGeometry(flow, 10, 0.024, 5, false), "#78e4f8", 0, 0, 0);
        m.oval("#b7f6ec", ...at(0.74, 0.48).toArray(), 0.093, 0.04, 0.09);
        m.oval("#7edeee", ...at(0.124, 1.875 + 0.087 * Math.sin(i * 9)).toArray(), 0.045, 0.068, 0.044);
      }
    }),

  arbol: () =>
    cached("oak", (m) => {
      m.add(new THREE.CylinderGeometry(0.128, 0.256, 2.88, 9), bark, 0, 1.44, 0);
      for (const s of sides) {
        m.pole(bark, s * 0.36, 2.36, s * 0.13, 0.095, 1.45, 0.095, 0, 0, -s * 0.61);
        crown(m, s * 0.68, 3.05 + s * 0.14, s * 0.2, 0.8);
      }
      crown(m, -0.04, 3.7, 0, 1.02);
      for (let i = 0; i < 6; i++)
        m.oval("#629739", Math.cos(i) * 0.31, 0.093, Math.sin(i) * 0.29, 0.19, 0.16, 0.135);
    }),
  sinHojas: () =>
    cached("eaten", (m) => {
      m.add(new THREE.CylinderGeometry(0.1, 0.27, 3.1, 9), bark, 0, 1.55, 0);
      for (const s of sides) {
        m.pole(bark, s * 0.42, 2.46, s * 0.15, 0.09, 1.6, 0.09, 0, 0, -s * 0.61);
        m.pole(bark, s * 0.2, 3.3, -s * 0.24, 0.07, 1.1, 0.07, s * 0.5, 0, -s * 0.3);
        m.pole(bark, s * 1.02, 3.22, s * 0.3, 0.05, 0.8, 0.05, s * 0.3, 0, -s * 0.15);
      }
      for (let i = 0; i < 9; i++) m.oval(i % 2 ? "#8fae45" : "#6f9a3a", Math.cos(i * 2.4) * (0.5 + 0.09 * i), 2.9 + 0.16 * (i % 5), Math.sin(i * 2.4) * 0.5, 0.15, 0.07, 0.1, i);
    }),
  pino: () =>
    cached("pine", (m) => {
      m.pole(bark, 0, 0.83, 0, 0.185, 1.66, 0.185);
      for (let i = 0; i < 5; i++) {
        const w = 1.2 - i * 0.185;
        const color = ["#245c43", "#236b46", "#2d794b", "#3a8c52", "#589e58"][i];
        m.add(skirt(w, 1.5, 9), color, 0, 1.72 + i * 0.56, 0, 1, 1, 1, 0, i * 0.7, 0);
      }
    }),
  arbusto: () =>
    cached("shrub", (m) => {
      puff(m, summerLeaf, 0, 0.42, 0, 0.66, 0.5, 0.66, 90, 0.24);
      puff(m, summerLeaf, 0.34, 0.34, 0.22, 0.4, 0.34, 0.4, 40, 0.2);
      for (let i = 0; i < 10; i++)
        m.oval(
          "#ff8460",
          0.62 * Math.cos(i * 2.4),
          0.44 + 0.28 * r(),
          0.62 * Math.sin(i * 2.4),
          0.068,
          0.064,
          0.068,
        );
    }),
  flores: () =>
    cached("flowers", (m) => {
      m.pole("#81583d", 0, 0.095, 0, 0.77, 0.19, 0.77);
      for (let i = 0; i < 16; i++) {
        const a = (tau * i) / 16;
        m.pole(
          i % 2 ? timber : "#ae6d3b",
          Math.cos(a) * 0.776,
          0.132,
          Math.sin(a) * 0.776,
          0.161,
          0.26,
          0.161,
        );
      }
      for (let i = 0; i < 13; i++) {
        const d = Math.sqrt(i / 13) * 0.627,
          x = d * Math.sin(i * 2.4),
          z = d * Math.cos(i * 2.4);
        m.oval("#599436", x, 0.245, z, 0.194, 0.158, 0.174);
        petal(m, x, 0.4 + r() * 0.23, z, 0.091, ["#f56463", "#fff7db", "#ffb430", "#c261b6"][i % 4]);
      }
    }),
  juguete: () =>
    cached("ball", (m) => {
      for (let i = 0; i < 8; i++)
        m.add(
          new THREE.SphereGeometry(0.616, 6, 20, (i * tau) / 8, tau / 8),
          [cream, "#e64c34", cream, "#2898c0", cream, "#ffc23b", cream, "#38a782"][i],
          0,
          0.628,
          0,
          1,
          1,
          1,
          0.18,
          0,
          -0.48,
        );
      m.oval("#ed6743", 0.272, 1.156, 0.094, 0.117, 0.058, 0.114, 0, 0, -0.46);
    }),
  agua: (diet, empty = false) =>
    cached(empty ? "trough-empty" : "trough", (m) => {
      if (empty) m.block("#6b4a30", 0, 0.12, 0, 1.52, 0.06, 0.796);
      else m.block("#3c95ad", 0, 0.364, 0, 1.52, 0.331, 0.796);
      for (const s of sides) {
        m.block(timber, 0, 0.306, s * 0.432, 1.76, 0.517, 0.09);
        m.block(bark, s * 0.818, 0.306, 0, 0.114, 0.518, 0.8);
        m.block("#eab271", 0, 0.585, s * 0.433, 1.77, 0.07, 0.115);
        for (const x of [-0.61, 0.61]) {
          m.block(metal, x, 0.3, s * 0.489, 0.081, 0.55, 0.037);
          m.oval("#b6c8bc", x, 0.458, s * 0.512, 0.031, 0.034, 0.019);
        }
      }
      for (let i = 0; i < (empty ? 0 : 5); i++)
        m.oval("#a0e5ea", r() - 0.5, 0.532, r() * 0.6 - 0.3, 0.07 + r() * 0.12, 0.009, 0.021);
    }),
  comida: (diet = "fruit", empty = false) =>
    cached("feeder-" + (empty ? "empty" : diet), (m) => {
      m.block("#915832", 0, 0.164, 0, 1.5, 0.246, 0.92);
      for (const s of sides)
        for (let i = 0; i < 2; i++) {
          m.block(i ? timber : bark, 0, 0.24 + i * 0.214, 0.435 * s, 1.56, 0.18, 0.082);
          m.block(timber, s * 0.72, 0.24 + i * 0.214, 0, 0.082, 0.18, 0.801);
        }
      if (!empty) FILLINGS[diet](m);
    }),
  sombra: () =>
    cached("umbrella", (m) => {
      m.pole(bark, 0, 1.296, 0, 0.066, 2.6, 0.066);
      m.pole("#bc9165", 0, 0.1, 0, 0.254, 0.2, 0.254);
      for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12,
          color = i % 2 ? "#f9663d" : cream;
        m.add(
          new THREE.SphereGeometry(1, 4, 7, a, tau / 12, 0, Math.PI * 0.5),
          color,
          0,
          2.41,
          0,
          1.493,
          0.715,
          1.493,
        );
        m.oval(
          color,
          -Math.cos(a + tau / 24) * 1.443,
          2.407,
          Math.sin(a + tau / 24) * 1.443,
          0.411,
          0.144,
          0.084,
          0,
          a + tau / 24 + Math.PI / 2,
        );
      }
      m.oval("#ffbf37", 0, 3.133, 0, 0.115, 0.121, 0.115);
    }),
  banco: () =>
    cached("bench", (m) => {
      for (let i = -1; i <= 1; i++) m.block(timber, 0, 0.636, 0.206 * i, 1.785, 0.09, 0.18);
      for (const s of sides) {
        m.block(metal, s * 0.663, 0.778, -0.297, 0.084, 1.104, 0.088, -0.138);
        for (const z of [-0.21, 0.21]) m.block(metal, s * 0.663, 0.3, z, 0.11, 0.6, 0.105);
        m.block(metal, s * 0.663, 0.543, 0, 0.122, 0.09, 0.643);
        m.block("#b5773c", 0, 1.052 + s * 0.13, -0.311 - s * 0.02, 1.785, 0.226, 0.087, -0.138);
      }
    }),
  piedra: () =>
    cached("rock", (m) => {
      m.add(bigStone, "#928c81", 0, 0.428, 0, 0.897, 0.651, 0.663, 0.143, 0.4, 0.12);
      m.add(bigStone, "#b5a18c", 0.601, 0.221, 0.519, 0.409, 0.372, 0.37, 0.6, 0.14, 0.8);
      for (let i = 0; i < 5; i++)
        m.oval("#788b43", r() * 0.6 - 0.3, 0.955, r() * 0.4 - 0.2, 0.226, 0.044, 0.146);
    }),
};

const drawSign = (ctx, w, words) => {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#16483f";
  ctx.fillRect(0, 0, w, w);
  ctx.strokeStyle = "#ffc854";
  ctx.lineWidth = 10;
  ctx.strokeRect(9, 35, 494, 442);
  ctx.fillStyle = "#fff4d2";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.scale(1, 4.06);
  ctx.font = "900 96px system-ui";
  ctx.font = "900 " + Math.min(96, Math.floor((96 * 640) / ctx.measureText(words).width)) + "px system-ui";
  ctx.fillText(words, 256, 63, 426);
};
const signTexture = paint(512, (ctx, w) => drawSign(ctx, w, "ZOORITO"));
let signWords = "ZOORITO";
export function setSignText(words) {
  if (words === signWords) return;
  signWords = words;
  drawSign(signTexture.image.getContext("2d"), 512, words);
  signTexture.needsUpdate = true;
}
const signMat = new THREE.MeshLambertMaterial({ map: signTexture });
const ticketTexture = paint(512, (ctx, w) => drawSign(ctx, w, "ENTRADAS"));
const ticketMat = new THREE.MeshLambertMaterial({ map: ticketTexture });
const ticketShape = new THREE.PlaneGeometry(2.3, 0.57);
export const ticketSign = () => {
  const sign = new THREE.Mesh(ticketShape.clone(), ticketMat);
  sign.name = "ticket-sign";
  return sign;
};
const OAK_GATE = { c: ["#875537", "#5e3b27", "#aa5731", "#e65532", "#ffc54e"] };
export function entrance(name = "madera", { c: [post, board, roof, left, right], bloom, rainbow, topper } = OAK_GATE) {
  const g = new THREE.Group();
  g.add(
    cached("entrance-" + name, (m) => {
      for (const side of sides) {
        const x = 2.36 * side;
        m.block(post, x, 2.14, 0, 0.464, 4.25, 0.56);
        for (let i = 0; i < 3; i++)
          m.block(
            i % 2 ? "#be9370" : "#deb480",
            x,
            0.18 + i * 0.36,
            0,
            0.91 - i * 0.081,
            0.353,
            0.934 - i * 0.082,
          );
        m.block(cream, x, 3.41, 0, 0.533, 0.13, 0.617);
        m.block(name === "madera" ? timber : post, x, 4.45, 0, 0.61, 0.4, 0.66);
        m.block(post, x - side * 0.48, 3.12, 0, 0.21, 1.59, 0.31, 0, 0, side * 0.79);
        m.pole(metal, x, 5.18, 0, 0.044, 1.49, 0.044);
        m.block(side < 0 ? left : right, x + side * 0.43, 5.57, 0, 0.83, 0.48, 0.074);
        m.oval("#ffc04a", x, 5.94, 0, 0.098, 0.097, 0.097);
      }
      m.block(board, 0, 4.063, 0, 5.95, 1.13, 0.54);
      if (rainbow) for (let i = 0; i < 6; i++) m.block(RAINBOW[i], -2.6 + i * 1.04, 4.704, 0, 1.04, 0.24, 0.9);
      else m.block(roof, 0, 4.704, 0, 6.236, 0.174, 0.856);
      if (bloom)
        for (const side of sides)
          for (let i = 0; i < 26; i++) {
            const turn = i * 1.1, y = 0.9 + i * 0.12, x = 2.36 * side + Math.cos(turn) * 0.34, z = Math.sin(turn) * 0.38;
            m.oval(i % 2 ? "#4f8f45" : "#6fae52", x, y, z, 0.17, 0.12, 0.16);
            if (i % 2 === 0) m.oval([left, right, "#fff3e6"][(i / 2) % 3], x + Math.cos(turn) * 0.1, y + 0.04, z + Math.sin(turn) * 0.12, 0.1, 0.09, 0.1);
          }
      m.block("#ffb94a", 0, 4.823, 0, 6.024, 0.076, 0.655);
      if (topper) toppers[topper](m);
    }),
  );
  for (const d of sides) {
    const board = new THREE.Mesh(new THREE.PlaneGeometry(5.7, 1.062), signMat);
    board.rotation.y = d === 1 ? 0 : Math.PI;
    board.position.set(0, 4.05, d * 0.349);
    g.add(board);
  }
  return g;
}

export function hipRoof(color) {
  const m = new Model();
  const tone = new THREE.Color(color);
  const shade = (k) => "#" + tone.clone().multiplyScalar(k).getHexString();
  const rows = 6;
  m.block("#f3e6c8", 0, 0.04, 0, 3.76, 0.12, 3.36);
  for (let row = 0; row < rows; row++) {
    const k = 1 - row / rows;
    const y = 0.13 + row * 0.19;
    for (const turned of [false, true]) {
      const half = (turned ? 1.62 : 1.82) * k + 0.1;
      const edge = (turned ? 1.82 : 1.62) * k + 0.1;
      const tiles = Math.max(2, Math.round(half * 4.4));
      const w = (half * 2) / tiles;
      for (const s of sides)
        for (let i = 0; i < tiles; i++) {
          const along = -half + w * (i + 0.5);
          const lit = shade(0.86 + ((i * 7 + row * 5) % 4) * 0.07);
          if (turned) m.block(lit, s * (edge - 0.14), y, along, 0.4, 0.075, w * 0.94, 0, 0, -s * 0.56);
          else m.block(lit, along, y, s * (edge - 0.14), w * 0.94, 0.075, 0.4, s * 0.56, 0, 0);
        }
    }
  }
  m.add(new THREE.ConeGeometry(2.3, 1.12, 4), shade(0.6), 0, 0.6, 0, 1.06, 1, 0.95, 0, Math.PI / 4, 0);
  m.block("#f3e6c8", 0, 1.26, 0, 0.42, 0.12, 0.42);
  m.oval("#ffc04a", 0, 1.42, 0, 0.13, 0.13, 0.13);
  return m.mesh().geometry;
}

const HEDGES = {
  desierto: { leaf: ["#6f6a36", "#8f8443", "#b09f55", "#cdbb70"], bloom: ["#f08a5a", "#f4c25a", "#e86f7c"] },
  sabana: { leaf: ["#5d6a2e", "#7f8638", "#a59c46", "#cbb75c"], bloom: ["#f2a93a", "#e8693f", "#fff0b8"] },
  polo: { leaf: ["#2a5a50", "#3f7768", "#6d9d8e", "#b4d0c9"], bloom: ["#ffffff", "#bfe0f2", "#d3433c"] },
  selva: { leaf: ["#1f5a2f", "#2f7a38", "#4f9c40", "#8cc450"], bloom: ["#f0567a", "#ff9a3c", "#fff0b8"] },
  jungla: { leaf: ["#1d5632", "#2b743c", "#469646", "#7fbe54"], bloom: ["#ef4f4a", "#ffb03a", "#e873b4"] },
  pantano: { leaf: ["#44562c", "#5d7436", "#7f9445", "#abb863"], bloom: ["#f4d35e", "#c79be0", "#fff6dc"] },
  islas: { leaf: ["#2a7048", "#46924c", "#79b957", "#bcdc74"], bloom: ["#ff6f91", "#ffc04a", "#ffffff"] },
  montana: { leaf: ["#33593f", "#4c7a4c", "#74995a", "#a9bd72"], bloom: ["#8f9ff0", "#fff6dc", "#f4c85a"] },
  noche: { leaf: ["#23573f", "#35754a", "#559556", "#8ab864"], bloom: ["#cdb8ff", "#fff2c2", "#9fd4ff"] },
};
const KIOSKS = {
  desierto: [["#c96a3e", "#f0dcb4"], ["#2f8f95", "#f0dcb4"]],
  sabana: [["#c58a3a", "#efe0ba"], ["#9c4a2c", "#efe0ba"]],
  rio: [["#2f86a8", "#f3ead6"], ["#d9a441", "#f3ead6"]],
  selva: [["#3f8a4a", "#efe3c4"], ["#d8703a", "#efe3c4"]],
  jungla: [["#2f7a55", "#ecdfbe"], ["#c9512f", "#ecdfbe"]],
  pantano: [["#6a7f3c", "#eae0c2"], ["#8a5a86", "#eae0c2"]],
  polo: [["#3f78b0", "#e9f0f3"], ["#c23f3a", "#e9f0f3"]],
  islas: [["#ef7f5a", "#fdf3dd"], ["#2f9fb0", "#fdf3dd"]],
  montana: [["#7a4a35", "#e8dfcc"], ["#4a6f86", "#e8dfcc"]],
  noche: [["#d9a441", "#efe6d2"], ["#b8583f", "#efe6d2"]],
  refugio: [["#3f8a6a", "#f1ead8"], ["#d08a3f", "#f1ead8"]],
  huerta: [["#d9632f", "#f6ead0"], ["#5a9a45", "#f6ead0"]],
};
const PLOTS = {
  pradera: "#8bb55b", zoo: "#8bb55b", granzoo: "#89b856", rio: "#83b862", selva: "#74ab4f", jungla: "#69a44c",
  pantano: "#8aa35a", polo: "#c3d8d2", islas: "#a9c266", montana: "#97b765", refugio: "#86ba6c", huerta: "#93bd58", noche: "#7cb05e",
};
export const kiosksOf = (biome) => KIOSKS[biome] || [["#d9a441", "#f3ead6"], ["#b8432f", "#f3ead6"]];
export const plotOf = (biome) => PLOTS[biome] || PLOTS.pradera;
export function garden(hx, hz, biome, clear) {
  const { leaf, bloom } = HEDGES[biome] || { leaf: summerLeaf, bloom: ["#ffa423", "#fc7666", "#ffefb1"] };
  const m = new Model();
  const random = rng(71);
  for (const side of sides) {
    for (const horizontal of [true, false]) {
      const edge = horizontal ? hz : hx,
        length = horizontal ? hx : hz;
      for (let i = -length; i <= length; i += 0.55) {
        if (horizontal && side > 0 && Math.abs(i) < 10.8) continue;
        const dist = side * (edge + 1.6 + random() * 0.72);
        const x = horizontal ? i : dist,
          z = horizontal ? dist : i;
        if (clear?.(x, z)) continue;
        const size = 0.29 + random() * 0.48;
        m.add(stone, leaf[0], x, 0.17, z, size * 0.86, size * 0.8, size * 0.86, 0, i, 0);
        m.leaves(leaf, x, 0.17, z, size, size * 0.92, size, 26, 0.2, { floor: -0.1, sway: 0.35 });
        if (random() > 0.52)
          petal(m, x, size + 0.19, z, 0.094, bloom[Math.floor(random() * 3)]);
      }
    }
  }
  return m.mesh();
}

export function gardenBorder(hx, hz, openings) {
  const m = new Model();
  for (const side of sides) {
    for (const horizontal of [true, false]) {
      const edge = horizontal ? hz : hx;
      const length = horizontal ? hx : hz;
      const cuts = openings[horizontal ? (side > 0 ? "south" : "north") : (side > 0 ? "east" : "west")];
      for (let i = -length; i <= length; i += 1.21) {
        const off = side * (edge + 0.12),
          color = i % 2 > 1 ? "#b8946b" : "#ccab7e";
        let parts = [[i - 0.588, i + 0.588]];
        for (const [start, end] of cuts) {
          parts = parts.flatMap(([a, b]) => b <= start || a >= end
            ? [[a, b]]
            : [[a, Math.min(b, start)], [Math.max(a, end), b]].filter(([x, y]) => y - x > 0.001));
        }
        for (const [a, b] of parts) {
          const mid = (a + b) / 2;
          m.block(color, horizontal ? mid : off, 0.035, horizontal ? off : mid,
            horizontal ? b - a : 0.221, 0.13, horizontal ? 0.221 : b - a);
        }
      }
    }
  }
  return m.mesh();
}
export function pathStrip(a, b, w, y) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz) + w;
  const g = new THREE.PlaneGeometry(w, len);
    const m = new THREE.Mesh(g, pathMat);
  m.rotation.x = -Math.PI / 2;
  m.rotation.z = -Math.atan2(dx, dz);
  m.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2);
  m.receiveShadow = true;
  return m;
}
export function worldUV(mat, size) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace(
      "#include <project_vertex>",
      `#include <project_vertex>
      vec4 wuvP = vec4(transformed, 1.0);
      vec3 wuvN = objectNormal;
      #ifdef USE_INSTANCING
      wuvP = instanceMatrix * wuvP;
      wuvN = mat3(instanceMatrix) * wuvN;
      #endif
      wuvP = modelMatrix * wuvP;
      wuvN = normalize(mat3(modelMatrix) * wuvN);
      vMapUv = (abs(wuvN.y) > 0.5 ? wuvP.xz : vec2(wuvP.x + wuvP.z, wuvP.y)) / ${size.toFixed(3)};`,
    );
  };
  mat.customProgramCacheKey = () => "worlduv" + size;
  return mat;
}
const pathMat = snowy(worldUV(new THREE.MeshLambertMaterial({ color: "#e8dfd0", map: surface("path") }), 2), 0.4);

// A single, shared plane grounds animals even when sun shadows are off.
const shadowShape = new THREE.PlaneGeometry(1, 1);
const shadowMat = new THREE.MeshBasicMaterial({
  transparent: true,
  depthWrite: false,
  color: "#482516",
  opacity: 0.39,
  map: paint(64, (ctx) => {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "white");
    gradient.addColorStop(0.55, "#ffffff78");
    gradient.addColorStop(1, "#ffffff00");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }),
});
export function contact(size) {
  const m = new THREE.Mesh(shadowShape, shadowMat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.011;
  m.scale.set(0.62 * size, size, 1);
  return m;
}

// Only one draw call for all the shoreline plants. Choose a dry bank and
// move a cluster towards it, staying inside the water tile.
export function banks(capacity, tile) {
  const m = new Model();
  for (let i = -1; i <= 1; i++) {
    const h = 0.55 + Math.cos(3 * i) * 0.13;
    m.pole("#779037", i * 0.15, h * 0.5, 0, 0.023, h, 0.023);
    m.oval("#85552e", i * 0.15, h, 0, 0.041, 0.13, 0.042);
    for (const d of sides)
      m.oval(
        "#96b33f",
        i * 0.15 + 0.068 * d,
        0.177,
        d * 0.04,
        0.052,
        0.237,
        0.039,
        0.27,
        d * 0.36,
        -0.49 * d,
      );
  }
  for (const i of [-1, 0, 1])
    m.add(stone, i ? "#ae9a83" : "#847973", 0.266 * i, 0.048, 0.145, 0.185, 0.115, 0.15);
  const mesh = new THREE.InstancedMesh(m.mesh().geometry, propMaterial, capacity);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  function rebuild(water, y) {
    mesh.count = 0;
    const { mesh: tiles, edges } = water;
    for (let i = 0; i < tiles.count; i++) {
      tiles.getMatrixAt(i, dummy.matrix);
      dummy.position.setFromMatrixPosition(dummy.matrix);
      const { x, z } = dummy.position;
      const random = rng((x + 127) * 4099 + z);
      if (random() > 0.43) continue;
      const start = Math.floor(random() * 4);
      for (let j = 0; j < 4; j++) {
        const k = (start + j) % 4;
        if (edges.array[i * 4 + k]) continue;
        const d = (k % 2 ? 1 : -1) * (tile * 0.5 - 0.24),
          u = (random() - 0.5) * tile * 0.49;
        dummy.position.set(x + (k < 2 ? d : u), y, z + (k < 2 ? u : d));
        dummy.rotation.y = (k < 2 ? Math.PI * 0.5 : 0) + random() * 0.6 - 0.3;
        dummy.scale.setScalar(0.72 + 0.44 * random());
        dummy.updateMatrix();
        mesh.setMatrixAt(mesh.count++, dummy.matrix);
        break;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  return { mesh, rebuild };
}

const WILD = {
  acacia: (m) => acacia(m),
  cipres: (m) => swampTree(m),
  palmera(m) {
    let [x, y] = [0, 0];
    for (let i = 0; i < 9; i++) {
      const lean = 0.05 + i * 0.022;
      m.add(new THREE.CylinderGeometry(0.15 - i * 0.008, 0.21 - i * 0.008, 0.56, 8), i % 2 ? "#9b7650" : "#86633f", x, y + 0.26, 0, 1, 1, 1, 0, 0, -lean);
      x += Math.sin(lean) * 0.5;
      y += Math.cos(lean) * 0.5;
    }
    for (let i = 0; i < 11; i++) {
      const a = (tau * i) / 11 + (i % 2) * 0.2;
      const rise = i % 2 ? 0.55 : 0.18;
      const tone = ["#4d8f3a", "#66a843", "#86c152"][i % 3];
      let [d, h] = [0.1, 0.1];
      for (let j = 0; j < 6; j++) {
        const pitch = rise - j * 0.34;
        d += Math.cos(pitch) * 0.2;
        h += Math.sin(pitch) * 0.2;
        m.add(skirt(1, 1, 4), tone, x + Math.cos(a) * d, y + h, Math.sin(a) * d, 0.3 - Math.abs(j - 2) * 0.045, 0.045, 0.3 - Math.abs(j - 2) * 0.045, 0, -a, pitch);
        d += Math.cos(pitch) * 0.2;
        h += Math.sin(pitch) * 0.2;
      }
    }
    for (let i = 0; i < 4; i++) m.oval("#7a4d2a", x + Math.cos(i * 1.6) * 0.2, y - 0.12, Math.sin(i * 1.6) * 0.2, 0.15, 0.16, 0.15);
  },
  cardon(m) {
    const [skin, rib] = ["#5f8f4e", "#7dab5f"];
    const arm = (x, y, z, r0, h) => {
      m.add(new THREE.CapsuleGeometry(1, 2, 4, 10), skin, x, y + h / 2, z, r0, h / 4, r0);
      for (let i = 0; i < 7; i++) m.block(rib, x + Math.cos((tau * i) / 7) * r0 * 0.96, y + h * 0.5, z + Math.sin((tau * i) / 7) * r0 * 0.96, 0.05, h * 0.74, 0.05, 0, i, 0);
    };
    arm(0, 0, 0, 0.36, 4);
    for (const [s, y, h] of [[1, 1.4, 1.7], [-1, 1.9, 1.35]]) {
      m.add(new THREE.CapsuleGeometry(0.2, 0.55, 4, 9), skin, s * 0.52, y, 0, 1, 1, 1, 0, 0, Math.PI / 2);
      arm(s * 0.86, y - 0.12, 0, 0.2, h);
    }
    for (let i = 0; i < 5; i++) m.oval(i % 2 ? "#f0739a" : "#ffd3e0", Math.cos(i * 1.26) * 0.17, 3.98, Math.sin(i * 1.26) * 0.17, 0.09, 0.08, 0.09);
  },
  gigante(m) {
    m.add(new THREE.CylinderGeometry(0.2, 0.36, 4.6, 9), "#8a7256", 0, 2.3, 0);
    for (let i = 0; i < 5; i++) m.add(new THREE.ConeGeometry(0.16, 1.1, 5), "#7c654b", Math.cos((tau * i) / 5) * 0.34, 0.5, Math.sin((tau * i) / 5) * 0.34, 1, 1, 1, Math.sin((tau * i) / 5) * -0.3, 0, Math.cos((tau * i) / 5) * 0.3);
    puff(m, ["#2f6b34", "#3f8440", "#57a04a", "#7fbf58"], 0, 5.3, 0, 1.7, 0.85, 1.7, 110, 0.5);
    for (let i = 0; i < 5; i++) {
      const a = (tau * i) / 5;
      puff(m, ["#3f8440", "#57a04a", "#7fbf58"], Math.cos(a) * 1.25, 4.8 + (i % 2) * 0.5, Math.sin(a) * 1.25, 0.95, 0.55, 0.95, 40, 0.42);
    }
    for (let i = 0; i < 7; i++) m.block("#6d9a45", Math.cos(i * 2.1) * 1.2, 3.7, Math.sin(i * 2.1) * 1.2, 0.05, 1.6 + (i % 3) * 0.4, 0.05);
  },
  mata(m) {
    for (const [x, z, s] of [[0, 0, 0.62], [0.55, 0.2, 0.42], [-0.42, 0.32, 0.46]]) puff(m, ["#6f8f63", "#93b57d", "#b7d499", "#e2f0bf"], x, s * 0.6, z, s, s * 0.72, s, 44, 0.24);
  },
  roca(m) {
    for (const [x, z, s, k] of [[0, 0, 0.72, 0], [0.74, 0.26, 0.42, 1], [-0.5, 0.46, 0.34, 2]]) m.add(bigStone, ["#b9b2a4", "#cbc5b6", "#a59e90"][k], x, s * 0.45, z, s, s * 0.82, s * 0.92, 0, x * 3 + k, 0);
  },
  paja(m) {
    for (let i = 0; i < 4; i++) strawTuft(m, Math.cos(i * 1.7) * 0.4, 0, Math.sin(i * 1.7) * 0.4, i);
  },
  juncos: (m) => reeds(m, 0, 0, 0, 3),
  flores(m) {
    for (let i = 0; i < 9; i++) petal(m, Math.cos(i * 2.4) * 0.16 * Math.sqrt(i) * 1.6, 0.3 + (i % 3) * 0.07, Math.sin(i * 2.4) * 0.16 * Math.sqrt(i) * 1.6, 0.1, ["#fff6dc", "#ffc94d", "#f08bb0"][i % 3]);
  },
};
export const wildProp = (kind) => cached("wild-" + kind, WILD[kind]);

export function forestGeometry(pine) {
  const m = new Model();
  if (pine) {
    for (let i = 0; i < 4; i++)
      m.add(skirt(1.62 - i * 0.3, 2.3 - i * 0.12, 7), ["#a9bdb6", "#c4d6cc", "#dde8da", "#fffbe2"][i], 0, -1.17 + i * 0.816, 0, 1, 1, 1, 0, i * 1.5, 0);
  } else {
    const pale = ["#7f9c7c", "#a9c29a", "#cfdeb4", "#fffbd6"];
    m.add(stone, pale[0], 0, 0, 0, 1.4, 1.2, 1.4);
    m.leaves(pale, 0, 0, 0, 1.62, 1.4, 1.62, 70, 0.62);
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1;
      m.add(stone, pale[1], Math.cos(a) * 0.8, 0.5 + i * 0.22, Math.sin(a) * 0.8, 0.72, 0.66, 0.72, 0, a, 0);
      m.leaves(pale, Math.cos(a) * 0.8, 0.5 + i * 0.22, Math.sin(a) * 0.8, 0.86, 0.78, 0.86, 26, 0.5);
    }
  }
  return m.mesh().geometry;
}

export function stallTrim() {
  return cached("trim", (m) => {
    for (const s of sides) {
      m.block(bark, 0, 0.104, 0.56 * s, 1.56, 0.154, 0.105);
      m.block(timber, 0.756 * s, 0.105, -0.05, 0.056, 0.198, 1.08);
      m.block(bark, 0.756 * s, 1.041, -0.05, 0.09, 0.085, 1.195);
      m.block("#245148", 0.762 * s, 0.621, -0.072, 0.036, 0.556, 0.703);
      for (let i = -1; i <= 1; i++)
        m.block(
          i ? "#fff1c1" : "#ffbc35",
          0.788 * s,
          0.622 + 0.124 * i,
          -0.082,
          0.028,
          0.035,
          0.37 + i * 0.09,
        );
      for (let j = -2; j <= 2; j++)
        m.block(
          j % 2 ? "#b7733f" : "#d19552",
          j * 0.287,
          0.57,
          s === 1 ? 0.504 : -0.604,
          0.274,
          0.819,
          0.042,
        );
    }
    for (let i = 0; i < 4; i++)
      m.oval(
        ["#f1a331", "#d54a25", "#ecc03b", "#839c3f"][i],
        -0.44 + i * 0.166,
        1.24,
        0.445,
        0.099,
        0.097,
        0.094,
      );
    m.block("#35453c", 0.467, 1.287, 0.421, 0.292, 0.191, 0.223);
    m.block("#bce2ce", 0.463, 1.324, 0.535, 0.223, 0.062, 0.024);
  });
}

const habitatBiome = {
  granja: "farm",
  bosque: "forest",
  zorro: "forest",
  lobo: "forest",
  bambu: "mountain",
  selva: "jungle",
  desierto: "desert",
  sabana: "savanna",
  mono: "savanna",
  rio: "swamp",
  polar: "arctic",
  gorila: "jungle",
  lemur: "forest",
  mapache: "forest",
  pandarojo: "forest",
  koala: "forest",
  montana: "mountain",
  refugio: "forest",
  huerta: "farm",
  pantano: "swamp",
};
export function biomeOf(habitats) {
  const votes = new Map();
  for (const h of habitats) {
    const biome = habitatBiome[h];
    if (biome) votes.set(biome, (votes.get(biome) || 0) + 1);
  }
  const ranked = [...votes].sort((a, b) => b[1] - a[1]);
  if (!ranked.length || ranked[1]?.[1] === ranked[0][1]) return null;
  return ranked[0][0];
}

function hash(c, row, salt = 0) {
  let h = (c * 374761393 + row * 668265263 + salt * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function acacia(m) {
  m.add(new THREE.CylinderGeometry(0.1, 0.18, 3.6, 7), "#7a5a3c", 0.1, 1.8, 0, 1, 1, 1, 0, 0, -0.08);
  for (const s of sides) m.pole("#7a5a3c", 0.22 + s * 0.5, 3.85, s * 0.12, 0.06, 1.3, 0.06, 0, 0, -s * 0.85);
  puff(m, ["#55702a", "#6f8b36", "#8fa846", "#b9c765"], 0.2, 4.4, 0, 1.6, 0.34, 1.25, 150, 0.32, { floor: -0.3 });
  for (let i = 0; i < 4; i++) {
    const a = (tau * i) / 4 + 0.5;
    puff(m, ["#6f8b36", "#8fa846", "#b9c765"], 0.2 + Math.cos(a) * 0.8, 4.62, Math.sin(a) * 0.62, 0.7, 0.24, 0.6, 42, 0.27, { floor: -0.2 });
  }
}
const granite = ["#a79a86", "#b9ac96", "#968b79", "#c2b39b"];
function kopje(m) {
  for (const [x, y, z, s, k] of [
    [0, 0.5, 0, 0.75, 0],
    [0.78, 0.38, 0.32, 0.58, 1],
    [-0.62, 0.32, 0.42, 0.5, 2],
    [0.2, 1.1, 0.05, 0.5, 3],
    [-0.25, 0.26, -0.62, 0.42, 1],
  ])
    m.add(bigStone, granite[k], x, y, z, s * 1.15, s * 0.95, s * 1.05, 0.2, x * 4, 0.1);
  for (let i = 0; i < 6; i++) m.block("#d6b45a", -0.9 + i * 0.12, 0.25, 0.75, 0.035, 0.5, 0.035, 0.2, 0, (i - 3) * 0.12);
}
function termites(m) {
  m.add(new THREE.CylinderGeometry(0.16, 0.42, 1.9, 7), "#b9703f", 0, 0.95, 0);
  m.add(new THREE.ConeGeometry(0.16, 0.35, 7), "#b9703f", 0, 2.07, 0);
  m.add(new THREE.CylinderGeometry(0.09, 0.24, 1.2, 6), "#c47d48", 0.36, 0.6, 0.1, 1, 1, 1, 0, 0, -0.12);
  m.add(new THREE.CylinderGeometry(0.07, 0.2, 0.85, 6), "#a9653a", -0.3, 0.42, -0.14, 1, 1, 1, 0.1, 0, 0.15);
  for (let i = 0; i < 4; i++) m.block("#a9653a", 0, 0.35 + i * 0.4, 0, 0.62 - i * 0.12, 0.05, 0.62 - i * 0.12, 0, i * 0.7, 0);
}
const straw = ["#e6c86a", "#d6b252", "#c9a045", "#f0d683"];
function strawTuft(m, x, y, z, k) {
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9 + k * 3,
      h = 0.4 + hash(i, k * 97) * 0.35;
    m.block(straw[(i + k) % 4], x + Math.cos(a) * 0.1, y + h * 0.45, z + Math.sin(a) * 0.1, 0.08, h, 0.03, Math.sin(a) * 0.4, a, Math.cos(a) * 0.4);
  }
}
const swampTones = ["#56703a", "#718a48", "#8b9f5a", "#b1bf78"];
function swampTree(m) {
  m.add(new THREE.CylinderGeometry(0.16, 0.6, 1, 9), "#6b5a45", 0, 0.5, 0);
  m.add(new THREE.CylinderGeometry(0.1, 0.17, 1.9, 8), "#6b5a45", 0, 1.9, 0);
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5 + 0.4;
    m.add(new THREE.ConeGeometry(0.1, 0.5, 6), "#7a6650", Math.cos(a) * 1, 0.22, Math.sin(a) * 1);
  }
  for (const s of sides) m.pole("#6b5a45", s * 0.6, 2.75, 0, 0.06, 1.3, 0.06, 0, 0, -s * 1.05);
  puff(m, swampTones, 0, 3.05, 0, 1.6, 0.46, 1.25, 120, 0.32);
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6;
    puff(m, swampTones, Math.cos(a) * 1.05, 2.9 - (i % 2) * 0.12, Math.sin(a) * 0.85, 0.75, 0.32, 0.7, 34, 0.28);
  }
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16,
      len = 0.9 + (i % 3) * 0.35;
    m.block("#bcc48e", Math.cos(a) * 1.55, 2.75 - len * 0.5, Math.sin(a) * 1.2, 0.07, len, 0.07);
  }
}
const reedGreen = ["#a2b562", "#8fa456", "#b9c66f"];
function reeds(m, x, y, z, k) {
  for (let i = 0; i < 16; i++) {
    const a = hash(i, k, 1) * tau,
      d = hash(i, k, 2) * 0.36,
      h = 0.9 + hash(i, k, 3) * 0.75,
      px = x + Math.cos(a) * d,
      pz = z + Math.sin(a) * d;
    m.pole(reedGreen[i % 3], px, y + h * 0.5, pz, 0.035, h, 0.035, (hash(i, k, 4) - 0.5) * 0.25, 0, (hash(i, k, 5) - 0.5) * 0.25);
    if (i % 3 === 0) m.oval("#7d5631", px, y + h + 0.08, pz, 0.05, 0.16, 0.05);
  }
}
function lily(m, x, y, z, k) {
  const s = 0.2 + hash(k, 7) * 0.14;
  m.pole(k % 2 ? "#5f9e45" : "#78b04f", x, y, z, s, 0.025, s);
  if (k % 4 === 0) m.oval("#f2a7c3", x + s * 0.3, y + 0.05, z, 0.07, 0.05, 0.07);
}
function sunkLog(m) {
  m.pole("#5a4632", 0, 0, 0, 0.22, 1.7, 0.22, 0, 0, Math.PI / 2 - 0.12);
  m.oval("#5e8b3a", -0.2, 0.2, 0, 0.35, 0.07, 0.17);
  m.pole("#4a3a2a", 0.85, 0.12, 0.05, 0.07, 0.5, 0.07, 0, 0, -0.9);
}

function barn(m) {
  m.block("#c4442f", 0, 0.62, 0, 1.7, 1.24, 1.3);
  m.block("#c4442f", 0, 1.24, 0, 0.86, 0.86, 1.3, 0, 0, Math.PI / 4);
  for (const s of sides) m.block("#5a3a2e", s * 0.46, 1.58, 0, 1.1, 0.1, 1.42, 0, 0, -s * Math.PI / 4);
  for (const z of [0.66, -0.66]) {
    m.block("#f3ead8", 0, 0.48, z, 0.62, 0.86, 0.02);
    m.block("#8e2f22", 0, 0.48, z * 1.01, 0.5, 0.76, 0.02);
    m.block("#f3ead8", 0, 0.48, z * 1.02, 0.66, 0.06, 0.02, 0, 0, 0.9);
    m.block("#f3ead8", 0, 1.3, z, 0.3, 0.3, 0.02);
  }
}
const hay = ["#e2c15a", "#d6b24b"];
function hayBales(m) {
  for (const [x, y, z] of [
    [-0.4, 0.36, 0],
    [0.4, 0.36, 0.05],
    [0, 0.98, 0.02],
  ]) {
    m.pole(hay[0], x, y, z, 0.36, 0.62, 0.36, Math.PI / 2, 0, 0);
    for (const s of sides) m.pole(hay[1], x, y, z + s * 0.31, 0.3, 0.02, 0.3, Math.PI / 2, 0, 0);
  }
}
function windmill(m) {
  m.add(new THREE.CylinderGeometry(0.34, 0.55, 2.8, 8), "#f3ead8", 0, 1.4, 0);
  m.add(new THREE.ConeGeometry(0.48, 0.7, 8), "#c4442f", 0, 3.15, 0);
  m.block("#8e2f22", 0, 0.45, 0.5, 0.32, 0.6, 0.06);
  m.pole("#5a3a2e", 0, 2.75, 0.45, 0.07, 0.3, 0.07, Math.PI / 2, 0, 0);
  for (let i = 0; i < 4; i++) {
    const a = (tau * i) / 4 + 0.3;
    const [cx, cy] = [Math.cos(a), Math.sin(a)];
    m.block("#4a2f24", cx * 0.95, 2.75 + cy * 0.95, 0.62, 1.9, 0.08, 0.05, 0, 0, a);
    m.block("#e7dcc4", cx * 1.1 - cy * 0.2, 2.75 + cy * 1.1 + cx * 0.2, 0.6, 1.3, 0.34, 0.03, 0, 0, a);
    for (const k of [0.6, 1.1, 1.6]) m.block("#4a2f24", cx * k - cy * 0.2, 2.75 + cy * k + cx * 0.2, 0.64, 0.05, 0.36, 0.04, 0, 0, a);
  }
}
function sunflower(m, x, y, z, k) {
  const h = 1 + hash(k, 3) * 0.4;
  m.pole("#5f8f35", x, y + h * 0.5, z, 0.03, h, 0.03);
  m.oval("#5f8f35", x + 0.08, y + h * 0.5, z, 0.1, 0.03, 0.06);
  m.oval("#f2c230", x, y + h, z, 0.26, 0.06, 0.26, 0.5, 0, 0);
  m.oval("#6b4423", x, y + h + 0.04, z + 0.03, 0.12, 0.05, 0.12, 0.5, 0, 0);
}
function mossLog(m) {
  m.pole("#5a4632", 0, 0.3, 0, 0.3, 2, 0.3, 0, 0, Math.PI / 2);
  for (const s of sides) m.pole("#a07a52", s * 1.0, 0.3, 0, 0.27, 0.03, 0.27, 0, 0, Math.PI / 2);
  for (let i = 0; i < 4; i++) m.oval("#5e8b3a", -0.6 + i * 0.4, 0.56, (i % 2) * 0.08 - 0.04, 0.26, 0.08, 0.2);
  for (const [x, z, k] of [
    [-0.3, 0.3, 0.12],
    [0.1, 0.32, 0.09],
    [0.45, 0.28, 0.1],
  ]) {
    m.pole("#f3ead8", x, 0.2, z, 0.03, 0.2, 0.03);
    m.oval("#d8432f", x, 0.32, z, k, k * 0.55, k);
    m.oval("#fff1c1", x + k * 0.4, 0.36, z, 0.025, 0.02, 0.025);
  }
}
function birch(m) {
  m.add(new THREE.CylinderGeometry(0.1, 0.15, 3.4, 8), "#f1eee4", 0, 1.7, 0);
  for (let i = 0; i < 7; i++) m.block("#2f2a26", (i % 2 ? 0.1 : -0.1), 0.4 + i * 0.42, (i % 3) * 0.04, 0.08, 0.05, 0.2, 0, i, 0);
  for (const s of sides) m.pole("#f1eee4", s * 0.3, 2.7, 0, 0.05, 0.9, 0.05, 0, 0, -s * 0.6);
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4,
      d = i ? 0.55 : 0;
    puff(m, ["#6f8f33", "#94b13e", "#b7cb55", "#dbe07a"], Math.cos(a) * d, 3.5 + (i % 3) * 0.3, Math.sin(a) * d, 0.55, 0.72, 0.52, 46, 0.24);
  }
}
function stump(m) {
  m.add(new THREE.CylinderGeometry(0.38, 0.5, 0.55, 10), "#6b5039", 0, 0.27, 0);
  m.pole("#c49a6a", 0, 0.56, 0, 0.36, 0.02, 0.36);
  for (let i = 0; i < 3; i++) {
    const a = 1 + i * 0.7;
    m.oval("#a8743f", Math.cos(a) * 0.5, 0.18 + i * 0.07, Math.sin(a) * 0.5, 0.12, 0.05, 0.1);
  }
}
function mossBoulder(m) {
  m.add(stone, "#8a8f84", 0, 0.45, 0, 0.8, 0.6, 0.7, 0.2, 0.5, 0.1);
  m.oval("#5e8b3a", 0.05, 0.86, 0, 0.5, 0.12, 0.42);
}
const fernGreen = ["#4f7f3f", "#5e9445", "#46743a"];
function fern(m, x, y, z, k, colors = fernGreen) {
  for (let i = 0; i < 7; i++) {
    const a = (tau * i) / 7 + k;
    m.block(colors[i % 3], x + Math.cos(a) * 0.18, y + 0.16, z + Math.sin(a) * 0.18, 0.4, 0.03, 0.12, 0, -a, 0.55);
  }
}
const slate = ["#8c8f94", "#a3a6aa", "#7a7d82"];
function ledge(m) {
  for (const [x, y, z, s, k] of [
    [0, 0.45, 0, 0.95, 0],
    [0.7, 0.32, 0.4, 0.7, 1],
    [-0.6, 0.3, -0.35, 0.65, 2],
    [0.15, 1.15, -0.05, 0.6, 1],
    [-0.1, 1.7, 0.05, 0.38, 2],
  ])
    m.add(stone, slate[k], x, y, z, s, s * 0.75, s * 0.9, 0.3, x * 2, 0.15);
  m.add(stone, "#f2f5f8", -0.1, 1.96, 0.05, 0.3, 0.12, 0.28, 0.3, 0.4, 0.1);
  m.add(stone, "#f2f5f8", 0.15, 1.5, -0.05, 0.42, 0.1, 0.4, 0.2, 0.2, 0);
}
function fir(m) {
  m.pole("#5a4632", 0, 0.5, 0, 0.12, 1, 0.12);
  for (let i = 0; i < 5; i++) {
    const w = 0.85 - i * 0.14,
      y = 1.0 + i * 0.62;
    m.add(skirt(w * 1.1, 0.95, 8), i % 2 ? "#2f5d3a" : "#284f33", 0, y, 0, 1, 1, 1, 0, i, 0);
    m.add(skirt(w * 0.66, 0.42, 7, 0.1), "#f2f5f8", 0, y + 0.31, 0, 1, 1, 1, 0, i, 0);
  }
}
function bamboo(m) {
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      d = 0.15 + (i % 3) * 0.18,
      h = 2.2 + (i % 4) * 0.4,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d;
    m.pole("#8fbf4a", x, h * 0.5, z, 0.06, h, 0.06);
    for (let n = 1; n < 5; n++) m.pole("#6f9a3a", x, (h * n) / 5, z, 0.075, 0.04, 0.075);
    for (const s of sides) m.block("#7fb03f", x + s * 0.18, h - 0.2, z, 0.34, 0.02, 0.08, 0, a, s * 0.4);
  }
}
function alpineFlower(m, x, y, z) {
  m.pole("#6f8f45", x, y + 0.08, z, 0.015, 0.16, 0.015);
  m.oval("#fafaf2", x, y + 0.17, z, 0.06, 0.02, 0.06);
  m.oval("#f2c230", x, y + 0.19, z, 0.02, 0.015, 0.02);
}
const sand = ["#e3c58e", "#efd6a3", "#d6b67c"];
function dune(m) {
  m.oval(sand[2], 0, 0.04, 0, 1.6, 0.26, 0.8);
  m.oval(sand[0], 0.1, 0.12, -0.1, 1.35, 0.3, 0.55, 0, 0.15, 0);
  m.block(sand[1], 0.1, 0.4, -0.12, 2.1, 0.05, 0.1, 0, 0.15, 0);
  m.oval(sand[1], 0.1, 0.3, -0.3, 1.1, 0.18, 0.3, 0, 0.15, 0);
}
function datePalm(m) {
  let x = 0,
    y = 0;
  for (let i = 0; i < 9; i++) {
    const lean = 0.06 + i * 0.012;
    m.pole(i % 2 ? "#8a6a45" : "#7a5b3a", x, y + 0.2, 0, 0.13 - i * 0.004, 0.42, 0.13 - i * 0.004, 0, 0, -lean);
    x += Math.sin(lean) * 0.42;
    y += Math.cos(lean) * 0.42;
  }
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9;
    m.block(i % 2 ? "#6e8b3d" : "#7f9c46", x + Math.cos(a) * 0.62, y - 0.08, Math.sin(a) * 0.62, 1.3, 0.04, 0.22, 0, -a, -0.38);
  }
  for (let i = 0; i < 5; i++) m.oval("#a0522d", x + Math.cos(i) * 0.14, y - 0.25, Math.sin(i) * 0.14, 0.08, 0.1, 0.08);
}
const sandstoneTone = ["#c77b4a", "#d18a58", "#b86d3f"];
function sandstone(m) {
  for (let i = 0; i < 5; i++) {
    const w = 0.85 - i * 0.12;
    m.oval(sandstoneTone[i % 3], (i % 2) * 0.12, 0.18 + i * 0.3, -(i % 3) * 0.05, w, 0.17, w * 0.8);
  }
}
function ripple(m, x, y, z, k) {
  m.block("#c9a66a", x, y + 0.015, z, 1 + hash(k, 2) * 0.4, 0.03, 0.08, 0, 0.5, 0);
}
function dryShrub(m, x, y, z) {
  for (let i = 0; i < 4; i++) m.oval(i % 2 ? "#9a8a4a" : "#a89a58", x + Math.cos(i * 1.7) * 0.12, y + 0.12, z + Math.sin(i * 1.7) * 0.12, 0.14, 0.12, 0.14);
}
const finShape = new THREE.Shape();
finShape.moveTo(0, 0);
finShape.lineTo(1, 0);
finShape.quadraticCurveTo(0.3, 0.1, 0.1, 1);
finShape.lineTo(0, 1);
const rootFin = new THREE.ExtrudeGeometry(finShape, { depth: 0.1, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -0.05);
function buttressTree(m) {
  m.add(new THREE.CylinderGeometry(0.22, 0.34, 4.4, 9), "#6b5a45", 0, 2.2, 0);
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5 + 0.4;
    m.add(rootFin, i % 2 ? "#5e4e3c" : "#665542", Math.cos(a) * 0.16, -0.04, Math.sin(a) * 0.16, 0.95 + (i % 3) * 0.12, 1.5 + (i % 2) * 0.35, 1, 0, -a, 0);
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      d = i ? 0.9 : 0;
    puff(m, ["#1f5f2b", "#2e7d32", "#4b9a3c", "#7cb84a"], Math.cos(a) * d, 4.5 + (i % 2) * 0.2, Math.sin(a) * d * 0.85, 0.95, 0.52, 0.85, 56, 0.34);
  }
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8 + 0.2,
      len = 1.4 + (i % 3) * 0.6;
    m.pole("#4f8a3a", Math.cos(a) * 1.2, 4.3 - len * 0.5, Math.sin(a) * 1.05, 0.03, len, 0.03);
  }
}
function giantLeaves(m) {
  m.pole("#6b8f3a", 0, 0.4, 0, 0.1, 0.8, 0.1);
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6;
    m.oval(i % 2 ? "#5da03c" : "#4a8f33", Math.cos(a) * 0.75, 0.75 + (i % 2) * 0.25, Math.sin(a) * 0.75, 0.85, 0.05, 0.34, 0, -a, -0.45);
  }
  m.oval("#e4572e", 0.1, 0.95, 0.05, 0.12, 0.14, 0.12);
}
function bromeliad(m, x, y, z, k) {
  fern(m, x, y, z, k, ["#2f6b2a", "#3c7d32", "#285e25"]);
  if (k % 3 === 0) m.oval("#e4572e", x, y + 0.24, z, 0.07, 0.09, 0.07);
}
const snow = ["#f4f7fa", "#e6eef5"];
function drift(m) {
  m.add(stone, "#cfdeea", 0, 0.08, 0, 1.5, 0.16, 0.7, 0, 0.2, 0);
  m.add(stone, "#f4f7fa", 0.1, 0.22, -0.05, 1.3, 0.28, 0.5, 0, 0.2, 0.14);
  m.add(stone, "#e6eef5", -0.7, 0.14, 0.3, 0.6, 0.18, 0.4, 0, -0.4, 0.1);
}
function iceSpire(m) {
  for (const [x, y, z, w, h, k] of [
    [0, 0.6, 0, 0.75, 0.9, 0],
    [0.1, 1.5, -0.05, 0.55, 0.85, 1],
    [0.05, 2.3, 0.05, 0.38, 0.7, 0],
    [0.12, 2.95, 0, 0.2, 0.45, 1],
    [0.6, 0.35, 0.35, 0.4, 0.5, 1],
  ])
    m.add(stone, k ? "#a8d6e8" : "#cfe9f3", x, y, z, w, h, w * 0.85, 0.15, y, 0.08);
  m.add(stone, "#f4f7fa", 0.1, 3.3, 0, 0.16, 0.12, 0.14);
}
function snowRock(m) {
  m.add(stone, "#4b5560", 0, 0.45, 0, 0.75, 0.6, 0.65, 0.2, 0.7, 0.1);
  m.add(stone, "#5b6670", 0.6, 0.25, 0.35, 0.4, 0.32, 0.38, 0.5, 0.3, 0.6);
  m.oval("#f4f7fa", 0, 0.88, 0, 0.48, 0.12, 0.42);
}
function iceBlocks(m) {
  for (const [x, y, z, s, r] of [
    [0, 0.4, 0, 0.7, 0.2],
    [0.55, 0.28, 0.25, 0.5, -0.3],
    [-0.4, 0.22, 0.3, 0.42, 0.5],
  ])
    m.block(r > 0 ? "#bfe3f0" : "#a8d6e8", x, y, z, s, s * 1.1, s * 0.9, r * 0.3, r, r * 0.2);
}
function floe(m, x, y, z, k) {
  const s = 0.3 + hash(k, 4) * 0.25;
  const turn = hash(k, 5) * tau;
  m.add(stone, "#7fbcd6", x, y - 0.03, z, s * 1.12, 0.08, s * 0.92, 0, turn, 0);
  m.add(stone, "#f4f9fc", x, y + 0.05, z, s, 0.07, s * 0.8, 0, turn, 0);
}

const rims = {
  farm(m, x, y, z, turn, k) {
    if (hash(k, 12) > 0.34) return;
    turn += (hash(k, 13) - 0.5) * 1.6;
    m.pole(hay[k % 2], x, y + 0.2, z, 0.2, 0.36, 0.2, Math.PI / 2, turn, 0);
    m.pole(hay[(k + 1) % 2], x, y + 0.2, z, 0.16, 0.38, 0.16, Math.PI / 2, turn, 0);
  },
  forest(m, x, y, z, turn, k) {
    m.pole(["#6b4a2e", "#5c3f27"][k % 2], x, y + 0.13, z, 0.15, 0.62, 0.15, Math.PI / 2, turn, 0);
    m.oval("#8fae46", x, y + 0.25, z, 0.22, 0.06, 0.12, 0, turn, 0);
  },
  mountain(m, x, y, z, turn, k) {
    m.add(stone, ["#6f7378", "#8c8f94"][k % 2], x, y + 0.14, z, 0.3, 0.24, 0.26, k, turn, 0.2);
    m.add(stone, "#7a7d82", x + 0.22, y + 0.06, z - 0.12, 0.16, 0.11, 0.14, 0, k, 0);
  },
  desert(m, x, y, z, turn) {
    m.add(stone, ["#c99a66", "#b98552", "#d6ad72"][Math.abs(Math.round(x * 3 + z * 5)) % 3], x, y + 0.12, z, 0.42, 0.3, 0.32, x, turn, 0.1);
  },
  swamp(m, x, y, z, turn, k) {
    m.oval("#4e3f2b", x, y, z, 0.46, 0.34, 0.32, 0, turn, 0);
    m.oval(["#6a5636", "#5f4d31"][k % 2], x, y + 0.07, z, 0.36, 0.28, 0.24, 0, turn, 0);
  },
  jungle(m, x, y, z, turn, k) {
    m.add(stone, ["#8a7d5e", "#7b7055"][k % 2], x, y + 0.13, z, 0.32, 0.24, 0.26, k, turn, 0.2);
    m.oval("#6fb43a", x, y + 0.26, z, 0.22, 0.07, 0.18, 0, turn, 0);
  },
  savanna(m, x, y, z, turn, k) {
    m.add(stone, ["#b8764a", "#a96a42", "#c48a5c"][k % 3], x, y + 0.1, z, 0.4, 0.28 + (k % 4) * 0.03, 0.32, k, turn, 0.1);
    m.add(stone, "#96583a", x + 0.24, y + 0.05, z + 0.1, 0.17, 0.13, 0.15, 0, k, 0);
  },
  arctic(m, x, y, z, turn) {
    m.oval("#b9c8d6", x, y, z, 0.42, 0.34, 0.3, 0, turn, 0);
    m.oval(snow[0], x, y + 0.08, z, 0.38, 0.3, 0.24, 0, turn, 0);
  },
};
const GREEN_LANDS = ["pradera", "zoo", "rio"];
const biomes = {
  farm: {
    ground: { pasto: "#93cc58", tierra: "#c49a6a" },
    stripes: "#80bd4b",
    landmarks: [
      { make: () => cached("barn", barn), per: 25, scale: 1.25, wide: true, corner: true, lands: GREEN_LANDS },
      { make: () => cached("windmill", windmill), per: 25, scale: 1, face: true, lands: GREEN_LANDS },
      { make: () => cached("hay", hayBales), per: 14, scale: 1 },
    ],
    fill(m, tile) {
      if (tile.edge && tile.ground === "pasto" && hash(tile.c, tile.r, 31) < 0.35)
        sunflower(m, tile.x + (hash(tile.c, tile.r, 32) - 0.5) * 1.2, tile.y, tile.z + (hash(tile.r, tile.c, 33) - 0.5) * 1.2, tile.c * 3 + tile.r);
    },
  },
  forest: {
    ground: { pasto: "#6d8c3c", tierra: "#6e4626" },
    landmarks: [
      { make: () => cached("birch", birch), per: 14, scale: 1 },
      { make: () => cached("moss-log", mossLog), per: 14, scale: 1.3 },
      { make: () => cached("stump", stump), per: 20, scale: 1.1 },
      { make: () => cached("moss-boulder", mossBoulder), per: 25, scale: 1 },
    ],
    fill(m, tile) {
      if (tile.ground === "pasto")
        for (let q = 0; q < 2; q++)
          if (hash(tile.c, tile.r, q + 40) < 0.7)
            fern(m, tile.x - 0.6 + hash(tile.c, tile.r, q + 41) * 1.2, tile.y, tile.z - 0.6 + hash(tile.r, tile.c, q + 42) * 1.2, q + tile.c);
      if (tile.ground === "tierra" || tile.ground === "pasto")
        for (let q = 0; q < (tile.ground === "tierra" ? 7 : 4); q++)
          tile.leaf(m, ["#c8742e", "#a85a26", "#d99a3a"][q % 3], q);
    },
  },
  mountain: {
    ground: { pasto: "#7fa35a", tierra: "#766a5b", roca: "#8c8f94" },
    landmarks: [
      { make: () => cached("ledge", ledge), per: 12, scale: 1.1, wide: true },
      { make: () => cached("fir", fir), per: 16, scale: 1 },
      { make: () => cached("bamboo", bamboo), per: 25, scale: 1 },
    ],
    fill(m, tile) {
      if (tile.ground === "pasto")
        for (let q = 0; q < 4; q++)
          if (hash(tile.c, tile.r, q + 50) < 0.5)
            alpineFlower(m, tile.x - 0.7 + hash(tile.c, tile.r, q + 51) * 1.4, tile.y, tile.z - 0.7 + hash(tile.r, tile.c, q + 52) * 1.4);
    },
  },
  desert: {
    ground: { arena: "#e3c58e", roca: "#c08a5e", pasto: "#b9a55e", tierra: "#a06a44" },
    ownGrass: true,
    landmarks: [
      { make: () => cached("dune", dune), per: 12, scale: 1.1, wide: true },
      { make: () => cached("date-palm", datePalm), per: 14, scale: 1 },
      { make: () => cached("sandstone", sandstone), per: 25, scale: 1.1 },
    ],
    fill(m, tile) {
      if (tile.ground === "arena") {
        for (let q = 0; q < 3; q++) ripple(m, tile.x - 0.4 + q * 0.4, tile.y, tile.z - 0.5 + q * 0.5, tile.c + q * 7 + tile.r);
        if (hash(tile.c, tile.r, 60) < 0.25) dryShrub(m, tile.x + 0.4, tile.y, tile.z - 0.3);
      }
      if (tile.ground === "pasto" && hash(tile.c, tile.r, 61) < 0.6) dryShrub(m, tile.x, tile.y, tile.z);
    },
  },
  jungle: {
    ground: { pasto: "#3f6e30", tierra: "#4a3a26", arena: "#8a754c" },
    water: [0.02, 0.12, 0.09, 0.45],
    landmarks: [
      { make: () => cached("buttress-tree", buttressTree), per: 12, scale: 1 },
      { make: () => cached("giant-leaves", giantLeaves), per: 10, scale: 1.1, wide: true, round: true },
    ],
    fill(m, tile) {
      if (tile.ground !== "pasto") return;
      for (let q = 0; q < 2; q++)
        if (hash(tile.c, tile.r, q + 70) < 0.6)
          bromeliad(m, tile.x - 0.6 + hash(tile.c, tile.r, q + 71) * 1.2, tile.y, tile.z - 0.6 + hash(tile.r, tile.c, q + 72) * 1.2, tile.c * 5 + tile.r + q);
    },
  },
  arctic: {
    ground: { pasto: "#a9c493", tierra: "#8f8071", roca: "#8fa3b3", arena: "#d9dccb" },
    water: [0.015, 0.045, 0.08, 0.8],
    landmarks: [
      { make: () => cached("ice-spire", iceSpire), per: 14, scale: 1 },
      { make: () => cached("drift", drift), per: 12, scale: 1.1 },
      { make: () => cached("snow-rock", snowRock), per: 16, scale: 1 },
      { make: () => cached("ice-blocks", iceBlocks), per: 25, scale: 1 },
    ],
    fill(m, tile, near) {
      if (tile.wet) {
        if (hash(tile.c, tile.r, 80) < 0.7) floe(m, tile.x + (hash(tile.c, tile.r, 81) - 0.5), near.water, tile.z + (hash(tile.r, tile.c, 82) - 0.5), tile.c * 3 + tile.r);
        return;
      }
      if (tile.ground !== "roca" && hash(tile.c, tile.r, 83) < 0.5) tile.leaf(m, "#ffffff", 0);
    },
  },
  savanna: {
    ground: { pasto: "#c9a64c", tierra: "#b8703f", arena: "#ead3a4" },
    ownGrass: true,
    landmarks: [
      { make: () => cached("acacia", acacia), per: 15, scale: 1.05 },
      { make: () => cached("kopje", kopje), per: 22, scale: 1 },
      { make: () => cached("termites", termites), per: 26, scale: 1 },
    ],
    fill(m, tile) {
      if (tile.ground === "tierra" && hash(tile.c, tile.r, 21) < (tile.mixed ? 0.9 : 0.5))
        strawTuft(m, tile.x - 0.5 + hash(tile.c, tile.r, 22), tile.y, tile.z - 0.5 + hash(tile.r, tile.c, 23), tile.c + tile.r * 11);
      if (tile.ground !== "pasto") return;
      for (let q = 0; q < (tile.mixed ? 2 : 4); q++)
        strawTuft(m, tile.x - 0.7 + hash(tile.c, tile.r, q) * 1.4, tile.y, tile.z - 0.7 + hash(tile.r, tile.c, q) * 1.4, tile.c * 7 + tile.r * 3 + q);
    },
  },
  swamp: {
    ground: { pasto: "#8a8f48", tierra: "#5e4a31", arena: "#8a7a52" },
    water: [0.035, 0.075, 0.025, 0.85],
    landmarks: [{ make: () => cached("swamp-tree", swampTree), per: 14, scale: 1, wading: true }],
    fill(m, tile, near) {
      if (tile.wet) {
        for (let q = 0; q < 3; q++)
          if (hash(tile.c, tile.r, q + 10) < 0.6)
            lily(m, tile.x - 0.6 + hash(tile.c, tile.r, q) * 1.2, near.water, tile.z - 0.6 + hash(tile.r, tile.c, q) * 1.2, tile.c * 5 + tile.r + q);
        return;
      }
      if (!tile.shore) return;
      for (const [dc, dr] of tile.shore) if (hash(tile.c + dc, tile.r + dr, 4) < 0.55) reeds(m, tile.x + dc * 0.74, tile.y, tile.z + dr * 0.74, tile.c * 13 + tile.r * 7 + dc * 3 + dr);
    },
    extra(tiles, near) {
      const spot = tiles.find((t) => t.wet && t.landNext);
      if (!spot) return [];
      const log = cached("sunk-log", sunkLog);
      log.position.set(spot.x + spot.landNext[0] * 0.4, near.water - 0.06, spot.z + spot.landNext[1] * 0.4);
      log.rotation.y = Math.atan2(spot.landNext[0], spot.landNext[1]);
      return [log];
    },
  },
};
export function groundTint(biome, ground, c, r) {
  const sheet = biomes[biome];
  if (sheet?.stripes && ground === "pasto" && c % 2) return sheet.stripes;
  return sheet?.ground[ground];
}
export const groundColor = (biome, ground) => biomes[biome]?.ground[ground];
export const ownGrass = (biome) => !!biomes[biome]?.ownGrass;
const clearWater = [0, 0, 0, 0];
export const waterTint = (biome) => biomes[biome]?.water || clearWater;

const around = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
const landmarkTiles = new Set();
export const landmarkAt = (c, r) => landmarkTiles.has(c + "," + r);
// Atenuar sólo los elementos automáticos que quedan entre la cámara y un animal.
// La cámara ortográfica tiene una pendiente fija de 0,82.
const cutaway = propMaterial.clone();
cutaway.transparent = true;
cutaway.opacity = 0.34;
cutaway.depthWrite = false;
export function revealAnimals(group, beasts, azimuth, placingCare) {
  if (!group.visible) return;
  const sx = Math.sin(azimuth), sz = Math.cos(azimuth);
  for (const m of group.children) {
    const obstacle = m.userData.obstacle;
    if (!obstacle) continue;
    const covers = placingCare || beasts.some(({ root }) => {
      const dx = m.position.x - root.position.x, dz = m.position.z - root.position.z;
      const depth = dx * sx + dz * sz;
      const across = Math.abs(dx * sz - dz * sx);
      return depth >= 0 && across < obstacle.radius + 0.45 &&
        (depth - obstacle.radius) * 0.82 + root.position.y < obstacle.height + m.position.y;
    });
    m.material = covers ? cutaway : propMaterial;
  }
}
const dressed = new Map();

function signature(e, biome, world) {
  const cells = [];
  for (let c = e.c0; c < e.c0 + e.w; c++)
    for (let r = e.r0; r < e.r0 + e.h; r++) cells.push(world.ground(c, r) + (world.lift ? world.lift(c, r) : 0) + (world.busy(c, r) ? "x" : ""));
  return [e.c0, e.r0, e.w, e.h, ...world.at(e.c0, e.r0), biome, world.land, ...cells].join();
}

export function dress(group, corrals, world) {
  landmarkTiles.clear();
  const same = new Set();
  for (const { e, biome } of corrals) {
    const look = signature(e, biome, world);
    const was = dressed.get(e.id);
    if (was?.look === look && was.pieces.every((piece) => piece.parent === group)) {
      same.add(e.id);
      for (const tile of was.taken) landmarkTiles.add(tile);
    } else dressed.set(e.id, { look, pieces: [], taken: [] });
  }
  const present = new Set(corrals.map(({ e }) => e.id));
  for (const id of dressed.keys()) if (!present.has(id)) dressed.delete(id);
  const kept = new Set([...same].flatMap((id) => dressed.get(id).pieces));
  // El fondo del hábitat se fija al encuadre inicial. Girar la vista no mueve edificios.
  const toCamX = 1, toCamZ = 1;
  for (const child of [...group.children]) {
    if (kept.has(child)) continue;
    group.remove(child);
    if (child.userData.baked) child.geometry.dispose();
  }
  const near = { water: world.height("agua") + 0.04 };
  for (const { e, biome } of corrals) {
    const sheet = biomes[biome];
    if (!sheet || same.has(e.id)) continue;
    const { pieces, taken } = dressed.get(e.id);
    const inside = (c, r) => c >= e.c0 && c < e.c0 + e.w && r >= e.r0 && r < e.r0 + e.h;
    const wetAt = (c, r) => inside(c, r) && world.ground(c, r) === "agua";
    const tiles = [];
    for (let c = e.c0; c < e.c0 + e.w; c++)
      for (let r = e.r0; r < e.r0 + e.h; r++) {
        const ground = world.ground(c, r),
          [x, z] = world.at(c, r),
          wet = ground === "agua",
          shore = wet ? null : around.filter(([dc, dr]) => wetAt(c + dc, r + dr)),
          landNext = wet ? around.find(([dc, dr]) => inside(c + dc, r + dr) && !wetAt(c + dc, r + dr)) : null;
        tiles.push({
          c,
          r,
          x,
          z,
          y: world.height(ground) + (world.lift ? world.lift(c, r) : 0),
          ground,
          wet,
          shore: shore?.length ? shore : null,
          landNext,
          busy: world.busy(c, r),
          held: world.busy(c, r),
          edge: c === e.c0 || r === e.r0 || c === e.c0 + e.w - 1 || r === e.r0 + e.h - 1,
          leaf(m, color, q) {
            m.oval(color, x - 0.75 + hash(c, r, q + 90) * 1.5, this.y + 0.02, z - 0.75 + hash(r, c, q + 91) * 1.5, 0.1, 0.02, 0.07);
          },
          mixed: around.some(([dc, dr]) => inside(c + dc, r + dr) && world.ground(c + dc, r + dr) !== ground),
          back: c === (toCamX > 0 ? e.c0 : e.c0 + e.w - 1) || r === (toCamZ > 0 ? e.r0 : e.r0 + e.h - 1),
          inward: [c === e.c0 ? 1 : c === e.c0 + e.w - 1 ? -1 : 0, r === e.r0 ? 1 : r === e.r0 + e.h - 1 ? -1 : 0],
        });
      }
    const landmarks = sheet.landmarks.filter((mark) => !mark.lands || mark.lands.includes(world.land));
    const placed = [];
    // En corrales chicos conservamos el suelo, flores y bordes, sin ocupar baldosas.
    const room = Math.min(e.w, e.h) < 4 ? 0 : Math.floor(tiles.length / (16 * AUTHORED_SCALE));
    const blockable = Math.max(1, Math.floor(tiles.length / 4));
    let blocked = 0;
    const tileAt = (c, r) => tiles.find((t) => t.c === c && t.r === r);
    const alongFence = (t) => (t.inward[0] && !t.inward[1] ? [0, 1] : !t.inward[0] && t.inward[1] ? [1, 0] : null);
    const footprint = (t, mark) => {
      if (!mark.wide) return [t];
      const cells = [t, tileAt(t.c + t.inward[0], t.r), tileAt(t.c, t.r + t.inward[1]), tileAt(t.c + t.inward[0], t.r + t.inward[1])];
      const along = mark.round && alongFence(t);
      if (along) for (const s of [-1, 1]) cells.push(tileAt(t.c + along[0] * s, t.r + along[1] * s));
      return cells.filter((f, i, all) => f && all.indexOf(f) === i);
    };
    const apart = (cells) => placed.every((p) => p.cells.every((a) => cells.every((b) => Math.abs(a.c - b.c) + Math.abs(a.r - b.r) >= 2)));
    const wanted = landmarks.map((mark) =>
      mark.corner ? Number(Math.min(e.w, e.h) >= 5 * AUTHORED_SCALE) : Math.round(tiles.length / (mark.per * AUTHORED_SCALE)),
    );
    const orders = landmarks.map((mark, kind) =>
      tiles
        .filter((t) => mark.corner ? t.c === e.c0 && t.r === e.r0 : t.back)
        .sort((a, b) => hash(a.c, a.r, e.id * 31 + kind) - hash(b.c, b.r, e.id * 31 + kind)),
    );
    const place = (mark, kind) => {
      for (const s of orders[kind]) {
        const cells = footprint(s, mark);
        if (blocked + cells.length > blockable || !apart(cells)) continue;
        // Reservar la misma posición aunque el jugador la use. No trasladar la pieza
        // a otra baldosa cuando se coloca un bebedero o se pinta una laguna.
        blocked += cells.length;
        placed.push({ cells });
        if (cells.some((f) => f.held || (f.wet && !mark.wading))) return false;
        const m = mark.make();
        m.position.set(s.x + s.inward[0] * 0.75, s.wet ? near.water - 0.25 : s.y, s.z + s.inward[1] * 0.75);
        const flip = hash(s.c, s.r, 5) < 0.5 ? 0 : Math.PI;
        m.rotation.y = mark.face
          ? Math.atan2(toCamX, toCamZ)
          : mark.wide && (s.inward[0] || s.inward[1])
            ? Math.atan2(-s.inward[1], s.inward[0]) + flip
            : hash(s.c, s.r, 5) * tau;
        m.scale.setScalar(mark.scale * (0.92 + hash(s.c, s.r, 6) * 0.12));
        for (const f of cells) {
          f.busy = true;
          landmarkTiles.add(f.c + "," + f.r);
          taken.push(f.c + "," + f.r);
        }
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        const bounds = m.geometry.boundingBox;
        m.userData.obstacle = {
          radius: Math.max(bounds.max.x, -bounds.min.x, bounds.max.z, -bounds.min.z) * m.scale.x,
          height: bounds.max.y * m.scale.y,
        };
        m.userData.grove = e.id + biome;
        group.add(m);
        pieces.push(m);
        return true;
      }
      return false;
    };
    for (let round = 0; placed.length < room && wanted.some((w) => w > round); round++)
      landmarks.forEach((mark, kind) => {
        if (round < wanted[kind] && placed.length < room) place(mark, kind);
      });
    const fill = new Model();
    for (const t of tiles) if (!t.busy) sheet.fill(fill, t, near);
    const rim = rims[biome];
    if (rim)
      for (const t of tiles) {
        if (t.held || (t.wet && biome !== "swamp") || !t.back) continue;
        const outs = [];
        if (t.c === (toCamX > 0 ? e.c0 : e.c0 + e.w - 1)) outs.push([toCamX > 0 ? -1 : 1, 0]);
        if (t.r === (toCamZ > 0 ? e.r0 : e.r0 + e.h - 1)) outs.push([0, toCamZ > 0 ? -1 : 1]);
        const spots = [];
        for (const [ox, oz] of outs) {
          const [ax, az] = [oz, ox];
          for (let q = 0; q < 3; q++) {
            const along = ((q - 1) * 2) / 3,
              x = t.x + ox * 0.72 + ax * along,
              z = t.z + oz * 0.72 + az * along;
            if (spots.some(([px, pz]) => Math.hypot(px - x, pz - z) < 0.4)) continue;
            spots.push([x, z]);
            rim(fill, x, t.wet ? near.water - 0.08 : t.y, z, Math.atan2(-az, ax), t.c * 17 + t.r * 5 + q + ox + oz * 2 + 9);
          }
        }
      }
    if (fill.p.length) {
      const baked = fill.mesh();
      baked.userData.baked = true;
      baked.userData.grove = e.id + biome;
      group.add(baked);
      pieces.push(baked);
    }
  }
}

const scaled = (m, k) => {
  const add = (g, color, x = 0, y = 0, z = 0, a = 1, b = 1, c = 1, ...turn) => m.add(g, color, x * k, y * k, z * k, a * k, b * k, c * k, ...turn);
  return { add, block: (...v) => add(cube, ...v), oval: (...v) => add(ball, ...v), pole: (...v) => add(cylinder, ...v) };
};
const ring = (m, color, n, rad, y, size) => {
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n;
    m.add(stone, color, Math.cos(a) * rad, y, Math.sin(a) * rad, size, size * 0.6, size * 0.8, 0, a, 0);
  }
};
const wedge = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0, 1)]), { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5).rotateY(Math.PI / 2);
const roof = (m, color, x, y, z, w, d, rise, gable = cream) => {
  const slope = Math.atan2(rise, d / 2);
  m.add(wedge, gable, x, y, z, w - 0.2, rise, d - 0.12);
  for (const s of sides) m.block(color, x, y + rise / 2 + 0.03, z + (s * d) / 4, w, 0.08, Math.hypot(d / 2, rise) + 0.1, s * slope, 0, 0);
  m.block("#" + new THREE.Color(color).multiplyScalar(0.78).getHexString(), x, y + rise + 0.05, z, w + 0.05, 0.09, 0.16);
};
const skyward = new THREE.Vector3(0, 1, 0);
const rod = (m, color, from, to, radius) => {
  const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
  const along = b.clone().sub(a);
  const length = along.length();
  const turn = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(skyward, along.normalize()));
  a.add(b).multiplyScalar(0.5);
  m.pole(color, a.x, a.y, a.z, radius, length, radius, turn.x, turn.y, turn.z);
};
const EAVE = 2.45;
const booth = (m, { wall, trim, awning }) => {
  m.block("#b9ad99", 0, 0.06, -0.12, 1.9, 0.12, 1.6);
  for (const s of sides) for (const z of [-0.8, 0.5]) m.pole(bark, s * 0.84, EAVE / 2, z, 0.05, EAVE, 0.05);
  m.block(wall, 0, EAVE / 2 + 0.06, -0.8, 1.64, EAVE - 0.12, 0.08);
  m.block(trim, 0, 0.3, -0.85, 1.66, 0.4, 0.04);
  m.block(timber, 0, 1.55, -0.86, 0.94, 0.74, 0.05);
  m.block("#8fc3d0", 0, 1.55, -0.88, 0.8, 0.6, 0.04);
  m.block(cream, 0, 1.55, -0.9, 0.05, 0.6, 0.02);
  m.block(cream, 0, 1.55, -0.9, 0.8, 0.05, 0.02);
  for (const s of sides) {
    m.block(wall, s * 0.84, 0.62, -0.15, 0.07, 1, 1.24);
    m.block(trim, s * 0.87, 0.3, -0.15, 0.04, 0.4, 1.2);
    m.block(timber, s * 0.84, 1.15, -0.15, 0.13, 0.07, 1.24);
  }
  m.block(wall, 0, 0.62, 0.5, 1.64, 1, 0.1);
  for (let i = 0; i < 6; i++) m.block(i % 2 ? wall : trim, -0.685 + i * 0.274, 0.56, 0.56, 0.262, 0.86, 0.04);
  m.block(timber, 0, 1.16, 0.56, 1.84, 0.08, 0.38);
  for (const y of [1.5, 1.95]) m.block(timber, 0, y, -0.66, 1.5, 0.05, 0.22);
  roof(m, awning, 0, EAVE, -0.13, 1.98, 1.66, 0.52, wall);
  for (const z of [0.73, -0.99]) for (let i = 0; i < 8; i++) m.block(i % 2 ? cream : awning, -0.858 + i * 0.245, EAVE - 0.08, z, 0.24, 0.22 + (i % 2) * 0.05, 0.035);
};
const teddy = (m, x, y, z, tone) => {
  m.oval(tone, x, y + 0.1, z, 0.1, 0.11, 0.09);
  m.oval(tone, x, y + 0.26, z, 0.085, 0.08, 0.08);
  m.oval(cream, x, y + 0.24, z + 0.07, 0.04, 0.03, 0.03);
  for (const s of sides) m.oval(tone, x + s * 0.07, y + 0.33, z, 0.035, 0.035, 0.03);
};
const pawSign = (m, y, z) => {
  m.pole("#2f6b4a", 0, y, z, 0.36, 0.1, 0.36, Math.PI / 2, 0, 0);
  for (const s of sides) {
    m.pole(cream, 0, y, z + s * 0.045, 0.31, 0.03, 0.31, Math.PI / 2, 0, 0);
    m.oval("#2f6b4a", 0, y - 0.07, z + s * 0.065, 0.12, 0.1, 0.02);
    for (const [a, b] of [[-0.15, 0.05], [-0.055, 0.13], [0.055, 0.13], [0.15, 0.05]]) m.oval("#2f6b4a", a, y + b, z + s * 0.065, 0.045, 0.055, 0.02);
  }
};
const herring = (m, x, y, z, a, back = "#7f9fb0", k = 1) => {
  m.oval(back, x, y, z, 0.24 * k, 0.07 * k, 0.09 * k, 0, a, 0);
  m.oval("#e3ecee", x, y - 0.015, z, 0.21 * k, 0.065 * k, 0.095 * k, 0, a, 0);
  m.add(new THREE.ConeGeometry(0.09, 0.14, 4), back, x - Math.cos(a) * 0.27 * k, y, z + Math.sin(a) * 0.27 * k, 0.4 * k, k, k, 0, a, -Math.PI / 2);
  for (const s of sides) m.oval("#22303a", x + Math.cos(a) * 0.15 * k + Math.sin(a) * s * 0.05 * k, y + 0.035 * k, z - Math.sin(a) * 0.15 * k + Math.cos(a) * s * 0.05 * k, 0.018 * k, 0.018 * k, 0.018 * k);
};
const FILLINGS = {
  hay(m) {
    m.block(hay[0], 0, 0.4, 0, 1.36, 0.16, 0.76);
    m.oval(hay[1], 0, 0.44, 0, 0.6, 0.2, 0.33);
    for (let i = 0; i < 40; i++) {
      const x = r() * 1.24 - 0.62;
      m.block(["#e7b951", "#ffda74", "#cfa040", "#d9c765"][i % 4], x, 0.5 + r() * 0.05 + 0.13 * (1 - (x / 0.62) ** 2), r() * 0.62 - 0.31, 0.03, 0.024, 0.46, 0.5 * (r() - 0.5), r() * 3, 0);
    }
  },
  meat(m) {
    m.block("#6a4028", 0, 0.38, 0, 1.36, 0.12, 0.76);
    for (const [x, z, a, k] of [[-0.42, 0.08, 0.3, 1], [0.02, -0.12, -0.5, 1.1], [0.44, 0.1, 0.8, 0.95], [-0.12, 0.2, 1.7, 0.8]]) {
      m.oval("#f3d2bd", x, 0.52, z, 0.25 * k, 0.09, 0.19 * k, 0, a, 0);
      m.oval("#b8392f", x, 0.555, z, 0.215 * k, 0.09, 0.155 * k, 0, a, 0);
      m.oval("#f7e6d2", x + 0.05 * k, 0.635, z, 0.045, 0.018, 0.04);
    }
    for (const [x, z, a] of [[-0.2, -0.2, 0.5], [0.34, -0.2, -0.4]]) {
      m.pole("#fbf0dc", x, 0.68, z, 0.032, 0.32, 0.032, Math.PI / 2, 0, a);
      for (const s of sides) for (const t of sides) m.oval("#fbf0dc", x + t * 0.035, 0.68 + t * a * 0.02, z + s * 0.17, 0.045, 0.04, 0.045);
    }
  },
  fish(m) {
    m.block("#9cc9d6", 0, 0.38, 0, 1.36, 0.12, 0.76);
    for (let i = 0; i < 9; i++) m.block(i % 2 ? "#e4f4f8" : "#c8e6ef", (i % 5) * 0.27 - 0.54, 0.46, i < 5 ? 0.22 : -0.2, 0.14, 0.12, 0.13, 0.4, i, 0.3);
    for (const [x, y, z, a, k] of [[-0.36, 0.54, 0.12, 0.25, 1], [0.26, 0.54, 0.16, -0.3, 1.05], [-0.1, 0.55, -0.18, 2.9, 1], [0.42, 0.56, -0.14, 0.5, 0.9], [0, 0.66, 0.02, 0.1, 1.05]]) herring(m, x, y, z, a, k > 1 ? "#5f8aa5" : "#7f9fb0", k);
  },
  fruit(m) {
    m.block("#7f9a45", 0, 0.38, 0, 1.36, 0.12, 0.76);
    for (let i = 0; i < 12; i++) m.oval(i % 2 ? "#5f9a3a" : "#86b64a", r() * 1.1 - 0.55, 0.47, r() * 0.56 - 0.28, 0.17, 0.05, 0.09, 0.3 * (r() - 0.5), i, 0.2);
    for (const [x, z, tone] of [[-0.48, 0.12, "#e04d2b"], [-0.24, -0.16, "#a3c942"], [0.02, 0.17, "#e04d2b"], [0.27, -0.14, "#f0a02e"], [0.5, 0.12, "#a3c942"]]) {
      m.oval(tone, x, 0.6, z, 0.135, 0.13, 0.135);
      m.oval("#498341", x + 0.04, 0.735, z, 0.07, 0.02, 0.03, 0, 0, 0.5);
    }
    for (const x of [-0.12, 0]) m.oval("#f6cf45", x, 0.62, -0.2, 0.2, 0.045, 0.045, 0, 0.5 + x, 0.12);
  },
  leaves(m) {
    m.block("#4f7a35", 0, 0.38, 0, 1.36, 0.12, 0.76);
    for (let i = 0; i < 6; i++) m.pole("#8a6238", i * 0.22 - 0.55, 0.5, (i % 2) * 0.24 - 0.12, 0.022, 0.62, 0.022, Math.PI / 2, 0, i * 0.7);
    for (let i = 0; i < 34; i++) m.oval(["#5f9a3a", "#86b64a", "#a3c96a"][i % 3], r() * 1.2 - 0.6, 0.48 + r() * 0.16, r() * 0.6 - 0.3, 0.15, 0.022, 0.05, 0.5 * (r() - 0.5), r() * 3, 0.4 * (r() - 0.5));
  },
  insects(m) {
    m.block("#8a5a34", 0, 0.38, 0, 1.36, 0.12, 0.76);
    m.oval("#a06c3f", 0, 0.42, 0, 0.6, 0.12, 0.32);
    for (let i = 0; i < 44; i++) m.oval(["#3a2318", "#5a3220", "#e8d2a2"][i % 3], r() * 1.2 - 0.6, 0.5 + r() * 0.05, r() * 0.6 - 0.3, 0.05, 0.026, 0.024, 0, r() * 3, 0);
  },
  shrimp(m) {
    m.block("#6fb3c4", 0, 0.38, 0, 1.36, 0.12, 0.76);
    for (let i = 0; i < 30; i++) m.oval(["#f28f7c", "#f7b3a0", "#7fa653"][i % 3], r() * 1.2 - 0.6, 0.46 + r() * 0.03, r() * 0.6 - 0.3, 0.07, 0.03, 0.03, 0, r() * 3, 0);
  },
  grain(m) {
    m.block("#d9a441", 0, 0.38, 0, 1.36, 0.12, 0.76);
    m.oval("#e7b951", 0, 0.42, 0, 0.6, 0.12, 0.32);
    for (let i = 0; i < 44; i++) m.oval(["#ffda74", "#cfa040", "#f3e2b0"][i % 3], r() * 1.2 - 0.6, 0.5 + r() * 0.04, r() * 0.6 - 0.3, 0.04, 0.026, 0.026, 0, r() * 3, 0);
  },
};
const fish = (m, x, y, z, a) => {
  m.oval("#f08a3c", x, y, z, 0.16, 0.06, 0.05, 0, a, 0);
  m.oval("#e0702a", x - Math.cos(a) * 0.17, y, z + Math.sin(a) * 0.17, 0.05, 0.06, 0.02, 0, a, 0);
};
Object.assign(props, {
  comidaAuto: () =>
    cached("auto-feeder", (m) => {
      for (const [x, z] of [[-0.4, -0.3], [0.4, -0.3], [-0.4, 0.3], [0.4, 0.3]]) m.pole(metal, x, 0.7, z, 0.05, 1.4, 0.05);
      m.pole("#9fb3ad", 0, 1.55, 0, 0.5, 0.9, 0.5);
      m.add(new THREE.ConeGeometry(0.5, 0.4, 12), "#8aa09a", 0, 0.9, 0, 1, 1, 1, Math.PI, 0, 0);
      m.add(new THREE.ConeGeometry(0.55, 0.35, 12), "#c4442f", 0, 2.17, 0);
      m.block("#915832", 0, 0.2, 0, 1.4, 0.24, 0.8);
      for (let i = 0; i < 14; i++) m.block(i % 2 ? "#e7b951" : "#ffda74", (i % 7) * 0.18 - 0.54, 0.34, i < 7 ? -0.15 : 0.15, 0.04, 0.03, 0.4, 0.3, i);
      m.block(cream, 0, 1.55, 0.5, 0.36, 0.22, 0.02);
    }),
  bebederoGrande: () =>
    cached("big-trough", (m) => {
      m.block("#9c978a", 0, 0.22, 0, 2.6, 0.44, 1.1);
      m.block("#3c95ad", 0, 0.4, 0, 2.36, 0.1, 0.86);
      m.block("#b3ad9f", 0, 0.46, 0.5, 2.64, 0.06, 0.14);
      m.block("#b3ad9f", 0, 0.46, -0.5, 2.64, 0.06, 0.14);
      m.pole(metal, -1.05, 0.7, 0, 0.05, 0.6, 0.05);
      m.pole(metal, -0.9, 0.98, 0, 0.04, 0.32, 0.04, 0, 0, Math.PI / 2);
      for (let i = 0; i < 6; i++) m.oval("#a0e5ea", (i - 2.5) * 0.36, 0.46, (i % 2) * 0.2 - 0.1, 0.12, 0.01, 0.04);
    }),
  puerta: () =>
    cached("service-gate", (m) => {
      for (const s of sides) m.pole(bark, s * 0.75, 0.8, 0, 0.09, 1.6, 0.09);
      m.block(timber, 0, 1.55, 0, 1.7, 0.14, 0.14);
      for (const y of [0.35, 0.75, 1.15]) m.block(timber, 0, y, 0, 1.4, 0.12, 0.08);
      m.block(timber, 0, 0.75, 0, 0.1, 1.2, 0.08, 0, 0, 0.62);
      m.block("#2f6b4a", 0, 1.86, 0.02, 0.9, 0.36, 0.05);
      m.block(cream, 0, 1.86, 0.05, 0.6, 0.06, 0.01);
    }),
  refugio: () =>
    cached("shelter", (m) => {
      m.block(bark, 0, 0.6, -0.55, 1.8, 1.2, 0.1);
      for (const s of sides) m.block(timber, s * 0.86, 0.6, 0, 0.1, 1.2, 1.2);
      for (let i = 0; i < 4; i++) m.block(i % 2 ? timber : "#a87445", 0, 0.2 + i * 0.3, -0.5, 1.7, 0.04, 0.02);
      roof(m, "#7a4a2e", 0, 1.2, 0, 2.1, 1.5, 0.55, timber);
      m.block("#e2c15a", 0, 0.05, -0.1, 1.5, 0.08, 0.8);
    }),
  loma: () =>
    cached("knoll", (m) => {
      m.add(bigStone, "#8d6c44", 0, -0.03, 0, 1, 0.36, 0.98, 0, 0.3, 0);
      m.add(bigStone, "#6a9a42", 0.02, 0.08, -0.02, 0.9, 0.45, 0.88, 0, 0.9, 0);
      m.add(bigStone, "#7fb04f", -0.12, 0.38, -0.1, 0.56, 0.33, 0.54, 0, 2.1, 0);
      for (const [x, y, z, k, a] of [[-0.62, 0.26, 0.42, 0.2, 1], [-0.42, 0.24, 0.6, 0.13, 2], [0.66, 0.22, 0.36, 0.17, 0.4], [0.3, 0.52, 0.2, 0.12, 3]])
        m.add(stone, slate[Math.round(a) % 3], x, y, z, k, k * 0.7, k * 0.85, 0.2, a, 0);
      for (const [x, y, z] of [[-0.12, 0.7, -0.1], [0.5, 0.42, -0.35], [-0.5, 0.4, -0.42], [0.18, 0.5, 0.5]]) m.leaves(["#5d9a3a", "#8cc051", "#c1dc66"], x, y, z, 0.1, 0.12, 0.1, 7, 0.17, { droop: -0.4, floor: 0 });
      for (const [x, y, z, tone] of [[0.12, 0.72, 0.06, "#fff6dc"], [-0.32, 0.66, 0.14, "#ffc94d"], [0.55, 0.46, 0.05, "#fff6dc"]]) petal(m, x, y, z, 0.055, tone);
    }),
  cueva: () =>
    cached("cave", (m) => {
      for (const [x, y, z, s, k] of [[-0.75, 0.55, 0, 0.75, 0], [0.75, 0.55, 0, 0.75, 1], [0, 1.25, -0.1, 0.95, 2], [-0.2, 0.5, -0.6, 0.7, 1], [0.4, 0.45, -0.55, 0.6, 0]])
        m.add(stone, slate[k], x, y, z, s, s * 0.85, s * 0.9, 0.2, x * 3, 0.1);
      m.oval("#22272b", 0, 0.42, 0.32, 0.42, 0.45, 0.22);
      m.add(stone, slate[1], -0.55, 0.12, 0.6, 0.18, 0.1, 0.15, 0, 1, 0);
    }),
  velaSombra: () =>
    cached("shade-sail", (m) => {
      const pts = [[-1.1, -0.8, 2.2], [1.1, -0.6, 1.9], [0, 1, 2.4]];
      for (const [x, z, h] of pts) m.pole(bark, x, h / 2, z, 0.06, h, 0.06);
      const g = new THREE.BufferGeometry();
      const corner = ([x, z, h]) => [x, h - 0.05, z];
      g.setAttribute("position", new THREE.Float32BufferAttribute([0, 2, 1, 0, 1, 2].flatMap((i) => corner(pts[i])), 3));
      g.computeVertexNormals();
      m.add(g, "#f2e6c9", 0, 0, 0);
    }),
  madriguera: () =>
    cached("burrow", (m) => {
      m.add(bigStone, "#a87a48", 0, 0.02, -0.12, 0.82, 0.46, 0.68, 0, 0.7, 0);
      m.add(bigStone, "#bd8f59", -0.1, 0.24, -0.2, 0.52, 0.3, 0.44, 0, 1.9, 0);
      m.oval("#c99a62", 0.05, 0.02, 0.66, 0.42, 0.07, 0.28);
      m.oval("#2a1c12", 0, 0.17, 0.42, 0.21, 0.2, 0.16);
      for (let i = 0; i < 7; i++) {
        const a = (Math.PI * i) / 6;
        m.add(stone, i % 2 ? "#8b6238" : "#9a7043", Math.cos(a) * 0.25, 0.14 + Math.sin(a) * 0.24, 0.52, 0.085, 0.075, 0.1, a, i, 0);
      }
      m.oval("#2a1c12", 0.46, 0.33, -0.12, 0.12, 0.08, 0.12, 0, 0, -0.7);
      for (const [x, y, z, a] of [[-0.36, 0.5, 0, 0.4], [0.16, 0.5, 0.06, -0.3]]) m.pole("#6b4a2e", x, y, z, 0.022, 0.34, 0.022, 1.2, 0, a);
      for (const [x, y, z] of [[-0.62, 0.22, 0.2], [0.62, 0.2, 0.22], [-0.3, 0.52, -0.4]]) m.leaves(["#8a9a3c", "#b5b955", "#d9d071"], x, y, z, 0.08, 0.1, 0.08, 6, 0.16, { droop: -0.4, floor: 0 });
      for (const [x, z] of [[-0.42, 0.62], [0.52, 0.6], [0.3, 0.84]]) m.add(stone, "#b98d5a", x, 0.03, z, 0.07, 0.05, 0.06, 0, x * 9, 0);
    }),
  barro: () =>
    cached("mud-wallow", (m) => {
      m.oval("#6b4a2e", 0, 0, 0, 1.15, 0.05, 0.85);
      m.oval("#59391f", 0.2, 0.03, -0.1, 0.75, 0.04, 0.5);
      for (let i = 0; i < 5; i++) m.oval("#7d5a39", Math.cos(i * 1.3) * 0.95, 0.05, Math.sin(i * 1.3) * 0.7, 0.18, 0.07, 0.14);
      m.oval("#8a6a45", -0.45, 0.05, 0.3, 0.12, 0.03, 0.08);
    }),
  pileta: () =>
    cached("deep-pool", (m) => {
      for (const s of sides) {
        m.block("#b3ad9f", 0, 0.12, s * 0.9, 2, 0.24, 0.22);
        m.block("#b3ad9f", s * 0.9, 0.12, 0, 0.22, 0.24, 1.6);
      }
      m.block("#1f5f86", 0, 0.08, 0, 1.6, 0.04, 1.6);
      m.block("#2b7aa6", 0, 0.1, 0, 1.2, 0.02, 1.2);
      for (let i = 0; i < 3; i++) m.block("#9c978a", 0.55, 0.1 - i * 0.03, -0.55 + i * 0.22, 0.4, 0.04, 0.2);
      for (const s of sides) m.pole(metal, -0.55 + s * 0.15, 0.4, 0.82, 0.025, 0.6, 0.025);
    }),
  aspersor: () =>
    cached("mister", (m) => {
      m.pole("#8fc6d6", 0, 0.015, 0, 0.8, 0.03, 0.62);
      m.pole("#b5e0ea", 0.1, 0.022, 0.04, 0.5, 0.03, 0.36);
      m.pole("#5a7a72", 0, 0.1, 0, 0.19, 0.2, 0.19);
      m.pole(metal, 0, 1.05, 0, 0.05, 2.1, 0.05);
      m.add(new THREE.TorusGeometry(0.11, 0.022, 5, 12), "#e0533a", 0, 0.75, 0.09);
      for (const s of sides) {
        rod(m, metal, [0, 2.06, 0], [s * 0.3, 2.3, 0], 0.036);
        rod(m, metal, [s * 0.3, 2.3, 0], [s * 0.58, 2.22, 0], 0.036);
        rod(m, metal, [s * 0.58, 2.22, 0], [s * 0.64, 2.06, 0], 0.036);
        m.add(new THREE.CylinderGeometry(0.05, 0.17, 0.13, 10), "#c5d1cc", s * 0.65, 2.01, 0);
        for (let i = 0; i < 18; i++) {
          const a = i * 2.4, reach = 0.05 + (i % 5) * 0.028, y = 1.84 - (i * 0.37) % 1.62;
          m.pole(i % 3 ? "#d6eff6" : "#a9dbe8", s * 0.65 + Math.cos(a) * reach * (2.4 - y), y, Math.sin(a) * reach * (2.4 - y), 0.011, 0.15, 0.011, Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12);
        }
      }
      for (let i = 0; i < 7; i++) m.add(stone, slate[i % 3], Math.cos(i * 0.9) * 0.82, 0.04, Math.sin(i * 0.9) * 0.62, 0.1, 0.07, 0.09, 0, i, 0);
    }),
  cuarentena: () =>
    cached("quarantine", (m) => {
      m.block("#f4f1e8", 0, 0.55, 0, 1.4, 1.1, 1.1);
      roof(m, "#3d8a6a", 0, 1.1, 0, 1.6, 1.3, 0.4, "#f4f1e8");
      m.block("#7a5a3e", 0, 0.4, 0.56, 0.5, 0.8, 0.02);
      m.block("#3d8a6a", 0.45, 0.82, 0.56, 0.08, 0.28, 0.02);
      m.block("#3d8a6a", 0.45, 0.82, 0.56, 0.28, 0.08, 0.02);
      for (const s of sides) m.pole(bark, s * 0.95, 0.35, 0.9, 0.04, 0.7, 0.04);
      m.block(timber, 0, 0.55, 0.9, 1.9, 0.06, 0.04);
    }),
  comidaAlta: () =>
    cached("high-feeder", (m) => {
      m.pole(bark, 0, 1.9, 0, 0.09, 3.8, 0.09);
      m.pole(bark, 0.35, 3.55, 0, 0.04, 0.75, 0.04, 0, 0, Math.PI / 2);
      m.pole(metal, 0.7, 3.25, 0, 0.012, 0.6, 0.012);
      m.pole("#8a6a45", 0.7, 2.8, 0, 0.32, 0.4, 0.32);
      for (let i = 0; i < 7; i++) m.oval(i % 2 ? "#5f9a3a" : "#4a8a2f", 0.7 + Math.cos(i) * 0.25, 3.05, Math.sin(i) * 0.25, 0.18, 0.08, 0.1, 0.3, i, 0);
      m.pole("#bc9165", 0, 0.08, 0, 0.25, 0.16, 0.25);
    }),
  nido: () =>
    cached("nest-box", (m) => {
      m.block(timber, 0, 0.35, 0, 1.2, 0.7, 0.9);
      roof(m, "#c4442f", 0, 0.7, 0, 1.4, 1.1, 0.35, timber);
      m.oval("#3a2a1c", 0, 0.4, 0.46, 0.25, 0.22, 0.02);
      m.oval("#e2c15a", 0, 0.08, 0.75, 0.55, 0.12, 0.35);
      for (let i = 0; i < 9; i++) m.block("#d6b24b", Math.cos(i) * 0.4, 0.16, 0.75 + Math.sin(i) * 0.25, 0.3, 0.02, 0.03, 0, i, 0);
    }),
  aguaFria: () =>
    cached("ice-water", (m) => {
      m.block("#dfe9f1", 0, 0.05, 0, 1.9, 0.1, 1.9);
      m.block("#1d4e74", 0, 0.095, 0, 1.6, 0.04, 1.6);
      for (let i = 0; i < 6; i++) m.add(stone, i % 2 ? "#e8f4fb" : "#cfe7f3", Math.cos(i * 2.1) * 0.5, 0.14, Math.sin(i * 2.1) * 0.45, 0.16, 0.1, 0.14, 0, i, 0);
      fish(m, 0.1, 0.1, 0.2, 1);
    }),
  cartel: () =>
    cached("info-sign", (m) => {
      for (const s of sides) m.pole(bark, s * 0.45, 0.6, 0, 0.05, 1.2, 0.05);
      m.block("#2f6b4a", 0, 1.1, 0, 1.2, 0.7, 0.06);
      m.block("#f2e6c9", -0.3, 1.1, 0.04, 0.4, 0.4, 0.01);
      m.oval("#875537", -0.3, 1.1, 0.05, 0.12, 0.1, 0.01);
      for (let i = 0; i < 3; i++) m.block(cream, 0.25, 1.25 - i * 0.14, 0.04, 0.42 - i * 0.08, 0.04, 0.01);
    }),
  pelotaGrande: () =>
    cached("big-ball", (m) => {
      for (let i = 0; i < 6; i++)
        m.add(new THREE.SphereGeometry(0.85, 6, 12, (i * tau) / 6, tau / 6), i % 2 ? "#e64c34" : "#2898c0", 0, 0.85, 0, 1, 1, 1, 0.2, 0, -0.3);
    }),
  trepar: () =>
    cached("climb-log", (m) => {
      for (const s of sides) {
        m.pole(bark, s * 0.7, 0.75, -0.3, 0.07, 1.6, 0.07, 0.35, 0, 0);
        m.pole(bark, s * 0.7, 0.75, 0.3, 0.07, 1.6, 0.07, -0.35, 0, 0);
      }
      m.pole("#674432", 0, 1.45, 0, 0.16, 1.8, 0.16, 0, 0, Math.PI / 2);
      m.pole("#7a5236", 0.1, 0.65, 0, 0.13, 2.1, 0.13, 0, 0, 1.05);
      m.pole("#c58d58", 0, 0.08, 0, 0.5, 0.06, 0.4);
    }),
  hamaca: () =>
    cached("rope-hammock", (m) => {
      for (const s of sides) m.pole(bark, s * 0.95, 1.1, 0, 0.08, 2.2, 0.08);
      m.pole(bark, 0, 2.15, 0, 0.06, 1.95, 0.06, 0, 0, Math.PI / 2);
      m.oval("#c9a548", 0, 1.1, 0, 0.87, 0.04, 0.33);
      for (const s of sides) for (const z of [-0.2, 0, 0.2]) rod(m, "#d9c08a", [s * 0.92, 1.85, 0], [s * 0.72, 1.14, z], 0.018);
      m.add(new THREE.SphereGeometry(1, 10, 6, 0, tau, Math.PI / 2, Math.PI / 2), "#e2c15a", 0, 1.15, 0, 0.9, 0.3, 0.35);
    }),
  rompecabezas: () =>
    cached("food-puzzle", (m) => {
      m.block("#d09a5e", 0, 0.5, 0, 1.12, 0.78, 0.78);
      for (const x of sides) for (const z of sides) m.block(bark, x * 0.56, 0.46, z * 0.39, 0.12, 0.92, 0.12);
      for (const z of sides) for (const y of [0.14, 0.88]) m.block(bark, 0, y, z * 0.4, 1.1, 0.09, 0.07);
      m.block("#a9713f", 0, 0.95, 0, 1.3, 0.07, 0.96);
      for (const [x, tone] of [[-0.36, "#e64c34"], [0, "#f2c230"], [0.36, "#2898c0"]]) {
        m.pole(tone, x, 1.02, 0, 0.13, 0.1, 0.13);
        m.pole(cream, x, 1.09, 0, 0.05, 0.05, 0.05);
      }
      for (const z of sides) {
        for (const [x, tone] of [[-0.32, "#e04d2b"], [0.02, "#f0a02e"], [0.34, "#a3c942"]]) {
          m.pole("#3a2618", x, 0.66, z * 0.388, 0.115, 0.03, 0.115, Math.PI / 2, 0, 0);
          m.oval(tone, x, 0.63, z * 0.39, 0.075, 0.075, 0.06);
        }
        m.block("#3a2618", 0, 0.34, z * 0.39, 0.86, 0.07, 0.02);
        for (const [x, tone] of [[-0.3, "#2898c0"], [0.05, "#e64c34"], [0.26, "#f2c230"]]) m.pole(tone, x, 0.34, z * 0.42, 0.075, 0.08, 0.075, Math.PI / 2, 0, 0);
      }
      m.oval("#e04d2b", 0.62, 0.1, 0.62, 0.1, 0.1, 0.1);
      m.oval("#a3c942", 0.4, 0.09, 0.74, 0.085, 0.085, 0.085);
    }),
  rascador: () =>
    cached("scratch-post", (m) => {
      m.pole(bark, 0, 0.9, 0, 0.14, 1.8, 0.14);
      for (let i = 0; i < 7; i++) m.pole(i % 2 ? "#a87445" : "#6b4a2e", 0, 0.45 + i * 0.16, 0, 0.18, 0.1, 0.18);
      m.pole("#bc9165", 0, 0.06, 0, 0.4, 0.12, 0.4);
    }),
  rocasCalientes: () =>
    cached("warm-rocks", (m) => {
      for (const [x, z, s, k] of [[0, 0, 0.6, 0], [0.6, 0.3, 0.4, 1], [-0.55, 0.25, 0.42, 2]]) m.add(stone, slate[k], x, s * 0.3, z, s, s * 0.45, s * 0.85, 0, x * 4, 0);
      for (const [x, z] of [[0, 0], [0.6, 0.3], [-0.55, 0.25]]) m.oval("#f08a3c", x, 0.3, z, 0.14, 0.015, 0.06, 0, 0, 0);
      m.pole(metal, 0.9, 0.9, -0.5, 0.03, 1.8, 0.03);
      m.pole("#e0702a", 0.9, 1.75, -0.5, 0.12, 0.18, 0.12);
    }),
  hieloPescado: () =>
    cached("ice-fish", (m) => {
      m.pole("#9fd0de", 0, 0.012, 0, 0.8, 0.024, 0.68);
      m.block("#9fd4e8", 0, 0.4, 0, 1.06, 0.74, 0.8);
      m.block("#c5e8f3", 0, 0.42, 0, 0.98, 0.78, 0.72);
      for (const x of sides) for (const z of sides) m.block("#f1fbff", x * 0.52, 0.4, z * 0.39, 0.05, 0.76, 0.05);
      for (const z of sides) m.block("#f1fbff", 0, 0.775, z * 0.39, 1.06, 0.05, 0.05);
      for (const x of sides) m.block("#f1fbff", x * 0.52, 0.775, 0, 0.05, 0.05, 0.8);
      for (const s of sides) {
        for (const [x, y, lean] of [[-0.18, 0.54, 0.2], [0.2, 0.28, -0.15]]) {
          m.oval("#6fa3bd", x, y, s * 0.392, 0.2, 0.075, 0.02, 0, 0, lean);
          m.add(new THREE.ConeGeometry(0.08, 0.13, 4), "#6fa3bd", x - 0.2, y - lean * 0.2, s * 0.402, 1, 1, 0.2, 0, 0, -Math.PI / 2 + lean);
        }
        for (const [z, y] of [[0.05, 0.46]]) m.oval("#f0a070", s * 0.522, y, z, 0.02, 0.075, 0.2, 0.2, 0, 0);
      }
      herring(m, -0.1, 0.87, 0.1, 0.3, "#f08a3c", 1.25);
      herring(m, 0.16, 0.86, -0.17, 2.7, "#5f8aa5", 1.1);
      for (const [x, z, k] of [[0.72, 0.4, 0.13], [-0.7, 0.36, 0.1], [0.6, -0.5, 0.09], [-0.5, 0.58, 0.07]]) m.block(k > 0.1 ? "#c5e8f3" : "#e6f6fb", x, k * 0.6, z, k * 1.6, k * 1.3, k * 1.4, 0.2, x * 5, 0.15);
    }),
  heno: () =>
    cached("hay-pile", (m) => {
      m.add(new THREE.LatheGeometry([[0.86, 0], [0.76, 0.26], [0.54, 0.58], [0.26, 0.84], [0, 0.94]].map(([x, y]) => new THREE.Vector2(x, y)), 12), hay[0], 0, 0, 0, 1, 1, 0.88);
      for (let i = 0; i < 46; i++) {
        const t = Math.sqrt((i + 0.5) / 46), a = i * 2.4;
        m.block(["#e7b951", "#ffda74", "#cfa040", "#f0ca62"][i % 4], Math.cos(a) * t * 0.78, 0.97 - t * t * 0.8, Math.sin(a) * t * 0.68, 0.42, 0.026, 0.034, 0, -a + ((i % 3) - 1) * 0.6, -0.35 - t * 0.7);
      }
      rod(m, timber, [0.86, 0.02, 0.32], [0.3, 1.62, 0.06], 0.03);
      m.block(metal, 0.29, 1.65, 0.055, 0.26, 0.04, 0.04, 0, 0, 0.34);
      for (const x of [-0.11, 0, 0.11]) rod(m, metal, [0.29 + x, 1.65 + x * 0.35, 0.055], [0.2 + x, 1.93 + x * 0.35, 0.01], 0.014);
    }),
  zanja: () =>
    cached("ditch", (m) => {
      m.block("#4d3725", 0, 0.06, 0, 1.36, 0.04, 1.36);
      for (const [x, z, w, d] of [[0, -0.8, 1.86, 0.3], [0, 0.8, 1.86, 0.3], [-0.8, 0, 0.3, 1.34], [0.8, 0, 0.3, 1.34]]) m.block("#a77b4e", x, 0.13, z, w, 0.2, d);
      for (const [x, z, w, d] of [[0, -0.62, 1.4, 0.1], [0, 0.62, 1.4, 0.1], [-0.62, 0, 0.1, 1.2], [0.62, 0, 0.1, 1.2]]) m.block("#7d5937", x, 0.09, z, w, 0.12, d);
    }),
  tacho: () =>
    cached("bin", (m) => {
      m.pole("#2f7a52", 0, 0.42, 0, 0.26, 0.84, 0.26);
      m.pole("#256244", 0, 0.88, 0, 0.29, 0.08, 0.29);
      m.pole(metal, 0, 0.42, 0, 0.27, 0.06, 0.27);
      m.block(cream, 0, 0.55, 0.26, 0.16, 0.16, 0.01);
    }),
  tiendaRegalos: () =>
    withClerk(cached("gift-shop", (m) => {
      booth(m, { wall: "#f6f1e4", trim: "#2f9a98", awning: "#2a8a8a" });
      teddy(m, -0.6, 1.2, 0.56, "#b8763e");
      teddy(m, -0.32, 1.2, 0.54, "#e9a7b6");
      m.block("#e64c34", 0.1, 1.32, 0.52, 0.24, 0.24, 0.22, 0, 0.3, 0);
      m.block("#ffd45c", 0.1, 1.32, 0.52, 0.07, 0.25, 0.23, 0, 0.3, 0);
      for (const [x, tone] of [[0.42, "#f2c230"], [0.6, "#2898c0"]]) {
        m.pole(tone, x, 1.29, 0.56, 0.065, 0.17, 0.065);
        m.block(tone, x + 0.08, 1.29, 0.56, 0.05, 0.09, 0.02);
      }
      for (const [x, y, tone] of [[-0.5, 1.98, "#7fa85a"], [0, 1.98, "#b8763e"], [0.5, 1.98, "#8f8fd0"], [-0.25, 1.53, "#d8d2c2"], [0.3, 1.53, "#e0703a"]]) teddy(m, x, y, -0.62, tone);
      m.block("#e2543c", 0, 3.27, -0.13, 0.56, 0.44, 0.5);
      m.block("#c94330", 0, 3.5, -0.13, 0.62, 0.1, 0.56);
      m.block("#ffd45c", 0, 3.3, -0.13, 0.13, 0.52, 0.575);
      m.block("#ffd45c", 0, 3.3, -0.13, 0.635, 0.52, 0.12);
      for (const s of sides) m.oval("#ffd45c", s * 0.13, 3.64, -0.13, 0.15, 0.09, 0.08, 0, 0, s * 0.5);
      for (const [x, y, z, tone] of [[0.86, 3.2, 0.72, "#e64c34"], [1, 2.9, 0.78, "#f2c230"], [0.74, 2.86, 0.86, "#5ab0dc"]]) {
        rod(m, "#8a7a66", [0.86, 1.2, 0.62], [x, y - 0.2, z], 0.008);
        m.oval(tone, x, y, z, 0.16, 0.2, 0.16);
      }
    }), "gift", { shirt: "#2f9a98", apron: "#f6f1e4", skin: "#d9a27a", hair: "#5a3a1e", style: "long" }),
  paraguas: () =>
    cached("umbrella-stand", (base) => {
      const m = scaled(base, 1.15);
      const tones = ["#d8433b", "#f0b429", "#2f7fb8", "#3f9a5b", "#8a5bb0"];
      const open = (x, y, z, r, tone, lean) => {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          m.add(new THREE.SphereGeometry(1, 3, 5, a, Math.PI / 4, 0, 1.4), i % 2 ? tone : cream, x, y, z, r, r * 0.62, r, 0, 0, lean);
        }
        m.pole(metal, x, y + r * 0.66, z, 0.03, 0.16, 0.03);
      };
      m.block(timber, 0, 0.42, 0.25, 1.7, 0.84, 0.7);
      m.block(cream, 0, 0.87, 0.25, 1.84, 0.08, 0.84);
      for (let i = 0; i < 6; i++) m.block(i % 2 ? cream : "#2f7fb8", -0.71 + i * 0.284, 0.45, 0.61, 0.284, 0.6, 0.02);
      m.pole(bark, 0, 1.15, -0.25, 0.05, 2.3, 0.05);
      open(0, 1.95, -0.1, 1.35, "#2f7fb8", 0);
      for (const s of sides) {
        m.pole("#6b4a2f", s * 0.62, 1.08, 0.25, 0.15, 0.36, 0.15);
        for (let i = 0; i < 4; i++) {
          const a = i * 1.7 + s;
          m.add(new THREE.ConeGeometry(1, 1, 7), tones[(i + (s > 0 ? 2 : 0)) % 5], s * 0.62 + Math.cos(a) * 0.08, 1.38, 0.25 + Math.sin(a) * 0.08, 0.06, 0.5, 0.06, Math.PI, 0, Math.cos(a) * 0.16);
        }
      }
      open(0, 0.98, 0.42, 0.34, "#d8433b", 0.18);
    }),
  zanahorias: () =>
    cached("carrot-stand", (base) => {
      const m = scaled(base, 1.1);
      m.block(timber, 0, 0.36, 0.1, 1.5, 0.72, 0.8);
      for (let i = 0; i < 5; i++) m.block(i % 2 ? "#e9b878" : "#d99a56", -0.6 + i * 0.3, 0.36, 0.515, 0.285, 0.64, 0.03);
      m.block(cream, 0, 0.75, 0.1, 1.64, 0.07, 0.94);
      for (const s of sides) m.pole(bark, s * 0.72, 1.1, -0.24, 0.045, 2.2, 0.045);
      for (let i = 0; i < 6; i++) m.block(i % 2 ? cream : "#ef8a34", -0.75 + i * 0.3, 2.12, 0.12, 0.3, 0.07, 1.16, 0.2);
      for (let i = 0; i < 6; i++) m.oval(i % 2 ? cream : "#ef8a34", -0.75 + i * 0.3, 1.98, 0.69, 0.15, 0.12, 0.035);
      for (const s of sides) {
        const x = s * 0.4;
        m.block("#a8743f", x, 0.87, 0.16, 0.62, 0.17, 0.56);
        m.oval("#a9703a", x, 0.95, 0.16, 0.27, 0.12, 0.24);
        for (let i = 0; i < 16; i++) m.oval(i % 3 ? "#b98048" : "#8f5a2c", x + (hash(i, 41) - 0.5) * 0.42, 1.03 + hash(i, 42) * 0.05, 0.16 + (hash(i, 43) - 0.5) * 0.36, 0.045, 0.036, 0.045);
      }
      m.pole(cream, 0, 2.5, 0.05, 0.3, 0.56, 0.3);
      m.pole("#ef8a34", 0, 2.48, 0.05, 0.31, 0.2, 0.31);
      m.oval("#a9703a", 0, 2.8, 0.05, 0.3, 0.17, 0.3);
      for (let i = 0; i < 12; i++) m.oval(i % 3 ? "#b98048" : "#8f5a2c", Math.cos(i * 2.4) * 0.2, 2.94 - 0.05 * hash(i, 44), 0.05 + Math.sin(i * 2.4) * 0.2, 0.07, 0.06, 0.07);
    }),
  mirador: () =>
    cached("lookout", (base) => {
      const m = scaled(base, 1.3);
      for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) m.pole(bark, x, 0.9, z, 0.08, 1.8, 0.08);
      m.block(timber, 0, 1.4, 0, 1.7, 0.12, 1.7);
      for (const s of sides) {
        rod(m, bark, [0.5 + s * 0.27, 0, 1.98], [0.5 + s * 0.27, 1.38, 0.9], 0.05);
        m.pole(bark, 0.5 + s * 0.27, 0.55, 1.98, 0.035, 1.1, 0.035);
        rod(m, timber, [0.5 + s * 0.27, 1.06, 1.98], [0.5 + s * 0.27, 1.86, 0.84], 0.035);
      }
      for (const s of sides) {
        m.block(timber, 0, 1.85, s * 0.8, 1.7, 0.06, 0.06);
        m.block(timber, s * 0.8, 1.85, 0, 0.06, 0.06, 1.7);
      }
      for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) m.pole(bark, x, 1.65, z, 0.04, 0.5, 0.04);
      for (let i = 0; i < 6; i++) m.block("#a87445", 0.5, 0.12 + i * 0.22, 1.05 + (5 - i) * 0.17, 0.5, 0.05, 0.2);
      roof(m, "#c4442f", 0, 3.05, 0, 1.9, 1.9, 0.55, timber);
      for (const [x, z] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) m.pole(bark, x, 2.25, z, 0.045, 1.6, 0.045);
    }),
  juegos: () =>
    cached("playground", (m) => {
      const [red, yellow, blue] = ["#e64c34", "#f2c230", "#2898c0"];
      m.block("#d9bb82", 0, 0.02, 0, 1.96, 0.04, 1.96);
      for (const x of sides) for (const z of sides) m.pole(red, -0.52 + x * 0.32, 1.48, 0.46 + z * 0.36, 0.045, 2.96, 0.045);
      m.block(timber, -0.52, 1.24, 0.46, 0.74, 0.08, 0.82);
      roof(m, blue, -0.52, 2.86, 0.46, 0.94, 1, 0.42, yellow);
      for (const z of sides) {
        m.block(yellow, -0.52, 1.78, 0.46 + z * 0.36, 0.64, 0.06, 0.05);
        m.block(yellow, -0.52, 1.5, 0.46 + z * 0.36, 0.6, 0.34, 0.03);
      }
      m.block(blue, 0.35, 0.69, 0.46, 1.62, 0.05, 0.46, 0, 0, -0.81);
      for (const z of sides) m.block("#1f7aa0", 0.39, 0.74, 0.46 + z * 0.24, 1.62, 0.16, 0.04, 0, 0, -0.81);
      m.block(blue, 0.93, 0.1, 0.46, 0.16, 0.05, 0.5);
      for (const z of sides) rod(m, red, [-0.99, 0, 0.46 + z * 0.22], [-0.87, 1.72, 0.46 + z * 0.22], 0.03);
      for (let i = 0; i < 5; i++) m.pole(yellow, -0.975 + i * 0.016, 0.22 + i * 0.23, 0.46, 0.025, 0.46, 0.025, Math.PI / 2, 0, 0);
      for (const x of sides) for (const z of sides) rod(m, red, [x * 0.9, 0, -0.52 + z * 0.4], [x * 0.84, 2.3, -0.52], 0.045);
      m.pole(red, 0, 2.3, -0.52, 0.05, 1.8, 0.05, 0, 0, Math.PI / 2);
      for (const [x, tone] of [[-0.4, blue], [0.4, yellow]]) {
        m.block(tone, x, 0.56, -0.52, 0.4, 0.05, 0.22);
        for (const s of sides) m.pole("#8a8578", x + s * 0.17, 1.43, -0.52, 0.012, 1.72, 0.012);
      }
    }),
  cafe: () =>
    withClerk(cached("cafe", (m) => {
      booth(m, { wall: "#f7efdc", trim: "#3d8a6a", awning: "#d8583c" });
      m.block("#4b5a60", -0.5, 1.4, 0.5, 0.42, 0.4, 0.28);
      m.block("#c9d3d3", -0.5, 1.62, 0.5, 0.46, 0.05, 0.32);
      m.block("#22303a", -0.5, 1.33, 0.65, 0.3, 0.14, 0.02);
      for (const x of [-0.08, 0.1]) {
        m.pole("#fffaf0", x, 1.27, 0.6, 0.06, 0.13, 0.06);
        m.pole("#5a3a2e", x, 1.335, 0.6, 0.05, 0.01, 0.05);
      }
      m.pole("#fffaf0", 0.5, 1.22, 0.54, 0.24, 0.03, 0.24);
      m.pole("#8a5232", 0.5, 1.31, 0.54, 0.18, 0.15, 0.18);
      m.pole("#fbd9c8", 0.5, 1.4, 0.54, 0.185, 0.05, 0.185);
      m.oval("#d8332e", 0.5, 1.46, 0.54, 0.05, 0.05, 0.05);
      for (let i = 0; i < 6; i++) m.pole(["#3d8a6a", "#fffaf0", "#d8583c"][i % 3], -0.62 + i * 0.25, i % 2 ? 1.6 : 2.05, -0.66, 0.07, 0.16, 0.07);
      m.pole(metal, 0, 0.02, 0.98, 0.16, 0.04, 0.16);
      m.pole(metal, 0, 0.46, 0.98, 0.03, 0.9, 0.03);
      m.pole("#fffaf0", 0, 0.93, 0.98, 0.27, 0.05, 0.27);
      m.pole("#3d8a6a", 0.08, 1, 1, 0.05, 0.1, 0.05);
      for (const x of [-0.56, 0.56]) {
        m.pole(metal, x, 0.02, 0.88, 0.15, 0.04, 0.15);
        m.pole(metal, x, 0.36, 0.88, 0.03, 0.7, 0.03);
        m.pole("#c9512f", x, 0.73, 0.88, 0.17, 0.08, 0.17);
      }
      m.pole("#fffaf0", 0, 3.06, -0.13, 0.42, 0.05, 0.36);
      m.add(new THREE.CylinderGeometry(0.3, 0.2, 0.42, 14), "#fffaf0", 0, 3.29, -0.13);
      m.pole("#d8583c", 0, 3.29, -0.13, 0.266, 0.1, 0.266);
      m.pole("#5a3a2e", 0, 3.49, -0.13, 0.265, 0.03, 0.265);
      m.add(new THREE.TorusGeometry(0.12, 0.035, 6, 12), "#fffaf0", 0.32, 3.3, -0.13);
    }), "coffee", { shirt: "#f3ede0", apron: "#3d8a6a", skin: "#a86b45", hair: "#1a1a1a", style: "bun" }),
  estacionCuidadores: () =>
    withClerk(cached("keeper-station", (m) => {
      booth(m, { wall: "#e7e2c4", trim: "#5f8f5a", awning: "#3f7048" });
      m.block("#a9713f", -0.46, 1.3, 0.54, 0.44, 0.2, 0.3);
      for (let i = 0; i < 5; i++) m.add(new THREE.ConeGeometry(0.045, 0.26, 6), "#f08a3c", -0.62 + i * 0.08, 1.42, 0.52 + (i % 2) * 0.06, 1, 1, 1, 1.3, i, 0);
      m.block(cream, 0.16, 1.21, 0.56, 0.24, 0.02, 0.3, 0, 0.2, 0);
      m.pole("#e0533a", 0.52, 1.3, 0.54, 0.09, 0.2, 0.09);
      m.pole(cream, 0.52, 1.3, 0.54, 0.092, 0.07, 0.092);
      m.add(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 12), "#9fb3ad", 0.6, 0.17, 0.88);
      m.pole("#5fa8c4", 0.6, 0.325, 0.88, 0.175, 0.02, 0.175);
      m.block(hay[0], -0.55, 0.2, 0.86, 0.6, 0.38, 0.26);
      for (const x of [-0.72, -0.38]) m.block("#b5523c", x, 0.2, 0.86, 0.03, 0.39, 0.27);
      rod(m, timber, [0.97, 0.04, 0.24], [0.93, 1.75, 0.02], 0.024);
      m.block("#d9b04a", 0.975, 0.14, 0.24, 0.08, 0.26, 0.3);
      rod(m, timber, [-0.98, 0.3, -0.36], [-0.93, 1.7, -0.2], 0.024);
      m.block(metal, -0.985, 0.2, -0.38, 0.03, 0.32, 0.24);
      for (let i = 0; i < 4; i++) m.block(["#c98a4a", "#e0533a", "#5f8f5a", "#e2c15a"][i], -0.5 + i * 0.34, i % 2 ? 1.65 : 2.08, -0.66, 0.24, 0.22, 0.16);
      m.pole(bark, 0, 3.06, -0.13, 0.05, 0.3, 0.05);
      pawSign(m, 3.42, -0.13);
    }), "keepers", { shirt: "#2f7d3a", apron: "#c9a45c", skin: "#f1c8a5", hair: "#8a3a1e", style: "short", hat: "#25632e" }),
  estatua: () =>
    cached("statue", (m) => {
      m.block("#b3ad9f", 0, 0.35, 0, 1.2, 0.7, 1);
      m.block("#c9c3b4", 0, 0.73, 0, 1.3, 0.08, 1.1);
      const st = "#d8d2c2";
      m.oval(st, -0.05, 1.35, 0, 0.5, 0.36, 0.32);
      for (const [x, z] of [[-0.35, -0.17], [0.25, -0.17], [-0.35, 0.17], [0.25, 0.17]]) m.pole(st, x, 0.98, z, 0.1, 0.5, 0.1);
      m.oval(st, 0.45, 1.55, 0, 0.26, 0.26, 0.24);
      for (const s of sides) m.oval("#c9c3b4", 0.4, 1.55, s * 0.27, 0.2, 0.24, 0.05, 0, 0, 0);
      m.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.58, 1.55, 0], [0.76, 1.36, 0], [0.8, 1.08, 0], [0.88, 0.92, 0], [1.02, 0.98, 0]].map((p) => new THREE.Vector3(...p))), 12, 0.07, 8), st, 0, 0, 0);
      for (const s of sides) m.pole(cream, 0.62, 1.42, s * 0.1, 0.025, 0.18, 0.025, 0, 0, 1.3);
    }),
  arco: () =>
    cached("flower-arch", (m) => {
      for (const s of sides) m.pole(bark, s * 0.85, 0.9, 0, 0.06, 1.8, 0.06);
      for (let i = 0; i <= 10; i++) {
        const a = (Math.PI * i) / 10;
        m.oval(i % 2 ? "#4a8a2f" : "#5f9a3a", Math.cos(a) * 0.85, 1.8 + Math.sin(a) * 0.55, 0, 0.17, 0.15, 0.17);
        if (i % 2 === 0) m.oval(["#e64c34", "#f2c230", "#ffffff"][i % 3], Math.cos(a) * 0.85, 1.85 + Math.sin(a) * 0.55, 0.14, 0.07, 0.07, 0.04);
      }
      for (const s of sides) for (let i = 0; i < 4; i++) m.oval("#5f9a3a", s * 0.85, 0.3 + i * 0.4, 0.06, 0.12, 0.1, 0.1);
    }),
  banderines: () =>
    cached("bunting", (m) => {
      for (const s of sides) m.pole(bark, s * 0.9, 1, 0, 0.04, 2, 0.04);
      const cols = ["#e64c34", "#f2c230", "#2898c0", "#38a782"];
      for (let i = 0; i < 7; i++) {
        const x = -0.75 + i * 0.25,
          y = 1.85 - 0.25 * (1 - ((x / 0.9) ** 2));
        m.add(new THREE.ConeGeometry(0.1, 0.24, 3), cols[i % 4], x, y - 0.12, 0, 1, 1, 0.2, Math.PI, 0, 0);
      }
      m.pole("#d9c08a", 0, 1.78, 0, 0.008, 1.8, 0.008, 0, 0, Math.PI / 2);
    }),
  faroColor: () =>
    cached("color-lantern", (m) => {
      m.pole(metal, 0, 1.1, 0, 0.04, 2.2, 0.04);
      m.pole(metal, 0, 2.15, 0, 0.03, 1.1, 0.03, 0, 0, Math.PI / 2);
      for (const [x, c] of [[-0.45, "#e64c34"], [0.45, "#f2c230"], [0, "#2898c0"]]) {
        m.pole(metal, x, 2.03, 0, 0.008, 0.2, 0.008);
        m.oval(c, x, 1.82, 0, 0.16, 0.2, 0.16);
      }
      m.pole("#5a7a72", 0, 0.06, 0, 0.16, 0.12, 0.16);
    }),
});

const lampPool = paint(64, (ctx) => {
  const gradient = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(0.45, "#777");
  gradient.addColorStop(1, "#000");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
});
const poolMat = new THREE.MeshBasicMaterial({ color: "#ffb45a", map: lampPool, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
export const glowing = new THREE.MeshLambertMaterial({ color: metal, emissive: "#ffc56b", emissiveIntensity: 0.05 });
export function lampLight(lamp) {
  const dusk = Math.max(0, Math.min(1, (lamp - 0.5) / 1.1));
  glowing.emissiveIntensity = 0.05 + dusk * 0.85;
  poolMat.opacity = dusk * 0.34;
  poolMat.visible = dusk > 0.02;
}
export function lightPool(size) {
  const m = new THREE.Mesh(shadowShape, poolMat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.12;
  m.scale.set(size, size, 1);
  return m;
}
export const lampPost = () =>
  cached("lamp-post", (m) => {
    m.add(new THREE.CylinderGeometry(0.08, 0.12, 3.4, 8), "#3a3f44", 0, 1.7, 0);
    m.add(new THREE.CylinderGeometry(0.2, 0.26, 0.12, 8), "#3a3f44", 0, 0.06, 0);
    m.add(new THREE.ConeGeometry(0.36, 0.3, 4), "#3a3f44", 0, 4, 0, 1, 1, 1, 0, Math.PI / 4, 0);
  });
export const gateLanterns = () => {
  const m = new Model();
  for (const x of sides) for (const z of sides) m.block("#fff2c2", x * 2.36, 2.72, z * 0.42, 0.24, 0.36, 0.22);
  return m.mesh().geometry;
};
