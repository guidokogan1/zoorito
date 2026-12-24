// Textos compartidos. Las probabilidades y los efectos pertenecen a la simulación.
export const eventCards = {
  real: {
    ty: "reto",
    i: "real",
    h: "Desafío",
    t: "Te eligió el comité",
    d: "La Sociedad Protectora del Ciervo Real te confía uno, rarísimo. Va a ser la estrella del zoo y recauda como seis, pero es exigente: corral propio, pasto, un juguete y un zoo lindo.",
    go: "Ubicarlo",
  },
  nessie: {
    ty: "reto",
    i: "nessie",
    h: "Leyenda",
    t: "¡Vieron algo en el lago!",
    d: "Nessie busca un lugar tranquilo. Necesita una laguna de 4×4 o más para ella sola, y árboles cerca. Va a ser la estrella del zoo.",
    go: "Darle un lago",
  },
  escape: {
    ty: "malo",
    i: "run",
    h: "Mala suerte",
    t: "¡Se escapó un animal!",
    d: "Saltó el cerco y anda suelto por el zoo. La gente se asusta y corre, y mientras más tardás más visitantes se van. Tocalo rápido o te cobran multa.",
    go: "¡A buscarlo!",
  },
  hambre: {
    ty: "malo",
    i: "comida",
    h: "Mala suerte",
    t: "Escasea la comida",
    d: "El proveedor se atrasó: por un minuto cada comida rinde la mitad y los animales se enojan. Sumá comida o aguantá.",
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
    t: "Se largó a llover",
    d: "Durante 45 segundos viene la mitad de la gente.",
  },
  apagon: {
    ty: "malo",
    i: "bolt",
    h: "Mala suerte",
    t: "Apagón",
    d: "Se cortó la luz y se hizo de noche por 40 segundos. Con 3 faroles o más la gente se queda igual.",
  },
  escuela: {
    ty: "bueno",
    i: "bus",
    h: "Buena suerte",
    t: "Excursión escolar",
    d: "Llegó un micro lleno de chicos: recaudás 50% más durante un minuto.",
  },
  donacion: {
    ty: "bueno",
    i: "coin",
    h: "Buena suerte",
    t: "Una donación",
    d: "Una vecina que viene todos los domingos dejó plata para el zoo.",
  },
  cria: {
    ty: "bueno",
    i: "heart",
    h: "Buena suerte",
    t: "¡Nació una cría!",
    d: "Una de tus parejas tuvo un bebé. Viene gratis y no necesita más lugar.",
  },
  viral: {
    ty: "risa",
    i: "note",
    h: "Qué risa",
    t: "¡Se hizo viral!",
    d: "Alguien filmó a uno de tus animales bailando y explotó en redes: el doble de recaudación por 30 segundos.",
  },
  influencer: {
    ty: "reto",
    i: "cam",
    h: "Desafío",
    t: "Viene una influencer",
    d: "Sacale una foto linda al zoo en el próximo minuto: botón Foto y después Sacar foto.",
    go: "Dale",
  },
  inspector: {
    ty: "reto",
    i: "clip",
    h: "Desafío",
    t: "Inspección sorpresa",
    d: "En un minuto llega el inspector: todos los animales tienen que estar felices. Si está todo bien, premio. Si no, multa.",
    go: "Aceptar",
  },
};

export const warningSeconds = 15;
export const cardGapSeconds = 60;
export const cardIdleSeconds = 2.5;
export const counterActions = {
  calor: ["o:sombra", "Poné sombrillas en los corrales."],
  apagon: ["d:farol", "Con 3 faroles la gente se queda."],
  hambre: ["o:comida", "Sumá comida en los corrales."],
};
export function eventMessage(detail, warning) {
  return warning ? detail + " Llega en " + warningSeconds + " segundos." : detail;
}
