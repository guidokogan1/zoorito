const joined = (sentence) => sentence.replace(/\bde el\b/g, "del").replace(/\ba el\b/g, "al");
const money = (amount) => "$" + Math.abs(amount).toLocaleString("es-AR");

const LANDS = { forest: "del bosque", savanna: "de la sabana", desert: "del desierto", jungle: "de la selva", ice: "del hielo", swamp: "del humedal" };
const GOALS = {
  variety: "3 especies felices",
  cub: "Una pareja con 8/10: nacerá una cría",
  grove: "Un bosque de 6 árboles con un banco",
  comfort: "Comida, bebida y baño para la gente",
  friends: "3 especies felices en un mismo corral",
  hill: "Una loma de 3 escalones para las cabras",
  photos: "Fotos de 3 especies felices",
};
const SHORT = { variety: "3 especies felices", cub: "Una cría", grove: "Un bosque con banco", comfort: "Comida, bebida y baño", friends: "3 especies juntas", hill: "Una loma para las cabras", photos: "3 fotos" };
const WORKS = { school: ["Escuela del zoo", "Una clase viene cada día", "Una clase cada día"], crew: ["Casa del equipo", "Trabajan el doble de rápido", "El doble de rápido"], train: ["Tren del zoo", "Trae más gente a todo corral", "Trae 20% más gente"] };

export const freeTexts = {
  tasks: {
    goal: (id, zone) => (id === "zone" ? "Una zona: 3 especies vecinas " + LANDS[zone] : GOALS[id]),
    short: (id, zone) => (id === "zone" ? "Zona " + LANDS[zone] : SHORT[id]),
    noPair: "Falta una pareja",
    forCub: { space: "Falta lugar para la cría", comida: "Falta comida para la cría", bebedero: "Falta agua para la cría" },
    closer: (zone) => "Acerca los " + LANDS[zone],
    full: "Falta lugar en el corral",
    wildLot: "Falta un lote con árboles",
    seeLots: "Ver lotes",
    movePen: "Mover corral",
    bench: "Al bosque le falta un banco",
    trees: (n) => (n === 1 ? "Falta 1 árbol cerca" : "Faltan " + n + " árboles cerca"),
    join: (names, herd) => names[4].toUpperCase() + names.slice(5) + " con " + herd,
    joinAny: "Falta otra especie ahí",
    done: "¡Encargo cumplido!",
  },
  works: {
    title: "Obras",
    name: (id) => WORKS[id][0],
    gives: (id) => WORKS[id][1],
    short: (id) => WORKS[id][2],
    pay: (amount) => "Pagar " + money(amount),
    next: (id, amount) => WORKS[id][0] + ": " + money(amount),
    building: "En obra",
    ready: "Lista",
    lack: (amount) => "Te faltan " + money(amount),
    open: (id) => "¡Obra lista! " + WORKS[id][0],
  },
  wish: {
    add: "Trae una especie nueva",
    came: "¡Especie nueva!",
    fame: (names, n) => names + ": +" + n + " de fama",
    toy: "Un juguete los renueva",
    land: "Hay lugar para crecer",
    bigger: "Más corral los renueva",
  },
  report: {
    balance: (amount) => (amount < 0 ? "Hoy perdiste " : "Hoy ganaste ") + money(amount),
    offers: (n) => (n === 1 ? "1 propuesta" : n + " propuestas"),
    mostSeen: (names) => "Lo más visto: " + names,
    noRoad: (n) => (n === 1 ? "1 corral sin camino no paga" : n + " corrales sin camino no pagan"),
  },
  pull: {
    variety: "Ahora la variedad trae más gente",
    enough: "Otra especie traerá más gente",
    unseen: "Nadie llega a este corral",
    lay: (amount) => "Hacer por " + money(amount),
    short: (n) => (n === 1 ? "Falta 1 casilla de camino" : "Faltan " + n + " casillas de camino"),
    noRoad: (count) => (count === 1 ? "1 corral sin camino" : count + " corrales sin camino"),
    unseenSoon: (count) => (count === 1 ? "1 corral sin camino pronto no dará dinero" : count + " corrales sin camino pronto no darán dinero"),
  },
  comeback: {
    rescue: (animal) => joined("Cuida a " + animal + ": con 8/10 volverá a casa"),
    rescueNow: "Llévalo a 8/10",
    photo: (names) => joined("Hoy quieren una foto de " + names),
    photoNow: (name) => "Foto de " + (name.length > 20 ? name.split(" ")[0] : name),
    fan: (names) => joined("Hoy viene un fan de " + names),
    fanTitle: "Visita de hoy",
    fanShort: "Viene un fan",
    gives: (tickets, sp) => (sp ? "Con 8/10 deja " : "Deja ") + tickets + " tickets",
    tasteNow: { birds: "Falta un ave", cats: "Falta un felino", bears: "Falta un oso", savanna: "Falta uno de la sabana" },
    prize: (tickets) => "+" + tickets + " tickets",
    thanks: "¡Se fue feliz!",
  },
};
