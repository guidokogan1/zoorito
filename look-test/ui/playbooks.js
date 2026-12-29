import { patternPages, patternLabels } from "./patterns.js";
import { kitPages, kitLabels } from "./kit-pages.js";
import { care } from "../content/care.js";
import { iconNames } from "./icons.js";
const tone = { primary: "Principal", secondary: "Secundario", danger: "Peligro" };
const sizes = { regular: "Normal", compact: "Compacto" };
const icons = Object.fromEntries(iconNames.map((k) => [k, k]));
const names = Object.fromEntries(Object.entries(care).map(([id, o]) => [id, o.name]));
const actions = { tone, size: sizes, disabled: false };
const series = { label: "Saldo por turno", values: "15, 23, 18, -6, 8, 19, 29, 25, 38" };
/**
 * Las listas se muestran como selectores. El primer valor es el predeterminado
 * salvo que la ficha lo cambie en defaults.
 * @typedef {string|number|boolean|Record<string,string>} Control
 * @type {Record<string,{group:string,title:string,icon:string,desc:string,
 * fields:Record<string,Control>,defaults?:Record<string,string>,guide:string,check:string}>}
 */
export const pages = {
  ...patternPages,
  corral: {
    group: "Juego",
    title: "Cuidado del corral",
    icon: "caballo",
    desc: "Elige un objeto y toca una casilla para probar la compra.",
    fields: { item: names, money: 180 },
    guide:
      "La vista previa consulta el terreno. Al confirmar, placeCare vuelve a validar la casilla y el saldo antes de cobrar. El corral de prueba usa datos aislados y sprites 2D.",
    check: "Prueba el agua, el árbol y un saldo insuficiente. Cambiar el saldo reinicia la prueba.",
  },
  velocidad: {
    group: "Juego",
    title: "Pausa y velocidad",
    icon: "pause",
    desc: "Prueba cómo se detiene y se reanuda el reloj del zoo.",
    fields: { speed: { 0: "Pausa", 1: "1×", 3: "3×" }, resumeSpeed: { 1: "1×", 3: "3×" } },
    defaults: { speed: "1" },
    guide:
      "SpeedControl utiliza la última velocidad activa al reanudar. El evento onChange entrega la velocidad y el valor de reanudación.",
    check: "Prueba 3×, pausa y reanudar con el teclado. Solo un botón debe quedar seleccionado.",
  },
  barra: {
    group: "Juego",
    title: "Confirmación",
    icon: "okw",
    desc: "Una decisión por vez, con el costo a la vista.",
    fields: { label: "Bebedero · " + care.agua.price, valid: true, remove: false },
    guide:
      "Usa PlacementBar al elegir una posición en el mapa. Conecta onCancel y onConfirm al controlador y llama a update al cambiar la selección.",
    check: "Con una posición inválida se puede cancelar. Quitar cambia el texto y el color de confirmación.",
  },
  boton: {
    defaults: { icon: "caballo" },
    group: "Controles",
    title: "Botón",
    icon: "plus",
    desc: "Una acción con texto y un ícono opcional.",
    fields: { label: "Agregar animales", icon: { "": "Sin ícono", ...icons }, ...actions },
    guide:
      "Usa un verbo corto y reserva el tono principal para el siguiente paso. El botón compacto conserva el área táctil en dispositivos de puntero grueso.",
    check:
      "Prueba teclado, texto largo y el estado deshabilitado. El callback onClick recibe el evento nativo.",
  },
  icono: {
    defaults: { icon: "undo" },
    group: "Controles",
    title: "Botón de ícono",
    icon: "undo",
    desc: "Acciones conocidas en espacios reducidos.",
    fields: { label: "Deshacer", icon: icons, ...actions },
    guide:
      "Usa IconButton cuando el símbolo tenga un significado claro. La etiqueta da nombre al control para lectores de pantalla.",
    check: "Verifica el nombre accesible y el foco. Evita depender de un tooltip en pantallas táctiles.",
  },
  grupo: {
    group: "Controles",
    title: "Grupo de botones",
    icon: "gear",
    desc: "Varias acciones relacionadas en una fila adaptable.",
    fields: {
      label: "Edición",
      size: { compact: "Compacto", regular: "Normal" },
      undo: "Deshacer",
      move: "Mover",
      removeLabel: "Quitar",
      disabled: false,
      withIcons: true,
    },
    guide:
      "ButtonGroup agrupa acciones independientes. Cada entrada tiene un id estable y acepta las propiedades de Button. onSelect recibe el id y el evento.",
    check: "Prueba que cada acción tenga su propio foco y que el grupo se adapte al ancho disponible.",
  },
  precio: {
    group: "Controles",
    title: "Precio",
    icon: "coin",
    desc: "El importe que aparece en el catálogo de construcción.",
    fields: { amount: care.agua.price, from: false, perUnit: false },
    guide:
      "Usa from para un mínimo y perUnit para el valor de cada casilla. El monto llega desde el catálogo y se formatea en español de Argentina.",
    check: "Comprueba cómo se ven cero, miles y los calificadores con texto grande.",
  },
  barras: {
    group: "Gráficos",
    title: "Barras",
    icon: "precio",
    desc: "Compará importes por turno, incluidas las pérdidas.",
    fields: series,
    guide:
      "BarChart ancla las barras en cero. Pasa números en orden cronológico y explica la unidad con label.",
    check: "Prueba números negativos, todos ceros y una serie vacía. El nombre accesible incluye los valores.",
  },
  linea: {
    group: "Gráficos",
    title: "Tendencia",
    icon: "fama",
    desc: "El mismo gráfico que resume la caja del zoo.",
    fields: series,
    guide:
      "Sparkline escala la línea entre el mínimo y el máximo. Úsalo para mostrar la evolución de una sola métrica.",
    check: "Una muestra se ve como punto. Una serie constante queda centrada.",
  },
  iconos: {
    group: "Fundamentos",
    title: "Íconos",
    icon: "star",
    desc: iconNames.length + " símbolos del juego. Toca uno para ver cómo se usa.",
    fields: { search: "", pixels: { 24: "24 px", 32: "32 px", 44: "44 px" } },
    guide:
      "Usa el ID del registro en la prop icon. El SVG suelto es decorativo y necesita texto asociado si transmite información.",
    check: "Revisa el contraste y la escala. Los nombres desconocidos no generan HTML.",
  },
  material: {
    group: "Fundamentos",
    title: "Material y tipo",
    icon: "star",
    desc: "La base de toda la interfaz: cinco roles de color, un material de juguete, siete tamaños de letra y cuatro radios.",
    fields: {
      role: {
        primary: "Primario",
        secondary: "Secundario",
        danger: "Peligro",
        reward: "Premio",
        neutral: "Neutro",
        surface: "Superficie",
      },
      label: "Construir",
    },
    guide:
      "Usa la clase zu-mat con data-role para cualquier control con relieve. El color dice qué hace: verde avanza, azul consulta, rojo cierra o borra, dorado es premio y pizarra es neutro. La letra sale de las clases zu-title-* y zu-body-*; las cifras llevan zu-num.",
    check: "Contorno de 2 px en el tono oscuro, degradé corto del mismo color, brillo arriba y labio de 4 px. Al apretar baja 3 px. Deshabilitado pierde el color.",
  },
  tokens: {
    group: "Fundamentos",
    title: "Tokens",
    icon: "gear",
    desc: "Variables compartidas del tema de Zoorito.",
    fields: { search: "" },
    guide:
      "Elige una variable por su función. Cambia el valor en ui/tokens.js, ejecuta node tools/tokens.mjs y revisa tanto el juego como el catálogo.",
    check: "Toca un valor para obtener su referencia CSS. Los alias muestran su valor resuelto.",
  },
  ...kitPages,
};
export const labels = {
  ...patternLabels,
  ...kitLabels,
  undo: "Primera acción",
  move: "Segunda acción",
  removeLabel: "Tercera acción",
  withIcons: "Mostrar íconos",
  speed: "Velocidad inicial",
  resumeSpeed: "Reanudar desde pausa",
  amount: "Importe",
  from: "Desde",
  perUnit: "Por unidad",
  item: "Objeto",
  money: "Saldo inicial",
  label: "Etiqueta",
  icon: "Ícono",
  size: "Tamaño",
  tone: "Estilo",
  disabled: "Deshabilitado",
  values: "Valores separados por coma",
  valid: "Posición válida",
  remove: "Quitar",
  pixels: "Tamaño",
  search: "Buscar",
  role: "Rol",
};
