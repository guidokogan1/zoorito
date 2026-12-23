import * as THREE from "three";
export const rng = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const TR = { x0: -1.4, x1: 1.7, y0: 0, y1: 4.2 };
const hash3 = (x, y, z) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const vnoise = (x, y, z) => {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    zi = Math.floor(z),
    xf = x - xi,
    yf = y - yi,
    zf = z - zi;
  const u = xf * xf * (3 - 2 * xf),
    v = yf * yf * (3 - 2 * yf),
    w = zf * zf * (3 - 2 * zf);
  const L = (a, b, t) => a + (b - a) * t;
  return L(
    L(
      L(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u),
      L(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u),
      v,
    ),
    L(
      L(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u),
      L(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u),
      v,
    ),
    w,
  );
};
const fbm = (x, y, z) =>
  vnoise(x, y, z) * 0.6 + vnoise(x * 2.1, y * 2.1, z * 2.1) * 0.3 + vnoise(x * 4.3, y * 4.3, z * 4.3) * 0.1;

const TEXC = new Map();
const coated = ["vaca", "jirafa", "cebra", "tigre", "panda"];
const painted = ["guepardo", "gacela", "gorila", "nu", "jaguar"];
const blend = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
export function hasCoat(id) {
  return coated.includes(id) || painted.includes(id);
}
const PRINTS = { jaguar: "./m/jaguar-coat.webp" };
const PRINT_DATA = new Map();
async function loadPrint(id, url) {
  try {
    const img = await new THREE.ImageLoader().loadAsync(url);
    const cv = document.createElement("canvas");
    cv.width = img.width;
    cv.height = img.height;
    const cx = cv.getContext("2d", { willReadFrequently: true });
    cx.drawImage(img, 0, 0);
    PRINT_DATA.set(id, cx.getImageData(0, 0, img.width, img.height));
  } catch {
    console.warn("Sin estampado", id);
  }
}
const printInk = (print, u, v) => {
  const px = Math.floor((((u % 1) + 1) % 1) * print.width);
  const py = Math.floor(Math.min(Math.max(v, 0), 0.999) * print.height);
  const i = (py * print.width + px) * 4;
  return print.data[i] * 0.3 + print.data[i + 1] * 0.59 + print.data[i + 2] * 0.11 < 96;
};
export const variants = coated.flatMap((id) => [0, 1, 2].map((seed) => [id, seed]));
function material(t) {
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.9 });
}
// The park and the lab use the same precalculated patterns. An absent
// asset falls back to the procedural painter when the animal is created.
export async function loadCoats() {
  const loader = new THREE.TextureLoader();
  await Promise.all([...Object.entries(PRINTS)].map(([id, url]) => loadPrint(id, url)));
  await Promise.all(
    variants.map(async ([id, seed]) => {
      const key = id + ":" + seed;
      try {
        const t = await loader.loadAsync("./coats/" + id + seed + ".png");
        if (!TEXC.has(key)) TEXC.set(key, material(t));
        else t.dispose();
      } catch {
        console.warn("Regenerando pelaje", id, seed);
      }
    }),
  );
}
const bellyAt = (P, x) => {
  const t = P.torso;
  if (x <= t[0][0]) return t[0][2];
  for (let i = 0; i < t.length - 1; i++)
    if (x <= t[i + 1][0]) {
      const k = (x - t[i][0]) / (t[i + 1][0] - t[i][0]);
      return t[i][2] + (t[i + 1][2] - t[i][2]) * k;
    }
  return t[t.length - 1][2];
};
export const makeTex = (sp, P, vs) => {
  const key = sp + ":" + vs;
  if (TEXC.has(key)) return TEXC.get(key);
  const Wd = 512,
    Hd = Math.round((512 * (TR.y1 - TR.y0)) / (TR.x1 - TR.x0));
  const cv = document.createElement("canvas");
  cv.width = Wd;
  cv.height = Hd;
  const cx = cv.getContext("2d");
  const im = cx.createImageData(Wd, Hd);
  const R = rng(vs * 977 + 31);
  const c = P.col;
  const hex = (h) => {
    const v = typeof h === "number" ? h : parseInt(h.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  };
  const base = hex(c.base),
    dark = hex(c.dark),
    line = c.line ? hex(c.line) : base,
    belly = c.belly ? hex(c.belly) : base;
  const seeds = [];
  if (P.pat === "giraffe")
    for (let gx = TR.x0; gx < TR.x1; gx += 0.2)
      for (let gy = 0.8; gy < TR.y1; gy += 0.2)
        seeds.push([gx + (R() - 0.5) * 0.14, gy + (R() - 0.5) * 0.14, 0.85 + R() * 0.3]);
  if (P.pat === "rosettes")
    for (let gx = TR.x0; gx < TR.x1; gx += 0.1)
      for (let gy = 0; gy < TR.y1; gy += 0.1)
        seeds.push([gx + (R() - 0.5) * 0.06, gy + (R() - 0.5) * 0.06, 0.03 + R() * 0.014]);
  if (P.pat === "spots")
    for (let gx = TR.x0; gx < TR.x1; gx += 0.055)
      for (let gy = 0; gy < TR.y1; gy += 0.055)
        seeds.push([gx + (R() - 0.5) * 0.04, gy + (R() - 0.5) * 0.04, 0.012 + R() * 0.01]);
  const cowB = [
    [-0.71, 1.14, 0.205],
    [0.55, 1.03, 0.209],
    [0.876, 1.1, 0.17],
  ];
  for (let i = 0; i < 5; i++) cowB.push([(R() - 0.5) * 1.26, 0.61 + R() * 0.69, 0.079 + R() * 0.135]);
  const ph = R() * 10;
  const print = PRINT_DATA.get(sp);
  const shift = R();
  const legTop = P.legs.top,
    fx = P.legs.fx;
  for (let py = 0; py < Hd; py++) {
    const y = TR.y1 - (py / Hd) * (TR.y1 - TR.y0);
    const nearby = seeds.filter((s) => Math.abs(s[1] - y) <= 0.3);
    for (let px = 0; px < Wd; px++) {
      const x = TR.x0 + (px / Wd) * (TR.x1 - TR.x0);
      let o = base;
      if (P.pat === "giraffe") {
        let d1 = 9,
          d2 = 9;
        for (const s of nearby) {
          if (Math.abs(s[0] - x) > 0.3) continue;
          const d = Math.hypot(x - s[0], (y - s[1]) * 1.1) * s[2];
          if (d < d1) {
            d2 = d1;
            d1 = d;
          } else if (d < d2) d2 = d;
        }
        const e = d2 - d1 + (fbm(x * 30, y * 30, 0) - 0.5) * 0.02;
        o = e < 0.024 ? line : dark;
        if (y < legTop * 0.55) o = line;
      }
      if (P.pat === "zebra") {
        const w = fbm(x * 2.2, y * 2.2, 1) * 1.6;
        let v;
        if (
          y < legTop - 0.04 &&
          !(x > fx - 0.15 && x < fx + 0.15 && y > legTop - 0.25) &&
          y < bellyAt(P, x) + 0.02
        )
          v = Math.sin(y * 34 + w * 1.5);
        else if (x > fx + 0.12 && y > 1.0) v = Math.sin((y * 0.9 + x * 0.6) * 30 + w * 2 + ph);
        else
          v = Math.sin(
            (x * 0.97 + y * 0.36 * Math.tanh(5 * (x + 0.25))) * 26 + w * 3 + ph + Math.sin(y * 6) * 0.8,
          );
        o = v > 0.1 ? dark : base;
        if (y < 0.07) o = dark;
      }
      if (P.pat === "tiger") {
        const w = fbm(x * 3, y * 3, 2);
        const v =
          Math.sin((x + w * 0.16 + Math.sin(y * 5) * 0.05) * 46 + ph) +
          0.5 * Math.sin(x * 13 + ph * 2) +
          (fbm(x * 9, y * 9, 4) - 0.5) * 1.3;
        let st = v > 0.56 && fbm(x * 4, y * 12, 7) > 0.23;
        if (y < 0.48) st = Math.sin(y * 28 + w * 3 + x * 4) > 0.75;
        o = st ? dark : base;
        const bl = bellyAt(P, x);
        if (y < bl + 0.07 && y > 0.423 && !st) o = belly;
      }
      if (P.pat === "spots") {
        const bl = bellyAt(P, x);
        o = y < bl + 0.05 && y > legTop * 0.9 ? belly : base;
        for (const s of nearby)
          if (Math.abs(s[0] - x) < 0.03 && Math.hypot(x - s[0], y - s[1]) < s[2] * (y < bl ? 0.7 : 1)) {
            o = dark;
            break;
          }
      }
      if (P.pat === "rosettes" && print) {
        const bl = bellyAt(P, x);
        o = y < bl + 0.05 && y > legTop * 0.9 ? belly : base;
        if (printInk(print, (x - TR.x0) / 0.7 + shift, ((1.75 - y) / 0.9) % 1)) o = dark;
      } else if (P.pat === "rosettes") {
        const bl = bellyAt(P, x);
        o = y < bl + 0.05 && y > legTop * 0.9 ? belly : base;
        for (const s of nearby) {
          if (Math.abs(s[0] - x) > s[2] * 1.1) continue;
          const d = Math.hypot(x - s[0], y - s[1]) / (s[2] * (y < bl ? 0.6 : 1));
          if (d < 1 && (d > 0.62 || (d < 0.18 && y > bl))) {
            o = dark;
            break;
          }
        }
      }
      if (P.pat === "gazelle") {
        const bl = bellyAt(P, x);
        o = y < bl + 0.05 && y > legTop * 0.85 ? belly : base;
        if (y > bl + 0.05 && y < bl + 0.1 && x > -0.45 && x < 0.42) o = dark;
        if (x < -0.5 && y > legTop * 0.85 && y < bl + 0.3) o = belly;
      }
      if (P.pat === "silverback") {
        const w = (fbm(x * 6, y * 6, 5) - 0.5) * 0.1;
        const edge = Math.min(x + 0.42 + w, 0.18 + w - x, y - 0.9) / 0.12;
        o = blend(base, line, THREE.MathUtils.clamp(edge, 0, 1) * (0.75 + fbm(x * 20, y * 20, 6) * 0.35));
      }
      if (P.pat === "gnu") {
        const bl = bellyAt(P, x);
        const fade = THREE.MathUtils.smoothstep(x, -0.35, 0.35);
        const v = Math.sin(x * 38 + (fbm(x * 4, y * 4, 8) - 0.5) * 3);
        o = y > legTop * 0.92 && y > bl - 0.02 && v > 0.5 ? blend(base, dark, fade * 0.42) : base;
        if (y < legTop * 0.62) o = blend(base, dark, 0.45);
      }
      if (P.pat === "panda") {
        const e = Math.sin(y * 10) * 0.045;
        o = x > 0.13 + e && x < 0.61 + e ? dark : base;
      }
      if (P.pat === "cow") {
        const variation = (fbm(x * 7, y * 7, 3) - 0.5) * 0.16;
        let sp2 = false;
        for (const b of cowB) {
          const d = Math.hypot((x - b[0]) / 1.25, y - b[1]) + variation;
          if (d < b[2]) {
            sp2 = true;
            break;
          }
        }
        o = sp2 ? dark : base;
        if (y < legTop * 0.51) o = base;
      }
      const i = (py * Wd + px) * 4;
      im.data[i] = o[0];
      im.data[i + 1] = o[1];
      im.data[i + 2] = o[2];
      im.data[i + 3] = 255;
    }
  }
  cx.putImageData(im, 0, 0);
  const m = material(new THREE.CanvasTexture(cv));
  TEXC.set(key, m);
  return m;
};
