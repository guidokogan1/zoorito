const LAST_BASIC = "granapertura";
const count = (S, sp) => S.anims.filter((one) => one.sp === sp).length;
const things = (S, t) => S.objs.filter((one) => one.t === t).length;
const decor = (S, t) => (S.deco || []).filter((one) => one.t === t).length;
const homes = (S, n) => S.encs.length >= n;
const during = (k) => (S) => S.ev?.k === k;
const looked = (S) => !!S.did?.sheet;
const areaFor = (S, sp) => S.encs.filter((pen) => S.anims.some((one) => one.sp === sp && one.enc === pen.id)).reduce((sum, pen) => sum + pen.w * pen.h, 0);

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
    { t: "Con un bebedero alcanza.", hold: 7000 },
    { t: "Lo que falta es lugar.", look: "camello", done: (S) => looked(S) || homes(S, 2) || areaFor(S, "camello") > 15 },
  ),
  inLevel("achicar", "cabrasalsol", { t: "Les sobra lugar: achícalo.", shrink: "camello", done: (S) => homes(S, 2) || areaFor(S, "camello") < 45 }),
  { id: "sombra", at: "cabrasalsol", when: (S) => count(S, "cabra") > 0, steps: [{ t: "El sol cansa a las cabras.", tool: "o:sombra", pen: "cabra", done: (S) => things(S, "sombra") >= 1 || game.happy(S, "cabra") > 0 }] },
  inLevel("risco", "sed", { t: "Junto al risco hay sombra.", hold: 8000 }),
  inLevel("lagunas", "eloasis", { t: "En la orilla beben gratis.", hold: 8000 }, { t: "Lejos, pinta una de agua.", hold: 8000 }),
  inLevel(
    "manada",
    "lamanada",
    { t: "Las cebras van en manada.", tool: "a:cebra", pen: "cebra", done: (S) => count(S, "cebra") >= 5 },
    { t: "¿Gacelas con ellas, o no?", hold: 8000, done: (S) => count(S, "gacela") >= 1 },
  ),
  inLevel("hojas", "cuelloslargos", { t: "Las jirafas comen hojas.", hold: 8000 }, { t: "Del bosque, o de un árbol.", hold: 8000 }),
  inLevel("juntar", "masterreno", { t: "Comprar: fácil y caro.", hold: 8000 }, { t: "Juntar corrales: más barato.", hold: 8000 }),
  inLevel("mudanza", "elcazador", { t: "¿Quién bebe de la charca?", hold: 8000 }, { t: "Una mudanza trae otra.", hold: 8000 }),
  inLevel("nadadores", "elrio", { t: "Lo azul: ahí llega el río.", hold: 7000 }, { t: "Llámalo y mira.", point: "river", done: (S) => !!S.tide?.n }),
  inLevel("crecida", "temporadadelluvias", { t: "Lo azul: se van a mojar.", hold: 7000 }, { t: "El agua no sube escalones.", hold: 7000 }),
  inLevel("solitario", "eloso", { t: "Si subes uno, moja a otro.", hold: 7000 }, { t: "La zanja se traga el agua.", tool: "d:zanja", done: (S) => decor(S, "zanja") > 0 }),
  inLevel("orilla", "eltigre", { t: "No cruza puentes, pero nada.", hold: 7000 }, { t: "Dale un corral en la orilla.", tool: "recinto", box: [6, 0, 4, 4], done: (S) => S.encs.length > 2 }),
  inLevel("canal", "loscarpinchos", { t: "Cava hasta el corral.", tool: "d:canal", done: (S) => decor(S, "canal") > 0 }, { t: "Que moje un tercio.", hold: 8000, done: (S) => !!S.got?.[0] }),
  inLevel("reparto", "patasenelagua", { t: "Le queda poca agua.", point: "river", hold: 7000 }, { t: "Tapar un canal la devuelve.", hold: 7000, now: true }),
  { id: "rincon", at: "eltapir", when: (S) => count(S, "tapir") > 0, steps: [{ t: "Lo naranja: desde ahí miran.", hold: 7000, now: true }] },
  inLevel("lluvia", "losquenosemojan", { t: "Lo azul se va a inundar.", hold: 7000 }, { t: "El agua no sube escalones.", hold: 7000 }),
  inLevel("prueba", "elgranestero", { t: "Primero lluvia, luego seca.", hold: 7000 }),
  inLevel("deshielo", "losrenos", { t: "Lo azul se va a derretir.", hold: 7000 }, { t: "Múdalos antes del calor.", hold: 7000, done: (S) => !!S.tide?.n }, { t: "Un toldo guarda el hielo.", tool: "d:toldo", done: (S) => decor(S, "toldo") > 0 }),
  inLevel("paso", "lamanadaylobos", { t: "Lo rojo: por ahí vienen.", hold: 7000 }),
  inLevel("segundo", "elosopolar", { t: "Habrá dos deshielos.", hold: 7000 }, { t: "El segundo llega más lejos.", hold: 7000, now: true }),
  inLevel("ola", "oladecalor", { t: "Sombra: fresco y hielo.", hold: 7000 }),
  inLevel("tercera", "granrio", { t: "El río crece tres veces.", hold: 7000 }),
  inLevel("mediaSombra", "eljaguar", { t: "Media casa con sombra.", hold: 7000 }, { t: "Los pequeños crecen luego.", tool: "d:brote", done: (S) => decor(S, "brote") > 0 }),
  inLevel("deHojas", "losgorilas", { t: "Cada gorila come un árbol.", hold: 7000 }, { t: "Sin hojas, no da sombra.", hold: 7000 }),
  inLevel("lasRamas", "escapistas", { t: "Trepan por las ramas.", hold: 7000, done: (S) => !!S.got?.[0] }, { t: "En el centro no molestan.", hold: 7000, done: (S) => !!S.got?.[0] }),
  inLevel("elSolGira", "lasombradelaselva", { t: "De tarde, la sombra gira.", hold: 7000 }, { t: "Tapir: mañana. Tigre: tarde.", hold: 9000, done: (S) => !!S.tide?.n }),
  inLevel("lasMaquinas", "corazondelaselva", { t: "Lleva gente a las máquinas.", hold: 7000, done: (S) => !!S.drove?.length }),
  inLevel("elegirSeis", "todoslosmundos", { t: "Entran seis. Tú eliges.", hold: 7000 }),
  inLevel("sinMiradas", "laentradacara", { t: "Un corral sin miradas.", hold: 7000 }, { t: "Arbustos o lejos del camino.", hold: 7000 }),
  inLevel("atasco", "findesemanalargo", { t: "Lo rojo no deja pasar.", hold: 9000 }),
  inLevel("enLaPuerta", "lagranapertura", { t: "Esperan en la puerta.", hold: 7000 }, { t: "¿Con quién pueden vivir?", hold: 7000 }),
  inLevel("sieteCorrales", "elzoomasgrande", { t: "Más de 7 corrales es mucho.", hold: 7000 }),
  inLevel("aburridos", "losbabuinos", { t: "Quieren 3 juegos distintos.", hold: 7000, done: (S) => !!S.got?.[0] }, { t: "Junto a la valla, trepan.", hold: 7000, done: (S) => !!S.got?.[0] }),
  inLevel("miradas", "elrinoceronte", { t: "Lo naranja: desde ahí miran.", hold: 7000, done: (S) => !!S.got?.[0] }, { t: "Miran lo que está más cerca.", hold: 7000, done: (S) => !!S.got?.[0] }),
  inLevel("escondido", "elciervoreal", { t: "Que nadie lo vea.", hold: 7000, done: (S) => !!S.got?.[0] }, { t: "Los demás traen el dinero.", hold: 7000 }),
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
