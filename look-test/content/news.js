import { PACKS } from "./packs.js";

export const NEWS = {
  id: "2612p",
  title: "5 paquetes nuevos",
  groups: Object.entries(PACKS)
    .filter(([id]) => id !== "navidad")
    .map(([, { n, d, items }]) => ({ title: n, detail: d, sprites: Object.keys(items) })),
};
