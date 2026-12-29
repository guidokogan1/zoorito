const joined = (sentence) => sentence.replace(/\bde el\b/g, "del").replace(/\ba el\b/g, "al");
const money = (amount) => "$" + Math.abs(amount).toLocaleString("es-AR");

const LANDS = { forest: "del bosque", savanna: "de la sabana", desert: "del desierto", jungle: "de la selva", ice: "del hielo", swamp: "del humedal" };
const GOALS = { variety: "3 especies felices", cub: "Una pareja con 8/10: nacerá una cría", grove: "Un bosque de 6 árboles con un banco" };
const SHORT = { variety: "3 especies felices", cub: "Una cría", grove: "Un bosque con banco" };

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
    bench: "Al bosque le falta un banco",
    trees: (n) => (n === 1 ? "Falta 1 árbol cerca" : "Faltan " + n + " árboles cerca"),
    done: "¡Encargo cumplido!",
  },
  wish: {
    add: "Trae una especie nueva",
    toy: "Un juguete los renueva",
    land: "Hay lugar para crecer",
    bigger: "Más corral los renueva",
  },
  report: {
    balance: (amount) => (amount < 0 ? "Hoy perdiste " : "Hoy ganaste ") + money(amount),
    offers: (n) => (n === 1 ? "1 propuesta" : n + " propuestas"),
    mostSeen: (names) => "Lo más visto: " + names,
  },
  pull: {
    variety: "Ahora la variedad trae más gente",
    enough: "Otra especie traerá más gente",
    unseen: "Nadie llega a este corral",
    noRoad: (count) => (count === 1 ? "1 corral sin camino" : count + " corrales sin camino"),
    unseenSoon: (count) => (count === 1 ? "1 corral sin camino pronto no dará dinero" : count + " corrales sin camino pronto no darán dinero"),
  },
  comeback: {
    title: "Mientras no estabas, llegó alguien",
    rescue: (animal) => joined("Cuida a " + animal + ": con 8/10 volverá a casa"),
    rescueNow: "Llévalo a 8/10",
    photo: (names) => joined("Hoy quieren una foto de " + names),
    photoNow: (name) => "Foto de " + (name.length > 20 ? name.split(" ")[0] : name),
    taste: { birds: "Hoy viene un fan de las aves", cats: "Hoy viene un fan de los felinos", bears: "Hoy viene un fan de los osos", savanna: "Hoy viene un fan de la sabana" },
    tasteNow: { birds: "Falta un ave", cats: "Falta un felino", bears: "Falta un oso", savanna: "Falta uno de la sabana" },
    prize: (tickets) => "+" + tickets + " tickets",
    thanks: "¡Se fue feliz!",
  },
};
