import { TAU, bump, busy, cells, chance, clamp, color, curveThrough, ease, layered, markGap, pathGap, penGap, ripple, swirl } from "./map-ground.js";
import { segmentDistance } from "./island-layout.js";

const LEVEL = { height: () => 0, wet: () => false };

function farmland(plan) {
  const [grass, lane, hedge, soil] = ["#8cc152", "#a5d06a", "#4f8a3c", "#a07a48"].map(color);
  const crops = [["#e9c35a", "#c9983a"], ["#a88bd0", "#6f9a50"], ["#7fb84a", "#5c9c3c"], ["#f0d560", "#74a83f"], ["#b9d873", "#93bd52"], ["#d98a5a", "#7aa648"]].map((pair) => pair.map(color));
  const turn = ([x, z]) => [x * 0.94 + z * 0.34 + 40, z * 0.94 - x * 0.34 + 40];
  const plot = (x, z) => {
    const [u, v] = turn([x, z]);
    const row = Math.floor(v / 4.4);
    const slide = u + chance(row, 1) * 5;
    const column = Math.floor(slide / 5.2);
    const edge = Math.min(slide / 5.2 - column, column + 1 - slide / 5.2, ((v / 4.4 - row) * 4.4) / 5.2, ((row + 1 - v / 4.4) * 4.4) / 5.2) * 5.2;
    return { u, v, edge, pick: chance(column, row, 5) };
  };
  const open = (x, z) => ease(0.35, 0.75, busy(plan, x, z) + ripple(x, z) * 0.12);
  return {
    ...LEVEL,
    skirt: "#7d8f46",
    rim: (a) => 1 + 0.025 * swirl(a, 3, 0.6) + 0.02 * swirl(a, 5, 2),
    height: (x, z) => 0.3 * ease(0.42, 0.2, plot(x, z).edge) * open(x, z),
    clear: (x, z) => plot(x, z).edge > 0.9,
    tint(x, z) {
      const { u, v, edge, pick } = plot(x, z);
      const [crop, furrow] = crops[Math.floor(pick * crops.length)];
      const rows = ease(-0.25, 0.35, Math.sin((pick > 0.5 ? u : v) * 9));
      return layered(grass, [lane, ease(0, 0.6, ripple(x * 0.7, z * 0.7)) * 0.6], [furrow, open(x, z)], [crop, rows * open(x, z)], [soil, ease(0.55, 0.42, edge) * open(x, z) * 0.7], [hedge, ease(0.42, 0.3, edge) * open(x, z)]);
    },
  };
}

function marketGarden(plan) {
  const [grass, meadow, soil, furrow, edge] = ["#8fc255", "#a9d36c", "#a8734a", "#86583a", "#5f9a3e"].map(color);
  const greens = ["#4f9a3c", "#7ab648", "#8a6bb0", "#5fae5a"].map(color);
  const fruits = ["#f0822e", "#d8ea9a", "#c79be0", "#e8503f"].map(color);
  const turn = (x, z) => [x * 0.86 - z * 0.51, z * 0.86 + x * 0.51];
  const bed = (x, z) => {
    const [u, v] = turn(x, z);
    const row = Math.floor(v / 1.5 + 30);
    const across = Math.abs(v / 1.5 + 30 - row - 0.5) * 2;
    return { u, row, across, pick: Math.floor(chance(Math.floor(row / 2), 3) * greens.length) };
  };
  const settled = { ...plan, pens: plan.pens.slice(0, 2) };
  const sown = (x, z) => ease(0.55, 0.95, busy(settled, x, z) + ripple(x, z) * 0.1);
  return {
    ...LEVEL,
    skirt: "#8a6a3e",
    rim: (a) => 1 + 0.02 * swirl(a, 4, 0.9) + 0.02 * swirl(a, 6, 1.3),
    height: (x, z) => 0.16 * ease(0.85, 0.35, bed(x, z).across) * sown(x, z),
    clear: (x, z) => sown(x, z) < 0.35 || bed(x, z).across > 0.7,
    tint(x, z) {
      const { u, row, across, pick } = bed(x, z);
      const open = sown(x, z);
      const plant = ease(-0.1, 0.45, Math.sin(u * 5.5 + row * 1.7)) * ease(0.62, 0.4, across);
      const ripe = ease(0.55, 0.95, Math.sin(u * 5.5 + row * 1.7)) * ease(0.3, 0.12, across);
      return layered(grass, [meadow, ease(0, 0.6, ripple(x * 0.7, z * 0.7)) * 0.6], [edge, ease(0, 0.4, open) * ease(1, 0.6, open)], [soil, open], [furrow, ease(0.72, 0.95, across) * open], [greens[pick], plant * open], [fruits[pick], ripe * open]);
    },
  };
}

function promenade(plan) {
  const [lawn, stripe, stone, joint, hedge, soil] = ["#6fb35f", "#83c26d", "#efe2c4", "#d3bf97", "#3f8350", "#7a5638"].map(color);
  const petals = ["#f26b8a", "#ffd24f", "#ffffff", "#b58be0"].map(color);
  const beds = [[0, 11.4], [0, 4.6], [0, -4.6], [-6.3, 3.2], [-6.3, -3.4], [6.9, 3.6], [6.7, -4.6], [0, -11.8]];
  const square = (x, z) => Math.min(pathGap(plan, x, z), segmentDistance(x, z, plan.pens.at(-1), plan.pens[0]));
  return {
    ...LEVEL,
    skirt: "#5a9a50",
    rim: (a) => 0.94 / (Math.abs(Math.cos(a)) ** 5 + Math.abs(Math.sin(a)) ** 5) ** 0.2,
    clear: (x, z) => square(x, z) > 1.5 && beds.every(([bx, bz]) => Math.hypot(bx - x, bz - z) > 1.7),
    tint(x, z) {
      const walk = Math.min(square(x, z) - 1.05, penGap(plan, x, z) - 0.65, markGap(plan, x, z) - 2.6);
      if (walk < 0) {
        const tile = Math.min(Math.abs(((x + 40) % 0.8) - 0.4), Math.abs(((z + 40) % 0.8) - 0.4));
        return layered(stone, [joint, ease(0.09, 0.03, tile) * 0.8], [joint, ease(-0.22, -0.16, walk)]);
      }
      const ring = Math.min(...beds.map(([bx, bz]) => Math.hypot(bx - x, bz - z)));
      const { near, home } = cells(x, z, 0.42, 0.5);
      const flower = petals[Math.floor(ease(0, 1.25, ring) * 3.99)];
      return layered(lawn, [stripe, ease(-0.1, 0.1, Math.sin((x + z) * 2.1))], [hedge, ease(0.3, 0.2, walk) * 0.9], [hedge, ease(1.42, 1.3, ring)], [soil, ease(1.2, 1.1, ring)], [flower, ease(1.2, 1.1, ring) * ease(0.2, 0.14, near) * (chance(...home) > 0.08 ? 1 : 0)]);
    },
  };
}

function dunes(plan) {
  const [sand, light, shade, crest, palm, wet, water, deep] = ["#e6c384", "#f3dba6", "#cf9a5c", "#fbebc2", "#8fae5a", "#c9a56a", "#4fc0c4", "#2590a6"].map(color);
  const wave = (x, z) => {
    const v = (z * 0.62 + x * 0.3 + Math.sin(x * 0.42 + 0.8) * 1.5 + 40) / 3.1;
    const t = v - Math.floor(v);
    return t < 0.74 ? (t / 0.74) ** 1.6 : 1 - ((t - 0.74) / 0.26) ** 0.8;
  };
  const calm = (x, z) => ease(0.1, 1.5, busy(plan, x, z));
  const [mx, mz] = plan.mark;
  const pool = (x, z) => Math.hypot(x - mx - 0.2, (z - mz - 0.2) * 1.15) - 1.5 + ripple(x, z) * 0.12;
  return {
    faceted: false,
    wet: () => false,
    skirt: "#cc9d63",
    rim: (a) => 1 / Math.sqrt((Math.cos(a) / 0.8) ** 2 + (Math.sin(a) / 1.02) ** 2) + 0.05 * swirl(a, 2, 0.9) + 0.02 * swirl(a, 7),
    height: (x, z) => wave(x, z) * calm(x, z) * 1.15 * ease(0.2, 1.4, pool(x, z)) - 0.22 * ease(0.1, -0.3, pool(x, z)),
    clear: (x, z) => pool(x, z) > 1,
    tint(x, z) {
      const up = wave(x, z) * calm(x, z);
      const lee = ease(0.06, -0.06, wave(x, z + 0.12) - wave(x, z)) * calm(x, z);
      const comb = ease(0.3, 0.9, Math.sin((z * 1.6 + x * 0.5 + ripple(x * 0.6, z * 0.6) * 1.4) * 5)) * 0.28;
      const off = pool(x, z);
      return layered(sand, [light, comb], [light, ease(0.2, 0.8, up) * 0.6], [shade, lee * ease(0.1, 0.4, up) * 0.75], [crest, ease(0.9, 0.99, up)], [palm, ease(1, 0.55, off + ripple(x * 2, z * 2) * 0.2)], [wet, ease(0.3, 0.2, off)], [water, ease(0.08, 0, off)], [deep, ease(-0.3, -1.1, off)]);
    },
  };
}

function savanna(plan) {
  const [gold, straw, olive, trail, mud, crack, water, deep, rock, rockDark] = ["#d2b254", "#e6cd7c", "#a9a24a", "#c08e54", "#a77c52", "#6f4f35", "#6fb3bd", "#3b8ba3", "#c2855a", "#8f5a3f"].map(color);
  const hole = (x, z) => Math.hypot((x + 1.5) / 1.35, z - 1.5) - 1.15 + ripple(x * 0.8, z * 0.8) * 0.14;
  const mounds = [[-7.6, 10.6, 1.5, 2.3], [7.4, 5.4, 1.1, 1.9], [7.2, -3.6, 1.7, 2.4], [-7.4, -8.2, 2.1, 2.7], [-1.6, -12.8, 1.9, 2.6], [0.2, 12.4, 0.8, 1.5]];
  const kopje = (x, z) => Math.max(0, ...mounds.map(([mx, mz, h, r]) => h * clamp(1.25 * (1 - Math.hypot(mx - x, mz - z) / r + ripple(x * 1.3, z * 1.3) * 0.16)))) * ease(0, 0.7, busy(plan, x, z));
  return {
    wet: () => false,
    faceted: false,
    skirt: "#b08a48",
    rim: (a) => 1 / Math.sqrt((Math.cos(a) / 1.13) ** 2 + (Math.sin(a) / 0.9) ** 2) + 0.018 * swirl(a, 6, 1),
    height: (x, z) => kopje(x + ripple(x, z) * 0.25, z) - 0.3 * ease(0.1, -0.5, hole(x, z)),
    clear: (x, z) => hole(x, z) > 1.7 && kopje(x, z) < 0.1,
    tint(x, z) {
      const off = hole(x, z);
      const { seam } = cells(x, z, 0.75);
      const tuft = cells(x + 9, z, 0.9);
      const up = kopje(x, z);
      const track = Math.min(pathGap(plan, x, z), Math.abs(z - 1.5 - Math.sin(x * 0.8) * 0.5) + (x > 1 ? 9 : 0));
      return layered(
        gold,
        [straw, ease(-0.1, 0.5, ripple(x * 0.5, z * 0.5))],
        [olive, ease(0.3, 0.12, tuft.near) * (chance(...tuft.home) > 0.45 ? 0.75 : 0)],
        [trail, ease(1.1, 0.5, track + ripple(x * 1.4, z * 1.4) * 0.2) * 0.8],
        [mud, ease(1.35, 1, off)],
        [crack, ease(1.3, 0.9, off) * ease(0.1, 0.03, seam)],
        [water, ease(0.12, 0.02, off)],
        [deep, ease(-0.15, -0.8, off)],
        [rock, ease(0.12, 0.3, up)],
        [rockDark, ease(0.15, 0.4, up) * ease(0.1, 0.6, ripple(x * 2.2, z * 2.2)) * 0.8],
      );
    },
  };
}

function cenote(plan) {
  const [leaf, bright, dark, moss, stone, wall, water, deep, glint] = ["#4d9f55", "#79c765", "#2f7b48", "#a6cf6c", "#d9cfae", "#8d8366", "#2fb9b0", "#0c6b84", "#b8f0e4"].map(color);
  const well = (x, z) => Math.hypot(x + 0.7, (z - 1.7) * 1.04) - 2.35 + ripple(x * 1.1, z * 1.1) * 0.12;
  return {
    wet: (x, z) => well(x, z) < 0,
    skirt: "#3d7f49",
    rim: (a) => 1.02 + 0.09 * swirl(a, 5, Math.PI / 2 - 0.4) - 0.015 * swirl(a, 10, 1),
    height: (x, z) => -1 * ease(0.05, -0.35, well(x, z)) + 0.28 * ease(0.75, 0.3, well(x, z)) * ease(-0.02, 0.2, well(x, z)),
    clear: (x, z) => well(x, z) > 1.5,
    tint(x, z) {
      const off = well(x, z);
      const crown = cells(x, z, 1.5);
      const pick = chance(...crown.home);
      const away = ease(0.2, 0.7, busy(plan, x, z));
      return layered(
        leaf,
        [pick > 0.62 ? bright : pick > 0.3 ? moss : dark, away * (pick > 0.62 ? 0.75 : 0.6)],
        [dark, away * ease(0.32, 0.05, crown.seam) * 0.85],
        [stone, ease(0.8, 0.6, off + ripple(x * 2.4, z * 2.4) * 0.12)],
        [wall, ease(0.16, 0.02, off)],
        [water, ease(-0.25, -0.34, off)],
        [deep, ease(-0.6, -1.9, off)],
        [glint, ease(0.82, 0.96, Math.sin(off * 7)) * ease(-0.3, -0.5, off) * 0.35],
      );
    },
  };
}

function wetland(plan) {
  const [moss, reed, mud, water, deep, pad, padDark, bloom, weed] = ["#6f9a58", "#97b562", "#6b5638", "#3f7f78", "#24555c", "#86c25a", "#5b9a48", "#f7a8c8", "#a9c94e"].map(color);
  const pools = [[1.2, 3, 4.2, 3], [6, -7.6, 4.4, 4.2], [-6.4, -5, 3.4, 3.2], [-7.4, 11.6, 4, 3], [8.6, 7.6, 3.4, 4.6], [0.2, 13.6, 4, 1.7], [-9, 4, 3, 3.4], [-8, -12.4, 4.4, 3], [2.6, -14, 4, 1.8], [9.6, 0.4, 2.6, 2.4]];
  const [mx, mz] = plan.mark;
  const pond = (x, z) => {
    const wobble = ripple(x * 0.9, z * 0.9) * 0.24;
    const water = Math.min(Math.hypot(x - mx - 0.2, z - mz) - 2.5, ...pools.map(([px, pz, w, d]) => (Math.hypot((px - x) / w, (pz - z) / d) - 1) * Math.min(w, d))) + wobble;
    return Math.max(water, 0.5 - penGap(plan, x, z));
  };
  return {
    wet: (x, z) => pond(x, z) < 0.05,
    skirt: "#5c6b42",
    rim: (a) => 0.98 + 0.045 * swirl(a, 4, 1.2) + 0.04 * swirl(a, 9, 0.4) + 0.03 * swirl(a, 15, 2),
    height: (x, z) => -0.34 * ease(0.2, -0.25, pond(x, z)),
    clear: (x, z) => pond(x, z) > 0.75,
    tint(x, z) {
      const off = pond(x, z);
      if (off < 0) {
        const leaf = cells(x, z, 1.05);
        const kind = chance(...leaf.home, 2);
        const afloat = ease(-0.12, -0.3, off) * (kind > 0.45 ? 1 : 0);
        return layered(water, [deep, ease(-0.3, -1.3, off)], [weed, ease(-0.3, -0.05, off + ripple(x * 2.6, z * 2.6) * 0.14) * 0.85], [padDark, afloat * ease(0.42, 0.38, leaf.near)], [pad, afloat * ease(0.36, 0.32, leaf.near)], [bloom, afloat * (kind > 0.8 ? 1 : 0) * ease(0.16, 0.11, leaf.near)]);
      }
      const blade = cells(x + 5, z, 0.6);
      return layered(moss, [reed, ease(0.18, 0.08, blade.near) * 0.8], [reed, ease(0.2, 0.6, ripple(x * 0.6, z * 0.6)) * 0.45], [mud, ease(0.7, 0.35, off + ripple(x * 2, z * 2) * 0.1)]);
    },
  };
}

function iceFloes(plan) {
  const [snow, drift, ice, edge, sea, deep] = ["#f8fcff", "#dcebf5", "#a9ddf0", "#6cc4e2", "#1e6f9c", "#114f7c"].map(color);
  const lands = [...plan.pens.map(([x, z]) => [x, z, 3.1]), [...plan.mark, 2.4]];
  const crackAt = (x, z) => {
    const wx = x + ripple(x * 0.3, z * 0.3) * 0.3;
    const { seam } = cells(wx + 60, z + 60, 4.3, 0.75);
    const solid = Math.min(...lands.map(([lx, lz, r]) => Math.hypot(lx - x, lz - z) - r));
    return Math.max(seam * 0.62 - 0.36, -solid * 0.8);
  };
  return {
    faceted: false,
    wet: (x, z) => crackAt(x, z) < 0,
    skirt: "#8fc6de",
    rim(a) {
      const side = TAU / 7;
      return (1.06 * Math.cos(side / 2)) / Math.cos(((a + 0.25) % side) - side / 2);
    },
    height: (x, z) => -0.5 * ease(0.06, -0.06, crackAt(x, z)) + 0.1 * ease(0.8, 1.6, crackAt(x, z)) * ease(0, 0.6, busy(plan, x, z)),
    clear: (x, z) => crackAt(x, z) > 0.75,
    tint(x, z) {
      const off = crackAt(x, z);
      if (off < 0) return layered(sea, [deep, ease(-0.1, -0.34, off)], [edge, ease(-0.12, -0.02, off)]);
      return layered(snow, [drift, ease(0, 0.5, Math.sin((x * 0.7 - z * 0.5 + ripple(x * 0.4, z * 0.4)) * 2.4)) * 0.7], [ice, ease(0.32, 0.12, off)], [edge, ease(0.09, 0.02, off)]);
    },
  };
}

function terraces(plan) {
  const [field, young, ripe, riser, lip, paddy, sprout, wild, canopy] = ["#4fae4b", "#74c654", "#a6d45a", "#7d6a3a", "#cfe681", "#6fc3b8", "#3f9a48", "#4da34c", "#358844"].map(color);
  const steps = 24;
  const tallest = 4;
  const climb = (x, z) => clamp((busy(plan, x, z) - 0.35 + ripple(x * 0.55, z * 0.55) * 0.3) / 0.72, 0, steps);
  const flooded = (step, x, z) => chance(step, Math.floor(x * 0.22 + 9) + Math.floor(z * 0.16 + 9) * 7, 4) > 0.6 && step > 0;
  return {
    wet: () => false,
    skirt: "#6f8a45",
    rim: (a) => 1 / Math.sqrt((Math.cos(a) / 0.86) ** 2 + (Math.sin(a) / 1.05) ** 2) + 0.03 * (Math.floor(((a + 0.3) / TAU) * 9) % 2),
    height(x, z) {
      const t = climb(x, z);
      const step = Math.floor(t);
      return 0.27 * Math.min(tallest, step + ease(0.8, 1, t - step));
    },
    clear: (x, z) => climb(x, z) > 0.9,
    tint(x, z) {
      const t = climb(x, z);
      const step = Math.min(Math.floor(t), steps - 1);
      const part = t >= steps ? 0.4 : t - step;
      const base = layered(field, [young, step % 2 ? 0.9 : 0.1], [ripe, step % 5 === 3 ? 0.8 : 0]);
      const rows = ease(0.35, 0.8, Math.sin(part * 22));
      const wetField = flooded(step, x, z) ? 1 : 0;
      const crown = cells(x, z, 1.1);
      const jungle = ease(4.6, 5.4, t + ripple(x * 1.2, z * 1.2) * 0.4);
      return layered(
        base,
        [paddy, wetField * 0.85],
        [sprout, rows * (step ? 0.45 : 0)],
        [lip, ease(0.7, 0.76, part) * 0.7],
        [riser, ease(0.79, 0.84, part) * 0.85],
        [wild, jungle],
        [canopy, jungle * ease(0.6, 0.35, crown.near) * (chance(...crown.home) > 0.4 ? 0.7 : 0.25)],
      );
    },
  };
}

function mosaic(plan) {
  const [lawn, light, cream, gold, coral, teal, joint] = ["#7cbf5c", "#93cd6c", "#f6ead0", "#f0b63c", "#e8705a", "#3f9f9a", "#d9c294"].map(color);
  const [cx, cz] = plan.mark;
  const star = (x, z) => {
    const a = Math.atan2(z - cz, x - cx) + Math.PI / 2;
    const slice = Math.abs((((a / TAU) * 5 + 10.5) % 1) - 0.5) * 2;
    return Math.hypot(x - cx, z - cz) / (2.7 + 2.1 * (1 - slice) ** 1.4);
  };
  return {
    ...LEVEL,
    skirt: "#6aa752",
    rim: (a) => 1 / Math.sqrt((Math.cos(a) / 1.2) ** 2 + (Math.sin(a) / 0.9) ** 2),
    clear: (x, z) => star(x, z) > 1.35,
    tint(x, z) {
      const far = Math.hypot(x - cx, z - cz);
      const a = Math.atan2(z - cz, x - cx);
      const s = star(x, z);
      const chip = cells(x, z, 0.36, 0.5);
      const grout = ease(0.07, 0.02, chip.seam) * 0.75;
      if (s < 1.14) {
        const tone = s > 1.02 ? coral : s > 0.92 ? cream : far < 2.5 ? cream : gold;
        return layered(tone, [teal, s < 0.92 && far > 2.3 && far < 2.6 ? 1 : 0], [joint, grout]);
      }
      const spoke = Math.min(...plan.pens.map(([px, pz]) => {
        const [dx, dz] = [px - cx, pz - cz];
        const t = clamp(((x - cx) * dx + (z - cz) * dz) / (dx * dx + dz * dz));
        return Math.hypot(cx + dx * t - x, cz + dz * t - z);
      }));
      const band = penGap(plan, x, z);
      if (band < 0.75) return layered(band > 0.52 ? coral : cream, [joint, grout]);
      const beds = Math.sin(a * 20) > 0 ? coral : gold;
      const garden = ease(0.2, 0.1, Math.abs(far - 9.8) - 0.55);
      const petal = ease(0.2, 0.13, cells(x, z, 0.45, 0.5).near);
      return layered(lawn, [light, Math.sin(far * 4.2) > 0 ? 1 : 0], [teal, garden * 0.55], [beds, garden * petal], [cream, ease(0.52, 0.46, spoke)], [joint, ease(0.52, 0.46, spoke) * grout]);
    },
  };
}

function moonlit(plan) {
  const [grass, dew, night, water, deep, silver, warm, violet, firefly] = ["#3f7566", "#56917a", "#2b5458", "#3a63a8", "#24407e", "#dfe9ff", "#f2c46a", "#7f6fc0", "#fff1a8"].map(color);
  const [mx, mz] = plan.mark;
  const moon = (x, z) => Math.max(Math.hypot(x - mx + 0.2, z - mz) - 4.6, 3.5 - Math.hypot(x - mx - 1.6, z - mz)) + ripple(x * 0.5, z * 0.5) * 0.06;
  const lamps = plan.pens.slice(1).map(([x, z], i) => [(x + plan.pens[i][0]) / 2, (z + plan.pens[i][1]) / 2]);
  return {
    wet: (x, z) => moon(x, z) < 0.04,
    skirt: "#2f5a57",
    rim: (a) => 1.03 - 0.34 * bump(a, 0, 0.32) + 0.05 * bump(a, 0.95, 0.12) + 0.05 * bump(a, TAU - 0.95, 0.12) + 0.01 * swirl(a, 6),
    height: (x, z) => -0.32 * ease(0.15, -0.2, moon(x, z)),
    clear: (x, z) => moon(x, z) > 0.8,
    tint(x, z) {
      const off = moon(x, z);
      const spark = cells(x, z, 1.25);
      const kind = chance(...spark.home, 8);
      if (off < 0) return layered(water, [deep, ease(-0.15, -0.7, off)], [silver, ease(-0.16, -0.04, off)], [silver, ease(0.12, 0.05, spark.near) * (kind > 0.35 ? 1 : 0)]);
      const glow = Math.min(...lamps.map(([lx, lz]) => Math.hypot(lx - x, lz - z)), penGap(plan, x, z) + 1.2);
      const bush = cells(x + 30, z, 0.7);
      return layered(grass, [dew, ease(0, 0.6, ripple(x * 0.6, z * 0.6)) * 0.6], [night, ease(0.2, 0.7, ripple(x * 0.45 + 5, z * 0.45)) * 0.7], [violet, ease(0.2, 0.12, bush.near) * (chance(...bush.home) > 0.68 ? 0.8 : 0)], [warm, ease(2.3, 0.3, glow) * 0.42], [firefly, ease(0.13, 0.06, spark.near) * (kind > 0.62 ? 1 : 0)], [silver, ease(0.16, 0.06, off)]);
    },
  };
}

function heartland(plan) {
  const [grass, light, wood, rose, pink, cream, bank, water, deep] = ["#74bb7c", "#97d08f", "#3f8a5a", "#e2566e", "#f79bb0", "#fff0e6", "#efdcae", "#62c0d8", "#2f8fb8"].map(color);
  const heart = (x, z, size) => {
    const u = Math.abs(x) / size;
    const v = -z / size;
    if (u + v > 1) return (Math.hypot(u - 0.25, v - 0.75) - Math.SQRT2 / 4) * size;
    return Math.sqrt(Math.min(u * u + (v - 1) ** 2, (u - Math.max(u + v, 0) / 2) ** 2 + (v - Math.max(u + v, 0) / 2) ** 2)) * Math.sign(u - v) * size;
  };
  const lake = (x, z) => heart(x + 0.1, z - 6, 5);
  return {
    wet: (x, z) => lake(x, z) < 0,
    skirt: "#569b63",
    rim: (a) => 1.02 + 0.1 * bump(a, Math.PI * 1.27, 0.2) + 0.1 * bump(a, Math.PI * 1.73, 0.2) - 0.16 * bump(a, Math.PI * 1.5, 0.035) + 0.1 * bump(a, Math.PI * 0.5, 0.05) - 0.07 * bump(a, Math.PI * 0.25, 0.09) - 0.07 * bump(a, Math.PI * 0.75, 0.09),
    height: (x, z) => -0.32 * ease(0.1, -0.2, lake(x, z)),
    clear: (x, z) => lake(x, z) > 1.7,
    tint(x, z) {
      const off = lake(x, z);
      if (off < 0) return layered(water, [deep, ease(-0.25, -1.1, off)], [cream, ease(-0.12, -0.03, off) * 0.9]);
      const bloom = cells(x, z, 0.46, 0.55);
      const crown = cells(x + 20, z, 1.6);
      const forest = ease(1.6, 2.4, busy(plan, x, z));
      const belt = ease(0.3, 0.38, off) * ease(1.35, 1.25, off + ripple(x * 2, z * 2) * 0.08);
      return layered(
        grass,
        [light, ease(0, 0.5, ripple(x * 0.6, z * 0.6)) * 0.8],
        [wood, forest * (0.35 + 0.4 * ease(0.4, 0.1, crown.seam))],
        [bank, ease(0.34, 0.26, off)],
        [wood, belt * 0.75],
        [chance(...bloom.home) > 0.9 ? rose : chance(...bloom.home) > 0.72 ? pink : cream, belt * ease(0.2, 0.12, bloom.near) * (chance(...bloom.home, 4) > 0.45 ? 1 : 0)],
      );
    },
  };
}

function archipelago({ pens, mark }, spots) {
  const [sea, shallow, foam, wet, sand, grass] = ["#1f7fa6", "#58c3c9", "#eafaf6", "#dcc48c", "#f3e0ae", "#8fbf63"].map(color);
  const lands = [...pens.map(([x, z]) => [x, z, 3.4]), [...mark, 2.5], ...spots.map(([x, z]) => [x, z, 1.45])];
  const shore = (x, z) => Math.min(...lands.map(([lx, lz, r]) => Math.hypot(lx - x, lz - z) - r)) + ripple(x, z) * 0.3;
  return {
    rim: (a) => 1 + 0.045 * Math.sin(a * 3 + 0.6) + 0.03 * Math.sin(a * 5 + 2),
    height: (x, z) => -0.42 * ease(-0.12, 0.7, shore(x, z)),
    wet: (x, z) => shore(x, z) > 0.1,
    tint(x, z) {
      const off = shore(x, z);
      if (off > 0) {
        const lines = ease(0.86, 0.95, Math.sin(off * 5.2 + ripple(x * 0.7, z * 0.7) * 1.5)) * ease(2.4, 0.6, off) * 0.35;
        return layered(shallow, [sea, ease(0.2, 2.6, off)], [foam, Math.max(lines, ease(0.22, 0.12, off))]);
      }
      return layered(sand, [wet, ease(-0.25, -0.05, off)], [grass, ease(-0.75, -0.95, off + ripple(x * 2, z * 2) * 0.12)]);
    },
  };
}

function riverside() {
  const course = curveThrough([[-26, 2], [-15, 6.6], [-9.5, 6.8], [-6, 5.8], [-3, 4.7], [0, 2.7], [3.6, 0.5], [7.4, -0.3], [11, 1.6], [16, 1.2], [26, 4]], 200);
  const bank = (x, z) => {
    let near = Infinity;
    for (const [px, pz] of course) near = Math.min(near, (px - x) ** 2 + (pz - z) ** 2);
    return Math.sqrt(near) - 1.05 + ripple(x * 0.8, z * 0.8) * 0.16;
  };
  const [deep, water, foam, mud, sand, grass, lush] = ["#2f86b0", "#5cb8d2", "#e9f8f8", "#a98f5f", "#d8c48c", "#7cc07a", "#68b06c"].map(color);
  return {
    rim: (a) => 1 - 0.1 * Math.exp(-((a - 0.6) ** 2) / 0.2) - 0.09 * Math.exp(-((a - 2.62) ** 2) / 0.05) + 0.035 * Math.sin(a * 4 + 1),
    height: (x, z) => -0.36 * ease(0.25, -0.3, bank(x, z)),
    wet: (x, z) => bank(x, z) < 0.05,
    clear: (x, z) => bank(x, z) > 0.6,
    tint(x, z) {
      const off = bank(x, z);
      if (off < 0) {
        const flow = ease(0.8, 0.95, Math.sin(off * 9 + ripple(x * 0.5, z * 0.5) * 2)) * 0.4;
        return layered(water, [deep, ease(-0.2, -0.95, off)], [foam, Math.max(flow, ease(-0.14, -0.05, off) * 0.9)]);
      }
      return layered(grass, [lush, ease(0.1, 0.5, ripple(x * 0.6 + 3, z * 0.6)) * 0.6], [sand, ease(0.5, 0.3, off)], [mud, ease(0.12, 0.02, off)]);
    },
  };
}

function highlands(plan) {
  const peaks = [[-8.2, -5.6, 4.6, 3.4], [-6.3, -10.6, 4.1, 3.5], [3.6, -13.1, 3.4, 3.3], [8, -8.6, 3.9, 3.4], [9.4, 0.4, 2.5, 2.7], [-10, 0.4, 2.4, 2.4], [-13, -14, 6, 5], [13, -15, 6.5, 5], [0.5, -20, 7, 6], [-14, 9, 3, 4], [14, 6, 3.6, 4]];
  const rise = (x, z) => {
    let top = 0;
    for (const [px, pz, h, r] of peaks) top = Math.max(top, h * clamp(1 - Math.hypot(px - x, pz - z) / r) ** 1.15);
    return top;
  };
  const lift = (x, z) => rise(x + ripple(x, z) * 0.35, z + ripple(z, x) * 0.35) * ease(0.15, 1.7, busy(plan, x, z));
  const [snow, rock, dark, moss, grass, meadow] = ["#f7fafc", "#9a9fa8", "#7c818c", "#7f9a5a", "#8fb36a", "#a3c479"].map(color);
  return {
    faceted: false,
    rim: (a) => 1 + 0.05 * Math.sin(a * 3 + 2.4) + 0.04 * Math.sin(a * 7) + 0.03 * Math.sin(a * 11 + 1),
    height: lift,
    wet: () => false,
    clear: (x, z) => rise(x, z) < 0.3,
    tint(x, z) {
      const up = lift(x, z) + ripple(x * 1.7, z * 1.7) * 0.22;
      return layered(grass, [meadow, ease(0.1, 0.5, ripple(x * 0.5, z * 0.5)) * 0.7], [moss, ease(0.15, 0.4, up)], [rock, ease(0.45, 0.7, up)], [dark, ease(0.3, 0.6, ripple(x * 2.2, z * 0.9)) * ease(0.6, 0.9, up) * 0.6], [snow, ease(1.85, 2.05, up)]);
    },
  };
}

export const WORLDS = {
  pradera: farmland, zoo: promenade, desierto: dunes, sabana: savanna, rio: riverside, selva: cenote, pantano: wetland,
  polo: iceFloes, jungla: terraces, granzoo: mosaic, islas: archipelago, noche: moonlit, montana: highlands, refugio: heartland, huerta: marketGarden,
};

export const terrainFor = (biome, plan, spots = []) => (WORLDS[biome] || WORLDS.pradera)(plan, spots);
