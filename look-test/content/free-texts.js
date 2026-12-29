const some = (sentence) => sentence.replace(/\bde el\b/g, "del").replace(/\ba el\b/g, "al");
const money = (amount) => "$" + Math.abs(amount).toLocaleString("es-AR");

export const freeTexts = {
  tasks: {
    title: "Encargo",
    variety: "Ten 3 especies felices",
    cub: "Dale 8 de 10 a una pareja: nacerá una cría",
    clean: "Vino una escuela: limpia 3 corrales en 1 minuto",
    heat: "Llega el calor: ponles sombra a todos",
    start: "Empezar",
    left: (seconds) => "Quedan " + seconds + "\u00a0s",
    waits: "Fama lista. Cumple el encargo para subir.",
    done: "¡Encargo cumplido!",
    again: "Casi. Puedes repetirlo cuando quieras.",
  },
  report: {
    title: (day) => "Día " + day,
    balance: (amount) => (amount < 0 ? "Hoy perdiste " : "Hoy ganaste ") + money(amount),
    mostSeen: (names) => "Lo más visto: " + names,
  },
  pull: {
    variety: "Ahora la variedad trae más gente",
    enough: (names) => "Ya vienen por " + names + ": trae otra especie",
    unseen: "Nadie llega a este corral",
    unseenSoon: (count) => (count === 1 ? "1 corral sin camino: pronto no dará dinero" : count + " corrales sin camino: pronto no darán dinero"),
    experts: "Especialistas",
  },
  comeback: {
    title: "Mientras no estabas, llegó alguien",
    rescue: (animal) => some("Cuida a " + animal + ". Se queda dos días."),
    rescued: "Ya está bien. ¡Vuelve a casa!",
    photo: (animal) => some("Hoy: una foto de " + animal),
    taste: { birds: "Hoy viene alguien que ama las aves", cats: "Hoy viene alguien que ama los felinos", bears: "Hoy viene alguien que ama los osos", savanna: "Hoy viene alguien que ama la sabana" },
    prize: (tickets) => "+" + tickets + " tickets y el sello de hoy",
  },
};
