// Textos compartidos. Las probabilidades y los efectos pertenecen a la simulación.
export const eventCards = {
  real: {
    ty: "reto",
    i: "real",
    h: "Desafío",
    t: "Te eligió el comité",
    d: "Te confían un ciervo real. Atrae como seis animales, pero es exigente.",
    go: "Ubicarlo",
  },
  nessie: {
    ty: "reto",
    i: "nessie",
    h: "Leyenda",
    t: "¡Vieron algo en el lago!",
    d: "Nessie busca un lugar tranquilo. Necesita una laguna de 4×4 o más para ella sola, y árboles cerca. Será la estrella del zoo.",
    go: "Darle un lago",
  },
  escape: {
    ty: "malo",
    i: "run",
    h: "Mala suerte",
    t: "¡Se escapó un animal!",
    d: "Anda suelto y la gente se asusta. Tócalo rápido o pagarás una multa.",
    go: "¡Vamos!",
  },
  hambre: {
    ty: "malo",
    i: "comida",
    h: "Mala suerte",
    t: "Escasea la comida",
    d: "El camión se retrasó: por un minuto cada comida rinde la mitad.",
  },
  calor: {
    ty: "malo",
    i: "sunh",
    h: "Mala suerte",
    t: "Ola de calor",
    d: "Un minuto de calor fuerte: los animales piden sombrillas.",
  },
  lluvia: {
    ty: "malo",
    i: "cloud",
    h: "Mala suerte",
    t: "Empezó a llover",
    d: "Durante 45 segundos viene la mitad de la gente.",
  },
  apagon: {
    ty: "malo",
    i: "bolt",
    h: "Mala suerte",
    t: "Apagón",
    d: "Se fue la luz por 40 segundos. Con 3 faroles o más, la gente se queda.",
  },
  escuela: {
    ty: "bueno",
    i: "bus",
    h: "Buena suerte",
    t: "Excursión escolar",
    d: "Llegó un autobús lleno de niños: ganas 50% más durante un minuto.",
  },
  donacion: {
    ty: "bueno",
    i: "coin",
    h: "Buena suerte",
    t: "Una donación",
    d: "Una vecina que viene todos los domingos dejó dinero para el zoo.",
  },
  cria: {
    ty: "bueno",
    i: "heart",
    h: "Buena suerte",
    t: "¡Nació una cría!",
    d: "Una de tus parejas tuvo un bebé. Crecerá con ellos en el corral.",
  },
  viral: {
    ty: "risa",
    i: "note",
    h: "Qué risa",
    t: "¡Se hizo viral!",
    d: "Un video de tu zoo es viral. Ganas el doble por 30 segundos.",
  },
  influencer: {
    ty: "reto",
    i: "cam",
    h: "Desafío",
    t: "Viene una influencer",
    d: "Tómale una foto bonita al zoo en el próximo minuto.",
    go: "Vamos",
  },
  inspector: {
    ty: "reto",
    i: "clip",
    h: "Desafío",
    t: "Inspección sorpresa",
    d: "Llega en un minuto. Si todos están felices, hay premio; si no, multa.",
    go: "Aceptar",
  },
};

export const cubTitle = (name) => "¡Nació una cría de " + name + "!";
export const warningSeconds = 15;
export const cardGapSeconds = 60;
export const cardIdleSeconds = 2.5;
export const counterActions = {
  calor: ["o:sombra", "Pon sombrillas en los corrales."],
  apagon: ["d:farol", "Con 3 faroles la gente se queda."],
  hambre: ["o:comida", "Pon comida en los corrales."],
};
export function eventMessage(detail, warning) {
  return warning ? detail + " Llega en " + warningSeconds + " segundos." : detail;
}
