import { gardenExtras } from "./extras.js";

const of = (section) => Object.entries(gardenExtras).filter(([, item]) => (item.s || "gente") === section).map(([id]) => id);
export const NEWS = {
  id: "2612b",
  title: "Llegaron novedades",
  groups: [
    { title: "8 animales", detail: "En Mi zoo y desde el mundo 10", sprites: ["pavoreal", "puma", "suricata", "lobomarino", "gallina", "conejo", "hormiguero", "puercoespin"] },
    { title: `${of("arboles").length + of("nat").length} árboles y plantas`, detail: "En Construir, Decoración", sprites: ["cerezo", "jacaranda", "palmera", "sauce", "girasoles", "cactus"] },
    { title: `${of("gente").length} cosas para tu zoo`, detail: "En Decoración y Servicios", sprites: ["calesita", "heladeria", "glorieta", "topiario", "fotos", "picnic"] },
  ],
  skins: { title: "Cercos y entradas", detail: "En la Tienda, con tickets", fences: ["celeste", "rosa", "arcoiris"], entries: ["florida", "blanca"] },
};
