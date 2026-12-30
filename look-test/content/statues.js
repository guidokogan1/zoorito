const statue = (sp, n, p, price, b, plural, description) => ({ n, p, name: n, price, b, where: "out", plural, description, sp });

export const STATUES = {
  estatuaLeon: statue("leon", "León dorado", 80, 170, 12, "leones dorados", "Con la pata sobre el mundo."),
  estatuaElefante: statue("elefante", "Elefante de bronce", 90, 180, 13, "elefantes de bronce", "La trompa en alto trae suerte."),
  estatuaJirafa: statue("jirafa", "Jirafa de cobre", 80, 170, 12, "jirafas de cobre", "Se ve desde la entrada."),
  estatuaGorila: statue("gorila", "Gorila de obsidiana", 70, 150, 11, "gorilas de obsidiana", "Piensa y no dice en qué."),
  estatuaOso: statue("oso", "Oso de granito", 70, 150, 11, "osos de granito", "De pie, casi toca el farol."),
  estatuaPanda: statue("panda", "Panda de mármol", 60, 140, 10, "pandas de mármol", "Se sentó y no se movió más."),
  estatuaFlamenco: statue("flamenco", "Flamenco rosa", 60, 130, 10, "flamencos rosas", "Piedra rosa, en una sola pata."),
  estatuaTortuga: statue("tortuga", "Tortuga de jade", 50, 120, 9, "tortugas de jade", "Lleva cien años llegando."),
  estatuaPinguino: statue("pinguino", "Pingüino plateado", 50, 120, 9, "pingüinos plateados", "Abre las alas para la foto."),
  estatuaCapibara: statue("carpincho", "Capibara dorado", 90, 180, 13, "capibaras dorados", "La mandarina también es de oro."),
};
