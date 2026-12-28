import { tone, blend, step } from "./anatomy.js";
import { bigCat, shaded } from "./fauna.js";

const HORN = [[0.03, 0.065, 0.036], [-0.03, 0.18, 0.05], [-0.13, 0.275, 0.07], [-0.26, 0.33, 0.096], [-0.4, 0.33, 0.126], [-0.53, 0.27, 0.156], [-0.625, 0.16, 0.18], [-0.67, 0.03, 0.196]];

function scimitar(length, thick) {
  const knots = Math.round(20 * length);
  const path = [];
  for (let i = 0; i <= knots * 2; i++) {
    const u = i / (knots * 2);
    const at = u * length * (HORN.length - 1);
    const j = Math.min(HORN.length - 2, Math.floor(at));
    const point = HORN[j].map((v, axis) => v + (HORN[j + 1][axis] - v) * (at - j));
    const ridge = i % 2 && u < 0.86 ? 1.16 : 0.94;
    path.push([...point, thick * (1 - 0.86 * u ** 1.5) * ridge]);
  }
  return path;
}

export const FAUNA7 = {
  ibice(b, { baby, male }) {
    const base = baby ? "#b08d68" : "#94714e", dark = "#3b2a20", cream = "#ecdcc2";
    b.spine([[-0.46, 0.9, 0.7, 0.09], [-0.37, 0.985, 0.59, 0.165], [-0.17, 0.975, 0.49, 0.195], [0.03, 0.975, 0.41, 0.225], [0.22, 1.01, 0.41, 0.22], [0.38, 1.05, 0.47, 0.195], [0.48, 1.0, 0.57, 0.135]]);
    b.blob("body", [0.02, 0.6, 0.06], [0.25, 0.16, 0.16], { k: 0.1 });
    b.blob("body", [0.44, 0.72, 0], [0.12, 0.2, 0.13], { k: 0.09 });
    const leg = { z: 0.115, top: 0.64, th: 0.07, kind: "hoof", hoof: "#241c18", cloven: true, sock: dark };
    b.limb(true, { x: 0.33, ...leg, bulk: 1.1 }).limb(false, { x: -0.33, ...leg, bulk: 1.2 });
    b.collar([[0.4, 0.88, 0.19, 0.155], [0.51, 1.05, 0.155, 0.125], [0.585, 1.2, 0.12, 0.096]]);
    b.skull(0.615, 1.25, 1.14, -0.44);
    b.lump([0.02, 0.012], [0.095, 0.085, 0.076]);
    b.snout([[0.05, 0, 0, 0.078, 0.066], [0.14, -0.012, 0, 0.06, 0.05], [0.22, -0.02, 0, 0.05, 0.044], [0.268, -0.024, 0, 0.047, 0.045]], { k: 0.04 });
    b.lump([0.075, -0.045, 0.032], [0.065, 0.047, 0.032]).lump([0.242, -0.058, 0], [0.045, 0.02, 0.034], { k: 0.012 }).lump([0.06, 0.047, 0.047], [0.036, 0.021, 0.019], { k: 0.03 });
    b.lump([0.299, 0, 0.012], [0.021, 0.02, 0.021], { k: 0.018, color: "#4a342b", gloss: 0.35, fur: 0 });
    b.nostrils([0.309, 0.005, 0.026], 0.013).groove([[0.303, -0.042, 0], [0.283, -0.048, 0.031], [0.223, -0.045, 0.047]]);
    b.eyes([0.085, 0.024, 0.074], 0.0245, { iris: "#c98a34", slit: -0.42 });
    b.ear({ at: [-0.01, 0.025, 0.068], up: [-0.3, 0.25, 1], face: [0.7, -0.4, 0.25], len: 0.14, wide: 0.04, cup: 0.7, tip: 0.55 });
    if (!baby) {
      const bone = tone("#a08a68"), shade = tone("#57452f");
      b.horn(scimitar(male ? 1 : 0.5, male ? 0.058 : 0.034), (u) => blend(blend(bone, shade, 0.5 + 0.5 * Math.cos(u * (male ? 126 : 66))), tone("#2f251b"), 0.75 * step(0.8, 1, u)), { sides: 9, steps: 2 });
      if (male)
        b.later(() => {
          for (const [x, z, l] of [[0.17, 0, 0.17], [0.2, 0.01, 0.13], [0.14, 0.014, 0.13], [0.17, 0.02, 0.13]]) b.lock("head", b.H([x, -0.047, z]), [0.4, -0.2, z * 12], [-0.2, -1, 0], l * 1.15, 0.026, tone(dark), { both: z > 0 });
        });
    }
    b.tailRope([-0.47, 0.92], 0.15, 0.042, { n: 2, end: 0.5, color: () => dark, up: (u) => [-0.47 - 0.09 * u, 0.92 + 0.08 * u] });
    b.paint = (p, n, c, i) => {
      if (i.fur < 0.5) return c;
      const trunk = step(0.52, 0.42, p[0]);
      const ridge = step(0.05, 0.015, Math.abs(p[2])) * step(0.4, 0.9, n[1]) * trunk;
      const flank = step(0.055, 0.02, Math.abs(p[1] - 0.6 - 0.05 * Math.sin(p[0] * 5))) * step(0.3, 0.7, Math.abs(n[2])) * step(0.42, 0.3, Math.abs(p[0]));
      const chest = step(0.4, 0.52, p[0]) * step(0.96, 0.78, p[1]) * step(0.35, 0.8, n[0]);
      const belly = step(-0.35, -0.85, n[1]) * trunk;
      const light = blend(c, tone("#b8926a"), 0.5 * step(0.1, 0.9, n[1]) * trunk);
      const muzzle = p[0] > 0.86 ? 0.35 * step(1.2, 1.12, p[1]) : 0;
      return blend(blend(light, tone(cream), belly * 0.9 + muzzle), tone(dark), baby ? 0.5 * ridge : Math.max(0.85 * ridge, 0.7 * flank, 0.6 * chest));
    };
    return b.ball(...b.H([0.12, -0.02, 0.0]), 0.27, 0.017).below(0.52, -0.64, 0.62, 0.25, 0.025).done(base);
  },
  irbis(b, { baby }) {
    const base = "#cfcbc3", cream = "#fdfaf3", ink = "#3a3633", smoke = "#6f6861";
    b.spine([[-0.66, 0.82, 0.56, 0.13], [-0.54, 0.9, 0.44, 0.205], [-0.28, 0.885, 0.42, 0.2], [0, 0.87, 0.39, 0.2], [0.27, 0.89, 0.37, 0.22], [0.47, 0.9, 0.42, 0.2], [0.58, 0.85, 0.54, 0.145]]);
    const leg = { z: 0.15, top: 0.6, th: 0.098, kind: "paw", toe: cream, foot: 1.32 };
    b.limb(true, { x: 0.43, ...leg, bulk: 1.12 }).limb(false, { x: -0.48, ...leg, bulk: 1.2 });
    b.collar([[0.47, 0.75, 0.19, 0.175], [0.6, 0.86, 0.175, 0.165], [0.69, 0.95, 0.165, 0.155]]);
    b.blob("body", [0.46, 0.6, 0], [0.12, 0.15, 0.12], { k: 0.09, color: cream });
    b.skull(0.735, 0.99, 1.12, -0.12);
    bigCat(b, { base, cream, nose: "#b9837a", iris: "#a8c2ad", ruff: true });
    b.ear({ at: [-0.015, 0.105, 0.108], up: [-0.1, 1, 0.8], face: [0.85, 0.1, 0.5], len: 0.062, wide: 0.056, round: true, cup: 0.6, inner: "#efe2d2", outer: ink });
    b.tailRope([-0.66, 0.78], 1.02, 0.06, {
      n: 8,
      plush: (u) => 0.064 + 0.034 * Math.sin(Math.PI * Math.min(0.94, 0.2 + u * 0.72)),
      color: (u) => (u > 0.93 ? ink : u > 0.18 && Math.floor(u * 12) % 2 ? smoke : base),
      up: (u) => [-0.66 - 0.86 * u ** 0.95, 0.78 - 0.42 * Math.sin(Math.min(1, u * 1.1) * 1.9) + 0.42 * u ** 2.6],
    });
    b.dots([[0.0095, 0.1, 0.112, 0.0], [0.0105, 0.075, 0.12, 0.032], [0.0115, 0.045, 0.125, 0.0], [0.0115, 0.03, 0.12, 0.045], [0.0095, 0.05, 0.1, 0.07], [0.0115, 0.01, 0.095, 0.09], [0.0105, 0.035, 0.055, 0.125], [0.0095, 0.055, 0.01, 0.13], [0.0105, 0.015, -0.01, 0.145]], ink);
    b.paint = shaded(cream, { at: 0.05, to: -0.5, back: "#a89f92" });
    b.maskOf = (p) => step(0.86, 0.8, p[0]);
    return b.ball(0.86, 0.98, 0, 0.27, 0.018).below(0.46, -0.8, 0.72, 0.3, 0.027).done(baby ? "#d9d3c8" : base);
  },
};
