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
  escape: {
    title: (art, name) => "¡Se escapó " + art + " " + name + "!",
    hud: (art, name) => "Se escapó " + art + " " + name,
    hint: (art, name) => "Tocá " + (art === "una" ? "a la " : "al ") + name,
  },
  pen: {
    edit: "Editar el corral",
    done: "Listo",
    grow: (cost) => "Agrandar (" + cost + ")",
    shrink: "Achicar",
    move: "Mover el corral",
    remove: "Eliminar el corral",
    guide: (name) => "Ficha de " + name,
    moveAnimal: "Llevar a otro corral",
    sell: (gain) => "Vender (+" + gain + ")",
    giveBack: "Devolver",
  },
  tutorial: {
    careIntro:
      "Desde ahora la comida y el agua <b>se gastan</b> y los animales <b>ensucian</b>. Nadie lo hace solo: hay que contratar un cuidador y un limpiador.",
  },
};
