export const wasteCount = (n) => (n === 1 ? "1 residuo" : n + " residuos");

export const strings = {
  care: {
    clean: "Limpio",
    cleanAction: (n) => "Limpiar " + wasteCount(n),
    cleanRow: wasteCount,
  },
  visitors: {
    wantDecor: "Falta decoración",
    wantDecorHint: "Decorá al lado de los caminos: flores, árboles y una fuente.",
    barePens: "Hay corrales sin pasto",
  },
  tutorial: {
    careIntro:
      "Desde ahora la comida y el agua <b>se gastan</b> y los animales <b>ensucian</b>. Cuando arriba de un corral aparezca <b>Reponer</b> o <b>Limpiar</b>, tocalo.",
  },
};
