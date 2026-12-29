import { createLevels } from "../content/levels.js";
import { eventCards } from "../content/events.js";
// Cada patrón registra su contrato, guía y ejemplos junto al componente que ejercita.
import { SP } from "../animal-catalog.js";
import { objects } from "../content/objects.js";
export const species = Object.fromEntries(Object.entries(SP).map(([k, s]) => [k, s.name]));
export { objects };
export const patternPages = {},
  patternStories = {};
export const patternLabels = {
  moneyText: "Saldo",
  income: "Ingresos",
  out: "Gastos",
  tip: "Consejo",
  visitors: "Visitas",
  happy: "Felicidad",
  beauty: "Belleza",
  title: "Título",
  goal: "Objetivo",
  progress: "Avance (%)",
  stars: "Estrellas",
  active: "Selección",
  animals: "Animales habilitados",
  detail: "Detalle",
  effects: "Efectos",
  music: "Música",
  trouble: "Algo anda mal",
  big: "Texto grande",
  saved: "Zoo guardado",
  checked: "Activado",
  have: "Disponible",
  need: "Necesario",
  count: "Animales",
  alert: "Alerta",
  action: "Acción",
  value: "Valor",
  balance: "Tickets disponibles",
  price: "Precio",
  time: "Tiempo restante",
  species: "Especie",
  object: "Objeto",
  poor: "Saldo insuficiente",
  locked: "Bloqueado",
  pulse: "Destacado",
  level: "Nivel",
  hard: "Difícil",
  current: "Nivel actual",
  mode: "Iluminación",
  step: "Paso",
  total: "Total de pasos",
  mood: "Ánimo",
  badge: "Necesidad",
  section: "Contenido",
  capacity: "Capacidad",
  photo: "Vista",
  toneEvent: "Tipo",
  free: "Modo libre",
  unlock: "Nueva herramienta",
  extra: "Segunda meta",
  bonus: "Tercera meta",
  first: "Primera cumplida",
  second: "Segunda cumplida",
  third: "Tercera cumplida",
  progressText: "Progreso de la primera",
  next: "Hay otro nivel",
  restart: "Exige reinicio",
  eventKey: "Carta",
  tickets: "Tickets",
  warning: "Aviso de 15 segundos",
  customTitle: "Reemplazar título",
  customDetail: "Reemplazar texto",
  terrain: "Terreno",
};
let group = "Indicadores";
function define(id, title, icon, fields, guide, cases) {
  const rows = cases.map(([key, title, expect, props = {}]) => ({ key, title, expect, props }));
  patternPages[id] = {
    group,
    title,
    icon,
    fields,
    desc: guide,
    guide: rows[0].expect,
    check: rows
      .slice(1)
      .map((s) => s.expect)
      .join(" "),
  };
  patternStories[id] = rows;
}
define(
  "guia",
  "Guía del tutorial",
  "note",
  { step: 3, total: 5, detail: "Tu caballo tiene sed. Pon un bebedero en el corral." },
  "Una indicación corta explica qué hacer en el mapa.",
  [
    ["agua", "Sed", "Usa el número de paso para mostrar el avance."],
    [
      "unico",
      "Paso único",
      "Una instrucción aislada omite el contador.",
      { step: 1, total: 1, detail: "Elige una casilla libre." },
    ],
  ],
);
define(
  "aviso",
  "Aviso temporal",
  "note",
  { detail: "12 casillas · 120" },
  "Confirmaciones breves que dejan libre el tablero.",
  [
    ["costo", "Precio", "El costo se mantiene visible mientras dura el gesto."],
    [
      "ocupado",
      "Lugar ocupado",
      "El aviso explica cómo continuar.",
      { detail: "Ese lugar ya está ocupado. Elige otra casilla." },
    ],
  ],
);
group = "Navegación";
define(
  "menu",
  "Tu zoo",
  "feliz",
  { trouble: false, free: false },
  "Todo lo del zoo, siempre en el mismo orden y con su número a la derecha.",
  [
    ["resumen", "Todo bien", "Cada fila dice qué es y su número."],
    ["problema", "Algo anda mal", "La fila se pone en rojo y dice qué falta.", { trouble: true }],
    ["libre", "Modo libre", "Fama, Otros zoos y la carta van juntos después de la línea.", { free: true }],
  ],
);
define(
  "confirmar",
  "Confirmación de riesgo",
  "borrar",
  {
    title: "¿Reiniciar el nivel?",
    detail: "Pierdes el avance de esta partida. Los demás niveles se conservan.",
    label: "Reiniciar",
  },
  "La acción destructiva explica qué se pierde y ofrece una salida.",
  [
    ["reinicio", "Reinicio", "Cancelar y cerrar conservan el estado."],
    [
      "borrar",
      "Eliminar corral",
      "El texto advierte qué ocurre con los animales.",
      {
        title: "¿Eliminar el corral?",
        detail: "Se trasladan los animales y se quita todo lo que hay en el corral.",
        label: "Eliminar",
      },
    ],
  ],
);
define(
  "ajustes",
  "Ajustes",
  "gear",
  { effects: 0.8, music: 0.6, level: true, big: false, saved: false },
  "Todo lo del juego: mapa, reinicio, sonido, pantalla y tu partida.",
  [
    ["inicio", "Inicial", "Los cambios de esta muestra son locales."],
    [
      "guardado",
      "Con partida",
      "La opción de empezar de cero aparece solo si hay partida.",
      { saved: true, effects: 0 },
    ],
    ["mapa", "Desde el mapa", "Sin Mapa ni Reiniciar.", { level: false }],
    ["grande", "Lectura grande", "Revisa el espacio entre acciones.", { big: true }],
  ],
);
define(
  "interruptor",
  "Interruptor",
  "check",
  { label: "Sonido", checked: true },
  "Preferencias binarias con nombre y estado accesible.",
  [
    ["si", "Activado", "La etiqueta se mantiene al cambiar de estado."],
    ["no", "Desactivado", "El botón muestra No y anuncia el estado desactivado.", { checked: false }],
  ],
);
group = "Hábitats";
define(
  "medidor",
  "Medidor de cuidado",
  "bebedero",
  { label: "Agua", have: 1, need: 2 },
  "Disponibilidad frente a la necesidad del corral.",
  [
    ["falta", "Insuficiente", "La barra y la cifra indican cuánto falta."],
    ["completo", "Cubierto", "El exceso nunca desborda la barra.", { have: 3 }],
    ["cero", "Sin demanda", "Con demanda cero no hay división por cero.", { have: 0, need: 0 }],
  ],
);
define(
  "animo",
  "Ánimo del animal",
  "feliz",
  {
    mood: { feliz: "Feliz", regular: "Regular", enojado: "Enojado" },
    badge: { none: "Ninguna", agua: "Agua", comida: "Comida", sombra: "Sombra" },
  },
  "El gesto y el símbolo indican cómo está el animal.",
  [
    ["bien", "Feliz", "La expresión positiva se reconoce sin color."],
    ["regular", "Con hambre", "Revisa el ícono secundario.", { mood: "regular", badge: "comida" }],
    ["sed", "Con sed", "El gesto de enojo debe seguir visible.", { mood: "enojado", badge: "agua" }],
  ],
);
group = "Economía y progreso";
define(
  "entrada",
  "Precio de entrada",
  "ticket",
  { value: 5 },
  "Modificá el valor de la entrada de a una moneda.",
  [
    ["normal", "Normal", "Cada toque cambia el valor una unidad."],
    ["minimo", "Mínimo", "No se puede bajar de una moneda.", { value: 1 }],
  ],
);
define("fama", "Reputación", "fama", { value: 3 }, "Cinco estrellas con relleno fraccionario.", [
  ["tres", "Intermedia", "El valor accesible coincide con el relleno."],
  ["media", "Fracción", "La última estrella admite decimales.", { value: 4.5 }],
  ["inicio", "Inicio", "La escala se conserva aunque esté vacía.", { value: 0 }],
]);
define(
  "tienda",
  "Precio en tickets",
  "ticket",
  { price: 60, balance: 120 },
  "La tienda indica si alcanzan los tickets disponibles.",
  [
    ["ok", "Disponible", "Usa el símbolo de tickets para distinguir la moneda."],
    ["falta", "Sin tickets", "El precio se destaca cuando falta saldo.", { balance: 0 }],
  ],
);
define(
  "evento",
  "Evento activo",
  "bolt",
  {
    title: "Ola de calor",
    detail: "Agrega sombra al corral",
    time: "00:45",
    toneEvent: { malo: "Adverso", bueno: "Favorable", reto: "Desafío" },
  },
  "El estado del evento se lee sin abrir un diálogo.",
  [
    ["calor", "Calor", "El tiempo restante acompaña la indicación."],
    [
      "visitas",
      "Visitas",
      "Un evento favorable cambia de tono.",
      { title: "Excursión escolar", detail: "Más visitantes", toneEvent: "bueno" },
    ],
    [
      "reto",
      "Desafío",
      "Los retos muestran el objetivo pendiente.",
      { title: "Inspector", detail: "2 de 3 grupos felices", time: "00:10", toneEvent: "reto" },
    ],
  ],
);
define(
  "nivel",
  "Nodo del mapa",
  "map",
  { level: 1, title: "Primer corral", stars: 2, current: false, hard: false, locked: false },
  "Acceso a cada nivel y sus recompensas.",
  [
    ["ganado", "Superado", "La cantidad de estrellas refleja el resultado."],
    ["actual", "En curso", "El nivel actual se destaca en el camino.", { current: true, stars: 0 }],
    [
      "cerrado",
      "Bloqueado",
      "El candado deshabilita la entrada.",
      { level: 4, locked: true, hard: true, title: "Ola de calor" },
    ],
  ],
);
define(
  "foto",
  "Modo foto",
  "cam",
  { mode: { Atardecer: "Atardecer", Día: "Día" } },
  "Iluminación, captura y salida sobre el paisaje.",
  [
    ["sol", "Atardecer", "Alterná la luz antes de disparar."],
    ["dia", "Día", "En la muestra, la captura solo informa la acción.", { mode: "Día" }],
  ],
);
group = "Partida";
// Solo metadatos. La escena aporta las herramientas y los cálculos al iniciar el juego.
const levelData = createLevels([]);
const campaign = levelData.map(({ name, hard, news, goals }, idx) => ({
  title: name,
  level: idx + 1,
  hard: !!hard,
  detail: news || "",
  goal: goals[0].t,
  extra: goals[1].t,
  bonus: goals[2].t,
}));
const firstLevel = campaign[0];
const baseLevel = { level: firstLevel.level, title: firstLevel.title, hard: firstLevel.hard };
const targets = { goal: firstLevel.goal, extra: firstLevel.extra, bonus: firstLevel.bonus };
define(
  "inicio",
  "Inicio del nivel",
  "map",
  { ...firstLevel, free: false, unlock: false },
  "Presentá el objetivo principal antes de las estrellas extra.",
  [
    ...campaign.map((level, index) => [
      levelData[index].key,
      level.level + " · " + level.title,
      "Revisa la dificultad, la introducción y las tres metas.",
      level,
    ]),
    [
      "novedad",
      "Nueva herramienta",
      "La sombrilla aparece antes de jugar.",
      { ...campaign[2], unlock: true },
    ],
    ["libre", "Mi zoo", "El modo libre explica el guardado y oculta los objetivos.", { free: true }],
  ],
);
function resultExample(data) {
  const { level, title, goal, extra, bonus } = data;
  return { level, title, goal, extra, bonus };
}
const noBudget = resultExample(campaign.find((_, i) => !levelData[i].goals.some((g) => g.budget)));
const completed = { first: false, second: false, third: false };
define(
  "metas",
  "Objetivos",
  "star",
  { ...baseLevel, ...targets, ...completed, progressText: "1/2" },
  "Cada estrella corresponde a un objetivo concreto.",
  [
    ["curso", "En curso", "Verifica el avance de la primera meta."],
    [
      "extra",
      "Extra primero",
      "Solo la segunda meta tiene que figurar hecha.",
      { ...noBudget, second: true, progressText: "En curso" },
    ],
    [
      "completo",
      "Completo",
      "El progreso parcial desaparece al completar las metas.",
      { first: true, second: true, third: true },
    ],
  ],
);
define(
  "victoria",
  "Nivel superado",
  "star",
  { level: 1, title: baseLevel.title, ...targets, third: false, next: true, restart: false },
  "El presupuesto define si se puede conseguir la última estrella sin reiniciar.",
  [
    ["seguir", "Dos estrellas", "Se puede seguir en el mismo nivel.", noBudget],
    ["reiniciar", "Presupuesto agotado", "La acción secundaria anticipa el reinicio.", { restart: true }],
    ["perfecto", "Tres estrellas", "La opción de seguir ya no menciona estrellas.", { third: true }],
    [
      "final",
      "Final",
      "El último nivel da paso al modo libre.",
      { ...resultExample(campaign.at(-1)), next: false, third: true },
    ],
  ],
);
define(
  "derrota",
  "Fin de partida",
  "coin",
  { ...baseLevel, out: 12, income: 4, tip: "Junta animales felices antes de sumar gastos." },
  "Explica la causa y ofrecé un camino de recuperación.",
  [
    ["saldo", "Sin dinero", "Reiniciar es la acción principal."],
    [
      "costos",
      "Costos altos",
      "La explicación completa debe quedar accesible.",
      {
        hard: true,
        out: 37,
        income: 9,
        tip: "Cada cuidador cobra 5 por segundo. Contrátalo cuando tus animales ya ganen más que eso.",
      },
    ],
  ],
);
define(
  "carta",
  "Cartas de evento",
  "ticket",
  {
    eventKey: Object.fromEntries(Object.entries(eventCards).map(([k, c]) => [k, c.t])),
    tickets: 3,
    warning: false,
    customTitle: "",
    customDetail: "",
    action: "",
  },
  "Prueba los textos del mazo, la recompensa y el botón de cada carta.",
  [
    ...Object.entries(eventCards).map(([key, c]) => [
      key,
      c.t,
      c.ty === "reto"
        ? "Muestra el premio adicional al cumplir el desafío."
        : "Comprueba el mensaje y la acción al cerrar.",
      { eventKey: key, tickets: c.ty === "malo" ? 5 : 3 },
    ]),
    [
      "alerta",
      "Aviso automático",
      "Sin tickets, con tiempo de reacción.",
      { eventKey: "calor", warning: true, tickets: 0 },
    ],
    [
      "largo",
      "Mensaje largo",
      "El texto y la acción quedan accesibles en pantallas chicas.",
      {
        eventKey: "escape",
        tickets: 0,
        customTitle: "Escándalo en el zoo",
        customDetail:
          "Un león cazó una cebra y salió en los periódicos. La mitad de la gente se fue, por 90 segundos entra la mitad del dinero y el inspector cobró una multa. Los predadores van en un corral propio.",
        action: "Entendido",
      },
    ],
  ],
);

group = "Laboratorios";
define(
  "especie",
  "Visor de animales",
  "caballo",
  { species },
  "Elige cualquiera de las 22 especies y abre el modelo interactivo.",
  [
    ["caballo", "Caballo", "La ficha comparte miniatura y nombre con el laboratorio."],
    ["vaca", "Vaca", "Gira la cámara para inspeccionar la silueta.", { species: "vaca" }],
    ["jirafa", "Jirafa", "Revisa especies con proporciones extremas.", { species: "jirafa" }],
  ],
);
define(
  "objeto",
  "Galería de objetos",
  "arbol",
  { object: objects },
  "El mismo identificador conecta la tarjeta y el recurso del mundo.",
  [
    ["agua", "Bebedero", "Revisa la vista previa antes de abrir la galería."],
    ["refugio", "Refugio", "Compará cómo ocupa espacio un refugio.", { object: "refugio" }],
    ["mirador", "Servicio", "El mirador conserva el modelo de la galería.", { object: "mirador" }],
    ["arbol", "Vegetación", "Los recursos de paisaje conservan su ID.", { object: "arbol" }],
    ["juguete", "Juguete", "Comprueba los elementos de cuidado.", { object: "juguete" }],
  ],
);

define(
  "corrales",
  "Corrales en 3D",
  "recinto",
  { species: Object.fromEntries(Object.entries(SP).map(([k, s]) => [k, s.name])) },
  "Abre el conjunto de corrales con la cámara centrada en la especie.",
  [
    ["jirafa", "Sabana", "El visor permite cambiar de corral después de abrirlo."],
    ["vaca", "Granja", "Prueba el encuadre del corral de vacas.", { species: "vaca" }],
    ["oso", "Bosque", "Revisa el entorno del oso.", { species: "oso" }],
  ],
);
