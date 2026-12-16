import { care } from "./care.js";
export const groups = [
  [
    "Cuidado · mejoras del corral",
    [
      ["comidaAuto", "Comida automática"],
      ["bebederoGrande", "Bebedero grande"],
      ["puerta", "Puerta de servicio"],
      ["refugio", "Refugio"],
      ["loma", "Loma"],
      ["cueva", "Cueva de roca"],
      ["velaSombra", "Sombrilla grande"],
      ["madriguera", "Madriguera"],
      ["barro", "Revolcadero de barro"],
      ["pileta", "Pileta profunda"],
      ["aspersor", "Aspersor de niebla"],
      ["cuarentena", "Rincón de cuarentena"],
      ["comidaAlta", "Comida en altura"],
      ["nido", "Nido"],
      ["aguaFria", "Agua fría con hielo"],
      ["cartel", "Cartel educativo"],
    ],
  ],
  [
    "Cuidado · juguetes",
    [
      ["pelotaGrande", "Pelota grande"],
      ["trepar", "Tronco para trepar"],
      ["hamaca", "Cuerdas y hamaca"],
      ["rompecabezas", "Rompecabezas de comida"],
      ["rascador", "Poste para rascar"],
      ["rocasCalientes", "Rocas calientes"],
      ["hieloPescado", "Hielo con pescado"],
      ["heno", "Montón de heno"],
    ],
  ],
  [
    "Servicios",
    [
      ["tiendaRegalos", "Tienda de regalos"],
      ["mirador", "Mirador"],
      ["juegos", "Juegos para chicos"],
      ["cafe", "Café con mesas"],
      ["estacionCuidadores", "Estación de cuidadores"],
    ],
  ],
  [
    "Decoración",
    [
      ["tacho", "Tacho de basura"],
      ["estatua", "Estatua del zoo"],
      ["arco", "Arco de flores"],
      ["banderines", "Banderines"],
      ["faroColor", "Farol de colores"],
    ],
  ],
];
export const objects = {
  ...Object.fromEntries(Object.entries(care).map(([k, v]) => [k, v.name])),
  arbol: "Árbol",
  arbusto: "Arbusto",
  banco: "Banco",
  flores: "Flores",
  fuente: "Fuente",
  piedra: "Piedra",
  pino: "Pino",
  tronco: "Tronco",
  ...Object.fromEntries(groups.flatMap(([, list]) => list)),
};
