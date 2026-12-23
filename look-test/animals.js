import * as THREE from "three";
import { SPEC, ORDER } from "./species.js";
import { rng, makeTex, hasCoat } from "./coats.js";
import { buildReptile, buildBird, animateReptile, animateBird } from "./bodies.js";
import { Sculpt } from "./sculpt.js";
export { SPEC, ORDER };
const sides = [-1, 1];
const mix = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex();
const joint = (parent, ...xyz) => {
  const g = new THREE.Group();
  parent.add(g);
  g.position.set(...xyz);
  return g;
};
const endCaps = (path) => {
  const cap = ([x, y, h, w], d) => {
    const r = Math.min(h, w) * d * 0.43;
    return [
      [x + r, y, 0.001, 0.001],
      [x + r * 0.93, y, h * 0.4, w * 0.4],
      [x + r * 0.69, y, h * 0.77, w * 0.77],
    ];
  };
  return [...cap(path[0], -1), ...path, ...cap(path.at(-1), 1).reverse()];
};
// Blend around the pivot, keeping the ring of vertices shared by both sides.
function bendSkin(mesh, x0, y0, weight) {
  const pos = mesh.geometry.attributes.position,
    rest = pos.array.slice();
  const indices = [],
    weights = [];
  for (let i = 0; i < pos.count; i++) {
    const w = weight(pos.getX(i), pos.getY(i));
    if (w > 0) {
      indices.push(i);
      weights.push(w);
    }
  }
  let angle = 0;
  return (a) => {
    if (a === angle) return;
    angle = a;
    const c = Math.cos(a),
      s = Math.sin(a);
    for (let j = 0; j < indices.length; j++) {
      const i = indices[j],
        x = rest[3 * i] - x0,
        y = rest[3 * i + 1] - y0,
        w = weights[j];
      pos.setXY(i, x + x0 + w * ((c - 1) * x - s * y), y + y0 + w * ((c - 1) * y + s * x));
    }
    pos.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  };
}
export function release(root) {
  // Materials and the limited set of coat textures are shared by every instance.
  root.traverse((o) => o.geometry?.dispose());
}

// Displace the whole fleece so the curls meet without intersecting spheres.
function wool(u, a) {
  const f = u * 42 + Math.sin(4 * a + u * 6) * 0.83;
  const g = a * 9 + Math.sin(u * 23 + 2 * a) * 1.17;
  const wave = Math.cos(f) * 0.42 + Math.sin(g) * 0.38 + Math.sin(f + g) * 0.2;
  const tuft = Math.sqrt(Math.max(0, 1 + wave));
  return 1 + Math.sin(Math.PI * u) ** 0.6 * (0.131 * tuft - 0.045 + 0.012 * Math.sin(2 * f - g));
}
export function buildAnimal(sp, seed, baby = false, detail = false) {
  if (SPEC[sp].kind === "reptile") return buildReptile(sp, SPEC[sp], seed, baby, detail);
  if (SPEC[sp].kind === "bird") return buildBird(sp, SPEC[sp], seed, baby, detail);
  const P = SPEC[sp],
    c = P.col,
    R = rng(seed),
    root = new THREE.Group(),
    body = joint(root, 0, 0, 0);
  const cow = sp === "vaca";
  const male = R() < (P.lion ? 0.68 : 0.5);
  const base = new THREE.Color(c.base).offsetHSL((R() - 0.5) * 0.024, 0, (R() - 0.5) * 0.06).getHex();
  const dark = c.dark,
    belly = c.belly || mix(base, "#ffe8bc", 0.26);
  const fleece = P.pat === "wool",
    panda = sp === "panda",
    cat = P.catface;
  const material = hasCoat(sp) ? makeTex(sp, P, seed % 3) : undefined;
  const coat = (par, ...offset) => new Sculpt(par, detail, material, offset);
  const skin = (u, v) =>
    material
      ? mix("#fff", "#b59984", Math.max(0, -Math.sin(v)) ** 3 * 0.42)
      : mix(base, belly, Math.max(0, -Math.sin(v)) ** 4);
  const torso = coat(body, 0, 0, 0);
  const profile = P.torso.map(([x, t, b, w]) => [x, (t + b) / 2, (t - b) / 2, w]);
  const [x0, y0] = P.neck[0];
  if (P.shoulder) profile.splice(-2, 2, ...P.shoulder);
  torso.sweep(endCaps(profile), skin, fleece ? 32 : 14, "x", fleece ? wool : null);
  const barrel = torso.finish();
  const flex = P.shoulder
    ? bendSkin(barrel, x0, y0, (x, y) => {
        const f = THREE.MathUtils.smoothstep(x, x0 - 0.16, P.poll[0]);
        return f * THREE.MathUtils.smoothstep(y, y0 - P.neck[0][2] * 1.7, y0);
      })
    : null;
  const extras = new Sculpt(body, detail);
  if (P.udder && !baby) {
    extras.oval(-0.449, 0.492, 0, 0.165, 0.121, 0.134, c.udder);
    for (const side of sides)
      for (const dx of sides)
        extras.oval(-0.424 + dx * 0.054, 0.377, side * 0.061, 0.019, 0.044, 0.018, "#c98b7e", dx * 0.16);
  }
  if (P.col.seat) extras.oval(-0.441, 0.556, 0, 0.06, 0.063, 0.115, c.seat);
  if (P.cape) extras.oval(0.305, 0.772, 0, 0.266, 0.235, 0.25, c.mane, 0.18);
  extras.finish();
  const L = P.legs,
    legs = [];
  const paw = L.t === "paw",
    column = L.t === "column",
    hand = L.t === "hand";
  for (const side of sides)
    for (const front of [true, false]) {
      const top = front ? L.top : L.hindTop || L.top,
        x = front ? L.fx : L.hx,
        z = side * L.z;
      const th = L.th * (baby ? 0.94 : 1),
        hip = joint(body, x, top, z);
      const kneeX = (front ? 0.038 : -0.118) * top * (column ? 0.21 : 1),
        kneeY = -top * 0.52;
      const knee = joint(hip, kneeX, kneeY, 0);
      const tint = panda || fleece ? dark : material ? "#fff" : base;
      const leg = (par, X, Y) => new Sculpt(par, detail, panda ? undefined : material, [X, Y, z]);
      const upper = leg(hip, x, top);
      const hipW = column ? 1.06 : front ? 1.29 : 1.61;
      const legProfile = [
        [0, th * 1.69, 0.001, 0.001],
        [0, th * 0.69, th * hipW * 0.89, th * 0.81],
        [0, -top * 0.09, th * hipW, th],
        [front ? 0 : th * 0.28, -top * 0.24, th * hipW * 0.9, th * 0.96],
        [kneeX, kneeY, th * (column ? 0.94 : 0.69), th * (column ? 0.94 : 0.68)],
      ];
      const len = top + kneeY;
      const width = column ? 0.96 : paw ? 0.72 : hand ? 0.56 : 0.49;
      const dx = -kneeX * 0.85;
      const pad = column ? th * 0.27 : th * 0.52;
      legProfile.push(
        [kneeX + dx * 0.54, kneeY - len * 0.55, th * width, th * width],
        [kneeX + dx, -top + pad, th * width * 1.09, th * width],
        [kneeX + dx, -top + 0.005, 0.001, 0.001],
      );
      upper.sweep(legProfile, tint, 10, "down");
      const mesh = upper.finish();
      const bendLeg = bendSkin(mesh, kneeX, kneeY, (_, y) =>
        THREE.MathUtils.smoothstep(-y, -kneeY - th, -kneeY + th),
      );
      const foot = joint(knee, dx, -len, 0),
        shoe = new Sculpt(foot, detail);
      const color = paw ? (panda ? dark : cat ? belly : base) : column ? base : c.hoof;
      if (column) {
        shoe.sweep(
          [
            [0, th * 0.9, th * 0.88, th * 0.9],
            [th * 0.08, th * 0.35, th * 1.08, th * 1.03],
            [th * 0.09, 0.005, th, th],
            [th * 0.09, 0.001, 0.001, 0.001],
          ],
          base,
          12,
          "down",
        );
        for (let j = -1; j <= 1; j++)
          shoe.oval(
            th * (1.08 - Math.abs(j) * 0.12),
            th * 0.187,
            j * th * 0.45,
            th * 0.13,
            th * 0.205,
            th * 0.21,
            c.nail || dark,
          );
      } else if (L.t === "hoof") {
        const size = th * (cow ? 1.03 : 0.82);
        shoe.sweep(
          [
            [0, size * 0.84, 0.006, 0.006],
            [0, size * 0.69, size * 0.595, size * 0.555],
            [size * 0.18, size * 0.28, size * 0.816, size * 0.656],
            [size * 0.22, 0.005, size * 0.824, size * 0.69],
            [size * 0.18, 0, 0.001, 0.001],
          ],
          color,
          10,
          "down",
        );
      } else {
        shoe.oval(
          th * 0.25,
          pad * 0.76,
          0,
          th * (paw ? 1.08 : 0.81),
          pad * 0.8,
          th * (paw ? 0.84 : 0.66),
          color,
        );
        if (paw || hand)
          for (let j = -1; j <= 1; j++)
            shoe.oval(
              th * (1.02 - Math.abs(j) * 0.09),
              th * 0.28,
              j * th * 0.41,
              th * 0.42,
              th * 0.29,
              th * 0.295,
              color,
            );
      }
      shoe.finish();
      legs.push({
        hip,
        knee,
        foot,
        bendLeg,
        top,
        kneeX,
        kneeY,
        dx,
        len,
        front,
        phase: (side < 0 ? Math.PI : 0) + (front ? 0 : Math.PI * 0.57),
      });
    }
  const nb = joint(body, x0, y0, 0);
  const neck = P.neck.map(([x, y, a, b]) => [x - x0, y - y0, a * 1.12, b * 1.16]);
  const N = coat(nb, x0, y0, 0);
  const end = neck.at(-1);
  // The base of a short neck starts inside the shoulders. Extend the spine
  // in both directions along its tangent to avoid a vertical ridge at the joint.
  const [nx, ny] = neck[1],
    short = neck.length === 2;
  const start = short
    ? [-neck[0][2], -neck[0][2] * 0.58, 0.002, 0.002]
    : [-nx * 0.54, -ny * 0.79, 0.001, 0.001];
  const prev = neck.at(-2);
  const cap = [end[0] + (end[0] - prev[0]) * 0.45, end[1] + (end[1] - prev[1]) * 0.45, 0.002, 0.002];
  if (short)
    for (const v of neck) {
      v[2] *= 0.86;
      v[3] *= 0.89;
    }
  if (!P.shoulder)
    N.sweep([start, ...neck, cap], material ? "#fff" : fleece ? dark : base, 12, short ? "x" : "curve");
  N.finish();
  if (P.mane) {
    const m = new Sculpt(nb, detail);
    const height = P.ossi ? 0.053 : 0.105;
    const line = neck.map(([x, y, a]) => [x - a * 0.99, y + a * 0.28, height, 0.028]);
    m.sweep(line, dark);
    for (let i = 0; i < line.length - 1; i++) {
      const [x, y] = line[i],
        [X, Y] = line[i + 1];
      for (let j = 0; j < 6; j++)
        m.oval(
          x + ((X - x) * j) / 6,
          y + ((Y - y) * j) / 6,
          0,
          height * 1.43,
          height * 0.47,
          0.033,
          P.ossi ? "#713619" : dark,
          -0.48,
        );
    }
    m.finish();
  }
  const hg = joint(nb, P.poll[0] - x0, P.poll[1] - y0, 0);
  hg.scale.setScalar(
    (baby ? 1.29 : 1) * (P.headScale || 1) * (cat ? 1.34 : panda ? 1.22 : P.ossi ? 1.23 : cow ? 1.23 : P.trunk ? 1.085 : 1.155),
  );
  const eyes = [],
    ears = [],
    trunk = [];
  const head = new Sculpt(hg, detail);
  const H = P.head,
    tip = H.at(-1),
    face = fleece ? dark : base;
  const muzzle = c.muzzle || face,
    ink = "#2d1b1c";
  if (cow) {
    // A sloped forehead, rounded cheeks and a broad two-lobed muzzle.
    head.sweep(
      [
        [-0.162, -0.005, 0.001, 0.001],
        [-0.098, 0.012, 0.146, 0.155],
        [0.032, 0.009, 0.195, 0.193],
        [0.126, -0.009, 0.172, 0.179],
        [0.192, -0.06, 0.131, 0.15],
        [0.245, -0.108, 0.105, 0.142],
        [0.29, -0.117, 0.005, 0.009],
      ],
      "#fff6dd",
      18,
      "x",
    );
    for (const side of sides) {
      head.oval(0.098, 0.023, side * 0.119, 0.123, 0.142, 0.067, "#393139", -0.37, side * 0.46, 14);
      head.oval(0.137, 0.072, side * 0.158, 0.039, 0.009, 0.012, "#a17860", 0.32, side * 0.64);
      head.oval(0.04, 0.098, side * 0.115, 0.085, 0.072, 0.064, "#393139");
    }
    head.oval(0.216, -0.186, 0, 0.105, 0.067, 0.124, "#fff2d7");
    head.oval(0.258, -0.138, 0, 0.096, 0.092, 0.166, "#ec9e96", -0.2, 0, 16);
    for (const side of sides) {
      head.oval(0.266, -0.129, side * 0.085, 0.087, 0.081, 0.088, "#eda59d");
      head.oval(0.347, -0.107, side * 0.083, 0.012, 0.022, 0.016, "#6c3936", 0.4, side * 0.26);
      head.oval(0.337, -0.085, side * 0.061, 0.009, 0.005, 0.011, "#ffcab2");
    }
    head.oval(0.307, -0.2, 0, 0.012, 0.009, 0.092, "#7d4239");
    head.oval(0.071, 0.177, 0, 0.081, 0.033, 0.064, "#f4e2c4", -0.22);
    head.oval(0.123, 0.154, 0.024, 0.064, 0.023, 0.034, "#fff2ce", -0.63);
  } else if (cat || panda || (sp === "oso" || P.bear)) {
    const d = cat ? 0.186 : panda ? 0.243 : 0.22;
    head.oval(0.042, 0.014, 0, d * 1.03, d, d * 1.07, face, 0, 0, 16);
    if (P.lion && male && !baby) {
      const mane = c.mane;
      head.oval(-0.048, -0.033, 0, 0.245, 0.286, 0.277, mane, 0, 0, 16);
      for (let j = 0; j < 31; j++) {
        const a = (j * Math.PI * 2) / 31,
          sy = Math.sin(a),
          sz = Math.cos(a),
          k = 0.264 + R() * 0.076;
        const shade = mix("#492218", "#a85323", 0.36 + 0.26 * sy + R() * 0.34);
        head.sweep(
          [
            [0.118, 0.155 * sy, 0.052, 0.051, 0.142 * sz],
            [0.075, 0.208 * sy - 0.017, 0.068, 0.061, 0.203 * sz],
            [-0.034, k * 0.921 * sy - 0.044, 0.065, 0.05, k * 0.885 * sz],
            [-0.14 - R() * 0.06, k * sy - 0.085, 0.001, 0.001, k * sz],
          ],
          shade,
          7,
        );
      }
    }
    if (cat) {
      for (const s of sides) {
        head.oval(0.119, -0.061, s * 0.099, 0.092, 0.079, 0.078, belly);
        if (!P.lion) {
          for (let i = 0; i < 3; i++) {
            const x = 0.068 - i * 0.046;
            head.oval(x, 0.191 - i * 0.006, 0, 0.012, 0.013, 0.099 - i * 0.013, dark, 0, 0.1);
            head.oval(
              0.086 - i * 0.048,
              0.027 - i * 0.033,
              s * (0.187 - i * 0.005),
              0.058,
              0.012,
              0.022,
              dark,
              -0.49,
            );
          }
        }
      }
      head.oval(0.195, -0.017, 0, 0.086, 0.076, 0.077, base);
      head.oval(0.224, -0.1, 0, 0.056, 0.036, 0.079, belly);
      head.oval(0.258, -0.079, 0, 0.039, 0.021, 0.067, ink);
      for (const s of sides) {
        head.oval(0.25, -0.052, s * 0.042, 0.055, 0.044, 0.054, muzzle);
        if (detail)
          for (let i = 0; i < 3; i++)
            head.oval(
              0.286 - i * 0.012,
              -0.048 - (i % 2) * 0.014,
              s * (0.079 + i * 0.006),
              0.0035,
              0.0035,
              0.004,
              "#815748",
            );
      }
      head.oval(0.29, -0.013, 0, 0.026, 0.023, 0.047, "#482427");
      head.oval(0.294, -0.019, 0, 0.021, 0.023, 0.031, "#401f20");
    } else {
      head.oval(0.207, -0.053, 0, 0.134, 0.103, 0.132, muzzle);
      head.oval(0.326, -0.016, 0, 0.046, 0.035, 0.059, "#261c20");
      head.oval(0.319, -0.083, 0, 0.014, 0.009, 0.052, ink);
    }
  } else {
    head.sweep(
      endCaps(H),
      (u, v, x, y, z) => {
        if (P.pat === "zebra" && x < 0.319)
          return Math.cos(x * 68 + Math.abs(z) * 19 + y * 12) > 0.1 ? dark : base;

        return x > tip[0] * 0.72 ? muzzle : face;
      },
      14,
      "x",
    );
    if (P.rhino) {
      head.oval(0.603, -0.213, 0, 0.117, 0.115, 0.154, "#807568");
      for (const s of sides) head.oval(0.69, -0.184, s * 0.084, 0.015, 0.021, 0.026, "#413730");
    } else if (P.eyebump) {
      head.oval(0.59, -0.17, 0, 0.211, 0.146, 0.308, "#a07483");
      head.oval(0.636, -0.131, 0, 0.214, 0.098, 0.307, "#522e3b");
      head.oval(0.62, -0.043, 0, 0.252, 0.166, 0.34, "#b7848e");
      for (const s of sides) {
        head.oval(0.757, 0.07, s * 0.17, 0.081, 0.063, 0.073, "#ad7785");
        head.oval(0.8, 0.108, s * 0.17, 0.029, 0.019, 0.033, "#5a3344", -0.56);
      }
    } else if (!P.trunk) {
      const w = tip[3],
        h = tip[2],
        x = tip[0],
        y = tip[1];
      if (P.snoutDisc) {
        head.oval(x - 0.019, y, 0, h * 0.93, h * 1.1, w * 1.15, muzzle);
        head.oval(x + 0.031, y, 0, 0.031, h * 1.13, w * 1.17, "#f08e89");
        for (const s of sides) head.oval(x + 0.059, y, s * w * 0.51, h * 0.17, h * 0.268, w * 0.154, ink, 0.29);
      } else {
        head.oval(x - 0.022, y, 0, h * 0.86, h * 1.0, w * 1.06, muzzle);
        if (c.nose) head.oval(x + h * 0.5, y + h * 0.22, 0, h * 0.3, h * 0.34, w * 0.66, c.nose, 0.55);
        for (const s of sides)
          head.oval(x + h * 0.6, y + h * 0.2, s * w * 0.5, h * 0.08, h * 0.26, w * 0.13, ink, 0.55, s * 0.6);
      }
      head.oval(x + h * 0.29, y - h * 0.53, 0, h * 0.344, h * 0.064, w * 0.73, mix(muzzle, ink, 0.68), 0.16);
    }
  }
  for (const s of sides) {
    const [ox, oy, , r] = P.eye;
    let x = ox,
      y = oy,
      z = 0,
      yaw = P.brow || sp === "mono" ? 0.33 : 0.88,
      rad = r * (baby ? 1.54 : cat || panda ? 1.64 : cow || P.brow || sp === "mono" ? 1.41 : 1.28);
    if (cow) {
      x = 0.162;
      y = 0.013;
      z = 0.147;
      yaw = 0.76;
      rad = baby ? 0.044 : 0.037;
    } else if (cat || panda || (sp === "oso" || P.bear)) {
      x = cat ? 0.213 : panda ? 0.266 : 0.238;
      y = cat ? 0.047 : 0.051;
      z = cat ? 0.099 : 0.13;
      yaw = 1.08;
      if (panda) head.oval(0.224, 0.038, s * 0.131, 0.081, 0.058, 0.039, "#25212a", 0.65, s * 0.98);
      if (cat) head.oval(0.187, 0.082, s * 0.096, 0.044, 0.013, 0.019, belly, 0.24, s * yaw);
    } else {
      const j = H.findIndex((p) => p[0] >= x),
        a = H[j - 1],
        b = H[j],
        k = (x - a[0]) / (b[0] - a[0]);
      z =
        THREE.MathUtils.lerp(a[3], b[3], k) *
        Math.sqrt(
          Math.max(
            0.1,
            1 - ((y - THREE.MathUtils.lerp(a[1], b[1], k)) / THREE.MathUtils.lerp(a[2], b[2], k)) ** 2,
          ),
        );
      if (P.eyebump) {
        head.oval(x, y - 0.016, s * z, 0.066, 0.061, 0.052, base);
        z += 0.044;
      }
      if (P.brow) head.oval(x, y + 0.023, s * z, 0.043, 0.016, 0.027, dark);
    }
    if (!cat && !panda) z -= rad * 0.116;
    const socket = joint(hg, x, y, s * z);
    socket.rotation.y = s * yaw;
    const eye = new Sculpt(socket, detail);
    eye.oval(0, 0, 0, rad * 1.15, rad, rad * 0.68, "#211419");
    eye.oval(
      0,
      -rad * 0.048,
      s * rad * 0.31,
      rad * 0.94,
      rad * 0.85,
      rad * 0.51,
      cat ? "#cc8134" : "#704123",
    );
    eye.oval(rad * 0.08, rad * 0.06, s * rad * 0.51, rad * 0.69, rad * 0.78, rad * 0.41, "#17141a");
    eye.oval(rad * 0.33, rad * 0.43, s * rad * 0.847, rad * 0.242, rad * 0.242, rad * 0.128, "#fffdf3");
    eye.finish();
    eyes.push(socket);
    if (P.ears) {
      const E = P.ears,
        round = cat || panda || (sp === "oso" || P.bear) || P.brow;
      const ear = joint(
        hg,
        cat ? 0.065 : panda ? 0.027 : E.at[0],
        cat ? (P.lion && male && !baby ? 0.195 : 0.141) : E.at[1],
        s * (cat ? (P.lion && male && !baby ? 0.168 : 0.138) : E.at[2]),
      );
      const a = new Sculpt(ear, detail),
        outer = panda || sp === "vaca" || sp === "tigre" ? dark : face;
      if (round) {
        const radius = cat ? 0.054 : E.w;
        a.oval(0, radius * 0.55, 0, radius * 0.54, radius, radius, outer);
        a.oval(
          radius * 0.32,
          radius * 0.55,
          0,
          radius * 0.26,
          radius * 0.68,
          radius * 0.68,
          panda ? "#4c3c43" : "#8d5845",
        );
      } else {
        const l = E.len,
          w = E.w;
        // The inner ear is a recessed panel on the same surface as its rim.
        a.surface(
          detail ? 22 : 10,
          detail ? 32 : 16,
          (u, v) => {
            const width = Math.sin(0.003 + u * 3.135) ** 0.72;
            const facing = Math.max(0, -Math.sin(v));
            return [
              w * width * (-Math.sin(v) * 0.47 - 0.35 * facing ** 4) - u * u * 0.028,
              (u - 0.13) * l * 1.27,
              w * width * Math.cos(v),
            ];
          },
          (u, v) =>
            -Math.sin(v) > 0.7 && u > 0.21 && u < 0.88 ? (sp === "cerdo" ? "#bf6156" : "#ce8871") : outer,
        );
      }
      a.finish();
      ear.rotation.x = s * E.tilt;
      ear.rotation.y = -s * 0.56;
      ears.push(ear);
    }
    if (P.bigears) {
      const ear = joint(hg, 0.012, 0.024, s * 0.27),
        a = new Sculpt(ear, detail);
      // Broad fan at the temple, folded rim, narrow lobe by the jaw.
      a.surface(
        detail ? 36 : 16,
        detail ? 44 : 20,
        (u, v) => {
          const t = 1 - u;
          const w = Math.sin(0.001 + 3.139 * u) ** 0.52 * (0.234 + 0.248 * t);
          const lateral = w * Math.cos(v);
          const dip = -s * Math.sin(v);
          const fold = 0.038 * Math.sin(4 * v + u * 6) * w;
          return [
            -0.08 - lateral * 0.57 - 0.18 * w * dip + 0.026 * Math.cos(7 * u) + fold,
            0.496 - u * 1.04,
            s * (0.206 + lateral - 0.095 * u),
          ];
        },
        (u, v) => (s * Math.sin(v) > 0.48 && u > 0.1 && u < 0.9 ? "#a38786" : "#887d81"),
      );
      a.finish();
      ears.push(ear);
    }
    if (P.ossi) {
      head.sweep(
        [
          [-0.01, 0.056, 0.025, 0.023, s * 0.037],
          [-0.026, 0.143, 0.015, 0.015, s * 0.046],
          [-0.028, 0.17, 0.023, 0.023, s * 0.048],
        ],
        base,
      );
      head.oval(-0.028, 0.17, s * 0.048, 0.026, 0.024, 0.025, dark);
    }
    if (P.horns && !baby) {
      if (P.horns === "gnu") {
        head.oval(0.0, 0.088, 0, 0.05, 0.03, 0.07, c.horn);
        head.sweep(
          [
            [0.0, 0.09, 0.03, 0.03, s * 0.04],
            [0.004, 0.098, 0.027, 0.026, s * 0.095],
            [0.014, 0.096, 0.021, 0.02, s * 0.14],
            [0.022, 0.128, 0.014, 0.014, s * 0.17],
            [0.006, 0.172, 0.002, 0.002, s * 0.172],
          ],
          c.horn,
        );
      } else if (P.horns === "vaca")
        head.sweep(
          [
            [0, 0.114, 0.041, 0.039, s * 0.086],
            [-0.011, 0.182, 0.031, 0.03, s * 0.134],
            [0.002, 0.213, 0.021, 0.02, s * 0.159],
            [0.027, 0.248, 0.002, 0.002, s * 0.172],
          ],
          c.horn || "#f0d197",
        );
      else
        head.sweep(
          [
            [0.01, 0.073, 0.032, 0.026, s * 0.042],
            [-0.04, 0.147, 0.023, 0.022, s * 0.049],
            [-0.12, 0.2, 0.016, 0.013, s * 0.058],
            [-0.196, 0.171, 0.001, 0.001, s * 0.068],
          ],
          c.horn,
        );
    }
    if (P.tusks && !baby)
      head.sweep(
        [
          [0.344, -0.314, 0.057, 0.051, s * 0.138],
          [0.5, -0.478, 0.045, 0.038, s * 0.181],
          [0.693, -0.509, 0.029, 0.023, s * 0.215],
          [0.812, -0.43, 0.001, 0.001, s * 0.234],
        ],
        c.tusk,
      );
  }
  if (fleece) for (const s of [-1, 0, 1]) head.oval(0.04, 0.111, s * 0.052, 0.072, 0.05, 0.052, base);
  if (P.ossi)
    for (const s of sides)
      for (const [x, y, z] of [
        [0.033, 0.006, 0.084],
        [0.077, -0.039, 0.081],
        [0.112, -0.065, 0.076],
      ])
        head.oval(x, y, s * z, 0.017, 0.014, 0.006, dark);
  if (P.beard)
    head.sweep(
      [
        [0.205, -0.141, 0.024, 0.02],
        [0.196, -0.214, 0.029, 0.024],
        [0.168, -0.285, 0.001, 0.001],
      ],
      dark,
    );
  if (P.rhino)
    for (const [x, y, h] of [
      [0.5, -0.045, 0.42],
      [0.3, 0.075, 0.21],
    ]) {
      head.sweep(
        [
          [x, y, h * 0.21, h * 0.22],
          [x + 0.036, y + h * 0.35, h * 0.14, h * 0.138],
          [x - 0.038, y + h, 0.001, 0.001],
        ],
        c.horn,
      );
    }
  head.finish();
  // Continuous tapered trunk with a bend distributed over its rings.
  if (P.trunk) {
    let link = joint(hg, 0.48, -0.277, 0);
    for (let i = 0; i < 12; i++) {
      const len = P.trunk.len / 12,
        w = 0.166 - i * 0.0099,
        m = new Sculpt(link, detail);
      m.sweep(
        [
          [0, w * 0.46, w, w],
          [0, 0, w, w],
          [0, -len * 0.64, w - 0.005, w - 0.005],
          [0, -len, w - 0.009, w - 0.009],
        ],
        i % 2 ? base : mix(base, dark, 0.13),
        10,
        "down",
      );
      if (i === 11) m.oval(0, -len, 0, w, 0.024, w, dark);
      m.finish();
      trunk.push(link);
      link = joint(link, 0, -len, 0);
    }
  }
  const T = P.tail,
    tail = joint(body, ...T.at, 0);
  const t = new Sculpt(tail, detail),
    path = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16,
      w = (cat ? 0.043 : T.len < 0.3 ? 0.033 : 0.023) * (1 - u * 0.42);
    let x = -T.len * (0.17 * u + 0.04 * Math.sin(u * Math.PI)),
      y = -T.len * u;
    if (cat) {
      x = -T.len * (0.84 * u + 0.065 * Math.sin(u * 5));
      y = -T.len * (0.51 * u + 0.19 * Math.sin(u * 4.6));
    }
    if (T.up) {
      x = -u * T.len * 0.86;
      y = 0.173 * Math.sin(4 * u);
    }
    if (sp === "cerdo") {
      x = -0.09 * u - 0.04 * Math.sin(u * 8);
      y = 0.054 * (1 - Math.cos(u * 8));
    }
    path.push([x, y, w, w]);
  }
  t.sweep(path, (u) => (T.ring && Math.cos(u * 37) > 0 ? dark : base), 8);
  if (T.tuft) {
    const [x, y] = path.at(-1);
    t.oval(x - 0.013, y - 0.04, 0, 0.042, T.tuft * 0.81, 0.045, dark, -0.22);
  }
  t.finish();
  root.scale.setScalar(baby ? 0.57 : 0.96 + R() * 0.08);
  root.userData = {
    sp,
    body,
    legs,
    nb,
    flex,
    hg,
    tail,
    trunk,
    ears,
    eyes,
    t: R() * 6,
    phase: 0,
    amp: 0,
    eat: 0,
    graze: P.graze,
    speed: (0.61 + R() * 0.13) * P.walk,
    timer: R() * 3,
    state: "idle",
  };
  return root;
}

// Neck and poll have separate reach limits. A hippo's long jaw can
// already reach the water while a grazer needs a deeper bend.
const reach = {
  hipopotamo: [0.62, 0.14],
  elefante: [0.12, 0.12],
  rinoceronte: [0.74, 0.22],
  jirafa: [0.42, 0.21],
  cebra: [1.38, 0.08],
  cabra: [1.23, 0.12],
  vaca: [1.03, 0.12],
  oveja: [1.08, 0.23],
  camello: [1.15, 0.1],
};
export function animate(model, dt, walk = 0, eat = 0, frequency = 1) {
  const a = model.userData;
  a.t += dt;
  const t = a.t;
  a.amp += (walk - a.amp) * (1 - Math.exp(-dt * 8));
  a.eat += (eat - a.eat) * (1 - Math.exp(-dt * 4));
  if (a.kind === "reptile") return animateReptile(a, SPEC[a.sp], t, dt * frequency);
  if (a.kind === "bird") return animateBird(a, SPEC[a.sp], t, dt * frequency);
  a.phase += dt * (walk > 1 ? 9 : 5.9) * frequency;
  const bob = 0.012 * a.amp * Math.sin(a.phase * 2);
  a.body.position.y = bob;
  a.body.rotation.x = 0.014 * Math.sin(a.phase) * a.amp;
  // Four staggered contacts, a shorter swing than stance, flattened soles.
  for (const l of a.legs) {
    const q = a.phase + l.phase,
      swing = Math.max(0, Math.cos(q)),
      stride = Math.sin(q) * a.amp * 0.293;
    const bend = (l.front ? -1 : 1) * swing * swing * a.amp * 0.62;
    const ang = stride - bend * 0.49 + Math.cos(l.phase) * 0.068;
    l.bendLeg(bend);
    l.hip.rotation.z = ang;
    l.knee.rotation.z = bend;
    l.foot.rotation.z = -ang - bend;
    const dy =
      Math.sin(ang) * l.kneeX +
      Math.cos(ang) * l.kneeY +
      Math.sin(ang + bend) * l.dx -
      Math.cos(ang + bend) * l.len;
    l.hip.position.y = -dy - bob + l.top * 0.141 * swing * swing * a.amp;
  }
  const [dip, nod] = reach[a.sp] || [0.76, 0.28];
  const gaze = Math.sin(t * 0.84) * 0.124 * (1 - Math.min(1, a.amp));
  a.nb.rotation.z = 0.023 * Math.sin(t * 1.86) + 0.034 * a.amp * Math.cos(a.phase * 2) - a.eat * dip;
  a.flex?.(a.nb.rotation.z);
  a.hg.rotation.y = gaze - (a.sp === "vaca" ? 0.24 : 0.146) * (1 - a.eat);
  a.hg.rotation.z = 0.029 * Math.cos(t * 1.45) - a.eat * nod;
  a.tail.rotation.x = 0.29 * Math.sin(t * 2.41);
  a.tail.rotation.y = 0.21 * Math.cos(t * 1.8);
  const blink = 1 - 0.967 * Math.max(0, 1 - Math.abs((t % 4.7) - 2.1) / 0.105);
  a.eyes.forEach((o) => (o.scale.y = blink));
  a.ears.forEach(
    (e, i) =>
      (e.rotation.z = 0.04 * Math.sin(t * 2 + i) + 0.21 * Math.pow(Math.max(0, Math.sin(t * 2.2 + i)), 22)),
  );
  a.trunk.forEach(
    (e, i) =>
      (e.rotation.z = (i === 0 ? 0.27 : i < 6 ? -0.107 : 0.19) + 0.06 * Math.sin(t * 1.65 - i * 0.48)),
  );
}
