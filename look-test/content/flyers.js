const flyer = (n, p, description) => ({ n, p, description });

export const FLYERS = {
  globo: flyer("Globo aerostático", 50, "Un oso saluda desde la canasta."),
  dirigible: flyer("Dirigible", 60, "Pasea despacio y sin apuro."),
  avioneta: flyer("Avioneta con cartel", 80, "Lleva el nombre de tu zoo."),
  grullas: flyer("Grullas de papel", 40, "Cinco hojas que aprendieron a volar."),
  dragon: flyer("Dragón de papel", 70, "Cruza el cielo como una cinta."),
  ballena: flyer("Ballena voladora", 90, "Confundió el cielo con el mar."),
};
