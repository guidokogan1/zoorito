const joined = (sentence) => sentence.replace(/\bde el\b/g, "del").replace(/\ba el\b/g, "al");
const money = (amount) => "$" + Math.abs(amount).toLocaleString("es-AR");

export const freeTexts = {
  tasks: {
    goal: {
      variety: "3 especies felices",
      cub: "Una pareja con 8/10: nacerá una cría",
      zone: "Una zona: 3 especies vecinas del bosque",
      grove: "Un bosque de 6 árboles con un banco",
    },
    noPair: "Falta una pareja",
    forCub: { space: "Falta lugar para la cría", comida: "Falta comida para la cría", bebedero: "Falta agua para la cría" },
    closer: { forest: "Acerca los del bosque", savanna: "Acerca los de la sabana", desert: "Acerca los del desierto", jungle: "Acerca los de la selva", ice: "Acerca los del hielo", swamp: "Acerca los del humedal" },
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
