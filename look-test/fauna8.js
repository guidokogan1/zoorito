import { tone, blend, step } from "./anatomy.js";
import { bigCat, shaded } from "./fauna.js";

export const FAUNA8 = {
  okapi(b, { baby, male }) {
    const base = "#4a231a", ink = "#21130f", white = "#f6efe4", cheek = "#d9c8b4";
    b.spine([[-0.6, 1.07, 0.84, 0.11], [-0.48, 1.16, 0.7, 0.2], [-0.22, 1.22, 0.63, 0.225], [0.06, 1.3, 0.6, 0.235], [0.32, 1.38, 0.66, 0.225], [0.48, 1.36, 0.76, 0.18], [0.58, 1.26, 0.92, 0.115]]);
    const leg = { z: 0.135, top: 0.86, th: 0.082, kind: "hoof", hoof: "#1b1411", cloven: true, foot: 1.12 };
    b.limb(true, { x: 0.4, ...leg, bulk: 1.1 }).limb(false, { x: -0.44, ...leg, top: 0.8, bulk: 1.22 });
    b.collar([[0.44, 1.2, 0.2, 0.15], [0.6, 1.42, 0.155, 0.118], [0.74, 1.64, 0.122, 0.098], [0.84, 1.82, 0.106, 0.088]], { split: 0.5 });
    b.ridge(0.12, 0.98, 0.018, 0.02, ink, { n: 14, k: 0.03, sway: 0 });
    b.skull(0.87, 1.9, 1.12, -0.36);
    b.lump([0.02, 0.008, 0], [0.105, 0.09, 0.082]).snout([[0.06, -0.002, 0, 0.083, 0.074], [0.17, -0.022, 0, 0.061, 0.052], [0.27, -0.034, 0, 0.049, 0.045], [0.33, -0.038, 0, 0.044, 0.047]], { k: 0.045 });
    b.lump([0.335, -0.034, 0], [0.036, 0.036, 0.044], { k: 0.02, color: ink }).lump([0.08, -0.04, 0.038], [0.072, 0.05, 0.034], { k: 0.03 }).lump([0.09, 0.046, 0.05], [0.042, 0.024, 0.024], { k: 0.03 });
    b.nostrils([0.364, -0.018, 0.026], 0.0125, "#0b0706", { long: 1.2, roll: 0.5 }).groove([[0.37, -0.054, 0], [0.348, -0.06, 0.032], [0.27, -0.058, 0.046]], 0.005, "#0f0907");
    b.eyes([0.105, 0.028, 0.079], 0.028, { iris: "#2a150d", lid: "#5b3a2b", droop: 0.4 });
    b.ear({ at: [-0.025, 0.05, 0.066], up: [-0.34, 0.75, 0.95], face: [0.85, -0.05, 0.5], len: 0.205, wide: 0.07, round: true, cup: 0.75, inner: "#b98d78", outer: ink });
    if (male && !baby)
      b.later(() => {
        b.cane("head", [[...b.H([0.03, 0.07, 0.036]), 0.026], [...b.H([-0.012, 0.122, 0.045]), 0.02], [...b.H([-0.05, 0.158, 0.05]), 0.012]], "#6e4a35", { sides: 8 });
      });
    b.tailRope([-0.62, 1.04], 0.4, 0.024, { n: 3, tuft: 0.13, tuftColor: ink });
    b.paint = (p, n, c, i) => {
      if (i.gloss > 0.1 || i.fur < 0.4) return c;
      if (p[0] > 0.78 && p[1] > 1.62) {
        const brow = step(1.93, 1.99, p[1]) * step(1.02, 0.94, p[0]);
        return blend(blend(tone(cheek), tone(base), brow), tone(ink), step(1.13, 1.2, p[0]));
      }
      const shin = step(0.41, 0.385, p[1]);
      const anklet = step(0.13, 0.11, p[1]);
      const sheen = blend(c, tone("#6d3a28"), 0.55 * step(0.3, 1, n[1]));
      const under = blend(sheen, tone(ink), 0.6 * step(-0.2, -0.8, n[1]));
      return blend(blend(under, tone(white), shin), tone(ink), shin * anklet);
    };
    b.maskOf = (p) => step(1.2, 1.1, p[1]);
    return b.ball(...b.H([0.15, 0, 0]), 0.27, 0.0175).below(0.86, -0.72, 0.68, 0.28, 0.0235).done(baby ? "#5a2f22" : base);
  },
  pangolin(b, { baby }) {
    const base = "#8a6547", skin = "#c9a68a", dark = "#4b3424", light = "#c79d6c";
    b.spine([[-0.42, 0.42, 0.13, 0.11], [-0.3, 0.52, 0.09, 0.18], [-0.08, 0.6, 0.085, 0.215], [0.14, 0.55, 0.1, 0.19], [0.28, 0.45, 0.14, 0.135]], { k: 0.09 });
    const leg = { top: 0.27, th: 0.066, kind: "paw", hoof: "#e4d3b4", toe: "#7a5a43", foot: 1.12 };
    b.limb(true, { x: 0.18, z: 0.12, ...leg }).limb(false, { x: -0.22, z: 0.13, ...leg, bulk: 1.15 });
    b.collar([[0.22, 0.34, 0.125, 0.115], [0.34, 0.33, 0.1, 0.09], [0.41, 0.33, 0.085, 0.078]], { k: 0.06 });
    b.skull(0.45, 0.33, 1.02, -0.2);
    b.lump([0, 0, 0], [0.085, 0.074, 0.07]);
    b.snout([[0.04, -0.008, 0, 0.066, 0.06], [0.13, -0.022, 0, 0.046, 0.042], [0.21, -0.036, 0, 0.032, 0.031]], { color: skin, k: 0.035 });
    b.lump([0.226, -0.034, 0], [0.018, 0.021, 0.024], { color: "#3c2620", k: 0.01, fur: 0, gloss: 0.45 });
    b.groove([[0.222, -0.06, 0], [0.19, -0.062, 0.018], [0.13, -0.058, 0.034]], 0.004, "#5a3a30");
    b.eyes([0.085, 0.012, 0.052], 0.0165, { iris: "#241310", look: [0.5, 0, 1], lid: "#a5806a" });
    b.ear({ at: [-0.008, 0.008, 0.066], up: [-0.4, 0.7, 0.8], face: [0.8, 0, 0.7], len: 0.036, wide: 0.026, round: true, cup: 0.5, inner: "#b98a78", outer: skin });
    const curve = (u) => [-0.4 - 0.84 * u, 0.32 - 0.2 * Math.sin(u * 1.5) + 0.05 * u * u];
    b.tailRope([-0.4, 0.32], 0.84, 0.1, { n: 6, plush: (u) => 0.125 - 0.092 * u ** 1.15, color: base, up: curve });
    const plate = (u) => blend(tone(dark), tone(light), 0.12 + 0.88 * step(0.15, 1, u));
    b.later(() => {
      const lay = (bone, at, flow, long, wide, both) => b.lock(bone, at.at, at.normal, flow, long, wide, plate, { both, thick: 0.2, lift: 0.13, sink: 0.12, curl: 0.05, gloss: 0.22, sides: 5 });
      const rows = baby ? 8 : 11;
      for (let r = 0; r < rows; r++) {
        const f = r / (rows - 1), x = 0.3 - f * 0.68, ring = 5;
        for (let q = 0; q < ring; q++) {
          const turn = ((q + (r % 2) * 0.5) / ring) * 2.0;
          lay("body", b.cast(x, 0.32, 0, 0, Math.cos(turn), Math.sin(turn), 0.5), [-1, 0.1 * Math.cos(turn) - 0.12, 0], 0.15, 0.064, turn > 0.01);
        }
      }
      const links = baby ? 9 : 13;
      for (let r = 0; r < links; r++) {
        const u = (r / links) * 0.96, [x, y] = curve(u), bone = "tail" + Math.min(5, Math.floor(u * 6));
        for (let q = 0; q < 4; q++) {
          const turn = ((q + (r % 2) * 0.5) / 4) * 2.4;
          lay(bone, b.cast(x, y, 0, 0, Math.cos(turn), Math.sin(turn), 0.3), [-1, -0.16, 0], 0.13 - 0.045 * u, 0.064 - 0.034 * u, turn > 0.01);
        }
      }
      for (let r = 0; r < 4; r++) {
        const x = 0.46 - r * 0.052;
        for (let q = 0; q < 3; q++) {
          const turn = ((q + (r % 2) * 0.5) / 3) * 1.35;
          lay(r < 2 ? "head" : "neck", b.cast(x, 0.33, 0, 0, Math.cos(turn), Math.sin(turn), 0.3), [-1, 0.12, 0], 0.085, 0.04, turn > 0.01);
        }
      }
      for (const [n, x, z] of [["F", 0.19, 0.12], ["B", -0.24, 0.13]])
        for (let r = 0; r < 3; r++) for (const turn of [-0.35, 0.35]) {
          const hit = b.cast(x - 0.01 * r, 0.27 - r * 0.055, z - 0.03, Math.sin(turn), 0.1, Math.cos(turn), 0.25);
          lay("hip" + n, hit, [-0.45, -1, 0], 0.088, 0.044, true);
        }
    });
    b.paint = shaded(skin, { at: -0.15, to: -0.7 });
    b.cell = 0.029; b.ao = 0.07; b.skinReach = 0.07;
    return b.ball(...b.H([0.1, -0.01, 0]), 0.18, 0.0122).below(0.2, -0.4, 0.4, 0.24, 0.0175).done(base);
  },
  lince(b, { baby }) {
    const base = baby ? "#c2a27c" : "#b08a62", cream = "#fbf0de", ink = "#231a16";
    b.spine([[-0.52, 0.84, 0.56, 0.115], [-0.42, 0.92, 0.49, 0.165], [-0.18, 0.91, 0.48, 0.17], [0.06, 0.9, 0.45, 0.176], [0.28, 0.91, 0.43, 0.192], [0.42, 0.91, 0.47, 0.17], [0.5, 0.85, 0.57, 0.12]]);
    const leg = { z: 0.128, top: 0.63, th: 0.08, kind: "paw", toe: cream, foot: 1.32 };
    b.limb(true, { x: 0.36, ...leg, bulk: 1.1 }).limb(false, { x: -0.38, ...leg, top: 0.66, bulk: 1.12 });
    b.collar([[0.4, 0.77, 0.17, 0.155], [0.52, 0.89, 0.152, 0.142], [0.6, 0.98, 0.145, 0.138]]);
    b.blob("body", [0.4, 0.62, 0], [0.1, 0.14, 0.1], { k: 0.08, color: cream });
    b.skull(0.645, 1.02, 1.04, -0.12);
    bigCat(b, { base, cream, nose: "#c58575", iris: "#c9b34a", ruff: true });
    b.ear({ at: [-0.012, 0.1, 0.082], up: [-0.12, 1, 0.42], face: [0.88, 0.05, 0.5], len: 0.135, wide: 0.058, point: true, cup: 0.65, inner: "#ecd6bd", outer: ink });
    b.later(() => {
      for (const [dx, dz] of [[0, 0], [-0.012, 0.008], [0.01, 0.006]]) {
        const root = b.H([-0.026 + dx, 0.192, 0.112 + dz]);
        b.lock("ear", root, [1, 0, 0.2], [-0.14, 1, 0.3], 0.11, 0.013, tone(ink), { thick: 0.6, lift: 0.04, sink: 0, sides: 5 });
      }
      for (let i = 0; i < 9; i++) {
        const y = 0.01 - i * 0.0165, k = i / 8;
        const p = b.settle(...b.H([0.0 + 0.045 * k, y, 0.135 - 0.03 * k]));
        b.lock("head", p, b.slope(...p), [-0.35, -1, 0.42 - 0.3 * k], (baby ? 0.075 : 0.12) + 0.055 * Math.sin(k * 3), 0.024, i % 3 === 1 ? ink : i > 5 ? cream : "#d8b58a", { thick: 0.4, lift: 0.16, sink: 0.08 });
      }
    });
    b.tailRope([-0.52, 0.8], 0.2, 0.05, { n: 2, end: 0.9, color: (u) => (u > 0.55 ? ink : base), up: (u) => [-0.52 - 0.15 * u, 0.8 - 0.09 * u] });
    b.paint = shaded(cream, { at: -0.05, to: -0.6, back: "#97704a" });
    b.maskOf = (p) => step(0.78, 0.72, p[0]);
    return b.ball(...b.H([0.1, 0, 0]), 0.27, 0.0175).below(0.46, -0.66, 0.62, 0.28, 0.025).done(base);
  },
};
