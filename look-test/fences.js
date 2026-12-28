export const PEN_DESIGNS = {
  clasico: { n: "Clásico", h: 1.9, post: 1, rail: 1, rails: [0.6, 1.15, 1.7] },
  vidrio: { n: "De vidrio", h: 2.05, post: 0.8, rail: 0.62, rails: [0.3, 1.92], fill: "glass", tint: ["#d3dde1", "#eef4f5"] },
  rejas: { n: "Con rejas", h: 2.3, post: 1.05, rail: 0.7, rails: [0.36, 2.02], fill: "bars", tint: ["#363c42", "#565f67"] },
  rustico: { n: "Rústico", h: 1.55, post: 1.45, rail: 1.6, rails: [0.62, 1.22] },
  estancia: { n: "Estancia", h: 1.9, post: 1.5, rail: 0.72, rails: [0.4, 0.82, 1.24, 1.66] },
  alto: { n: "Alto", h: 2.3, post: 1.2, rail: 1.2, rails: [0.58, 1.26, 1.94] },
};

export const designFor = (pen) => PEN_DESIGNS[pen.design] || PEN_DESIGNS.clasico;

export function fenceLook(pen, inUse, skins) {
  const { tint } = designFor(pen);
  if (!skins[pen.skin] && tint) return { key: "tint:" + tint, skin: null, post: tint[0], rail: tint[1], posts: [] };
  const skin = skins[pen.skin] ? pen.skin : skins[inUse] ? inUse : "madera";
  const { c, posts = [] } = skins[skin];
  return { key: skin, skin, post: c[0], rail: c[1], posts };
}

export function fenceSwatches(pen, inUse, skins, owns) {
  const { tint } = designFor(pen);
  const { skin: worn } = fenceLook(pen, inUse, skins);
  const own = tint ? [{ id: "", name: "Su color", colors: tint, on: worn === null }] : [];
  const mine = Object.entries(skins).filter(([id]) => owns("cerco:" + id) || id === worn);
  return [...own, ...mine.map(([id, { n, c, posts }]) => ({ id, name: n, colors: posts ? posts.slice(0, 3) : c, on: id === worn }))];
}
