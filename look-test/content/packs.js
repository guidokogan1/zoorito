const item = (name, price, b, where, plural, description) => ({ name, price, b, where, plural, description });
export const PACKS = {
  navidad: {
    n: "Navidad",
    p: 60,
    d: "Todo nevado, con caramelo y gorros rojos.",
    hats: "Gorros de Papá Noel para la gente",
    wears: { cerco: "baston", toldo: "navidad", entrada: "nevada" },
    items: {
      xmas: item("Árbol de Navidad", 60, 6, "any", "árboles de Navidad", "Con bolas, luces y estrella."),
      regalos: item("Regalos", 30, 3, "out", "regalos", "Una pila de paquetes con moño."),
      muneco: item("Muñeco de nieve", 40, 4, "out", "muñecos de nieve", "Con bufanda, sombrero de copa y zanahoria."),
    },
  },
  piratas: {
    n: "Piratas",
    p: 70,
    d: "Un barco, un tesoro y todos con sombrero de capitán.",
    hats: "Sombreros de pirata para la gente",
    wears: { cerco: "soga", toldo: "piratas", entrada: "piratas" },
    items: {
      barcoPirata: item("Barco pirata", 180, 13, "out", "barcos piratas", "Con velas a rayas y cañones."),
      cofre: item("Cofre del tesoro", 60, 5, "out", "cofres del tesoro", "Lleno de monedas de oro."),
      banderaPirata: item("Bandera pirata", 35, 4, "out", "banderas piratas", "Se ve desde todo el zoo."),
    },
  },
  dinos: {
    n: "Dinosaurios",
    p: 70,
    d: "Huesos, un volcán y un huevo que se está abriendo.",
    hats: "Crestas de dinosaurio para la gente",
    wears: { cerco: "huesos", toldo: "dinos", entrada: "dinos" },
    items: {
      esqueleto: item("Esqueleto gigante", 160, 12, "out", "esqueletos gigantes", "Un tiranosaurio de museo, entero."),
      volcan: item("Volcán", 130, 10, "out", "volcanes", "Con lava y humo. No quema."),
      nidoDino: item("Nido de dinosaurio", 55, 5, "out", "nidos de dinosaurio", "Uno ya salió del huevo."),
    },
  },
  brujas: {
    n: "Noche de brujas",
    p: 60,
    d: "Calabazas con cara y sombreros en punta.",
    hats: "Sombreros de bruja para la gente",
    wears: { cerco: "embrujado", toldo: "brujas", entrada: "brujas" },
    items: {
      calabazas: item("Calabazas", 35, 4, "out", "calabazas", "Tres con cara y una sin tallar."),
      caldero: item("Caldero", 60, 5, "out", "calderos", "Hierve algo verde que burbujea."),
      espantapajaros: item("Espantapájaros", 50, 5, "out", "espantapájaros", "Al cuervo no le da miedo."),
    },
  },
  cumple: {
    n: "Cumpleaños",
    p: 60,
    d: "Pastel de tres pisos, globos y gorros de colores.",
    hats: "Gorros de fiesta para la gente",
    wears: { cerco: "confeti", toldo: "cumple", entrada: "cumple" },
    items: {
      torta: item("Pastel gigante", 110, 9, "out", "pasteles gigantes", "Tres pisos y cinco velas."),
      globos: item("Ramo de globos", 30, 4, "out", "ramos de globos", "Nueve globos atados a un regalo."),
      pinata: item("Piñata", 50, 5, "out", "piñatas", "Una estrella llena de caramelos."),
    },
  },
  espacio: {
    n: "Espacio",
    p: 80,
    d: "Un cohete, un visitante de otro planeta y antenas para todos.",
    hats: "Antenas de marciano para la gente",
    wears: { cerco: "galactico", toldo: "espacio", entrada: "espacio" },
    items: {
      cohete: item("Cohete", 170, 12, "out", "cohetes", "Listo para despegar."),
      platillo: item("Plato volador", 140, 10, "out", "platos voladores", "Dentro hay alguien que saluda."),
      planeta: item("Planeta con anillos", 70, 6, "out", "planetas con anillos", "Con dos lunas y estrellas."),
    },
  },
};
export const packItems = Object.fromEntries(Object.entries(PACKS).flatMap(([pack, { items }]) => Object.entries(items).map(([id, one]) => [id, { ...one, pack }])));
export const wornHats = (worn) => (worn === true ? "navidad" : Object.hasOwn(PACKS, worn || "") ? worn : "");
export const wearsAll = (use, id) => wornHats(use.gorros) === id && Object.entries(PACKS[id].wears).every(([kind, skin]) => use[kind] === skin);
