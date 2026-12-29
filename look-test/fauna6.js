import { tone, blend, step } from "./anatomy.js";
import { bigCat, catTail, shaded } from "./fauna.js";
import { feathers } from "./fauna4.js";

export const FAUNA6 = {
  puma(b) {
    const base = "#bd8d62", cream = "#f6ead6", dark = "#4a2f20";
    b.spine([[-0.68, 0.87, 0.64, 0.115], [-0.55, 0.94, 0.52, 0.185], [-0.28, 0.925, 0.51, 0.175], [0, 0.905, 0.46, 0.18], [0.28, 0.92, 0.42, 0.2], [0.5, 0.94, 0.46, 0.185], [0.62, 0.89, 0.58, 0.13]]);
    const leg = { z: 0.14, top: 0.68, th: 0.09, kind: "paw", toe: cream, foot: 1.14 };
    b.limb(true, { x: 0.45, ...leg, bulk: 1.1 }).limb(false, { x: -0.5, ...leg, bulk: 1.18 });
    b.collar([[0.51, 0.79, 0.175, 0.15], [0.64, 0.91, 0.155, 0.14], [0.73, 1.0, 0.145, 0.135]]);
    b.skull(0.77, 1.04, 1.08, -0.12);
    bigCat(b, { base, cream, nose: "#c9796c", iris: "#b9a13c" });
    b.ear({ at: [-0.01, 0.112, 0.098], up: [-0.12, 1, 0.6], face: [0.85, 0.1, 0.5], len: 0.088, wide: 0.055, round: true, cup: 0.6, inner: "#f2d5b8", outer: "#6d4630" });
    catTail(b, [-0.68, 0.83], 0.95, 0.05, { tuftColor: dark });
    b.paint = shaded(cream, { at: 0, to: -0.6, back: "#96683f" });
    return b.ball(0.88, 1.03, 0, 0.25, 0.017).below(0.46, -0.8, 0.76, 0.3, 0.026).done(base);
  },
  gallina(b, { baby }) {
    const rust = baby ? "#f4cf62" : "#b4602b", gold = baby ? "#f9dc85" : "#e09a45", dark = baby ? "#e2b344" : "#5b2d1c", red = "#d5342b", beak = "#eeb045", leg = "#e8a53c";
    b.spine(baby ? [[-0.25, 0.7, 0.44, 0.12], [-0.14, 0.77, 0.33, 0.21], [0.02, 0.79, 0.29, 0.245], [0.15, 0.75, 0.32, 0.21], [0.24, 0.68, 0.42, 0.13]] : [[-0.36, 0.86, 0.54, 0.08], [-0.24, 0.84, 0.38, 0.185], [-0.02, 0.78, 0.29, 0.25], [0.16, 0.77, 0.31, 0.225], [0.29, 0.75, 0.42, 0.14]], { k: 0.09 });
    b.stilt({ x: 0.0, z: 0.1, top: 0.4, th: 0.027, color: leg, thigh: 0.1, thighColor: rust, foot: "bird", bend: 0.14, size: 1.15 });
    b.collar(baby ? [[0.12, 0.62, 0.17, 0.165], [0.17, 0.73, 0.145, 0.14], [0.2, 0.83, 0.12, 0.115]] : [[0.2, 0.62, 0.165, 0.155], [0.3, 0.8, 0.115, 0.11], [0.34, 0.95, 0.092, 0.088]], { split: 0.5, k: 0.07, color: gold, fine: 3 });
    if (baby) b.skull(0.22, 0.88, 1.2, -0.05);
    else b.skull(0.37, 1.02, 1.12, -0.05);
    b.lump([0.01, 0.006, 0], [0.078, 0.072, 0.068], { color: gold });
    b.snout([[0.06, -0.004, 0, 0.03, 0.03], [0.115, -0.016, 0, 0.016, 0.017], [0.145, -0.028, 0, 0.005, 0.006]], { color: beak, k: 0.012, fur: 0, gloss: 0.35 });
    if (!baby) {
      for (const [x, y, r] of [[0.052, 0.078, 0.024], [0.018, 0.1, 0.031], [-0.02, 0.1, 0.03], [-0.054, 0.08, 0.024]]) b.lump([x, y, 0], [r * 0.82, r * 1.35, 0.014], { color: red, k: 0.014, fur: 0, gloss: 0.12, roll: 0.25 });
      b.lump([0.066, -0.066, 0.02], [0.018, 0.036, 0.013], { color: red, k: 0.01, fur: 0, gloss: 0.12 }).lump([0.036, 0.008, 0.056], [0.036, 0.032, 0.018], { color: red, k: 0.012, fur: 0 });
    }
    b.eyes([0.044, 0.018, 0.058], 0.0155, { iris: "#c96a1e", look: [0.35, 0, 1], lid: baby ? gold : red, ring: "#2a120d" });
    b.bone("wing", "body", 0.17, 0.66, 0.19, true);
    b.blob("wing", [baby ? 0.02 : -0.03, baby ? 0.55 : 0.58, 0.225], baby ? [0.14, 0.1, 0.05] : [0.235, 0.13, 0.055], { k: 0.035, color: baby ? gold : rust, roll: 0.16 });
    if (!baby) {
      const wing = [], tail = [];
      for (let i = 0; i < 7; i++) wing.push([0.0 - i * 0.032, 0.545 + i * 0.012, 0.275, [-1, 0.06, 0.02], 0.17, 0.042, i % 2 ? dark : "#7c3d20"]);
      for (let i = 0; i < 6; i++) wing.push([0.09 - i * 0.045, 0.625, 0.27, [-1, -0.05, 0.03], 0.14, 0.046, i % 2 ? rust : "#c87437"]);
      for (let i = 0; i < 10; i++) tail.push([-0.27 - (i % 5) * 0.018, 0.85 - (i % 5) * 0.062, i < 5 ? 0 : 0.055, [-0.72, 1.05 - (i % 5) * 0.24, i < 5 ? 0 : 0.16], 0.3 - (i % 5) * 0.022, 0.058, i % 2 ? dark : "#39221c", { curl: 0.1, lift: 0.1 }]);
      feathers(b, "wing", wing, rust);
      feathers(b, "body", tail, dark);
    }
    b.maskOf = (p) => (p[1] > 0.3 && p[0] < 0.3 ? 0.9 : 0.2);
    b.paint = (p, n, c, i) => (i.gloss > 0.05 || i.fur < 0.5 || p[1] < 0.3 ? c : blend(c, tone(baby ? "#fff0b8" : "#d98a4a"), 0.55 * step(0, -0.8, n[1])));
    b.cell = 0.027; b.skinReach = 0.06;
    return b.ball(...b.H([0.03, 0.01, 0]), 0.19, 0.0118).below(0.3, -0.25, 0.25, 0.24, 0.0135).done(rust);
  },
  conejo(b, { baby }) {
    const base = "#b08f6c", back = "#8a6a4a", cream = "#f7ecdc", ink = "#241a18";
    b.spine([[-0.34, 0.5, 0.2, 0.15], [-0.22, 0.62, 0.12, 0.215], [-0.04, 0.62, 0.13, 0.21], [0.12, 0.53, 0.16, 0.17], [0.22, 0.47, 0.22, 0.12]], { k: 0.09 });
    b.limb(true, { x: 0.15, z: 0.085, top: 0.26, th: 0.05, kind: "paw", hoof: "#5b473a", toe: cream, foot: 1.0 });
    b.limb(false, { x: -0.16, z: 0.125, top: 0.27, th: 0.072, kind: "paw", hoof: "#5b473a", toe: cream, foot: 1.05, bulk: 1.45 });
    b.collar([[0.16, 0.43, 0.125, 0.12], [0.24, 0.53, 0.11, 0.105]], { k: 0.06 });
    b.skull(0.3, 0.61, 1.1, -0.12);
    b.lump([0.0, 0.0, 0], [0.12, 0.105, 0.1]).lump([0.05, -0.03, 0.045], [0.066, 0.056, 0.05], { k: 0.04 });
    b.snout([[0.07, -0.02, 0, 0.066, 0.06], [0.125, -0.038, 0, 0.042, 0.042]], { k: 0.04 });
    b.lump([0.128, -0.05, 0.02], [0.028, 0.026, 0.025], { color: cream, k: 0.02 }).lump([0.16, -0.022, 0], [0.012, 0.012, 0.018], { color: "#d9837f", k: 0.006, fur: 0, gloss: 0.3 });
    b.groove([[0.168, -0.034, 0], [0.16, -0.056, 0], [0.135, -0.066, 0.022]], 0.0038, "#7a4a40");
    b.eyes([0.054, 0.024, 0.082], 0.0255, { iris: "#3a2015", look: [0.45, 0, 1], lid: back, ring: ink });
    b.ear({ at: [-0.045, 0.082, 0.045], up: [-0.42, 1, 0.24], face: [0.75, 0.2, 0.75], len: 0.33, wide: 0.05, cup: 0.55, tip: 0.75, inner: "#e9b6a4", outer: back });
    b.blob("body", [-0.4, 0.42, 0], [0.085, 0.09, 0.085], { k: 0.02, color: "#fffaf0" });
    b.paint = (p, n, c, i) => {
      if (i.gloss > 0.1 || p[0] < -0.4) return c;
      const o = blend(c, tone(back), 0.6 * step(0.2, 1, n[1]));
      const u = p[0] - b.hx, v = p[1] - b.hy, z = Math.abs(p[2]);
      const ring = step(0.07, 0.045, Math.hypot(u - 0.066, v - 0.02)) * step(0.05, 0.075, z);
      return blend(blend(o, tone(cream), 0.95 * step(-0.05, -0.6, n[1])), tone(cream), ring * 0.8);
    };
    b.bleed = 0.008; b.cell = baby ? 0.024 : 0.025; b.ao = 0.07; b.skinReach = 0.065;
    return b.ball(...b.H([0.04, 0, 0]), 0.2, 0.0125).below(0.2, -0.34, 0.36, 0.26, 0.0165).done(base);
  },
  suricata(b) {
    const sand = "#c9a273", pale = "#f4e6cd", dark = "#3a2a22", band = "#8d6641";
    b.spine([[-0.34, 0.47, 0.27, 0.1], [-0.22, 0.52, 0.21, 0.135], [0.0, 0.51, 0.23, 0.125], [0.18, 0.5, 0.25, 0.115], [0.28, 0.47, 0.32, 0.08]], { k: 0.06 });
    const leg = { z: 0.082, top: 0.3, th: 0.04, kind: "paw", hoof: "#2a1f1a", foot: 1.15 };
    b.limb(true, { x: 0.2, ...leg }).limb(false, { x: -0.24, ...leg, th: 0.046, bulk: 1.25 });
    b.collar([[0.24, 0.42, 0.095, 0.09], [0.33, 0.52, 0.078, 0.078]], { k: 0.045 });
    b.skull(0.37, 0.59, 0.98, -0.1);
    b.lump([0.0, 0.012, 0], [0.102, 0.088, 0.092], { color: pale });
    b.snout([[0.06, -0.008, 0, 0.056, 0.05], [0.125, -0.024, 0, 0.034, 0.032], [0.17, -0.03, 0, 0.022, 0.023]], { color: pale, k: 0.035 });
    b.lump([0.19, -0.022, 0], [0.016, 0.016, 0.02], { color: "#1a1112", k: 0.006, fur: 0, gloss: 0.6 });
    b.groove([[0.188, -0.042, 0], [0.165, -0.05, 0.014], [0.11, -0.046, 0.032]], 0.0038, dark);
    const [ox, oy, oz] = b.H([0.068, 0.022, 0.06]);
    b.eyes([0.07, 0.022, 0.06], 0.0205, { iris: "#4a2a14", look: [1, 0, 0.75], lid: dark, ring: "#120c0c" });
    b.ear({ at: [-0.03, 0.03, 0.088], up: [-0.35, 0.6, 1], face: [0.8, 0, 0.6], len: 0.055, wide: 0.04, round: true, cup: 0.5, inner: "#5a4334", outer: dark });
    b.tailRope([-0.34, 0.42], 0.56, 0.036, { n: 6, end: 0.4, color: (u) => (u > 0.8 ? dark : sand), up: (u) => [-0.34 - 0.5 * u, 0.42 - 0.3 * Math.sin(u * 1.7) + 0.06 * u * u] });
    b.paint = (p, n, c, i) => {
      if (i.gloss > 0.1) return c;
      if (p[0] > 0.3 && p[1] > 0.5) {
        const u = p[0] - ox, v = p[1] - oy, w = Math.abs(p[2]) - oz;
        const crown = step(0.055, 0.085, p[1] - b.hy) * 0.7;
        return blend(blend(c, tone(sand), crown), tone(dark), step(1.1, 0.8, Math.hypot(u / 0.05, v / 0.036, w / 0.055)));
      }
      const bars = step(0.35, 0.75, Math.sin(p[0] * 62 + 0.6)) * step(0.12, 0.02, p[0]) * step(-0.36, -0.3, p[0]) * step(0.1, 0.55, n[1]);
      return blend(blend(c, tone(band), 0.75 * bars), tone(pale), 0.85 * step(-0.05, -0.6, n[1]) * step(0.18, 0.24, p[1]));
    };
    b.bleed = 0.006; b.cell = 0.0215; b.ao = 0.055; b.skinReach = 0.05;
    return b.ball(...b.H([0.06, 0, 0]), 0.19, 0.011).below(0.24, -0.4, 0.4, 0.19, 0.0145).done(sand);
  },
  hormiguero(b, { baby }) {
    const grey = "#8d7f74", ink = "#241e1f", white = "#f6efe2", pale = "#b9aa9a";
    b.spine([[-0.56, 0.78, 0.48, 0.13], [-0.42, 0.88, 0.4, 0.2], [-0.12, 0.91, 0.39, 0.215], [0.16, 0.92, 0.41, 0.21], [0.4, 0.89, 0.46, 0.18], [0.52, 0.82, 0.54, 0.13]], { k: 0.08 });
    b.limb(true, { x: 0.36, z: 0.14, top: 0.6, th: 0.092, kind: "paw", hoof: "#1c1716", toe: ink, foot: 1.02, bulk: 1.12 });
    b.limb(false, { x: -0.4, z: 0.14, top: 0.56, th: 0.088, kind: "paw", hoof: "#1c1716", toe: ink, sock: ink, foot: 1.05, bulk: 1.1 });
    b.collar([[0.46, 0.7, 0.16, 0.135], [0.62, 0.72, 0.115, 0.1], [0.74, 0.71, 0.092, 0.082]], { k: 0.07 });
    b.skull(0.8, 0.7, 1.0, -0.42);
    b.lump([0.0, 0.0, 0], [0.095, 0.078, 0.07]);
    b.snout([[0.03, -0.002, 0, 0.072, 0.066], [0.17, -0.008, 0, 0.055, 0.05], [0.33, -0.028, 0, 0.04, 0.037], [0.46, -0.062, 0, 0.029, 0.028]], { color: pale, k: 0.03 });
    b.lump([0.482, -0.064, 0], [0.017, 0.024, 0.024], { color: ink, k: 0.008, fur: 0, gloss: 0.5 });
    b.eyes([0.075, 0.024, 0.055], 0.0145, { iris: "#2f1a12", look: [0.45, 0, 1], lid: "#6d5e54" });
    b.ear({ at: [-0.05, 0.045, 0.056], up: [-0.35, 0.9, 0.6], face: [0.7, 0, 0.7], len: 0.062, wide: 0.036, round: true, cup: 0.5, inner: "#5c4a42", outer: grey });
    const curve = (u) => [-0.56 - 0.86 * u, 0.68 - 0.02 * Math.sin(u * 3) - 0.13 * u * u];
    b.tailRope([-0.56, 0.68], 0.86, 0.08, { n: 5, plush: (u) => 0.075 + 0.062 * Math.sin(Math.PI * Math.min(0.97, 0.12 + u * 0.8)), color: ink, up: curve });
    b.later(() => {
      const count = baby ? 8 : 13;
      for (let i = 0; i < count; i++) {
        const u = 0.03 + (0.94 * i) / (count - 1), [x, y] = curve(u), bone = "tail" + Math.min(4, Math.floor(u * 5));
        for (const [turn, long, lift] of [[0.25, 0.36, 0.16], [0.95, 0.3, 0.2]]) {
          const s = Math.sin(turn), c = Math.cos(turn);
          const { at: p, normal: n } = b.cast(x, y, 0, -0.1, -c, s, 0.3);
          b.lock(bone, p, n, [-0.62, -1, s * 0.25], Math.min(long, y - 0.12) * step(-0.12, 0.2, u) * (0.85 + 0.25 * ((i * 7) % 5) / 4), 0.05, i % 3 ? "#3a3130" : ink, { thick: 0.3, lift, sink: 0.05, sides: 4 });
        }
        const { at: p, normal: n } = b.cast(x, y, 0, -0.2, 1, 0.25, 0.3);
        b.lock(bone, p, n, [-1, 0.42, 0.12], 0.19, 0.042, i % 2 ? "#5a4c46" : "#3a3130", { thick: 0.3, lift: 0.2, sink: 0.05, sides: 4 });
      }
      for (let i = 0; i < 9; i++) {
        const x = 0.34 - i * 0.1, { at: p, normal: n } = b.cast(x, 0.65, 0, 0, 1, 0, 0.5);
        b.lock("body", p, n, [-1, 0.32, 0], 0.17, 0.034, i % 2 ? "#4a3f3c" : ink, { both: false, thick: 0.4, lift: 0.16, sink: 0.08 });
      }
    });
    b.paint = (p, n, c, i) => {
      if (i.gloss > 0.1 || p[0] < -0.58) return c;
      if (p[1] < 0.42) return p[0] > 0.1 ? blend(tone(white), tone(ink), Math.max(step(0.12, 0.08, p[1]), step(0.06, 0.02, Math.abs(p[1] - 0.2)))) : c;
      if (p[0] > 0.66) return blend(c, tone(grey), 0.4 * step(0.95, 0.7, p[0]));
      const line = p[1] - 0.52 - (0.42 - p[0]) * 0.46, reach = step(-0.42, -0.3, p[0]), wide = 0.03 + 0.12 * step(-0.35, 0.45, p[0]);
      const d = Math.abs(line) - wide * 0.8;
      const stripe = step(0.012, -0.006, d) * reach, edge = step(0.042, 0.03, d) * reach;
      const arm = p[0] > 0.2 && p[1] < 0.52 ? 0.85 : 0;
      return blend(blend(blend(c, tone(white), Math.max(arm, edge)), tone(ink), stripe), tone(ink), 0.75 * step(-0.35, -0.85, n[1]) * (1 - arm));
    };
    b.relief = (x, y, z) => (x < 0.5 && y > 0.3 ? -0.004 * (Math.sin(x * 40 + 2 * Math.sin(y * 18)) + Math.sin(z * 34 + x * 22)) : 0);
    b.bleed = 0.008; b.cell = 0.031; b.ao = 0.08;
    return b.ball(...b.H([0.08, 0, 0]), 0.19, 0.0125).ball(...b.H([0.35, -0.03, 0]), 0.18, 0.0125).ball(0.25, 0.68, 0, 0.36, 0.024).below(0.34, -0.6, 0.6, 0.27, 0.021).done(grey);
  },
  puercoespin(b, { baby }) {
    const coat = "#43352f", ink = "#201818", bone = "#f7eedb", face = "#6d5a4e";
    b.spine([[-0.4, 0.5, 0.26, 0.15], [-0.28, 0.62, 0.17, 0.235], [-0.04, 0.65, 0.15, 0.26], [0.16, 0.58, 0.17, 0.225], [0.29, 0.5, 0.24, 0.16]], { k: 0.09 });
    const leg = { z: 0.13, top: 0.27, th: 0.062, kind: "paw", hoof: "#d9c9ae", toe: ink, sock: ink, foot: 1.1 };
    b.limb(true, { x: 0.18, ...leg }).limb(false, { x: -0.22, ...leg, bulk: 1.15 });
    b.collar([[0.22, 0.42, 0.155, 0.15], [0.33, 0.44, 0.13, 0.125]], { k: 0.07 });
    b.skull(0.4, 0.47, 1.12, -0.16);
    b.lump([0.0, 0.0, 0], [0.125, 0.108, 0.108], { color: face });
    b.snout([[0.07, -0.01, 0, 0.084, 0.08], [0.125, -0.026, 0, 0.068, 0.068], [0.15, -0.03, 0, 0.06, 0.06]], { color: face, k: 0.045 });
    b.lump([0.198, -0.008, 0], [0.02, 0.024, 0.032], { color: "#1c1213", k: 0.012, fur: 0, gloss: 0.45 });
    b.groove([[0.203, -0.052, 0], [0.184, -0.063, 0.02], [0.13, -0.063, 0.05]], 0.0048, "#241616");
    b.later(() => b.cane("head", [[...b.H([0.188, -0.064, 0.009]), 0.0095], [...b.H([0.193, -0.09, 0.009]), 0.008]], "#f3dfae", { sides: 5, steps: 1, gloss: 0.4 }));
    b.eyes([0.094, 0.035, 0.077], 0.0165, { iris: "#2c1812", look: [0.6, 0, 1], lid: "#54443b" });
    b.ear({ at: [-0.02, 0.045, 0.1], up: [-0.3, 0.7, 0.9], face: [0.8, 0, 0.6], len: 0.055, wide: 0.036, round: true, cup: 0.5, inner: "#8a6f60", outer: ink });
    b.tailRope([-0.42, 0.36], 0.08, 0.04, { n: 1, color: ink });
    const banded = (u) => tone(u > 0.86 ? bone : u > 0.62 ? ink : u > 0.4 ? bone : u > 0.18 ? ink : "#cbb99c");
    b.later(() => {
      const rows = baby ? 5 : 8;
      for (let r = 0; r < rows; r++) {
        const f = r / (rows - 1), x = 0.13 - f * 0.47, ring = baby ? 4 : 6 - (r > 5 ? 1 : 0);
        for (let q = 0; q < ring; q++) {
          const turn = 0.08 + ((q + (r % 2) * 0.5) / ring) * 1.62;
          const { at: p, normal: n } = b.cast(x, 0.4, 0, 0, Math.cos(turn), Math.sin(turn), 0.5);
          const long = (baby ? 0.14 : 0.22) + 0.3 * f * (baby ? 0.5 : 1) - 0.07 * (q / ring), stand = 0.72 - 0.38 * f;
          const d = [-1, stand * n[1] + 0.12, stand * n[2] * 1.05], l = Math.hypot(...d);
          const at = (u) => p.map((v, i) => v + (d[i] / l) * long * u - n[i] * 0.012);
          b.cane("body", [[...at(0), 0.0078], [...at(0.5), 0.0105], [...at(1), 0.0016]], banded, { sides: 4, steps: 4, gloss: 0.25 });
        }
      }
      for (let i = 0; i < (baby ? 5 : 11); i++) {
        const turn = (i / 10) * 1.0, [x, y] = [0.34 - (i % 3) * 0.05, 0.47];
        const { at: p, normal: n } = b.cast(x, y, 0, -0.25, Math.cos(turn), Math.sin(turn), 0.4);
        b.lock("neck", p, n, [-1, 0.72, Math.sin(turn) * 0.6], 0.2 + (i % 3) * 0.03, 0.014, i % 2 ? bone : "#8a7464", { thick: 0.5, lift: 0.3, sink: 0.1 });
      }
    });
    b.paint = (p, n, c, i) => (i.gloss > 0.1 ? c : blend(c, tone(ink), 0.5 * step(0.1, -0.7, n[1])));
    b.bleed = 0.008; b.cell = 0.027; b.ao = 0.07; b.skinReach = 0.07;
    return b.ball(...b.H([0.08, 0, 0]), 0.21, 0.0128).below(0.22, -0.4, 0.4, 0.25, 0.018).done(coat);
  },
  pavoreal(b, { baby }) {
    const blue = baby ? "#a98a63" : "#1d50b8", deep = baby ? "#8c6f4d" : "#143383", teal = baby ? "#c9ad84" : "#1f9c8e", green = "#2f8a4a", bronze = "#b9812f", pale = "#efe6d2", leg = "#a08a78";
    b.spine([[-0.34, 0.78, 0.6, 0.06], [-0.22, 0.83, 0.5, 0.14], [0.0, 0.84, 0.45, 0.185], [0.17, 0.82, 0.48, 0.165], [0.28, 0.77, 0.56, 0.11]], { k: 0.08 });
    b.stilt({ x: -0.01, z: 0.08, top: 0.56, th: 0.022, color: leg, thigh: 0.075, thighColor: baby ? pale : "#7d6a55", foot: "bird", bend: 0.13, size: 1.2 });
    b.collar([[0.22, 0.7, 0.115, 0.105], [0.33, 0.84, 0.075, 0.07], [0.37, 1.02, 0.055, 0.053], [0.36, 1.2, 0.048, 0.047], [0.38, 1.3, 0.05, 0.048]], { split: 0.5, k: 0.05, fine: 3 });
    b.skull(0.41, 1.345, 0.98, -0.08);
    b.lump([0.006, 0.004, 0], [0.066, 0.056, 0.052]);
    b.snout([[0.05, -0.004, 0, 0.026, 0.025], [0.1, -0.014, 0, 0.015, 0.015], [0.132, -0.026, 0, 0.005, 0.006]], { color: "#d8cdb8", k: 0.01, fur: 0, gloss: 0.4 });
    b.lump([0.036, 0.034, 0.036], [0.034, 0.011, 0.016], { color: "#ffffff", k: 0.006 }).lump([0.03, -0.022, 0.04], [0.034, 0.013, 0.014], { color: "#ffffff", k: 0.006 });
    b.eyes([0.036, 0.008, 0.046], 0.0145, { iris: "#4a2814", look: [0.4, 0, 1], lid: deep, ring: "#0b0d16" });
    b.bone("wing", "body", 0.15, 0.74, 0.14, true);
    b.blob("wing", [-0.03, 0.68, 0.165], [0.215, 0.105, 0.045], { k: 0.03, color: baby ? "#8f7350" : "#d9c7a2", roll: 0.12 });
    const wing = [];
    for (let i = 0; i < 7; i++) wing.push([-0.02 - i * 0.03, 0.64 + i * 0.01, 0.205, [-1, 0.0, 0.03], 0.17, 0.036, i % 2 ? "#a5552c" : "#7d3f22"]);
    for (let i = 0; i < 6; i++) wing.push([0.08 - i * 0.042, 0.705, 0.205, [-1, -0.06, 0.03], 0.13, 0.038, i % 2 ? pale : "#5a5046"]);
    feathers(b, "wing", wing, pale);
    if (baby) feathers(b, "body", [[-0.3, 0.72, 0, [-1, 0.1, 0], 0.2, 0.05, deep], [-0.29, 0.7, 0.04, [-1, 0, 0.2], 0.18, 0.045, "#7a5f40"]], deep);
    b.later(() => {
      for (let i = 0; i < (baby ? 3 : 5); i++) {
        const lean = (i - (baby ? 1 : 2)) * 0.2, root = b.settle(...b.H([-0.006 - i * 0.004, 0.055, 0])), tip = [root[0] - 0.05 + lean * 0.17, root[1] + 0.12 - Math.abs(lean) * 0.03, 0];
        b.cane("head", [[...root, 0.0032], [...tip, 0.0026]], deep, { sides: 4, steps: 1, both: false });
        b.orb("head", tip, [0.016, 0.02, 0.009], baby ? teal : "#2aa6c4", { rows: 5, sides: 7, both: false, gloss: 0.3 });
      }
    });
    if (!baby) {
      const count = 17, eyeInk = [[0.3, "#101c5c"], [0.52, "#1fb6c9"], [0.78, "#c98a35"], [1.0, "#5fae3c"]];
      b.fan = [];
      for (let i = 0; i < count; i++) {
        const f = (i / (count - 1)) * 2 - 1, turn = f * 1.5, back = i % 2 ? -0.3 : -0.2, l = Math.hypot(1, back);
        const d = [back / l, Math.cos(turn) / l, Math.sin(turn) / l], long = (i % 2 ? 0.86 : 0.98) * (1 - 0.1 * f * f), root = [-0.27, 0.72, 0.045 * f];
        const across = [0, -Math.sin(turn), Math.cos(turn)], face = [d[1] * across[2] - d[2] * across[1], d[2] * across[0] - d[0] * across[2], d[0] * across[1] - d[1] * across[0]];
        b.bone("fan" + i, "body", ...root);
        b.fan.push({ d, side: f });
        const rows = 15, spot = (r) => (r < 5 ? (r / 5) * 0.62 : 0.62 + ((r - 5) / 10) * 0.38);
        const wide = (u) => (u < 0.62 ? 0.03 + 0.065 * u : 0.0703 + 0.028 * Math.sin(((u - 0.62) / 0.38) * Math.PI)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.86) / 0.14) ** 2)) + 0.0008;
        b.surface("fan" + i, rows, 10, (v, w) => {
          const u = spot(Math.round(v * rows)), a = w * Math.PI * 2, x = Math.cos(a) * wide(u), t = Math.sin(a) * 0.0045;
          return [0, 1, 2].map((j) => root[j] + d[j] * long * u + across[j] * x + face[j] * t);
        }, (v, w) => {
          const u = spot(Math.round(v * rows)), x = Math.cos(w * Math.PI * 2), r = Math.hypot((u - 0.84) / 0.13, x * 0.82);
          for (const [edge, ink] of eyeInk) if (r < edge) return tone(ink);
          return blend(tone(green), tone(i % 2 ? bronze : "#5f9f3a"), 0.25 + 0.35 * Math.abs(x));
        }, { both: false, fur: 0.25, gloss: 0.12 });
      }
      const scales = [];
      for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) scales.push([-0.12 - r * 0.045, 0.84 - r * 0.012 - q * 0.03, q * 0.06, [-1, 0.12, q * 0.1], 0.1, 0.036, (r + q) % 2 ? "#3fa05a" : "#c49a3c"]);
      feathers(b, "body", scales, green);
    }
    b.maskOf = (p) => (p[1] > 0.5 && p[0] < 0.3 && p[1] < 0.9 ? 0.8 : 0.15);
    b.paint = (p, n, c, i) => {
      if (i.gloss > 0.05 || i.fur < 0.5 || p[1] < 0.42) return c;
      if (Math.abs(c[0] - b.base[0]) > 0.12) return c;
      const sheen = step(0.95, 0.6, p[1]) * step(0.34, 0.1, p[0]);
      return blend(blend(c, tone(teal), 0.55 * sheen + 0.3 * step(0.2, 1, n[1])), tone(baby ? pale : deep), 0.6 * step(-0.1, -0.8, n[1]));
    };
    b.cell = 0.025; b.skinReach = 0.055;
    return b.ball(...b.H([0.03, 0.01, 0]), 0.16, 0.0105).ball(0.36, 1.05, 0, 0.26, 0.0145).below(0.44, -0.25, 0.25, 0.2, 0.0118).done(blue);
  },
  lobomarino(b, { baby }) {
    const base = baby ? "#4b3830" : "#7c5638", dark = baby ? "#2c2120" : "#4f3524", pale = "#c79a6b", ink = "#1c1414";
    b.spine([[-0.62, 0.3, 0.06, 0.13], [-0.4, 0.42, 0.03, 0.215], [-0.12, 0.56, 0.05, 0.265], [0.14, 0.72, 0.16, 0.265], [0.32, 0.82, 0.32, 0.215]], { k: 0.12 });
    b.collar([[0.26, 0.66, 0.235, 0.215], [0.38, 0.86, 0.19, 0.18], [0.46, 1.02, 0.155, 0.148]], { k: 0.1, fine: 2 });
    b.skull(0.52, 1.13, 1.14, 0.02);
    b.lump([0.0, 0.0, 0], [0.125, 0.11, 0.108]).lump([-0.05, 0.02, 0], [0.09, 0.1, 0.095]);
    b.snout([[0.07, -0.01, 0, 0.082, 0.078], [0.15, -0.022, 0, 0.062, 0.064], [0.185, -0.022, 0, 0.052, 0.056]], { k: 0.045 });
    b.lump([0.17, -0.036, 0.028], [0.044, 0.036, 0.036], { color: pale, k: 0.022 }).lump([0.13, -0.066, 0], [0.066, 0.026, 0.042], { k: 0.02 });
    b.lump([0.222, 0.0, 0], [0.022, 0.024, 0.032], { color: ink, k: 0.01, fur: 0, gloss: 0.6 });
    b.groove([[0.226, -0.032, 0], [0.216, -0.058, 0], [0.16, -0.066, 0.045], [0.09, -0.05, 0.075]], 0.0048, "#2a1a16");
    b.eyes([0.083, 0.035, 0.077], 0.0265, { iris: "#2b1712", look: [0.7, 0, 1], lid: dark, ring: "#0c0809" });
    b.ear({ at: [-0.05, 0.02, 0.1], up: [-0.8, -0.35, 0.5], face: [0.4, 0, 1], len: 0.05, wide: 0.016, cup: 0.4, inner: dark, outer: dark });
    b.later(() => {
      for (let i = 0; i < 9; i++) {
        const p = b.settle(...b.H([0.165 + (i % 3) * 0.013, -0.024 - Math.floor(i / 3) * 0.013, 0.058]));
        const s = 0.085 + (i % 3) * 0.02;
        b.cane("head", [[...p, 0.0024], [p[0] + s * 0.32, p[1] - s * 0.22, p[2] + s * 0.75, 0.0018], [p[0] + s * 0.36, p[1] - s * 0.62, p[2] + s * 1.02, 0.0007]], "#f3e8d2", { sides: 4, steps: 2 });
      }
    });
    b.bone("hipF", "body", 0.2, 0.36, 0.22, true);
    b.legs.push({ front: true, n: "F", seal: true, top: 0.36 });
    b.tube("hipF", [[0.2, 0.4, 0.17, 0.12, 0.09], [0.2, 0.2, 0.3, 0.095, 0.05]], { k: 0.09, color: dark });
    b.tube("hipF", [[0.2, 0.2, 0.3, 0.1, 0.05], [0.16, 0.05, 0.38, 0.11, 0.032]], { k: 0.05, color: dark });
    b.tube("hipF", [[0.18, 0.05, 0.37, 0.05, 0.1], [0.08, 0.034, 0.54, 0.028, 0.115], [-0.02, 0.028, 0.66, 0.02, 0.07]], { k: 0.05, color: dark });
    b.bone("tail0", "body", -0.55, 0.17).bone("tail1", "tail0", -0.78, 0.11);
    b.tailBones = 2;
    b.tube("tail0", [[-0.58, 0.18, 0, 0.125, 0.13], [-0.78, 0.11, 0, 0.075, 0.09]], { k: 0.08 });
    b.tube("tail1", [[-0.78, 0.09, 0.05, 0.055, 0.06], [-0.93, 0.045, 0.13, 0.03, 0.075], [-1.08, 0.03, 0.2, 0.018, 0.05]], { k: 0.05, color: dark });
    b.paint = (p, n, c, i) => {
      if (i.gloss > 0.1) return c;
      const chest = step(0.15, 0.75, n[0]) * step(0.25, 0.4, p[1]) * step(1.06, 0.92, p[1]);
      return blend(blend(c, tone(dark), 0.55 * step(0.25, 1, n[1])), tone(pale), Math.max(0.65 * chest, 0.45 * step(-0.1, -0.7, n[1]) * step(-0.5, -0.3, p[0])));
    };
    b.maskOf = () => 0.35;
    b.cell = 0.033; b.ao = 0.09; b.skinReach = 0.11;
    return b.ball(...b.H([0.08, 0, 0]), 0.23, 0.014).below(0.14, -0.2, 0.42, 0.74, 0.021).ball(-0.95, 0.06, 0.1, 0.2, 0.02).done(base);
  },
};
