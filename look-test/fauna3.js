import { tone, blend, step } from "./anatomy.js";
import { shaded } from "./fauna.js";

const fluff = (amount, size, inside) => (x, y, z) => {
  const k = inside(x, y, z);
  if (k <= 0) return 0;
  const a = Math.sin(x * size + 1.7 * Math.sin(y * size * 0.45)) + Math.sin(y * size * 0.9 + 1.5 * Math.sin(z * size * 0.5)) + Math.sin(z * size * 1.1 + 1.6 * Math.sin(x * size * 0.4));
  return -k * amount * (0.5 + a / 6);
};

function equine(b, { base, mane, muzzle, sock = null, belly, hoof = "#3b2f2b", ear = 0.16, stout = 1, upright = false, blaze = null, tail = "horse", iris = "#3a2112", short = false }) {
  const s = stout,
    L = short ? 0.56 : 0.8;
  b.spine([[-0.68, 1.12, 0.84, 0.13], [-0.56, 1.21, 0.7, 0.215], [-0.32, 1.19, 0.61, 0.235 * s], [-0.04, 1.13, 0.55 / s ** 0.4, 0.245 * s], [0.2, 1.14, 0.56, 0.23 * s], [0.4, 1.2, 0.62, 0.19], [0.52, 1.14, 0.74, 0.14]]);
  b.blob("body", [0.48, 0.86, 0.05], [0.12, 0.17, 0.1], { k: 0.08 });
  const leg = { z: 0.135, top: L, th: short ? 0.082 : 0.075, kind: "hoof", hoof, foot: 1.22 };
  b.limb(true, { x: 0.38, ...leg, sock }).limb(false, { x: -0.48, ...leg, sock, bulk: 1.12 });
  b.collar([[0.42, 0.98, 0.215, 0.14], [0.58, 1.2, 0.165, 0.105], [0.7, 1.39, 0.132, 0.088], [0.77, 1.52, 0.115, 0.08]]);
  b.skull(0.8, 1.57, short ? 1.22 : 1.08, -0.78);
  b.lump([0.02, 0.005, 0], [0.105, 0.092, 0.08]).snout([[0.06, 0, 0, 0.094, 0.076], [0.2, -0.015, 0, 0.066, 0.052], [0.32, -0.02, 0, 0.056, 0.05]], { k: 0.045 });
  b.lump([0.1, -0.05, 0.034], [0.085, 0.066, 0.034], { k: 0.035 }).lump([0.1, 0.042, 0.05], [0.055, 0.026, 0.027], { k: 0.03 });
  b.lump([0.365, -0.012, 0.012], [0.046, 0.053, 0.046], { color: muzzle, k: 0.03, fur: 0.4 }).lump([0.35, -0.066, 0], [0.045, 0.024, 0.036], { color: muzzle, k: 0.016, fur: 0.4 });
  b.nostrils([0.395, 0.008, 0.036], 0.017, "#140c0b", { long: 0.9 }).groove([[0.405, -0.042, 0], [0.385, -0.05, 0.03], [0.32, -0.046, 0.047]], 0.005, "#1c1211");
  b.eyes([0.115, 0.024, 0.072], 0.026, { iris, lid: blend(tone(base), [0.02, 0.01, 0.01], 0.35) });
  b.ear({ at: [-0.035, 0.075, 0.045], up: [-0.5, 1, 0.34], face: [0.9, 0.35, 0.55], len: ear, wide: 0.042, cup: 0.85, tip: 0.35, inner: blend(tone(base), tone("#e9cdb5"), 0.5), outer: base });
  if (upright) {
    b.ridge(0.03, 1, 0.075, 0.021, upright === true ? mane : upright, { n: 18, k: 0.008 });
    for (const [x, l] of [[0.0, 0.07], [0.035, 0.06]]) b.tress("head", b.H([x, 0.1, 0]), b.D([0.4, 1, 0]), l, 0.02, mane);
  } else {
    b.ridge(0.05, 1, 0.045, 0.026, mane, { n: 14, k: 0.02 });
    for (let i = 0; i < 26; i++) {
      const f = 0.05 + (i / 25) * 0.93, { at, back, bone } = b.alongNeck(f);
      b.later(() => {
        const p = b.settle(at[0] + back[0] * at[2] * 1.1, at[1] + back[1] * at[2] * 1.1, 0.02 + (i % 2) * 0.012);
        b.lock(bone, p, [back[0] * 0.5, back[1] * 0.5, 0.9], [-0.28, -1, 0.1], 0.23 + 0.05 * Math.sin(i * 1.9), 0.024, i % 3 ? mane : blend(tone(mane), tone(base), 0.25), { both: false, lift: 0.1 });
      });
    }
    for (const [x, z, l] of [[0.03, 0, 0.17], [0.045, 0.018, 0.14], [0.02, 0.028, 0.14], [0.05, 0, 0.12]]) b.tress("head", b.H([x, 0.11, z]), b.D([1, -0.25, z * 5]), l, 0.02, mane, { lift: 0.18 });
  }
  if (tail === "horse") {
    b.tailRope([-0.7, 1.08], 0.8, 0.05, { n: 5, color: mane, plush: (u) => 0.036 + 0.056 * Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05)) ** 0.8, lift: 0.24 });
  } else b.tailRope([-0.7, 1.08], 0.52, 0.026, { n: 4, tuft: 0.2, tuftColor: mane, color: tail === "cebra" ? (u) => (Math.floor(u * 12) % 2 ? mane : base) : null });
  b.paint = (p, n, c, i) => {
    if (i.fur < 0.45) return c;
    let o = belly ? blend(c, tone(belly), 0.85 * step(-0.15, -0.85, n[1]) * step(0.45, 0.6, p[1])) : c;
    o = blend(o, [1, 0.8, 0.6], 0.06 * step(0.5, 1, n[1]));
    if (blaze) {
      const q = [p[0] - b.hx, p[1] - b.hy], cs = Math.cos(b.pitch), sn = Math.sin(b.pitch);
      const u = (q[0] * cs + q[1] * sn) / b.hs, v = (-q[0] * sn + q[1] * cs) / b.hs;
      o = blend(o, tone(blaze), step(0.036, 0.026, Math.abs(p[2])) * step(0.05, 0.08, u) * step(0.35, 0.33, u) * step(0.0, 0.03, v));
    }
    return o;
  };
  return b.ball(...b.H([0.18, -0.01, 0]), 0.27, 0.0175).below(0.66, -0.75, 0.62, 0.24, 0.024).done(base);
}

function antler(b, { size = 1, spread = 1, color = "#6f5238", tip = "#d9c4a0", tines = 4, flat = 0, back = 0.5 }) {
  b.later(() => {
    const P = (x, y, z) => [b.H([-0.01, 0.07, 0.04])[0] + x * size, b.H([-0.01, 0.07, 0.04])[1] + y * size, 0.045 + z * size * spread];
    const beam = [[...P(0, -0.02, 0), 0.026], [...P(-0.09 * back * 2, 0.12, 0.1), 0.021], [...P(-0.17 * back * 2, 0.28, 0.21), 0.018 + flat], [...P(-0.12 * back * 2, 0.45, 0.25), 0.014 + flat * 1.4], [...P(0.0, 0.6, 0.2), 0.004]];
    const dye = (u) => blend(tone(color), tone(tip), step(0.45, 1, u));
    b.cane("head", beam, dye, { sides: 7, steps: 4, gloss: 0.25 });
    const from = [[0.02, 0.12, 0.06, 0.13, 0.05], [0.28, 0.12, 0.05, 0.12, 0.02], [0.52, 0.1, 0.1, 0.07, 0.05], [0.7, 0.08, 0.12, 0.02, 0.05], [0.82, -0.07, 0.11, -0.03, 0.05]];
    for (const [f, x, y, , z] of from.slice(0, tines)) {
      const g = f * 4, j = Math.min(3, Math.floor(g)), t = g - j;
      const o = beam[j].map((v, i) => v + (beam[j + 1][i] - v) * t);
      b.cane("head", [[o[0], o[1], o[2], 0.013], [o[0] + x * 0.62 * size, o[1] + y * 0.35 * size, o[2] + z * 0.6 * size, 0.011], [o[0] + x * 1.15 * size, o[1] + y * 1.25 * size, o[2] + z * size, 0.003]], dye, { sides: 6, steps: 3, gloss: 0.25 });
    }
  });
}
function cervid(b, { base, dark, cream, sock = null, chest = null, nose = "#1c1413", stout = 1, ruff = 0, earLen = 0.17, earIn = "#f0d8c2", rump = null, rack = null, baby, spots = 0, hs = 1, top = 0.82, muzzleColor = null }) {
  const s = stout;
  b.spine([[-0.54, 1.08, 0.82, 0.1], [-0.42, 1.14, 0.7, 0.16 * s], [-0.18, 1.12, 0.64 / s ** 0.5, 0.18 * s], [0.06, 1.11, 0.6 / s ** 0.5, 0.185 * s], [0.26, 1.15, 0.62, 0.17 * s], [0.4, 1.12, 0.74, 0.12]]);
  const leg = { z: 0.105, top, th: 0.053 * s ** 0.5, kind: "hoof", hoof: "#241c19", cloven: true, foot: 1.2, sock };
  b.limb(true, { x: 0.3, ...leg }).limb(false, { x: -0.37, ...leg, bulk: 1.18 });
  b.collar([[0.34, 1.0, 0.15, 0.105 * s], [0.48, 1.18, 0.112, 0.082 * s], [0.565, 1.35, 0.092, 0.07 * s]]);
  b.skull(0.59, 1.42, hs, -0.5);
  b.lump([0.015, 0.008, 0], [0.09, 0.078, 0.073]).snout([[0.05, 0, 0, 0.073, 0.064], [0.16, -0.015, 0, 0.05, 0.043], [0.25, -0.02, 0, 0.041, 0.039]], { k: 0.04, color: muzzleColor });
  b.lump([0.08, -0.042, 0.026], [0.066, 0.042, 0.032], { k: 0.035 }).lump([0.08, 0.052, 0.036], [0.05, 0.018, 0.022], { k: 0.035 }).lump([0.235, -0.052, 0], [0.042, 0.018, 0.028], { k: 0.012, color: cream });
  b.lump([0.283, -0.004, 0], [0.025, 0.026, 0.031], { k: 0.012, color: nose, fur: 0, gloss: 0.6 });
  b.nostrils([0.3, 0.0, 0.019], 0.01, "#000").groove([[0.3, -0.035, 0], [0.265, -0.043, 0.029], [0.2, -0.038, 0.042]], 0.0045, "#2b1812");
  b.eyes([0.095, 0.02, 0.068], 0.0275, { iris: "#3a1f10", lid: blend(tone(base), [0.02, 0.01, 0], 0.3) });
  b.ear({ at: [-0.02, 0.04, 0.058], up: [-0.4, 0.55, 1], face: [0.8, -0.15, 0.3], len: earLen, wide: 0.05, cup: 0.65, tip: 0.42, inner: earIn, outer: blend(tone(base), [0.03, 0.02, 0.01], 0.15) });
  if (rack && !baby) antler(b, rack);
  if (ruff) b.relief = fluff(ruff, 40, (x, y, z) => step(0.3, 0.42, x) * step(0.72, 0.82, y) * step(0.12, 0.2, Math.hypot(x - b.hx - 0.08, y - b.hy + 0.04)));
  b.tailRope([-0.57, 1.04], 0.12, 0.034, { n: 1, plush: (u) => 0.04 - 0.012 * u, color: rump ? cream : null });
  b.paint = (p, n, c, i) => {
    if (i.fur < 0.45) return c;
    let o = blend(c, tone(dark), 0.55 * step(0.45, 1, n[1]) * step(0.5, 0.4, p[0]));
    o = blend(o, tone(cream), 0.9 * step(-0.25, -0.85, n[1]) * step(0.5, 0.62, p[1]));
    if (rump) o = blend(o, tone(cream), step(0.2, 0.13, Math.hypot(p[0] + 0.6, p[1] - 0.98)));
    if (chest) o = blend(o, tone(chest), step(0.3, 0.42, p[0] + 0.12 * (p[1] - 1)) * step(1.36, 1.28, p[1] + p[0] * 0.2 - 0.08) * step(0.62, 0.74, p[1]));
    return o;
  };
  if (spots) b.maskOf = (p) => step(0.74, 0.82, p[1]) * step(0.42, 0.34, p[0]) * step(-0.54, -0.46, p[0]);
  return b.ball(...b.H([0.11, 0, 0]), 0.225, 0.0155).below(0.68, -0.6, 0.5, 0.2, 0.0185).done(base);
}
function camelid(b, { base, face, patch = null, tall = false }) {
    const L = tall ? 0.78 : 0.62, up = L - 0.62;
    b.spine([[-0.44, 1.0, 0.7, 0.15], [-0.3, 1.09, 0.56, 0.23], [-0.04, 1.08, 0.5, 0.25], [0.2, 1.08, 0.52, 0.23], [0.34, 1.02, 0.64, 0.17]].map(([x, t, c, w]) => [x * (tall ? 1.12 : 1), t + up, c + up * 1.25, w * (tall ? 0.92 : 1)]), { k: 0.08 });
    const leg = { z: 0.12, top: L, th: 0.062, kind: "hoof", hoof: "#3a2d25", cloven: true, sock: face };
    b.sockAt = 0.35;
    b.limb(true, { x: 0.24, ...leg, bulk: 1.1 }).limb(false, { x: -0.3, ...leg, bulk: 1.1 });
    const rise = tall ? 0.38 : 0;
    b.collar([[0.3, 0.92 + up, 0.17, 0.15], [0.42, 1.15 + up + rise * 0.3, 0.125, 0.115], [0.47, 1.36 + rise * 0.7, 0.105, 0.095], [0.5, 1.5 + rise, 0.1, 0.092]], { split: 0.4 });
    b.skull(0.53, 1.58 + rise, tall ? 1.06 : 1.0, -0.2);
    b.lump([0.0, 0.02, 0], [0.095, 0.095, 0.09]).snout([[0.05, -0.005, 0, 0.064, 0.058], [0.14, -0.022, 0, 0.045, 0.042]], { color: face, k: 0.03, fur: 0.4 });
    b.lump([0.16, -0.045, 0], [0.032, 0.02, 0.03], { color: face, k: 0.012, fur: 0.3 }).lump([0.186, -0.01, 0], [0.013, 0.014, 0.022], { color: "#4a342c", k: 0.008, fur: 0, gloss: 0.4 });
    b.lump([0.0, 0.105, 0], [0.085, 0.062, 0.078], { k: 0.03 }).lump([-0.01, -0.04, 0.06], [0.07, 0.075, 0.05], { k: 0.04 });
    b.groove([[0.196, -0.024, 0], [0.19, -0.034, 0], [0.175, -0.038, 0.025], [0.13, -0.035, 0.04]], 0.0045, "#3f2a22");
    b.eyes([0.075, 0.018, 0.062], 0.025, { iris: "#2a1710", lid: "#c39f70" });
    b.ear({ at: [-0.03, 0.08, 0.06], up: [-0.05, 1, 0.3], face: [0.8, 0, 0.6], len: tall ? 0.19 : 0.15, wide: 0.036, curl: tall ? 0.35 : 0, cup: 0.7, tip: 0.3, inner: "#e8c8a6", outer: base });
    const wool = fluff(tall ? 0.03 : 0.042, 38, (x, y, z) => step(0.36, 0.48, y) * step(0.1, 0.16, Math.hypot(x - b.hx - 0.13, y - b.hy + 0.03)));
    b.relief = wool;
    b.reliefStep = 0.01;
    b.tailRope([tall ? -0.55 : -0.5, 0.94 + up], 0.15, 0.06, { n: 1, plush: (u) => 0.07 - 0.02 * u });
    b.paint = (p, n, c, i) => {
      if (i.fur < 0.45) return c;
      let o = blend(c, tone(patch ? "#cdb68f" : "#b28e5e"), 0.5 * step(0.1, -0.9, n[1]));
      if (patch) {
        const w = Math.sin(p[0] * 7.3 + 1) * 0.09 + Math.sin(p[1] * 9 + p[2] * 5) * 0.06;
        o = blend(o, tone(patch), step(0.36, 0.3, Math.hypot((p[0] + 0.1) * 0.85, p[1] - 1.2) + w));
        o = blend(o, tone(patch), step(0.16, 0.12, Math.hypot(p[0] - b.hx + 0.04, p[1] - b.hy - 0.06) + w * 0.5));
      }
      return o;
    };
    b.cell = 0.027;
    return b.ball(...b.H([0.06, 0.02, 0]), 0.23, 0.016).below(0.48, -0.5, 0.45, 0.24, 0.02).done(base);
  }

function canid(b, { base, cream, sock, dark, tail, ruff, ears, wolf, iris }) {
  const g = wolf ? 1 : 0.88;
  b.spine([[-0.44, 0.76, 0.56, 0.09], [-0.34, 0.81, 0.48, 0.135], [-0.12, 0.8, 0.46, 0.14 * g], [0.1, 0.8, 0.4, 0.15 * g], [0.27, 0.83, 0.4, 0.145], [0.38, 0.8, 0.52, 0.105]]);
  const leg = { z: 0.095, top: 0.58, th: 0.055 * g, kind: "paw", hoof: "#1b1513", sock, toe: sock, foot: 1.22 };
  b.sockAt = 0.62;
  b.limb(true, { x: 0.29, ...leg }).limb(false, { x: -0.31, ...leg, bulk: 1.12 });
  b.collar([[0.3, 0.68, 0.15, 0.12], [0.42, 0.82, 0.125 * (1 + ruff), 0.115 * (1 + ruff)], [0.49, 0.9, 0.105, 0.1]]);
  b.skull(0.52, 0.94, wolf ? 1.08 : 1.1, -0.18);
  b.lump([0.01, 0.01, 0], [0.105, 0.09, 0.098]).lump([0.03, -0.03, 0.07], [0.07, 0.055, 0.045], { color: cream, k: 0.035 });
  b.snout([[0.08, -0.018, 0, 0.056, 0.052], [0.17, -0.032, 0, 0.037, 0.034], [0.225, -0.036, 0, 0.03, 0.029]], { k: 0.035 });
  b.lump([0.15, -0.062, 0], [0.075, 0.018, 0.03], { k: 0.012, color: cream }).lump([0.252, -0.022, 0], [0.018, 0.018, 0.021], { k: 0.008, color: "#17110f", fur: 0, gloss: 0.7 });
  b.groove([[0.262, -0.04, 0], [0.24, -0.052, 0.018], [0.15, -0.052, 0.038], [0.1, -0.045, 0.055]], 0.0048, "#1b100d");
  b.eyes([0.092, 0.026, 0.055], 0.0195, { iris, look: [1, 0.05, 0.62], lid: wolf ? "#57514d" : "#8c4318", ring: "#120c0b" });
  b.ear({ at: [-0.03, 0.068, 0.062], up: [-0.1, 1, 0.32], face: [0.95, 0, 0.35], len: ears, wide: 0.06, cup: 0.55, point: true, inner: wolf ? "#b7a99a" : "#f1ddc6", outer: dark });
  for (let i = 0; i < 6; i++) b.tress("head", b.H([-0.03 + (i % 2) * 0.03, -0.02 - i * 0.012, 0.1]), b.D([-0.8, -0.5, 0.6]), 0.075, 0.02, cream, { lift: 0.1 });
  for (let i = 0; i < 9; i++) b.tress("neck", [0.43 - (i % 3) * 0.02, 0.7 - Math.floor(i / 3) * 0.045, (i % 3) * 0.035], [-0.1, -1, 0], 0.11, 0.024, cream, { lift: 0.12 });
  b.tailRope([-0.46, 0.74], tail.len, 0.05, { n: 6, plush: (u) => tail.r * Math.max(0.35, Math.sin(Math.PI * Math.min(0.97, 0.12 + u * 0.86)) ** 0.7), color: (u) => (u > 0.7 ? tail.tip : base), up: (u) => [-0.46 - tail.len * (0.9 * u), 0.74 - tail.len * tail.drop * Math.sin(u * 2.4)] });
  b.relief = fluff(0.022, 46, (x, y) => step(0.2, 0.32, x) * step(0.5, 0.6, y) * step(0.12, 0.19, Math.hypot(x - b.hx - 0.07, y - b.hy + 0.02)));
  b.paint = (p, n, c, i) => {
    if (i.fur < 0.45) return c;
    const q = p[0] - b.hx;
    let o = wolf ? blend(c, tone(dark), 0.75 * step(0.15, 0.8, n[1] + 0.12 * Math.sin(p[0] * 30)) * step(0.5, 0.62, p[1])) : blend(c, tone("#a8481a"), 0.35 * step(0.4, 1, n[1]));
    o = blend(o, tone(cream), step(0.0, -0.6, n[1]) * step(0.4, 0.5, p[1]));
    if (q > 0.06) o = blend(o, tone(cream), step(-0.012, -0.03, p[1] - b.hy + (q - 0.06) * 0.2) * 0.95);
    return blend(o, tone(cream), step(0.36, 0.44, p[0] - 0.1 * (p[1] - 0.7)) * step(0.84, 0.74, p[1]) * step(0.38, 0.46, p[1]));
  };
  b.cell = 0.03;
  return b.ball(...b.H([0.09, 0, 0]), 0.21, 0.0145).below(0.46, -0.5, 0.45, 0.2, 0.019).done(base);
}

export const FAUNA3 = {
  caballo: (b) => equine(b, { base: "#a85f30", mane: "#2b1710", muzzle: "#4a2c20", sock: "#2e1a12", belly: "#c98a56", blaze: "#f6ead8" }),
  pony: (b) => {
    const made = equine(b, { base: "#e9d6b4", mane: "#7a4526", muzzle: "#c79a86", sock: "#f6ecd8", belly: "#f7ecd6", hoof: "#6a5444", ear: 0.13, stout: 1.22, short: true, iris: "#33526b" });
    return made;
  },
  llama: (b) => camelid(b, { base: "#f3e7d0", patch: "#9a5a32", face: "#f6ecda", tall: true }),
  burro: (b) => {
    b.ass = true;
    return equine(b, { base: "#8d8884", mane: "#37302e", muzzle: "#ece4d8", belly: "#ddd5c8", ear: 0.3, stout: 1.06, upright: "#3b3331", tail: "burro" });
  },
  cebra: (b) => {
    b.maskOf = (p) => step(0.06, 0.1, p[1]);
    const cs = Math.cos(-0.78), sn = Math.sin(-0.78);
    b.maskOf = (p) => {
      const u = ((p[0] - 0.8) * cs + (p[1] - 1.57) * sn) / 1.23;
      return step(0.07, 0.1, p[1]) * (p[0] > 0.7 && p[1] > 1.1 ? step(0.33, 0.27, u) : 1);
    };
    return equine(b, { base: "#f5f0e4", mane: "#1a1718", muzzle: "#262021", upright: "#f0ead9", stout: 1.04, tail: "cebra", ear: 0.17 });
  },
  alpaca: (b) => camelid(b, { base: "#d9b98c", face: "#f0dec0" }),
  ciervo: (b, o) => cervid(b, { ...o, base: "#b86a32", dark: "#7f441d", cream: "#fbeedb", rump: true, spots: 0.95, earLen: 0.19, hs: 1.04 }),
  real: (b, o) => cervid(b, { ...o, base: "#94562c", dark: "#5e341a", cream: "#e8cfa6", chest: "#5c3318", ruff: 0.035, rump: true, stout: 1.14, rack: { size: 1.05, tines: 5 } }),
  ciervopantano: (b, o) => cervid(b, { ...o, base: "#c0592a", dark: "#8c3b1b", cream: "#f6dfc2", sock: "#1f1512", earLen: 0.24, earIn: "#fff2e0", nose: "#0f0a0a", stout: 1.04, top: 0.88, rack: { size: 0.82, spread: 0.9, tines: 3, color: "#8a6b48" }, muzzleColor: "#8a4524" }),
  reno: (b, o) => cervid(b, { ...o, base: "#8b7565", dark: "#5d4b40", cream: "#f1e8da", chest: "#f7f0e2", sock: "#4a3b33", ruff: 0.045, stout: 1.24, earLen: 0.12, rump: true, top: 0.72, hs: 1.08, rack: { size: 1.12, spread: 0.85, tines: 5, color: "#a58d72", tip: "#efe2c8", flat: 0.012, back: 0.75 }, nose: "#5b4640" }),
  zorro: (b) => canid(b, { base: "#e2702a", cream: "#fff3e2", sock: "#241816", dark: "#2a1a17", ruff: 0.12, ears: 0.155, iris: "#c98222", tail: { len: 0.72, r: 0.105, drop: 0.28, tip: "#fff3e2" } }),
  lobo: (b) => canid(b, { base: "#a39a90", cream: "#efe7da", sock: "#cfc4b4", dark: "#4b474a", ruff: 0.3, ears: 0.12, wolf: true, iris: "#e0b03c", tail: { len: 0.55, r: 0.078, drop: 0.42, tip: "#3b383b" } }),
};
