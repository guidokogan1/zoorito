import { tone, blend, step } from "./anatomy.js";

function teeth(b, rows, color = "#fbf4df") {
  b.later(() => {
    for (const [bone, x, y, z, h, r] of rows) b.cane(bone, [[x, y, z, r], [x, y + h * 0.55, z + 0.002, r * 0.72], [x - 0.002, y + h, z + 0.001, r * 0.12]], color, { sides: 5, steps: 2, gloss: 0.6 });
  });
}
function reptileTail(b, pts, bones, o = {}) {
  let up = "body";
  for (let i = 0; i < bones; i++) {
    const [x, y] = pts[i];
    b.bone("tail" + i, up, x, y);
    up = "tail" + i;
    b.tube(up, [pts[i], pts[i + 1]], { k: 0.06, ...o });
  }
  b.tailBones = bones;
}
function feathers(b, bone, list, color) {
  b.later(() => {
    for (const [x, y, z, lean, l, w, c, o] of list) {
      const p = b.settle(x, y, z);
      b.lock(bone, p, b.slope(...p), lean, l, w, c || color, { both: z > 0.004, thick: 0.22, lift: 0.1, sink: 0.05, curl: 0.05, ...o });
    }
  });
}

export const FAUNA4 = {
  cocodrilo(b, { baby }) {
    const base = "#6f7a45", dark = "#3c4527", belly = "#e4d9a4", mouth = "#d98f80";
    b.spine([[-0.62, 0.35, 0.09, 0.15], [-0.42, 0.42, 0.06, 0.235], [-0.12, 0.45, 0.045, 0.285], [0.18, 0.43, 0.05, 0.27], [0.4, 0.4, 0.075, 0.205], [0.56, 0.37, 0.11, 0.17]], { k: 0.07 });
    b.splay(true, { x: 0.34, y: 0.21, z: 0.21, out: 0.2, th: 0.07, reach: 0.1 }).splay(false, { x: -0.44, y: 0.22, z: 0.2, out: 0.24, th: 0.085, reach: 0.1, foot: 1.15 });
    b.neckPath = [[0.5, 0.24, 0.13, 0.17], [0.66, 0.25, 0.115, 0.165]];
    b.bone("neck", "body", 0.5, 0.24).bone("nape", "neck", 0.58, 0.24);
    b.tube("nape", [[0.54, 0.235, 0, 0.13, 0.18], [0.68, 0.245, 0, 0.115, 0.185]], { k: 0.05 });
    b.skull(0.66, 0.25, 1, 0);
    b.lump([0.08, 0.005, 0], [0.15, 0.085, 0.185], { k: 0.05 });
    b.snout([[0.12, -0.002, 0, 0.066, 0.145], [0.26, -0.018, 0, 0.05, 0.1], [0.38, -0.024, 0, 0.045, 0.088], [0.5, -0.02, 0, 0.05, 0.1], [0.56, -0.02, 0, 0.045, 0.08]], { k: 0.035 });
    b.lump([0.3, -0.022, 0.075], [0.07, 0.04, 0.035], { k: 0.03 }).lump([0.55, 0.028, 0.0], [0.055, 0.035, 0.062], { k: 0.03 });
    b.lump([0.1, 0.085, 0.092], [0.066, 0.05, 0.048], { k: 0.028 });
    b.lump([0.2, 0.045, 0.04], [0.09, 0.02, 0.016], { k: 0.02 });
    const jaw = b.H([0.06, -0.085, 0]);
    b.bone("jaw", "head", jaw[0], jaw[1]);
    b.snout([[0.02, -0.085, 0, 0.05, 0.16], [0.18, -0.112, 0, 0.034, 0.125], [0.36, -0.115, 0, 0.026, 0.082], [0.52, -0.105, 0, 0.026, 0.08]], { bone: "jaw", k: 0.006, color: belly });
    b.lump([0.0, -0.08, 0], [0.1, 0.06, 0.15], { color: belly, k: 0.04, bone: "neck" });
    b.lump([0.2, -0.066, 0], [0.3, 0.014, 0.075], { bone: "head", color: mouth, k: 0.004, fur: 0, gloss: 0.4 });
    b.later(() => {
      const wide = (x) => (x < 0.38 ? 0.145 - ((x - 0.12) / 0.26) * 0.057 : 0.088 + Math.sin(((x - 0.38) / 0.18) * 2.6) * 0.012 - Math.max(0, x - 0.5) * 0.7);
      for (let i = 0; i < 9; i++) {
        const x = 0.14 + i * 0.05 + (i % 3) * 0.004, big = i === 3 || i === 7 ? 1.5 : 0.85 + (i % 2) * 0.3;
        const p = b.H([x, -0.052, wide(x) * 0.9]);
        b.cane("head", [[...p, 0.0105 * big ** 0.5], [p[0], p[1] - 0.022 * big, p[2] + 0.003, 0.0075 * big ** 0.5], [p[0], p[1] - 0.042 * big, p[2] + 0.002, 0.001]], "#fdf6e0", { sides: 5, steps: 2, gloss: 0.6 });
        if (i % 2 === 0 || i > 6) {
          const q = b.H([x + 0.026, -0.098, wide(x + 0.026) * 0.86]);
          b.cane("jaw", [[...q, 0.0095], [q[0], q[1] + 0.022, q[2] + 0.004, 0.0065], [q[0], q[1] + 0.042, q[2] + 0.004, 0.001]], "#fdf6e0", { sides: 5, steps: 2, gloss: 0.6 });
        }
      }
    });
    b.nostrils([0.578, 0.06, 0.03], 0.013, "#15180d");
    b.eyes([0.115, 0.108, 0.122], 0.0275, { iris: "#e3b52c", slit: 0.3, look: [0.6, 0.1, 1], lid: "#4e5930", ring: "#1d2012", droop: 0.34, cruel: 0.3 });
    reptileTail(b, [[-0.56, 0.22, 0, 0.14, 0.165], [-0.76, 0.205, 0, 0.125, 0.125], [-0.97, 0.18, 0, 0.11, 0.09], [-1.18, 0.15, 0, 0.1, 0.06], [-1.38, 0.12, 0, 0.085, 0.038], [-1.56, 0.09, 0, 0.06, 0.022], [-1.7, 0.065, 0, 0.03, 0.012]], 6);
    const boneAt = (x) => (x > -0.6 ? "body" : "tail" + Math.min(5, Math.floor((-0.56 - x) / 0.2)));
    for (let i = 0; i < 11; i++) {
      const x = 0.42 - i * 0.094, full = Math.sin(((i + 1.2) / 12.4) * Math.PI);
      for (const [z, h] of [[0.045, 0.036], [0.118, 0.034], [0.19, 0.024]]) if (z < 0.1 + full * 0.14) b.spike("body", x + (z > 0.1 ? 0.03 : 0), z, [0.042, 0.022, h * (0.7 + 0.5 * full)], dark, { from: 0.7 });
    }
    for (const [x, z] of [[0.52, 0.05], [0.53, 0.115], [0.6, 0.035]]) b.spike("nape", x, z, [0.03, 0.022, 0.026], dark, { from: 0.7 });
    for (let i = 0; i < 12; i++) {
      const x = -0.62 - i * 0.09;
      if (i < 6) b.spike(boneAt(x), x, 0.045 - i * 0.005, [0.044, 0.014, 0.05], dark, { from: 0.6, sweep: 0.55 });
      else b.spike(boneAt(x), x, 0, [0.044, 0.009, 0.058 - (i - 6) * 0.005], dark, { from: 0.6, sweep: 0.55, both: false });
    }
    b.relief = (x, y, z) => (x < 0.62 && y > 0.12 ? 0.004 * Math.sin(x * 66) * Math.sin(z * 62 + 1.5) : 0);
    b.paint = (p, n, c, i) => {
      if (i.gloss > 0.2) return c;
      const low = step(0.05, -0.55, n[1]) * step(0.24, 0.17, p[1]);
      const band = step(0.25, 0.75, Math.sin(p[0] * 15 + Math.sin(Math.abs(p[2]) * 14) * 0.9)) * step(0.62, 0.45, p[0]);
      const blot = step(0.5, 0.9, Math.sin(p[0] * 23 + 2) * Math.sin(Math.abs(p[2]) * 30 + p[1] * 11));
      let o = blend(c, tone(dark), 0.62 * band * (1 - low) + 0.22 * blot * (1 - low));
      o = blend(o, tone("#97a05c"), 0.4 * step(0.4, 1, n[1]) * (1 - band));
      return blend(o, tone(belly), low);
    };
    b.cell = 0.032; b.ao = 0.07; b.skinReach = 0.08;
    return b.ball(...b.H([0.16, 0.0, 0]), 0.27, 0.018).ball(...b.H([0.46, -0.03, 0]), 0.2, 0.018).ball(0.36, 0.04, 0.42, 0.17, 0.017).ball(-0.36, 0.04, 0.45, 0.19, 0.018).done(base);
  },
  komodo(b) {
    const base = "#6f6656", dark = "#433d35", light = "#b5a37e";
    b.spine([[-0.6, 0.45, 0.22, 0.11], [-0.42, 0.52, 0.16, 0.175], [-0.12, 0.54, 0.13, 0.215], [0.18, 0.53, 0.14, 0.205], [0.38, 0.53, 0.19, 0.155], [0.5, 0.52, 0.27, 0.115]], { k: 0.07 });
    b.splay(true, { x: 0.32, y: 0.31, z: 0.15, out: 0.2, th: 0.068, reach: 0.1, knee: 0.5 }).splay(false, { x: -0.44, y: 0.33, z: 0.15, out: 0.22, th: 0.082, reach: 0.1, foot: 1.12, knee: 0.4 });
    b.collar([[0.46, 0.4, 0.13, 0.115], [0.62, 0.47, 0.1, 0.092], [0.77, 0.56, 0.088, 0.082]], { split: 0.5 });
    b.skull(0.8, 0.59, 1.05, -0.14);
    b.lump([0.03, 0.01, 0], [0.105, 0.07, 0.085]).snout([[0.06, 0, 0, 0.06, 0.074], [0.18, -0.012, 0, 0.044, 0.056], [0.29, -0.016, 0, 0.038, 0.046]], { k: 0.035 });
    b.lump([0.085, 0.045, 0.055], [0.05, 0.02, 0.022], { k: 0.022 }).lump([0.29, 0.008, 0], [0.036, 0.028, 0.038], { k: 0.02 });
    const jaw = b.H([0.02, -0.05, 0]);
    b.bone("jaw", "head", jaw[0], jaw[1]);
    b.snout([[0.0, -0.045, 0, 0.042, 0.074], [0.15, -0.062, 0, 0.026, 0.056], [0.29, -0.058, 0, 0.02, 0.04]], { bone: "jaw", k: 0.008, color: light });
    b.groove([[0.33, -0.036, 0], [0.31, -0.042, 0.028], [0.18, -0.046, 0.052], [0.06, -0.038, 0.076]], 0.006, "#241d18");
    b.nostrils([0.305, 0.014, 0.034], 0.011, "#17120e", { long: 1.3 });
    b.eyes([0.1, 0.022, 0.07], 0.021, { iris: "#c98a2b", lid: "#544c40", ring: "#17130f" });
    b.later(() => {
      const at = (x, y, z, r) => [...b.H([x, y, z]), r];
      b.bone("tongue", "jaw", ...b.H([0.3, -0.04, 0]));
      b.cane("tongue", [at(0.28, -0.04, 0, 0.009), at(0.36, -0.045, 0, 0.0075), at(0.42, -0.055, 0.003, 0.006), at(0.48, -0.05, 0.03, 0.002)], "#e0506a", { sides: 5, gloss: 0.5 });
    });
    reptileTail(b, [[-0.56, 0.33, 0, 0.12, 0.115], [-0.78, 0.29, 0, 0.1, 0.09], [-1.02, 0.23, 0, 0.082, 0.066], [-1.26, 0.16, 0, 0.065, 0.048], [-1.48, 0.1, 0, 0.048, 0.034], [-1.68, 0.06, 0, 0.033, 0.023], [-1.86, 0.04, 0, 0.014, 0.012]], 6);
    b.relief = (x, y, z) => {
      const throat = step(0.42, 0.5, x) * step(0.78, 0.7, x) * step(0.52, 0.44, y - (x - 0.5) * 0.5);
      const loose = step(0.0, 0.2, Math.abs(z)) * step(0.3, 0.2, Math.abs(x)) * 0.4;
      return 0.009 * Math.sin(x * 62 + y * 18) * throat + 0.006 * Math.sin(y * 48 + x * 6) * loose;
    };
    b.paint = (p, n, c, i) => {
      if (i.gloss > 0.2) return c;
      const mottled = step(0.1, 0.8, Math.sin(p[0] * 19 + Math.sin(p[2] * 22)) * Math.sin(p[1] * 24 + p[2] * 13 + 1));
      return blend(blend(blend(c, tone(dark), 0.5 * mottled), tone("#8d8064"), 0.45 * step(0.35, 1, n[1])), tone(light), 0.8 * step(-0.05, -0.75, n[1]));
    };
    b.cell = 0.032; b.ao = 0.07;
    return b.ball(...b.H([0.14, 0, 0]), 0.25, 0.0165).ball(0.35, 0.04, 0.35, 0.17, 0.017).ball(-0.4, 0.04, 0.37, 0.19, 0.018).done(base);
  },
  tortuga(b, { baby }) {
    const shell = "#7a5a34", dark = "#3d2c1c", light = "#c79a55", skin = "#8b8460";
    const plates = [];
    for (const [x, w] of [[0.36, 1], [0.17, 1.05], [-0.04, 1.1], [-0.25, 1.05], [-0.43, 0.9]]) plates.push([x, 0, w]);
    for (const x of [0.28, 0.07, -0.15, -0.36]) plates.push([x, 0.3, 1]);
    const rim = [];
    for (let i = 0; i <= 9; i++) {
      const a = (i / 9) * Math.PI;
      rim.push([Math.cos(a) * 0.57 - 0.02, Math.sin(a) * 0.5]);
    }
    const cx = -0.02, floor = 0.33;
    b.blob("body", [cx, floor, 0], [0.55, 0.44, 0.44], { k: 0.03, color: shell });
    b.blob("body", [cx, floor + 0.015, 0], [0.6, 0.085, 0.495], { k: 0.07, color: shell });
    b.blob("body", [cx, 0.25, 0], [0.52, 0.1, 0.4], { k: 0.03, color: "#d5b576" });
    b.sections = [[-0.6, 0.29, 0.2, 0.3], [0.6, 0.29, 0.2, 0.3]];
    const leg = { z: 0.27, top: 0.31, th: 0.105, kind: "column", hoof: "#3b3224", color: skin };
    b.limb(true, { x: 0.36, ...leg }).limb(false, { x: -0.38, ...leg });
    b.collar([[0.46, 0.32, 0.11, 0.115], [0.62, 0.42, 0.086, 0.086], [0.72, 0.55, 0.078, 0.078]], { color: skin, k: 0.04 });
    b.skull(0.75, 0.6, 1.02, -0.05);
    b.lump([0.03, 0.01, 0], [0.105, 0.085, 0.088], { color: skin }).lump([0.115, -0.012, 0], [0.07, 0.056, 0.064], { color: skin, k: 0.03 }).lump([0.16, -0.022, 0], [0.034, 0.04, 0.045], { color: "#5d5538", k: 0.02, gloss: 0.3 }).lump([0.09, -0.056, 0], [0.085, 0.026, 0.062], { color: "#a39a72", k: 0.014 });
    b.groove([[0.196, -0.05, 0], [0.18, -0.045, 0.028], [0.11, -0.036, 0.062], [0.05, -0.026, 0.08]], 0.0062, "#2e281a");
    b.nostrils([0.187, 0.003, 0.014], 0.0075, "#1d190f");
    b.eyes([0.085, 0.026, 0.066], 0.0245, { iris: "#4b3014", lid: "#77704e" });
    b.tailRope([-0.56, 0.28], 0.13, 0.05, { n: 1, end: 0.3, color: skin });
    const plate = (x, y, z) => {
      const w = Math.abs(z), high = step(0.4, 0.47, y), P = high > 0.5 ? plates : null;
      let a = 9, c = 9;
      const side = w + (y < 0.62 ? (0.62 - y) * 0.45 : 0);
      if (P) for (const [px, pz, s] of P) {
        const d = Math.hypot(x - px, (side - pz) * (pz ? 0.72 : 0.95)) / s;
        if (d < a) (c = a), (a = d);
        else if (d < c) c = d;
      }
      else {
        const t = Math.atan2(w / 0.5, (x - cx) / 0.6) * 4.4, f = Math.abs(t - Math.floor(t) - 0.5);
        a = f * 0.13; c = 0.13 - a;
      }
      return [a, c - a, high];
    };
    const near = (p, m) => m.reduce((d, k) => Math.min(d, b.mass(k, p[0], p[1], Math.abs(p[2]))), 9);
    const shelled = (p) => {
      const hard = b.masses.slice(0, 3), soft = b.masses.slice(3);
      return near(p, hard) < near(p, soft) && p[1] > 0.27;
    };
    b.relief = (x, y, z) => {
      if (y < 0.29 || Math.hypot((x - cx) / 0.66, z / 0.55) > 1) return 0;
      if (x > 0.55 && Math.abs(z) < 0.13) return 0;
      const [a, gap] = plate(x, y, z);
      return (0.016 - 0.03 * step(0, 0.07, gap) - 0.016 * step(0.12, 0, a) + 0.0025 * Math.sin(a * 150)) * (0.35 + 0.65 * step(0.4, 0.5, y));
    };
    b.paint = (p, n, c, i) => {
      const onShell = shelled(p);
      if (!onShell) return blend(c, tone("#b8b084"), 0.35 * step(0.3, 1, n[1]) * (i.gloss < 0.1 ? 1 : 0));
      const [a, gap, high] = plate(...p);
      let o = blend(tone(shell), tone(light), step(0.13, 0.02, a) * 0.85 * (high ? 1 : 0.55));
      o = blend(o, tone(dark), 0.3 * step(0.2, 0.9, Math.sin(a * 150)));
      return blend(o, tone(dark), step(0.06, 0.005, gap) * 0.9);
    };
    b.cell = 0.03; b.ao = 0.08;
    b.maskOf = (p) => (shelled(p) ? 0 : 1);
    return b.ball(...b.H([0.06, 0, 0]), 0.21, 0.0155).below(0.26, -0.7, 0.7, 0.55, 0.026).done(skin);
  },
  avestruz(b, { baby }) {
    const black = "#29262b", white = "#f7f1e4", skin = "#d9a491", down = "#cdb6a0";
    b.spine([[-0.42, 1.12, 0.94, 0.12], [-0.3, 1.22, 0.8, 0.22], [-0.05, 1.25, 0.74, 0.265], [0.18, 1.2, 0.78, 0.24], [0.34, 1.1, 0.86, 0.15]], { k: 0.09 });
    b.stilt({ x: 0.0, z: 0.135, top: 0.86, th: 0.042, color: skin, thigh: 0.125, thighColor: "#c98f7e", foot: "ostrich", bend: 0.15, size: 1.15 });
    b.collar([[0.28, 0.99, 0.13, 0.11], [0.42, 1.12, 0.062, 0.058], [0.46, 1.36, 0.047, 0.045], [0.45, 1.62, 0.043, 0.042], [0.47, 1.8, 0.044, 0.042]], { split: 0.5, color: down, k: 0.05, fine: 3 });
    b.skull(0.485, 1.85, 0.92, -0.08);
    b.lump([0.02, 0.012, 0], [0.078, 0.062, 0.06], { color: down }).snout([[0.05, 0, 0, 0.042, 0.048], [0.13, -0.012, 0, 0.024, 0.042], [0.205, -0.018, 0, 0.012, 0.028]], { color: "#c9886a", k: 0.02, fur: 0, gloss: 0.25 });
    b.groove([[0.215, -0.024, 0], [0.19, -0.024, 0.028], [0.1, -0.014, 0.046]], 0.004, "#5a3527");
    b.nostrils([0.13, 0.009, 0.018], 0.007, "#452a20");
    b.eyes([0.055, 0.022, 0.05], 0.0285, { iris: "#4a2a14", look: [0.5, 0, 1], lid: "#b89c88" });
    b.later(() => {
      for (const [x, z] of [[-0.02, 0], [0.005, 0.02], [-0.035, 0.018], [0.02, 0]]) {
        const p = b.settle(...b.H([x, 0.075, z]));
        b.lock("head", p, b.slope(...p), [-0.6, 1, z * 10], 0.06, 0.009, "#8a7564", { both: z > 0, lift: 0.05 });
      }
    });
    b.bone("wing", "body", 0.16, 1.12, 0.2, true);
    b.blob("wing", [-0.06, 1.02, 0.235], [0.27, 0.15, 0.06], { k: 0.04, color: black, roll: 0.15 });
    const list = [], rump = [];
    for (let i = 0; i < 8; i++) list.push([-0.02 - i * 0.036, 0.97 - (i % 2) * 0.045 + i * 0.008, 0.28, [-0.85, -0.42 + i * 0.03, 0.25], 0.22, 0.05, i > 1 ? white : "#d8d2c8"]);
    for (let i = 0; i < 6; i++) list.push([0.1 - i * 0.055, 1.08 - (i % 2) * 0.03, 0.27, [-0.9, -0.35, 0.15], 0.17, 0.05, black]);
    for (let i = 0; i < 9; i++) rump.push([-0.4 + (i % 3) * 0.045, 1.1 - (i % 3) * 0.05, [0, 0.05, 0.1][Math.floor(i / 3)], [-0.8, 0.5 - (i % 3) * 0.45, (i > 2 ? 0.25 : 0) + (i > 5 ? 0.2 : 0)], 0.26, 0.055, i % 3 === 2 ? "#e2d8c8" : white, { curl: -0.25, lift: 0.22 }]);
    feathers(b, "wing", list, white);
    feathers(b, "body", rump, white);
    b.relief = (x, y, z) => (x < 0.3 && y > 0.8 ? -0.012 * Math.max(0, Math.sin(x * 44 + 1.4 * Math.sin(y * 30))) * Math.max(0, Math.sin(y * 46 + z * 12)) : 0);
    b.maskOf = (p) => (p[0] < 0.3 && p[1] > 0.78 ? 1 : 0.2);
    b.paint = (p, n, c) => (p[1] < 0.9 && p[1] > 0.5 ? c : c);
    b.cell = 0.03;
    return b.ball(...b.H([0.08, 0, 0]), 0.2, 0.0135).ball(0.42, 1.45, 0, 0.3, 0.0165).below(0.72, -0.35, 0.35, 0.28, 0.0165).done(black);
  },
  flamenco(b) {
    const pink = "#f58a96", deep = "#e2556a", pale = "#fbc0c0", leg = "#ef8f92";
    b.spine([[-0.4, 0.96, 0.88, 0.05], [-0.28, 1.04, 0.8, 0.12], [-0.06, 1.09, 0.76, 0.165], [0.13, 1.07, 0.79, 0.15], [0.24, 1.0, 0.86, 0.09]], { k: 0.07 });
    b.stilt({ x: 0.0, z: 0.062, top: 0.8, th: 0.019, color: leg, thigh: 0.052, thighColor: pale, foot: "web", bend: 0.08, size: 1.0 });
    b.collar([[0.19, 0.96, 0.085, 0.07], [0.33, 0.99, 0.052, 0.047], [0.42, 1.13, 0.04, 0.037], [0.38, 1.3, 0.036, 0.034], [0.3, 1.45, 0.035, 0.033], [0.32, 1.6, 0.036, 0.034], [0.4, 1.665, 0.038, 0.036]], { split: 0.5, k: 0.035, fine: 4 });
    b.skull(0.43, 1.67, 0.95, -0.28);
    b.lump([0.01, 0.006, 0], [0.066, 0.055, 0.048]);
    b.snout([[0.045, -0.004, 0, 0.04, 0.034], [0.105, -0.018, 0, 0.035, 0.028]], { color: "#fbe6d6", k: 0.015, fur: 0, gloss: 0.35 });
    b.snout([[0.105, -0.018, 0, 0.035, 0.028], [0.145, -0.05, 0, 0.032, 0.026], [0.15, -0.105, 0, 0.014, 0.014]], { color: "#29191d", k: 0.012, fur: 0, gloss: 0.45 });
    b.groove([[0.13, -0.088, 0.008], [0.115, -0.05, 0.026], [0.075, -0.024, 0.033]], 0.0035, "#7b3d3f");
    b.eyes([0.045, 0.014, 0.04], 0.0175, { iris: "#f2c33c", look: [0.5, 0, 1], lid: "#e88a90", ring: "#3b1a20" });
    b.bone("wing", "body", 0.13, 1.02, 0.12, true);
    b.blob("wing", [-0.07, 0.96, 0.145], [0.24, 0.095, 0.045], { k: 0.03, color: deep, roll: 0.12 });
    const list = [];
    for (let i = 0; i < 6; i++) list.push([-0.1 - i * 0.03, 0.915 + i * 0.006, 0.17, [-1, -0.1, 0.05], 0.2, 0.034, "#2a1a20"]);
    for (let i = 0; i < 7; i++) list.push([0.06 - i * 0.045, 0.95 - (i % 2) * 0.022, 0.185, [-1, -0.16, 0.05], 0.17, 0.042, i % 2 ? deep : pink]);
    for (let i = 0; i < 6; i++) list.push([0.08 - i * 0.045, 1.0, 0.175, [-1, -0.1, 0.05], 0.14, 0.04, i % 2 ? pink : pale]);
    feathers(b, "wing", list, pink);
    feathers(b, "body", [[-0.36, 0.95, 0, [-1, -0.15, 0], 0.16, 0.04, pink], [-0.34, 0.94, 0.04, [-1, -0.2, 0.15], 0.15, 0.036, deep], [-0.33, 0.98, 0.03, [-1, 0, 0.1], 0.14, 0.036, pale]], pink);
    b.maskOf = (p) => (p[1] > 0.76 && p[0] < 0.26 ? 1 : 0.15);
    b.paint = (p, n, c, i) => (i.gloss > 0.1 ? c : blend(blend(c, tone(pale), 0.55 * step(0, -0.8, n[1])), tone(deep), 0.3 * step(0.3, 1, n[1])));
    b.cell = 0.026; b.skinReach = 0.055;
    return b.ball(...b.H([0.06, -0.02, 0]), 0.17, 0.012).ball(0.36, 1.32, 0, 0.42, 0.0145).below(0.74, -0.25, 0.25, 0.2, 0.0115).done(pink);
  },
  pinguino(b, { baby }) {
    const ink = baby ? "#77706e" : "#22252e", white = "#fbf6ea", beak = "#2b2a30", pink = "#d98d86", foot = "#4a4244";
    b.tube("body", [[-0.03, 0.2, 0, 0.215, 0.2], [0.0, 0.42, 0, 0.24, 0.225], [0.02, 0.64, 0, 0.195, 0.185], [0.02, 0.8, 0, 0.135, 0.135]], { k: 0.08 });
    b.blob("body", [0.06, 0.34, 0], [0.2, 0.23, 0.195], { k: 0.08 });
    b.sections = [[-0.24, 0.5, 0.2, 0.2], [0.24, 0.5, 0.2, 0.2]];
    b.bone("hipB", "body", 0.03, 0.14, 0.105, true).bone("kneeB", "hipB", 0.03, 0.08, 0.105, true).bone("footB", "kneeB", 0.03, 0.03, 0.105, true);
    b.legs.push({ front: false, bird: true, waddle: true, top: 0.14, n: "B" });
    b.tube("hipB", [[0.0, 0.17, 0.1, 0.095, 0.085], [0.03, 0.08, 0.105, 0.05, 0.05]], { k: 0.05 });
    b.tube("footB", [[0.02, 0.05, 0.105, 0.045, 0.05], [0.12, 0.03, 0.115, 0.028, 0.06]], { k: 0.03, color: foot });
    for (const s of [-1, 0, 1]) b.tube("footB", [[0.08, 0.03, 0.11, 0.026, 0.026], [0.2 - Math.abs(s) * 0.015, 0.02, 0.115 + s * 0.052, 0.018, 0.02]], { k: 0.02, color: foot });
    b.after.push(() => { for (const s of [-1, 0, 1]) b.orb("footB", [0.215 - Math.abs(s) * 0.015, 0.022, 0.115 + s * 0.054], [0.018, 0.011, 0.01], "#17151a", { rows: 4, sides: 6, gloss: 0.5 }); });
    b.bone("neck", "body", 0.02, 0.72).bone("nape", "neck", 0.02, 0.8);
    b.neckPath = [[0.02, 0.72, 0.15, 0.15], [0.025, 0.9, 0.12, 0.12]];
    b.tube("nape", [[0.02, 0.76, 0, 0.142, 0.14], [0.03, 0.88, 0, 0.125, 0.125]], { k: 0.07 });
    b.skull(0.035, 0.93, 1.05, 0);
    b.lump([0.01, 0.02, 0], [0.13, 0.115, 0.118]).lump([0.06, -0.012, 0.045], [0.07, 0.07, 0.06], { k: 0.05 });
    b.snout([[0.11, 0.0, 0, 0.034, 0.03], [0.175, -0.002, 0, 0.026, 0.02], [0.232, -0.012, 0, 0.012, 0.01]], { color: beak, k: 0.012, fur: 0, gloss: 0.45 });
    b.snout([[0.11, -0.03, 0, 0.018, 0.024], [0.19, -0.03, 0, 0.01, 0.012]], { color: beak, k: 0.008, fur: 0, gloss: 0.4 });
    b.lump([0.115, 0.024, 0], [0.03, 0.016, 0.022], { color: pink, k: 0.01, fur: 0 });
    b.eyes([0.092, 0.036, 0.075], 0.0255, { iris: "#6b3520", look: [1, 0, 0.75], lid: baby ? "#8b8480" : "#33323b", ring: "#141318" });
    b.bone("wing", "body", 0.0, 0.66, 0.165, true);
    b.later(() => {
      const wide = (u) => 0.082 * Math.sin(Math.PI * Math.min(1, 0.16 + 0.84 * u) ** 0.8) ** 0.6 + 0.004;
      b.surface("wing", 12, 12, (u, v) => {
        const a = v * Math.PI * 2, r = wide(u);
        return [0.005 - 0.11 * u * u + Math.cos(a) * r, 0.7 - 0.46 * u, 0.172 + 0.125 * Math.sin(Math.min(1, u * 1.25) * 1.571) + Math.sin(a) * r * 0.2];
      }, (u, v) => (Math.sin(v * Math.PI * 2) < -0.35 ? blend(tone(ink), tone("#cfc4bb"), 0.7) : tone(ink)), { both: true, fur: 0.4, gloss: 0.12 });
    });
    b.bone("tail0", "body", -0.2, 0.17);
    b.tailBones = 1;
    b.tube("tail0", [[-0.17, 0.18, 0, 0.07, 0.09], [-0.3, 0.06, 0, 0.02, 0.05]], { k: 0.06 });
    b.paint = (p, n, c, i) => {
      if (i.gloss > 0.1 || i.fur < 0.5) return c;
      const [x, y] = p, z = Math.abs(p[2]);
      if (Math.abs(c[0] - tone(foot)[0]) < 0.02 && y < 0.1) return c;
      const head = y > 0.8, X = x - 0.02;
      if (!head) {
        const a = Math.atan2(z, X), front = step(1.42, 1.3, a + 0.25 * step(0.68, 0.8, y));
        let o = blend(c, tone(white), front);
        if (!baby) {
          const arch = Math.abs(Math.hypot(z / 0.175, (y - 0.4) / 0.33) - 1), inFront = step(1.5, 1.35, a);
          o = blend(o, tone(ink), step(0.15, 0.1, arch) * inFront * step(0.12, 0.2, y));
          o = blend(o, tone(ink), step(0.72, 0.745, y + 0.02 * Math.cos(z * 20)) * step(0.825, 0.8, y));
        }
        return o;
      }
      if (baby) return blend(c, tone("#d8cfc6"), step(0.09, 0.13, x) * 0.6);
      const u = x - b.hx, v = y - b.hy, ring = Math.hypot((u - 0.1) / 0.13, (v - 0.0) / 0.12);
      const strap = step(0.24, 0.16, Math.abs(ring - 1)) * step(0.03, 0.055, z);
      return blend(blend(c, tone(white), strap), tone(white), step(0.835, 0.82, y) * step(0.05, 0.1, u));
    };
    b.cell = 0.022; b.ao = 0.06; b.skinReach = 0.05; b.crispAt = () => 0.005;
    b.maskOf = (p) => (p[0] > 0.0 ? 0.25 : 0.7);
    return b.ball(b.hx + 0.06, b.hy, 0, 0.2, 0.0125).ball(0.1, 0.4, 0, 0.27, 0.0145).below(0.1, -0.3, 0.3, 0.25, 0.0145).done(ink);
  },
  lemur(b, { baby }) {
    const grey = "#a69c97", white = "#f8f3ea", ink = "#26222a", cinnamon = "#a57c5c";
    b.spine([[-0.3, 0.6, 0.37, 0.115], [-0.18, 0.64, 0.33, 0.15], [0.0, 0.63, 0.35, 0.14], [0.15, 0.64, 0.38, 0.135], [0.25, 0.61, 0.45, 0.095]], { k: 0.06 });
    const L = { kind: "hand", hoof: null, toe: ink };
    b.limb(true, { x: 0.18, z: 0.09, top: 0.42, th: 0.045, ...L, foot: 0.95 }).limb(false, { x: -0.2, z: 0.1, top: 0.46, th: 0.056, ...L, foot: 1.0, bulk: 1.15 });
    b.collar([[0.22, 0.55, 0.095, 0.09], [0.3, 0.65, 0.08, 0.08]], { k: 0.04 });
    b.skull(0.33, 0.71, 1.0, -0.12);
    b.lump([0.0, 0.015, 0], [0.105, 0.098, 0.102], { color: white }).lump([-0.02, 0.055, 0], [0.09, 0.065, 0.085], { color: "#7b726f", k: 0.03 });
    b.lump([0.03, -0.02, 0.065], [0.055, 0.06, 0.045], { color: white, k: 0.03 });
    b.snout([[0.06, -0.012, 0, 0.05, 0.046], [0.115, -0.028, 0, 0.032, 0.029], [0.145, -0.032, 0, 0.026, 0.025]], { color: white, k: 0.03 });
    b.lump([0.152, -0.028, 0], [0.026, 0.024, 0.026], { color: ink, k: 0.01 }).lump([0.168, -0.018, 0], [0.014, 0.014, 0.018], { color: "#0d0b0f", k: 0.006, fur: 0, gloss: 0.6 });
    b.groove([[0.17, -0.042, 0], [0.152, -0.05, 0.016], [0.1, -0.048, 0.034]], 0.004, "#17131a");
    const [ox, oy, oz] = b.H([0.075, 0.022, 0.066]);
    b.eyes([0.078, 0.022, 0.064], 0.0265, { iris: "#f0952a", look: [1, 0, 0.72], lid: ink, ring: "#0e0c10" });
    b.ear({ at: [-0.03, 0.075, 0.075], up: [-0.15, 1, 0.75], face: [0.9, 0, 0.45], len: 0.095, wide: 0.05, point: true, cup: 0.6, inner: "#e9dcd2", outer: white });
    for (let i = 0; i < 5; i++) b.tress("head", b.H([-0.02 + (i % 2) * 0.02, 0.06 - i * 0.022, 0.095]), b.D([-0.4, 0.5 - i * 0.3, 1]), 0.055, 0.014, white, { lift: 0.1 });
    b.tailRope([-0.32, 0.58], 0.98, 0.04, { n: 8, plush: (u) => 0.042 + 0.028 * Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.8)), color: (u) => (Math.floor(u * 12) % 2 ? ink : white), up: (u) => [-0.32 - 0.3 * Math.sin(u * 2.1) + 0.05 * u * u, 0.58 + 0.86 * u ** 1.15 - 0.1 * Math.sin(u * 3.1) - 0.3 * Math.max(0, u - 0.72) ** 1.1] });
    b.tailInk = [ink, white];
    b.paint = (p, n, c, i) => {
      if (i.gloss > 0.1) return c;
      if (p[0] < -0.36 || (p[1] > 0.72 && p[0] < 0)) return c;
      if (p[0] > 0.24 && p[1] > 0.6) {
        const u = p[0] - ox, v = p[1] - oy, w = Math.abs(p[2]) - oz;
        return blend(c, tone(ink), step(1.12, 0.92, Math.hypot((u * 0.6 - w * 0.8) / 0.066, (v + 0.004 + u * 0.25) / 0.062)) * step(-0.05, -0.02, u));
      }
      return blend(blend(c, tone(white), 0.95 * step(0, -0.6, n[1]) * step(0.3, 0.38, p[1])), tone(cinnamon), 0.4 * step(0.3, 1, n[1]) * step(0.42, 0.5, p[1]) * step(0.22, 0.1, p[0]));
    };
    b.bleed = 0.006; b.cell = 0.0235; b.ao = 0.06; b.skinReach = 0.055;
    return b.ball(...b.H([0.05, 0, 0]), 0.2, 0.0112).ball(-0.56, 1.02, 0, 0.42, 0.016).below(0.34, -0.4, 0.4, 0.2, 0.0165).done(grey);
  },
  mapache(b) {
    const grey = "#8d8782", dark = "#2b2628", pale = "#e8e0d2";
    b.spine([[-0.4, 0.55, 0.33, 0.13], [-0.28, 0.66, 0.24, 0.2], [-0.04, 0.68, 0.21, 0.215], [0.16, 0.61, 0.22, 0.185], [0.28, 0.54, 0.29, 0.13]], { k: 0.08 });
    const leg = { z: 0.115, top: 0.32, th: 0.055, kind: "paw", hoof: "#191517", toe: dark, sock: dark, foot: 1.05 };
    b.limb(true, { x: 0.2, ...leg }).limb(false, { x: -0.25, ...leg, bulk: 1.15 });
    b.collar([[0.25, 0.45, 0.13, 0.13], [0.36, 0.52, 0.115, 0.12]], { k: 0.06 });
    b.skull(0.4, 0.56, 1.08, -0.16);
    b.lump([0.0, 0.01, 0], [0.12, 0.1, 0.125]).lump([0.02, -0.025, 0.085], [0.07, 0.06, 0.05], { color: pale, k: 0.035 });
    b.snout([[0.07, -0.015, 0, 0.056, 0.058], [0.15, -0.032, 0, 0.032, 0.032], [0.19, -0.036, 0, 0.026, 0.027]], { color: pale, k: 0.035 });
    b.lump([0.212, -0.024, 0], [0.019, 0.018, 0.022], { color: "#131012", k: 0.008, fur: 0, gloss: 0.7 });
    b.groove([[0.222, -0.042, 0], [0.2, -0.054, 0.018], [0.13, -0.054, 0.04]], 0.0048, "#1b1416");
    b.eyes([0.095, 0.022, 0.066], 0.022, { iris: "#3a2216", look: [1, 0, 0.72], lid: dark, ring: "#0f0c0e" });
    b.ear({ at: [-0.03, 0.08, 0.085], up: [-0.1, 1, 0.6], face: [0.95, 0, 0.4], len: 0.082, wide: 0.05, round: true, cup: 0.55, inner: "#cfc3b6", outer: "#f2ebdf" });
    b.tailRope([-0.42, 0.46], 0.56, 0.06, { n: 7, plush: (u) => 0.055 + 0.04 * Math.sin(Math.PI * Math.min(0.95, 0.12 + u * 0.82)), color: (u) => (Math.floor(u * 10.5) % 2 ? dark : "#b8aea2"), up: (u) => [-0.42 - 0.52 * u, 0.46 - 0.17 * Math.sin(u * 2.7)] });
    b.paint = (p, n, c, i) => {
      if (i.gloss > 0.1 || p[0] < -0.44) return c;
      if (p[0] > 0.34 && p[1] > 0.42) {
        const q = [p[0] - b.hx, p[1] - b.hy], cs = Math.cos(b.pitch), sn = Math.sin(b.pitch);
        const u = (q[0] * cs + q[1] * sn) / b.hs, v = (-q[0] * sn + q[1] * cs) / b.hs, z = Math.abs(p[2]) / b.hs;
        const mask = step(0.042, 0.03, Math.abs(v - 0.016 + z * 0.32 - 0.02)) * step(0.02, 0.04, z) * step(0.02, 0.045, u) * step(0.17, 0.15, u);
        const brow = step(0.03, 0.02, Math.abs(v - 0.075 + z * 0.35)) * step(0.02, 0.05, z) * step(0.04, 0.06, u);
        const nose = step(0.016, 0.008, z) * step(-0.02, 0.0, v) * step(0.06, 0.1, u);
        return blend(blend(c, tone(pale), brow * 0.95), tone(dark), Math.max(mask, nose * 0.8));
      }
      return blend(blend(c, tone("#5f5958"), 0.6 * step(0.35, 1, n[1])), tone("#bdb3a5"), 0.7 * step(-0.1, -0.8, n[1]) * step(0.18, 0.25, p[1]));
    };
    b.relief = (x, y, z) => (x < 0.3 && y > 0.22 ? -0.0022 * (Math.sin(x * 60 + 2 * Math.sin(y * 22)) + Math.sin(z * 50 + y * 24)) : 0);
    b.bleed = 0.007; b.cell = 0.025; b.ao = 0.065;
    return b.ball(...b.H([0.07, 0, 0]), 0.215, 0.0135).ball(-0.72, 0.36, 0, 0.32, 0.0175).below(0.27, -0.42, 0.4, 0.24, 0.0175).done(grey);
  },
  canguro(b, { baby }) {
    const base = "#b5764a", pale = "#ecd2ad", dark = "#5b3722";
    b.tube("body", [[-0.2, 0.52, 0, 0.215, 0.2], [-0.05, 0.66, 0, 0.215, 0.195], [0.09, 0.88, 0, 0.165, 0.145], [0.16, 1.05, 0, 0.12, 0.105]], { k: 0.09 });
    b.blob("body", [0.06, 0.6, 0], [0.16, 0.2, 0.15], { k: 0.09 });
    b.sections = [[-0.4, 0.7, 0.35, 0.2], [0.1, 0.85, 0.4, 0.2]];
    b.bone("hipB", "body", -0.12, 0.56, 0.15, true).bone("kneeB", "hipB", 0.1, 0.36, 0.18, true).bone("shinB", "kneeB", -0.16, 0.1, 0.17, true).bone("footB", "shinB", 0.1, 0.03, 0.17, true).bone("toe", "footB", 0.26, 0.026, 0.18, true);
    b.legs.push({ front: false, hop: true, top: 0.56, n: "B" });
    b.blob("hipB", [-0.06, 0.48, 0.15], [0.23, 0.15, 0.095], { k: 0.07, roll: -0.75 });
    b.tube("kneeB", [[0.09, 0.36, 0.18, 0.082, 0.07], [-0.15, 0.11, 0.17, 0.042, 0.04]], { k: 0.05 });
    b.tube("shinB", [[-0.16, 0.085, 0.17, 0.052, 0.045], [0.08, 0.045, 0.17, 0.042, 0.046], [0.22, 0.03, 0.17, 0.028, 0.036]], { k: 0.03, color: dark });
    b.blob("footB", [0.23, 0.026, 0.185], [0.075, 0.025, 0.026], { k: 0.015, color: dark });
    b.bone("hipF", "body", 0.17, 0.92, 0.11, true).bone("kneeF", "hipF", 0.15, 0.76, 0.14, true).bone("footF", "kneeF", 0.27, 0.68, 0.12, true);
    b.tube("hipF", [[0.15, 0.93, 0.1, 0.058, 0.05], [0.15, 0.77, 0.14, 0.036, 0.034]], { k: 0.04 });
    b.tube("kneeF", [[0.15, 0.77, 0.14, 0.036, 0.034], [0.28, 0.68, 0.115, 0.026, 0.026]], { k: 0.02 });
    b.blob("footF", [0.31, 0.655, 0.11], [0.045, 0.03, 0.026], { k: 0.015, color: dark });
    b.collar([[0.15, 1.0, 0.115, 0.1], [0.23, 1.15, 0.078, 0.068], [0.27, 1.26, 0.068, 0.062]], { k: 0.06 });
    b.skull(0.3, 1.32, 1.0, -0.38);
    b.lump([0.01, 0.005, 0], [0.09, 0.077, 0.072]).snout([[0.05, 0, 0, 0.07, 0.062], [0.15, -0.012, 0, 0.049, 0.044], [0.225, -0.018, 0, 0.042, 0.04]], { k: 0.035 });
    b.lump([0.08, -0.042, 0.022], [0.075, 0.034, 0.03], { color: pale, k: 0.03 }).lump([0.205, -0.054, 0], [0.045, 0.017, 0.028], { color: pale, k: 0.012 }).lump([0.258, 0.0, 0], [0.022, 0.021, 0.028], { color: "#241816", k: 0.012, fur: 0, gloss: 0.6 });
    b.groove([[0.268, -0.034, 0], [0.245, -0.044, 0.022], [0.18, -0.042, 0.04]], 0.0048, "#2f1a13");
    b.eyes([0.085, 0.022, 0.062], 0.025, { iris: "#3a1f10", lid: "#94603a" });
    b.ear({ at: [-0.03, 0.055, 0.045], up: [-0.3, 1, 0.42], face: [0.9, 0.3, 0.5], len: 0.23, wide: 0.05, cup: 0.8, tip: 0.45, inner: "#eccdb8", outer: "#a3683f" });
    b.tailRope([-0.32, 0.44], 0.85, 0.12, { n: 6, plush: (u) => 0.125 * (1 - 0.74 * u ** 0.7), color: (u) => (u > 0.8 ? dark : base), up: (u) => [-0.32 - 0.82 * u, 0.44 - 0.4 * Math.sin(Math.min(1, u * 1.35) * 1.571) + 0.05 * Math.max(0, u - 0.6)] });
    b.maskPouch = true;
    b.paint = (p, n, c, i) => {
      if (i.fur < 0.45 || i.gloss > 0.1) return c;
      const front = step(0.25, 0.75, n[0] - 0.15 * Math.abs(n[2])) * step(0.4, 0.5, p[1]) * step(1.24, 1.12, p[1]) * step(0.15, 0.1, Math.abs(p[2]));
      return blend(blend(c, tone(pale), 0.92 * front), tone("#8f5a36"), 0.35 * step(0.4, 1, n[1]));
    };
    if (!baby) b.later(() => {
      const path = [];
      for (let i = 0; i <= 8; i++) {
        const z = -0.13 + i * 0.0325, y = 0.67 - 0.045 * Math.cos((z / 0.13) * 1.4);
        const hit = b.cast(0, y, z, 1, 0, 0, 0.6);
        path.push([...hit.at, 0.011]);
      }
      b.cane("body", path, "#8a5535", { sides: 6, steps: 2, both: false });
    });
    b.cell = 0.027;
    return b.ball(...b.H([0.1, 0.02, 0]), 0.22, 0.0145).below(0.2, -0.45, 0.45, 0.28, 0.0185).ball(0.24, 0.76, 0.12, 0.14, 0.0155).done(base);
  },
  nessie(b, { baby }) {
    const base = "#2f8f86", deep = "#17595c", belly = "#d8e8b0", fin = "#1f6f72", glow = "#8fe0c0";
    b.spine([[-0.85, 0.66, 0.36, 0.2], [-0.6, 0.86, 0.24, 0.36], [-0.2, 0.98, 0.18, 0.44], [0.2, 0.92, 0.2, 0.4], [0.5, 0.78, 0.3, 0.28]], { k: 0.12 });
    b.collar([[0.46, 0.58, 0.24, 0.22], [0.72, 0.78, 0.17, 0.155], [0.84, 1.1, 0.135, 0.125], [0.82, 1.45, 0.118, 0.11], [0.8, 1.75, 0.11, 0.105], [0.88, 1.96, 0.11, 0.105]], { split: 0.45, k: 0.08 });
    b.skull(0.95, 2.03, 1.42, -0.1);
    b.lump([0.0, 0.01, 0], [0.115, 0.1, 0.1]).snout([[0.05, -0.005, 0, 0.076, 0.082], [0.16, -0.025, 0, 0.06, 0.07], [0.22, -0.03, 0, 0.054, 0.062]], { k: 0.04 });
    b.lump([0.17, -0.065, 0], [0.11, 0.03, 0.062], { color: belly, k: 0.018 }).lump([0.07, 0.055, 0.055], [0.05, 0.026, 0.028], { k: 0.03 });
    b.nostrils([0.255, 0.004, 0.03], 0.0105, "#0c3436").groove([[0.275, -0.05, 0], [0.25, -0.054, 0.038], [0.15, -0.044, 0.072], [0.07, -0.02, 0.09]], 0.0055, "#0f3f42");
    b.eyes([0.098, 0.03, 0.085], 0.031, { iris: "#f3c64a", look: [0.7, 0, 1], droop: 0.12, lid: "#267a75", ring: "#0c3436" });
    b.ear({ at: [-0.03, 0.06, 0.08], up: [-0.7, 0.55, 0.9], face: [0.7, 0.3, 0.5], len: 0.15, wide: 0.05, point: true, cup: 0.4, inner: "#9fe3c8", outer: fin });
    b.lump([-0.02, 0.1, 0.034], [0.02, 0.032, 0.018], { k: 0.02, color: glow });
    b.tube("body", [[0.42, 0.5, 0.2, 0.09, 0.12], [0.44, 0.42, 0.34, 0.07, 0.1]], { k: 0.09 });
    b.bone("hipF", "body", 0.42, 0.42, 0.32, true).bone("hipB", "body", -0.56, 0.42, 0.28, true);
    b.legs.push({ front: true, n: "F", fin: true, top: 0.4 }, { front: false, n: "B", fin: true, top: 0.4 });
    b.tube("hipF", [[0.42, 0.42, 0.3, 0.1, 0.06], [0.3, 0.34, 0.58, 0.13, 0.042], [0.12, 0.28, 0.82, 0.07, 0.02]], { k: 0.06, color: fin });
    b.tube("hipB", [[-0.56, 0.42, 0.24, 0.09, 0.06], [-0.7, 0.35, 0.46, 0.11, 0.036], [-0.86, 0.3, 0.62, 0.055, 0.018]], { k: 0.06, color: fin });
    let up = "body";
    const pts = [[-0.82, 0.52, 0, 0.17, 0.18], [-1.08, 0.48, 0, 0.13, 0.13], [-1.32, 0.5, 0, 0.1, 0.095], [-1.54, 0.58, 0, 0.075, 0.068], [-1.72, 0.7, 0, 0.05, 0.045], [-1.84, 0.84, 0, 0.028, 0.026]];
    for (let i = 0; i < 5; i++) {
      b.bone("tail" + i, up, pts[i][0], pts[i][1]);
      up = "tail" + i;
      b.tube(up, [pts[i], pts[i + 1]], { k: 0.08 });
    }
    b.tailBones = 5;
    b.tube("tail4", [[-1.82, 0.82, 0.0, 0.03, 0.03], [-1.93, 0.98, 0.1, 0.055, 0.028], [-1.95, 1.08, 0.17, 0.02, 0.012]], { k: 0.05, color: fin });
    for (let i = 0; i < 9; i++) {
      const x = 0.36 - i * 0.135;
      b.spike(x < -0.83 ? "tail0" : "body", x, 0, [0.085, 0.024, 0.13 * Math.sin(((i + 1.4) / 11) * Math.PI)], fin, { from: 1.5, sweep: 0.7, both: false });
    }
    b.later(() => {
      for (let i = 0; i < 8; i++) {
        const { at, back, bone } = b.alongNeck(0.16 + i * 0.105), h = 0.085 - i * 0.004;
        const p = b.settle(at[0] + back[0] * at[2], at[1] + back[1] * at[2], 0), n = b.slope(...p);
        b.lock(bone, p, [0, 0, 1], [n[0], n[1] - 0.5, 0], h * 1.3, 0.04, fin, { both: false, thick: 0.3, lift: 0, sink: 0, gloss: 0.1 });
      }
    });
    b.paint = (p, n, c, i) => {
      if (i.gloss > 0.15) return c;
      const wob = 0.03 * Math.sin(p[1] * 18) + 0.03 * Math.sin(p[0] * 13);
      const front = p[1] > 0.75 && p[0] > 0.55 ? step(0.25, 0.7, n[0]) * step(b.hy - 0.06, b.hy - 0.16, p[1]) : step(-0.1, -0.7, n[1]);
      return blend(blend(c, tone(deep), 0.6 * step(0.3, 1, n[1] + wob * 3)), tone(belly), front);
    };
    b.maskOf = (p, n) => step(-0.45, 0.0, n[1]) * step(b.hx - 0.02, b.hx - 0.14, p[0]) * (p[1] > 0.95 ? step(0.75, 0.35, n[0]) : 1);
    b.cell = 0.044; b.ao = 0.11; b.skinReach = 0.11;
    return b.ball(...b.H([0.09, 0.0, 0]), 0.33, 0.0215).ball(0.82, 1.4, 0, 0.55, 0.03).done(base);
  },
};
