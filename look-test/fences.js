export const PERKS = {
  earn: 1.15,
  grow: 0.5,
  water: 0.5,
  dirt: 0.5,
  sick: 0.5,
  beauty: 3,
};

export const PEN_DESIGNS = {
  clasico: { n: "Clásico", h: 1.9, post: 1, rail: 1, rails: [0.6, 1.15, 1.7], tile: 0 },
  rustico: { n: "Rústico", h: 1.55, post: 1.45, rail: 1.6, rails: [0.62, 1.22], tile: -3, perk: "cheap" },
  vidrio: { n: "De vidrio", h: 2.05, post: 0.8, rail: 0.62, rails: [0.3, 1.92], fill: "glass", tint: ["#d3dde1", "#eef4f5"], tile: 6, perk: "earn" },
  rejas: { n: "Con rejas", h: 2.3, post: 1.05, rail: 0.7, rails: [0.36, 2.02], fill: "bars", tint: ["#363c42", "#565f67"], tile: 4, perk: "safe" },
  seto: { n: "De arbusto", h: 1.8, post: 1.1, rail: 0.7, rails: [0.5, 1.05], fill: "hedge", natural: true, tile: 5, perk: "beauty" },
  piedra: { n: "De piedra", h: 1.75, post: 1.9, rail: 0.7, rails: [0.5, 1.05], fill: "stone", natural: true, tint: ["#a8a395", "#97917f"], tile: 5, perk: "water" },
  bambu: { n: "De bambú", h: 2.1, post: 1.15, rail: 0.8, rails: [0.42, 1.72], fill: "cane", tint: ["#a98a45", "#c9ad62"], tile: 4, perk: "dirt" },
  estancia: { n: "De rancho", h: 1.9, post: 1.5, rail: 0.72, rails: [0.4, 0.82, 1.24, 1.66], tile: 3, perk: "grow" },
  alto: { n: "Alto", h: 2.3, post: 1.2, rail: 1.2, rails: [0.58, 1.26, 1.94], tile: 3, perk: "sick" },
};

export const designFor = (pen) => PEN_DESIGNS[pen.design] || PEN_DESIGNS.clasico;
export const hasPerk = (pen, perk) => designFor(pen).perk === perk;
export const perkOf = (pen, perk) => (hasPerk(pen, perk) ? PERKS[perk] : 1);
export const fenceExtra = (pen, tiles) => designFor(pen).tile * tiles;
export const refitCost = (pen, design, tiles) => Math.max(0, fenceExtra({ design }, tiles) - fenceExtra(pen, tiles));
export const fenceBeauty = (pens) => {
  const n = pens.filter((pen) => hasPerk(pen, "beauty")).length;
  return (PERKS.beauty * (1 - Math.pow(0.8, n))) / 0.2;
};

export function fenceLook(pen, inUse, skins) {
  const { tint } = designFor(pen);
  if (!skins[pen.skin] && tint) return { key: "tint:" + tint, skin: null, post: tint[0], rail: tint[1], posts: [] };
  const skin = skins[pen.skin] ? pen.skin : skins[inUse] ? inUse : "madera";
  const { c, posts = [] } = skins[skin];
  return { key: skin, skin, post: c[0], rail: c[1], posts };
}

export function fenceSwatches(pen, inUse, skins, owns) {
  const { tint, natural } = designFor(pen);
  if (natural) return [];
  const { skin: worn } = fenceLook(pen, inUse, skins);
  const own = tint ? [{ id: "", name: "Su color", colors: tint, on: worn === null }] : [];
  const mine = Object.entries(skins).filter(([id]) => owns("cerco:" + id) || id === worn);
  return [...own, ...mine.map(([id, { n, c, posts }]) => ({ id, name: n, colors: posts ? posts.slice(0, 3) : c, on: id === worn }))];
}
