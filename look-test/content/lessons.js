const LAST_BASIC = "granapertura";
const count = (S, sp) => S.anims.filter((one) => one.sp === sp).length;
const things = (S, t) => S.objs.filter((one) => one.t === t).length;
const decor = (S, t) => (S.deco || []).filter((one) => one.t === t).length;
const homes = (S, n) => S.encs.length >= n;
const during = (k) => (S) => S.ev?.k === k;
const looked = (S) => !!S.did?.sheet;

const inLevel = (id, at, ...steps) => ({ id, at, steps });
const onEvent = (id, k, ...steps) => ({ id, known: LAST_BASIC, when: during(k), steps });

export const createLessons = (game) => [
  onEvent("fuga", "escape", { t: "¡Se escapó! Tócalo rápido y vuelve.", beast: "suelto", done: (S) => S.ev?.k !== "escape" }),
  onEvent("lluvia", "lluvia", { t: "Con lluvia viene menos gente. Pasa pronto.", hold: 7000 }),
  onEvent("excursion", "escuela", { t: "Una excursión: por un rato ganas más.", hold: 7000 }),
  { id: "donacion", known: LAST_BASIC, when: (S) => !!S.did?.donacion, steps: [{ t: "Una vecina donó dinero. Úsalo en tus metas.", point: "goals", hold: 7000, done: (S) => !!S.did?.goals }] },
  onEvent("escasez", "hambre", { t: "La comida rinde la mitad. Pon otra.", tool: "o:comida", hold: 12000 }),
  onEvent("apagon", "apagon", { t: "Se fue la luz. Con tres faroles nadie se va.", hold: 9000 }),
  {
    id: "nota",
    at: LAST_BASIC,
    when: (S) => S.anims.length >= 5 && game.happyAll() >= 5,
    steps: [
      { t: "Cada corral tiene nota. Con 7 están cómodos.", hold: 7000 },
      { t: "Un juguete la sube. Pon uno.", tool: "o:juguete", pen: "first", done: (S) => things(S, "juguete") >= 1 },
    ],
  },
  inLevel(
    "pozo",
    "elpozo",
    { t: "El pozo da un solo bebedero. Haz un corral.", tool: "recinto", box: [1, 1, 5, 3], done: (S) => homes(S, 1) },
    { t: "Los camellos beben poco: con uno les alcanza.", tool: "o:agua", pen: "new", done: (S) => things(S, "agua") >= 1 },
  ),
  inLevel("sombra", "cabrasalsol", { t: "El sol los agota. Ponles una sombrilla.", tool: "o:sombra", pen: "camello", done: (S) => things(S, "sombra") >= 1 }),
  inLevel("lagunas", "eloasis", { t: "Solo hay tres casillas de agua: una por corral.", hold: 9000 }),
  inLevel(
    "manada",
    "lamanada",
    { t: "Las cebras viven en manada. Trae más.", tool: "a:cebra", pen: "cebra", done: (S) => count(S, "cebra") >= 5 },
    { t: "Las gacelas pueden vivir con ellas.", hold: 7000, done: (S) => count(S, "gacela") >= 1 },
  ),
  inLevel(
    "hojas",
    "cuelloslargos",
    { t: "Las jirafas comen hojas. Pon un árbol dentro.", tool: "d:arbol", pen: "cebra", done: (S) => decor(S, "arbol") >= 1 },
  ),
  inLevel("nadadores", "elrio", { t: "El hipopótamo vive en el agua. Pinta mucha.", hold: 9000 }),
  inLevel("solitario", "eloso", { t: "El oso vive solo. Haz su corral antes.", tool: "recinto", box: [2, 1, 5, 4], done: (S) => S.encs.length > 0 }),
  inLevel(
    "entrada",
    "loquedicelagente",
    { t: "Ahora la gente paga y opina. Mira qué dice.", point: "visitors", done: (S) => !!S.did?.visitors },
    { t: "Resuelve la queja que más se repite.", hold: 12000 },
    { t: "Prueba a subir un poco la entrada.", point: "price", done: (S) => S.price != null },
  ),
  inLevel(
    "faroles",
    "lunallena",
    { t: "De noche, la gente solo camina con luz.", tool: "d:farol", done: (S) => decor(S, "farol") >= 1 },
    { t: "Cada farol alumbra tres casillas por lado.", hold: 7000 },
    { t: "Los mapaches quieren árboles y algo de agua.", hold: 7000 },
  ),
  inLevel(
    "subir",
    "paraarriba",
    { t: "Los íbices quieren trepar. Haz su corral.", tool: "recinto", box: [1, 1, 4, 3], done: (S) => homes(S, 1) },
    { t: "Pasa el dedo: cada pasada sube un escalón.", desk: "Arrastra: cada pasada sube un escalón.", tool: "h:subir", pen: "new", done: () => game.stepsUp >= 4 },
    { t: "Pasa otra vez y sube más. Llega a 12.", done: () => game.stepsUp >= 12 },
  ),
  inLevel("cima", "lacima", { t: "El leopardo quiere una casilla a tres escalones.", hold: 9000 }),
  inLevel("altura", "vecinosapretados", { t: "Aquí se crece hacia arriba: tres escalones, una casilla.", hold: 9000 }),
  inLevel(
    "silencio",
    "elpangolin",
    { t: "Caminos y puestos hacen ruido. Hazlo lejos.", tool: "recinto", box: [1, 1, 3, 3], done: (S) => homes(S, 1) },
    { t: "Lo rojo es ruido. Deja un solo lado así.", hold: 8000 },
  ),
  inLevel(
    "crias",
    "ellince",
    { t: "Dos linces felices pueden criar. Haz su corral.", tool: "recinto", box: [2, 1, 4, 4], done: (S) => homes(S, 2) },
    { t: "Trae dos linces adultos.", tool: "a:lince", pen: "new", done: (S) => count(S, "lince") >= 2 },
    { t: "Con 10/10 los dos, nace una cría. Mira qué falta.", look: "lince", hold: 15000, done: looked },
  ),
];
