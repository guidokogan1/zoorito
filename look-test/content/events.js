// Textos compartidos. Las probabilidades y los efectos pertenecen a la simulación.
export const eventCards = {
  real: {
    ty: "reto",
    i: "real",
    h: "Desafío",
    t: "Te eligió el comité",
    d: "Te confían un ciervo real. Es exigente.",
    go: "Ubicarlo",
  },
  nessie: {
    ty: "reto",
    i: "nessie",
    h: "Leyenda",
    t: "¡Vieron algo en el lago!",
    d: "Nessie quiere una laguna de 4×4 para ella sola.",
    go: "Hacer laguna",
  },
  escape: {
    ty: "malo",
    i: "run",
    h: "Mala suerte",
    t: "¡Se escapó un animal!",
    d: "Tócalo rápido o pagarás una multa.",
    go: "¡Vamos!",
  },
  hambre: {
    ty: "malo",
    i: "comida",
    h: "Mala suerte",
    t: "Escasea la comida",
    over: "Ya hay comida de sobra.",
    d: "Por un minuto, la comida rinde la mitad.",
  },
  calor: {
    ty: "malo",
    i: "sunh",
    h: "Mala suerte",
    t: "Ola de calor",
    over: "Refrescó: pasó el calor.",
    d: "Por un minuto, todos quieren sombra.",
  },
  lluvia: {
    ty: "malo",
    i: "cloud",
    h: "Mala suerte",
    t: "Empezó a llover",
    now: "Lluvia",
    over: "Paró de llover.",
    d: "Por 45 segundos viene menos gente.",
  },
  apagon: {
    ty: "malo",
    i: "bolt",
    h: "Mala suerte",
    t: "Apagón",
    over: "Volvió la luz.",
    d: "Con 3 faroles, la gente se queda.",
  },
  escuela: {
    ty: "bueno",
    i: "bus",
    h: "Buena suerte",
    t: "Excursión escolar",
    over: "Terminó la excursión escolar.",
    d: "Ganas 50% más durante un minuto.",
  },
  donacion: {
    ty: "bueno",
    i: "coin",
    h: "Buena suerte",
    t: "Una donación",
    d: "La vecina de los domingos dejó dinero.",
  },
  cria: {
    ty: "bueno",
    i: "heart",
    h: "Buena suerte",
    t: "¡Nació una cría!",
    d: "Crecerá con sus padres en el corral.",
  },
  viral: {
    ty: "risa",
    i: "note",
    h: "Qué risa",
    t: "¡Se hizo viral!",
    d: "Ganas el doble por 30 segundos.",
    over: "Ya pasó la moda. Vuelves a ganar lo normal.",
  },
  influencer: {
    ty: "reto",
    i: "cam",
    h: "Desafío",
    t: "Viene una influencer",
    d: "Tómale una foto bonita al zoo. Tienes un minuto.",
    go: "Vamos",
  },
  inspector: {
    ty: "reto",
    i: "clip",
    h: "Desafío",
    t: "Inspección sorpresa",
    d: "Un minuto. Todos felices: +$300. Si no, multa de $150.",
    go: "Que pase",
    no: "Hoy no",
  },
};

export const schoolDetail = (names) => "Vienen a ver " + names + ". Ganas 50% más.";
export const cubTitle = (name) => "¡Nació una cría de " + name + "!";
export const warningSeconds = 15;
export const cardGapSeconds = 60;
export const cardIdleSeconds = 2.5;
export const counterActions = {
  calor: ["o:sombra", "Pon sombrillas en los corrales."],
  apagon: ["d:farol", "Con 3 faroles, la gente se queda."],
  hambre: ["o:comida", "Pon comida en los corrales."],
};
export function eventMessage(detail, warning) {
  return warning ? "Empieza en " + warningSeconds + " segundos. " + detail : detail;
}
