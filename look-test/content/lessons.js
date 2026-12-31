const LAST_BASIC = "granapertura";
const count = (S, sp) => S.anims.filter((one) => one.sp === sp).length;
const things = (S, t) => S.objs.filter((one) => one.t === t).length;
const decor = (S, t) => (S.deco || []).filter((one) => one.t === t).length;
const homes = (S, n) => S.encs.length >= n;
const during = (k) => (S) => S.ev?.k === k;
const looked = (S) => !!S.did?.sheet;

const inLevel = (id, at, ...steps) => ({ id, at, steps });

export const createLessons = (game) => [
  { id: "fuga", known: LAST_BASIC, when: during("escape"), steps: [{ t: "¡Se escapó! Tócalo.", beast: "suelto", mute: true, done: (S) => S.ev?.k !== "escape" }] },
  {
    id: "nota",
    at: "reydelasabana",
    when: (S) => S.anims.length >= 5 && game.happyAll() >= 5,
    steps: [
      { t: "Con nota 7, están cómodos.", hold: 7000 },
      { t: "Un juguete sube la nota.", tool: "o:juguete", pen: "first", done: (S) => things(S, "juguete") >= 1 },
    ],
  },
  inLevel(
    "pozo",
    "elpozo",
    { t: "El pozo da un bebedero.", tool: "recinto", box: [1, 1, 5, 3], done: (S) => homes(S, 1) },
    { t: "Al camello le alcanza uno.", tool: "o:agua", pen: "new", done: (S) => things(S, "agua") >= 1 },
  ),
  inLevel("sombra", "cabrasalsol", { t: "El sol los agota.", tool: "o:sombra", pen: "camello", done: (S) => things(S, "sombra") >= 1 }),
  inLevel("lagunas", "eloasis", { t: "Agua: 1 casilla por corral.", hold: 9000 }),
  inLevel(
    "manada",
    "lamanada",
    { t: "Las cebras van en manada.", tool: "a:cebra", pen: "cebra", done: (S) => count(S, "cebra") >= 5 },
    { t: "Las gacelas viven con ellas.", hold: 7000, done: (S) => count(S, "gacela") >= 1 },
  ),
  inLevel(
    "hojas",
    "cuelloslargos",
    { t: "Las jirafas comen hojas.", tool: "d:arbol", pen: "cebra", done: (S) => decor(S, "arbol") >= 1 },
  ),
  inLevel("nadadores", "elrio", { t: "El hipopótamo vive en agua.", hold: 9000 }),
  inLevel("solitario", "eloso", { t: "El oso vive solo.", tool: "recinto", box: [2, 1, 5, 4], done: (S) => S.encs.length > 0 }),
  inLevel(
    "entrada",
    "loquedicelagente",
    { t: "La gente paga y opina.", point: "visitors", done: (S) => !!S.did?.visitors },
    { t: "Atiende la mayor queja.", hold: 12000 },
    { t: "¿Pagarán un poco más?", point: "price", done: (S) => S.price != null },
  ),
  inLevel(
    "faroles",
    "lunallena",
    { t: "De noche necesitan luz.", tool: "d:farol", done: (S) => decor(S, "farol") >= 1 },
    { t: "Un farol cubre 3 casillas.", hold: 7000 },
    { t: "Mapaches: árboles y agua.", hold: 7000 },
  ),
  inLevel(
    "subir",
    "paraarriba",
    { t: "Los íbices quieren trepar.", tool: "recinto", box: [1, 1, 4, 3], done: (S) => homes(S, 1) },
    { t: "Cada pasada sube un escalón.", tool: "h:subir", pen: "new", done: () => game.stepsUp >= 4 },
    { t: "Sube hasta 12 escalones.", done: () => game.stepsUp >= 12 },
  ),
  inLevel("cima", "lacima", { t: "El leopardo pide una cima.", hold: 9000 }),
  inLevel("altura", "vecinosapretados", { t: "3 escalones = 1 casilla.", hold: 9000 }),
  inLevel(
    "silencio",
    "elpangolin",
    { t: "Lejos del ruido.", tool: "recinto", box: [1, 1, 3, 3], done: (S) => homes(S, 1) },
    { t: "Lo rojo es ruido.", hold: 8000 },
  ),
  inLevel(
    "crias",
    "ellince",
    { t: "Dos linces pueden criar.", tool: "recinto", box: [2, 1, 4, 4], done: (S) => homes(S, 2) },
    { t: "Entran dos linces.", tool: "a:lince", pen: "new", done: (S) => count(S, "lince") >= 2 },
    { t: "Con nota 10 nace una cría.", look: "lince", hold: 15000, done: looked },
  ),
  inLevel(
    "zanahorias",
    "laszanahorias",
    { t: "El puesto va en el camino.", tool: "d:zanahorias", done: (S) => decor(S, "zanahorias") >= 1 },
    { t: "Dales tú una, a pie.", point: "walk", done: (S) => Object.keys(S.fed?.mine || {}).length > 0 },
  ),
  inLevel("paseo", "losquepasean", { t: "Déjalas salir a pasear.", point: "stroll", sp: "gallina", look: "gallina", done: (S) => S.encs.some((pen) => Object.values(pen.stroll || {}).some(Boolean)) }),
];
