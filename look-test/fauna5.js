import { tone, blend, step } from "./anatomy.js";

export const FAUNA5 = {
  pandarojo(b, { baby }) {
    const rust = "#b4532a", fire = "#cf6a34", ink = "#241a1c", cream = "#fbf1df", tear = "#8f3616", ring = "#d99a5e";
    b.spine([[-0.4, 0.56, 0.36, 0.125], [-0.28, 0.64, 0.28, 0.175], [-0.04, 0.655, 0.255, 0.19], [0.16, 0.62, 0.265, 0.17], [0.28, 0.57, 0.32, 0.125]], { k: 0.08 });
    const leg = { z: 0.11, top: 0.36, th: 0.064, kind: "paw", hoof: "#efe2cf", toe: ink, sock: ink, foot: 1.12 };
    b.limb(true, { x: 0.2, ...leg }).limb(false, { x: -0.25, ...leg, bulk: 1.15 });
    b.collar([[0.24, 0.5, 0.135, 0.13], [0.35, 0.58, 0.125, 0.125]], { k: 0.06 });
    b.skull(0.4, 0.62, 1.14, -0.1);
    b.lump([0.0, 0.012, 0], [0.128, 0.112, 0.138]).lump([0.02, -0.022, 0.092], [0.075, 0.066, 0.056], { color: cream, k: 0.035 });
    b.snout([[0.07, -0.016, 0, 0.056, 0.06], [0.135, -0.03, 0, 0.036, 0.038], [0.162, -0.032, 0, 0.03, 0.032]], { color: cream, k: 0.035 });
    b.lump([0.183, -0.018, 0], [0.018, 0.017, 0.022], { color: "#140f11", k: 0.008, fur: 0, gloss: 0.7 });
    b.groove([[0.194, -0.038, 0], [0.176, -0.05, 0.018], [0.12, -0.05, 0.042]], 0.0046, "#231618");
    b.eyes([0.094, 0.022, 0.064], 0.0215, { iris: "#2e1a12", look: [1, 0, 0.66], lid: ink, ring: "#100b0d" });
    b.ear({ at: [-0.02, 0.085, 0.098], up: [-0.08, 1, 0.8], face: [0.95, 0, 0.35], len: 0.105, wide: 0.078, round: true, cup: 0.5, inner: "#f0dcc4", outer: cream });
    b.tailRope([-0.42, 0.5], 0.72, 0.07, { n: 8, plush: (u) => 0.066 + 0.046 * Math.sin(Math.PI * Math.min(0.95, 0.12 + u * 0.8)), color: (u) => (u > 0.93 ? ink : Math.floor(u * 11) % 2 ? ring : rust), up: (u) => [-0.42 - 0.66 * u, 0.5 - 0.24 * Math.sin(u * 2.5) + 0.12 * u * u] });
    b.paint = (p, n, c, i) => {
      if (i.gloss > 0.1 || p[0] < -0.44) return c;
      if (p[0] > 0.33 && p[1] > 0.46) {
        const q = [p[0] - b.hx, p[1] - b.hy], cs = Math.cos(b.pitch), sn = Math.sin(b.pitch);
        const u = (q[0] * cs + q[1] * sn) / b.hs, v = (-q[0] * sn + q[1] * cs) / b.hs, z = Math.abs(p[2]) / b.hs;
        if (v > 0.09 && z > 0.07) return c;
        const brow = step(0.024, 0.012, Math.hypot((v - 0.068) / 1.05, (z - 0.052) / 1.25)) * step(0.02, 0.05, u);
        const track = step(0.036, 0.024, Math.abs(z - 0.086 - Math.max(0, 0.02 - v) * 0.36)) * step(0.02, 0.006, v) * step(-0.03, 0.0, u);
        const chin = step(-0.074, -0.09, v);
        return blend(blend(blend(c, tone(cream), brow), tone(tear), track * 0.95), tone(ink), chin * 0.75);
      }
      const low = Math.max(step(-0.15, -0.6, n[1]), step(0.36, 0.3, p[1]));
      return blend(blend(c, tone(baby ? "#a8673f" : fire), 0.65 * step(0.2, 1, n[1])), tone(ink), low);
    };
    b.relief = (x, y, z) => (x < 0.3 && y > 0.25 ? -0.0022 * (Math.sin(x * 58 + 2 * Math.sin(y * 20)) + Math.sin(z * 48 + y * 22)) : 0);
    b.bleed = 0.007; b.cell = 0.025; b.ao = 0.065;
    return b.ball(...b.H([0.07, 0, 0]), 0.23, 0.0132).ball(-0.78, 0.4, 0, 0.36, 0.0175).below(0.29, -0.42, 0.4, 0.24, 0.0175).done(rust);
  },
  koala(b, { baby }) {
    const grey = "#9a9aa0", dark = "#77777f", white = "#f3f0ea", nose = "#231f24";
    b.spine([[-0.34, 0.56, 0.24, 0.19], [-0.2, 0.68, 0.19, 0.235], [0.0, 0.69, 0.19, 0.23], [0.16, 0.64, 0.24, 0.185]], { k: 0.09 });
    const leg = { z: 0.13, top: 0.34, th: 0.075, kind: "paw", hoof: "#1b181c", foot: 1.12 };
    b.limb(true, { x: 0.17, ...leg, th: 0.07 }).limb(false, { x: -0.2, ...leg, bulk: 1.12 });
    b.collar([[0.16, 0.52, 0.17, 0.165], [0.28, 0.62, 0.16, 0.155]], { k: 0.07 });
    b.skull(0.36, 0.69, 1.38, -0.08);
    b.lump([0.0, 0.01, 0], [0.13, 0.122, 0.138]).lump([0.045, -0.035, 0.05], [0.08, 0.066, 0.066], { k: 0.04 });
    b.snout([[0.06, -0.03, 0, 0.066, 0.07], [0.11, -0.045, 0, 0.044, 0.048]], { k: 0.035 });
    b.lump([0.137, -0.002, 0], [0.03, 0.06, 0.038], { color: nose, k: 0.006, fur: 0, gloss: 0.45 });
    b.groove([[0.152, -0.062, 0], [0.14, -0.07, 0.018], [0.1, -0.066, 0.04]], 0.0046, "#4c4348");
    b.eyes([0.098, 0.026, 0.07], 0.0175, { iris: "#5b3417", look: [1, 0, 0.62], lid: dark, ring: "#17131a" });
    b.ear({ at: [-0.03, 0.075, 0.115], up: [-0.05, 0.75, 1], face: [0.95, 0, 0.25], len: 0.13, wide: 0.1, round: true, cup: 0.45, inner: white, outer: grey, fringe: { at: Array.from({ length: 15 }, (_, i) => 0.14 + i * 0.057), len: 0.046, wide: 0.0145, colors: [white, "#c9c7ca", "#e6e3e0", "#b0afb5"] } });
    b.tailRope([-0.36, 0.46], 0.05, 0.05, { n: 1, end: 0.8 });
    b.paint = (p, n, c, i) => {
      if (i.gloss > 0.1) return c;
      const bib = step(0.6, 0.5, p[1]) * step(0.17, 0.32, p[0]) * step(0.24, 0.32, p[1]);
      const belly = Math.max(step(0.0, -0.6, n[1]) * step(0.14, 0.2, p[1]) * step(0.62, 0.52, p[1]), bib);
      const rump = step(-0.26, -0.36, p[0]) * step(0.62, 0.45, p[1]) * step(0.16, 0.24, p[1]);
      return blend(blend(c, tone(baby ? "#8b8b92" : dark), 0.45 * step(0.3, 1, n[1])), tone(white), Math.max(belly * 0.9, rump * 0.75));
    };
    b.relief = (x, y, z) => (y > 0.2 ? -0.0026 * (Math.sin(x * 50 + 2 * Math.sin(y * 24)) + Math.sin(z * 46 + y * 26)) * step(0.42, 0.32, x) : 0);
    b.cell = 0.025; b.ao = 0.07; b.bleed = 0.007;
    return b.ball(...b.H([0.08, 0, 0]), 0.25, 0.0135).ball(...b.H([-0.03, 0.12, 0.17]), 0.2, 0.0145).below(0.26, -0.36, 0.36, 0.26, 0.0175).done(grey);
  },
};
