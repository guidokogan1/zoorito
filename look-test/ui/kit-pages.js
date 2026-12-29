import {
  Button,
  IconButton,
  CloseButton,
  ResourcePill,
  Stars,
  Progress,
  Tabs,
  wireTabs,
  installTooltip,
  ICON_ONLY,
  Window,
  openWindow,
  ItemCard,
  GoalRow,
  LevelNode,
  Toast,
  createToaster,
  Coach,
  SpeedControl,
  Chip,
  Swatch,
} from "./kit/index.js";
import { TopBar, moodFor, FACE_FOR } from "./screen/top-bar.js";
import { BuildBar, BottomNav } from "./screen/build-bar.js";
import { BuildCatalog, wireCatalogStrip } from "./screen/build-catalog.js";
import { PenSheet, PenAnimals, PenIssue, PenFooter } from "./screen/pen-sheet.js";
import { faceSvg } from "./game.js";
import { svgI } from "./icons.js";

const story = (key, title, expect, props = {}) => ({ key, title, expect, props });
const roles = { primary: "Primario", secondary: "Secundario", danger: "Peligro", reward: "Premio", neutral: "Neutro", surface: "Superficie", ghost: "Fantasma" };
const sizes = { m: "M · 44", l: "L · 56", s: "S · 36" };
const kinds = Object.fromEntries(Object.entries(ICON_ONLY).map(([kind, { label }]) => [kind, label]));
const BUILD_TABS = [
  ["corral", "Corrales", "recinto"],
  ["piso", "Suelo", "piso"],
  ["cuidado", "Cuidado", "cuidar"],
  ["animales", "Animales", "pata"],
  ["caminos", "Caminos", "camino"],
  ["servicios", "Servicios", "puesto"],
  ["deco", "Decoración", "deco"],
  ["terreno", "Terreno", "tierras"],
];
const buildTabs = { none: "Ninguna", ...Object.fromEntries(BUILD_TABS.map(([kind, label]) => [kind, label])) };
const tones = { reward: "Dinero", danger: "Felicidad", secondary: "Visitantes", primary: "Comida" };
const toneIcons = { reward: "coin", danger: "heart", secondary: "gente", primary: "comida" };

export const kitPages = {
  "pantalla-barra": {
    group: "Pantallas",
    title: "Barra de arriba",
    icon: "star",
    desc: "Nivel, dinero, felicidad y velocidad: lo único que vive arriba mientras juegas.",
    fields: { level: 1, cash: 1000, income: 12, happy: 3, animals: 4, free: false, mini: false },
    guide: "TopBar() arma tres paneles con pestaña y el reloj. Si no entra en una fila, o en el teléfono, pasa a la versión chica (data-fit=mini). El juego solo cambia textos por id: qtab, qh, qs, qt, qp, money, inc, hap, hapFace, day, clk. Visitantes y belleza están en Resumen del zoo.",
    check: "Nada se parte en dos líneas a 390. Todo lo tocable mide 44. Nada necesita pasar el mouse para entenderse.",
  },
  "pantalla-construir": {
    group: "Pantallas",
    title: "Barra de construir",
    icon: "recinto",
    desc: "Las categorías para construir y, en el teléfono, las cuatro pestañas de abajo.",
    fields: { active: buildTabs, canUndo: true, erase: true, pulse: false, phone: false },
    guide: "BuildBar({ tabs, active, pulse, canUndo, canErase }) arma la fila de botones de 64 con ícono y nombre. En el teléfono la misma barra es un panel con título y cerrar que toma el lugar de BottomNav() al tocar Construir. El juego escucha data-t, #undo y #eraseB.",
    check: "Ningún botón de solo ícono. Ningún nombre cortado a 1024 ni en la grilla de 390. Lo elegido va en dorado, como la velocidad.",
  },
  "pantalla-catalogo": {
    group: "Pantallas",
    title: "Catálogo de construir",
    icon: "deco",
    desc: "La tira de tarjetas que se abre sobre la barra al elegir una categoría.",
    fields: { chips: true, fences: false, placing: false, poor: false, empty: false, phone: false },
    guide: "BuildCatalog({ title, hint, chips, cards, empty, back }) arma la cinta, la pista, los filtros Chip() y la tira de ItemCard. wireCatalogStrip(root) esfuma el borde que tiene más para ver y pasa la rueda del mouse a desplazamiento de costado. El juego escucha .zk-card[data-k], .zk-chip[data-f], [data-aff], #catBack y #catX. Swatch({ label, colors, pressed }) es el círculo de color de los vallas: marcado en verde y con su nombre para quien no lo ve. Al elegir una tarjeta el menú queda abierto con data-placing: más bajo, la elegida marcada y la pista de qué tocar.",
    check: "Una sola fila de tarjetas, el mapa se sigue viendo. Ningún filtro cortado: si no entran al lado de la pista, bajan de renglón. El panel no cambia de alto cuando el filtro deja la tira vacía.",
  },
  "pantalla-corral": {
    group: "Pantallas",
    title: "Ficha del corral",
    icon: "recinto",
    desc: "Lo que se abre al tocar un corral: cómo están, quiénes viven ahí y lo único que conviene arreglar.",
    fields: { mood: { feliz: "Felices", regular: "Les falta algo", enojado: "Enojados" }, mixed: false, phone: false },
    guide: "PenSheet({ title, face, mood, status, income, body, footer }) arma la cinta, la cara, el ánimo y el dinero. PenAnimals() pone un retrato por especie con su cara; al tocarlo se abre la ficha de la especie, donde viven Mover y Trasladar. PenIssue() es una sola línea con lo más urgente y, si tiene arreglo, su botón. El lápiz entra al modo de edición, que cambia el cuerpo por PenFooter({ tools }).",
    check: "Nada de construir en la ficha salvo el arreglo del problema principal. Sin barras, porcentajes ni puntajes escritos. El equipo no aparece aquí: vive en Resumen del zoo.",
  },
  "kit-boton": {
    group: "Kit",
    title: "Botón",
    icon: "ok",
    desc: "Todo botón con texto del juego. Ícono más palabra por defecto.",
    fields: { label: "Construir", icon: "recinto", role: roles, size: sizes, disabled: false },
    guide: "Button({ label, icon, role, size }). El rol dice qué hace: verde avanza, azul consulta, rojo borra, dorado cobra un premio. Fantasma es para la acción menor al lado de otra.",
    check: "Nunca se parte en dos líneas; si no entra, termina en puntos suspensivos. El chico mide 36 a la vista y 44 al tacto.",
  },
  "kit-icono": {
    group: "Kit",
    title: "Botón de ícono",
    icon: "gear",
    desc: "Redondo y sin texto, solo para siete acciones universales. Incluye el cerrar rojo.",
    fields: { kind: kinds },
    guide: "IconButton({ kind }) acepta pausa, seguir, cerrar, ajustes, volver, deshacer y más. Cualquier otro tira error. CloseButton() es la X roja única de las ventanas.",
    check: "Pasa el mouse o llega con Tab: aparece nuestro cartel con flecha, nunca el nativo.",
  },
  "kit-contador": {
    group: "Kit",
    title: "Contador de recurso",
    icon: "coin",
    desc: "Dinero, visitantes y felicidad en la barra de arriba.",
    fields: { tone: tones, value: "1.250", plus: false },
    guide: "ResourcePill({ icon, label, value, tone, plus }). El ancho se reserva por cantidad de cifras, así el número no salta al cambiar.",
    check: "Mide 40 de alto con un ícono de 44 montado a la izquierda. Las cifras son de ancho fijo.",
  },
  "kit-estrellas": {
    group: "Kit",
    title: "Estrellas",
    icon: "star",
    desc: "Ganadas en dorado, pendientes huecas con contorno.",
    fields: { count: 2, size: { m: "Mediana", s: "Chica", l: "Grande" } },
    guide: "Stars({ count, size }). La grande levanta la del medio, como en la pantalla de ganar.",
    check: "Se lee la cantidad sin color: la pendiente es hueca, no solo gris.",
  },
  "kit-progreso": {
    group: "Kit",
    title: "Barra de progreso",
    icon: "flechaDer",
    desc: "Avance de metas y de días. El texto va al lado, nunca encima.",
    fields: { value: 3, max: 5, text: "3 de 5", role: { primary: "Verde", secondary: "Azul", reward: "Dorado", danger: "Rojo" } },
    guide: "Progress({ value, max, label, text, role }) usa la barra nativa, así se anuncia sola.",
    check: "Con el valor fuera de rango la barra queda llena o vacía, nunca rota.",
  },
  "kit-pestanas": {
    group: "Kit",
    title: "Pestañas",
    icon: "map",
    desc: "Ícono más texto siempre. La elegida se levanta.",
    fields: { active: { animales: "Animales", zoo: "Zoo", tienda: "Tienda" } },
    guide: "Tabs({ label, items, active }) arma el HTML y wireTabs(raíz, alElegir) le da clic y flechas del teclado.",
    check: "Una sola elegida. Con las flechas se recorre y el foco se ve.",
  },
};

Object.assign(kitPages, {
  "kit-ventana": {
    group: "Kit",
    title: "Ventana",
    icon: "note",
    desc: "Toda ventana del juego: cinta con el título, cuerpo crema, cerrar rojo y hasta dos botones.",
    fields: { title: "Metas del nivel", ribbon: { secondary: "Azul", primary: "Verde", reward: "Dorado", danger: "Rojo", neutral: "Pizarra" }, actions: { "2": "Dos botones", "1": "Uno", "0": "Ninguno" } },
    guide: "Window({ title, body, actions, ribbon }) arma el HTML y openWindow(html) la abre con fondo, Escape y foco. En pantallas de 560 o menos es una hoja que sube desde abajo.",
    check: "El título va en la cinta y no se parte. La X roja está en la esquina y mide 44.",
  },
  "kit-tarjeta": {
    group: "Kit",
    title: "Tarjeta de catálogo",
    icon: "caballo",
    desc: "Un objeto o animal para comprar: arte en un fondo de color, nombre y precio.",
    fields: { state: { normal: "Normal", selected: "Elegida", locked: "Bloqueada", poor: "Sin dinero", new: "Nueva" }, name: "Caballo" },
    guide: "ItemCard({ name, price, icon, art, tint, state, unlock, variant, meta, prefix, suffix, count, tip, attention, data }). Bloqueada dice en qué nivel se abre; sin dinero pinta el precio de rojo. variant va en un segundo renglón chico, prefix y suffix rodean el precio (desde 160, 30 c/u) y attention pone el aro dorado de la guía.",
    check: "El nombre no se parte. Cada estado se distingue sin depender solo del color.",
  },
  "kit-meta": {
    group: "Kit",
    title: "Fila de meta",
    icon: "check",
    desc: "Una meta del nivel: ícono grande, cuenta y texto corto.",
    fields: { value: 2, target: 5, text: "Caballos felices" },
    guide: "GoalRow({ icon, value, target, text }). Al cumplirse aparece el tilde verde.",
    check: "La cuenta nunca pasa del objetivo.",
  },
  "kit-nodo": {
    group: "Kit",
    title: "Nodo del mapa",
    icon: "map",
    desc: "Hecho, actual, bloqueado, complejo y portón de estrellas.",
    fields: { name: "Sabana del León" },
    guide: "LevelNode({ level, state, stars, name, gateStars }). Solo el actual muestra el nombre y el pin; el avatar del pin es provisorio.",
    check: "Los bloqueados muestran el número, no el nombre.",
  },
  "kit-aviso": {
    group: "Kit",
    title: "Aviso",
    icon: "bell",
    desc: "Un mensaje corto que aparece abajo y se va solo.",
    fields: { text: "Llegó un caballo nuevo", tone: { neutral: "Neutro", primary: "Bueno", reward: "Premio", danger: "Problema" } },
    guide: "createToaster().show(texto, { icon, tone }) muestra uno a la vez, en fila, y lo anuncia a lectores de pantalla.",
    check: "Hasta dos líneas. Crema con contorno, sin vidrio.",
  },
  "kit-guia": {
    group: "Kit",
    title: "Guía",
    icon: "info",
    desc: "El cartel del tutorial, con el paso y una flecha hacia lo que hay que tocar.",
    fields: { text: "Ahora trae un caballo desde Animales.", point: { down: "Abajo", up: "Arriba", none: "Sin flecha" } },
    guide: "Coach({ step, total, text, point }). La flecha se mueve con la variable --coach-arrow.",
    check: "Se lee en una mirada: paso, frase y salida.",
  },
});

export const kitStories = {
  "pantalla-barra": [
    story("curso", "Nivel en curso", "Una meta a la vez, con su avance."),
    story("inicio", "Sin animales", "La felicidad dice que no hay a quién medir.", { cash: 1000, income: 0, happy: 0, animals: 0 }),
    story("deuda", "En pérdida", "El dinero y el ingreso en rojo.", { cash: -40, income: -8 }),
    story("libre", "Modo libre", "La pestaña dice Mi zoo y no hay estrellas.", { free: true }),
    story("celu", "Teléfono", "Una sola fila: nivel y avance, dinero, felices y pausa con 1× o 3×.", { mini: true }),
  ],
  "pantalla-construir": [
    story("compu", "En computadora", "Nada abierto: una fila con ícono y nombre."),
    story("abierto", "Categoría abierta", "Corrales en dorado mientras el catálogo está abierto.", { active: "corral" }),
    story("pista", "Con pista", "El botón que pide la guía lleva un aro dorado que late, sin moverse.", { pulse: true }),
    story("inicio", "Sin nada para deshacer", "Deshacer queda apagado.", { canUndo: false }),
    story("celu", "Teléfono", "Un solo panel en lugar de las pestañas; la X vuelve.", { phone: true }),
  ],
  "pantalla-catalogo": [
    story("todos", "Todos", "Filtros arriba, tira de animales, la última tarjeta asoma."),
    story("pobre", "Sin dinero", "Los que no alcanzan, con el precio en rojo.", { poor: true }),
    story("vacio", "Me alcanza, sin nada", "Mensaje centrado, mismo alto.", { empty: true }),
    story("celu", "Teléfono", "Ancho completo, volver a las categorías y lo elegido marcado mientras lo pones.", { phone: true, placing: true }),
  ],
  "pantalla-corral": [
    story("feliz", "Felices", "Cara verde, retratos y nada que arreglar."),
    story("falta", "Les falta algo", "Una sola línea con su botón.", { mood: "regular" }),
    story("mixto", "Mixto y enojado", "La especie peor va primero y nombra a quién le pasa.", { mood: "enojado", mixed: true }),
    story("celu", "Teléfono", "Ancho completo, tarjeta corta sin scroll.", { mood: "regular", phone: true }),
  ],
  "kit-boton": [
    story("primario", "Primario", "Verde, la acción que avanza."),
    story("premio", "Premio grande", "Dorado y alto, para cobrar.", { label: "Reclamar", icon: "gift", role: "reward", size: "l" }),
    story("vender", "Trasladar", "Rojo con ícono.", { label: "Trasladar", icon: "coin", role: "danger" }),
    story("chico", "Chico", "36 a la vista, 44 al tacto.", { label: "Mover", icon: "move", role: "secondary", size: "s" }),
    story("fantasma", "Fantasma", "La acción menor.", { label: "Ahora no", icon: "", role: "ghost" }),
    story("largo", "Texto largo", "Termina en puntos suspensivos.", { label: "Construir el recinto de los hipopótamos pigmeos del río", role: "primary" }),
    story("apagado", "Deshabilitado", "Pierde el color.", { disabled: true }),
  ],
  "kit-icono": [
    story("pausa", "Pausa", "El único ícono suelto de la barra de velocidad.", { kind: "pause" }),
    story("ajustes", "Ajustes", "Abre la ventana de ajustes.", { kind: "settings" }),
    story("cerrar", "Cerrar", "Igual al CloseButton, en neutro.", { kind: "close" }),
  ],
  "kit-contador": [
    story("plata", "Dinero", "Dorado con moneda."),
    story("mas", "Con +", "Lleva el botón verde de sumar.", { plus: true }),
    story("felicidad", "Felicidad", "Rojo con corazón.", { tone: "danger", value: "87%" }),
    story("grande", "Número grande", "El ancho acompaña sin saltar.", { value: "1.250.000" }),
  ],
  "kit-estrellas": [
    story("dos", "Dos de tres", "Dos doradas y una hueca."),
    story("ninguna", "Ninguna", "Tres huecas.", { count: 0 }),
    story("grande", "Ganar", "Grandes, la del medio arriba.", { count: 3, size: "l" }),
    story("chica", "En el mapa", "Chicas bajo el nivel.", { count: 1, size: "s" }),
  ],
  "kit-progreso": [
    story("metas", "Metas", "Tres de cinco."),
    story("lleno", "Completo", "Dorado y lleno.", { value: 5, text: "¡Listo!", role: "reward" }),
    story("fuera", "Fuera de rango", "Un valor mayor queda lleno.", { value: 9, text: "5 de 5" }),
  ],
  "kit-ventana": [
    story("metas", "Metas", "Azul con dos botones."),
    story("premio", "Premio", "Dorada con un botón.", { title: "¡Regalo diario!", ribbon: "reward", actions: "1" }),
    story("largo", "Título largo", "Termina en puntos suspensivos.", { title: "Recinto de los hipopótamos pigmeos del río", actions: "0" }),
  ],
  "kit-tarjeta": [
    story("normal", "Normal", "Lista para comprar."),
    story("elegida", "Elegida", "Con el anillo azul.", { state: "selected" }),
    story("bloqueada", "Bloqueada", "Candado y nivel.", { state: "locked", name: "León" }),
    story("pobre", "Sin dinero", "Precio en rojo.", { state: "poor" }),
    story("nueva", "Nueva", "Con la cinta.", { state: "new", name: "Cebra" }),
  ],
  "kit-meta": [
    story("pendiente", "Pendiente", "Dos de cinco."),
    story("hecha", "Cumplida", "Tilde verde.", { value: 5 }),
    story("larga", "Texto largo", "Termina en puntos suspensivos.", { text: "Visitantes contentos con los recintos de la sabana" }),
  ],
  "kit-nodo": [story("todos", "Los cinco estados", "Hecho, actual, bloqueado, complejo y portón.")],
  "kit-aviso": [
    story("neutro", "Neutro", "Un dato."),
    story("problema", "Problema", "Rojo.", { text: "Los visitantes no encuentran baños. Construye uno cerca de la entrada.", tone: "danger" }),
  ],
  "kit-guia": [
    story("abajo", "Abajo", "Señala la barra de construir."),
    story("arriba", "Arriba", "Señala la barra de arriba.", { point: "up", text: "Toca 3× para que pase más rápido." }),
  ],
  "kit-pestanas": [
    story("animales", "Animales", "La primera elegida."),
    story("tienda", "Tienda", "La última elegida.", { active: "tienda" }),
  ],
};

export const kitLabels = { level: "Nivel", placing: "Ubicando", mini: "Versión chica", cash: "Dinero", income: "Por segundo", happy: "Felices", animals: "Animales", free: "Modo libre", ribbon: "Cinta", actions: "Botones", state: "Estado", name: "Nombre", target: "Objetivo", point: "Flecha", title: "Título", role: "Rol", kind: "Acción", tone: "Recurso", value: "Valor", plus: "Botón +", count: "Ganadas", max: "Total", text: "Texto", active: "Elegida", canUndo: "Con algo para deshacer", erase: "Quitar", fences: "Colores de valla", pulse: "Con pista", phone: "Teléfono", chips: "Filtros", poor: "Poco dinero", empty: "Sin nada que alcance", mixed: "Varias especies", editing: "Editando" };

export function kitView({ id, stage, props, status, code }) {
  installTooltip();
  const frame = document.createElement("div");
  frame.className = "kit-frame";
  let html = "";
  let call = "";
  if (id === "kit-boton") {
    const args = { label: props.label || "Construir", icon: props.icon, role: props.role, size: props.size, disabled: props.disabled };
    html = Button(args);
    call = "Button(" + JSON.stringify(args) + ")";
  } else if (id === "kit-icono") {
    html = IconButton({ kind: props.kind }) + CloseButton();
    call = 'IconButton({ kind: "' + props.kind + '" })\nCloseButton()';
  } else if (id === "kit-contador") {
    const args = { icon: toneIcons[props.tone], label: tones[props.tone], value: props.value, tone: props.tone, plus: props.plus };
    html = ResourcePill(args);
    call = "ResourcePill(" + JSON.stringify(args) + ")";
  } else if (id === "kit-estrellas") {
    const args = { count: Number(props.count), size: props.size };
    html = Stars(args);
    call = "Stars(" + JSON.stringify(args) + ")";
  } else if (id === "kit-progreso") {
    const args = { value: Number(props.value), max: Number(props.max), label: "Metas del nivel", text: props.text, role: props.role };
    html = '<div class="kit-wide">' + Progress(args) + "</div>";
    call = "Progress(" + JSON.stringify(args) + ")";
  } else if (id === "kit-pestanas") {
    const args = {
      label: "Secciones",
      active: props.active,
      items: [
        { id: "animales", label: "Animales", icon: "pata" },
        { id: "zoo", label: "Zoo", icon: "recinto" },
        { id: "tienda", label: "Tienda", icon: "gift" },
      ],
    };
    html = '<div class="kit-wide">' + Tabs(args) + "</div>";
    call = "Tabs(" + JSON.stringify(args) + ")";
  }
  else if (id === "kit-ventana") {
    const actions = [{ label: "Jugar", icon: "jugar" }, { label: "Ahora no", role: "ghost" }].slice(0, Number(props.actions));
    const args = { title: props.title || "Ventana", ribbon: props.ribbon, actions, body: '<p class="kit-copy">Cumplí las metas para ganar las tres estrellas.</p>' + GoalRow({ icon: "caballo", value: 2, target: 3, text: "Caballos felices" }) };
    html = '<div class="kit-window-demo">' + Window(args) + "</div>" + Button({ label: "Abrir de verdad", role: "secondary", size: "s", data: { open: "window" } });
    call = "openWindow(Window(" + JSON.stringify({ ...args, body: "…" }) + "))";
    frame.addEventListener("click", (event) => {
      if (event.target.closest("[data-open=window]")) openWindow(Window(args), { onClose: () => (status.textContent = "Cerrada") });
    });
  } else if (id === "kit-tarjeta") {
    const animal = { Caballo: "caballo", León: "leon", Cebra: "cebra" }[props.name] || "caballo";
    const args = { name: props.name || "Caballo", price: 1200, icon: animal, tint: "primary", state: props.state, unlock: "Nivel 6" };
    html =
      '<div class="kit-cards">' +
      ItemCard(args) +
      ItemCard({ name: "Bebedero", price: 300, icon: "bebedero", tint: "secondary" }) +
      ItemCard({ name: "Árbol", price: 80, icon: "arbol", tint: "reward" }) +
      "</div>";
    call = "ItemCard(" + JSON.stringify(args) + ")";
  } else if (id === "kit-meta") {
    const args = { icon: "caballo", value: Number(props.value), target: Number(props.target), text: props.text };
    html = '<div class="kit-wide">' + GoalRow(args) + GoalRow({ icon: "gente", value: 40, target: 40, text: "Visitantes" }) + "</div>";
    call = "GoalRow(" + JSON.stringify(args) + ")";
  } else if (id === "kit-nodo") {
    html =
      '<div class="kit-nodes">' +
      LevelNode({ level: 3, state: "done", stars: 3 }) +
      LevelNode({ level: 4, state: "done", stars: 1 }) +
      LevelNode({ level: 5, state: "current", name: props.name }) +
      LevelNode({ level: 6, state: "locked", name: "Selva" }) +
      LevelNode({ level: 10, state: "boss" }) +
      LevelNode({ level: 11, state: "gate", gateStars: 24 }) +
      "</div>";
    call = 'LevelNode({ level: 5, state: "current", name: "' + props.name + '" })';
  } else if (id === "kit-aviso") {
    const args = { text: props.text, tone: props.tone, icon: { neutral: "info", primary: "check", reward: "coin", danger: "miss" }[props.tone] };
    html = Toast(args) + Button({ label: "Mostrar abajo", role: "secondary", size: "s", data: { open: "toast" } });
    call = "createToaster().show(" + JSON.stringify(args.text) + ", " + JSON.stringify({ icon: args.icon, tone: args.tone }) + ")";
    frame.addEventListener("click", (event) => {
      if (event.target.closest("[data-open=toast]")) (kitView.toaster ??= createToaster()).show(args.text, args);
    });
  } else if (id === "kit-guia") {
    const args = { step: 2, total: 5, text: props.text, point: props.point };
    html = Coach(args);
    call = "Coach(" + JSON.stringify(args) + ")";
  } else if (id === "pantalla-barra") {
    html = '<div class="kit-screen">' + TopBar() + "</div>";
    call = "TopBar()";
  } else if (id === "pantalla-construir") {
    const args = { tabs: BUILD_TABS, active: props.active === "none" ? null : props.active, pulse: props.pulse ? "corral" : null, canUndo: Boolean(props.canUndo), canErase: Boolean(props.erase) };
    const bar = BuildBar(args);
    html = props.phone
      ? '<div class="kit-screen kit-phone" data-device="compact">' + bar + "</div>"
      : '<div class="kit-screen kit-build">' + bar + "</div>";
    call = "BuildBar(" + JSON.stringify({ ...args, tabs: "dockTabs()" }) + ")";
  } else if (id === "pantalla-catalogo") {
    const cash = props.poor ? 160 : 5000;
    const animals = [["Caballo", "caballo", 250], ["Burro", "burro", 150], ["Alpaca", "alpaca", 200], ["Vaca", "vaca", 180], ["Oveja", "oveja", 110], ["Cerdo", "cerdo", 120], ["Cabra", "cabra", 90]];
    const cards = props.empty ? "" : animals.map(([name, icon, price]) => ItemCard({ name, icon, price, tint: "surface", state: props.placing && icon === "burro" ? "selected" : price > cash ? "poor" : "normal", data: { k: "a:" + icon } })).join("");
    const colors = [["Madera", "#7a5436", "#9a6c44"], ["Blanco", "#e9e4d8", "#fbf8f0"], ["Rosa", "#d56b93", "#f5b1c8"]].map(([label, ...pair], index) => Swatch({ label, colors: pair, pressed: index === 1, data: { swatch: label } })).join("");
    const chips = props.fences ? colors + Chip({ label: "Más", icon: "ticket", data: { colors: 1 } }) : props.chips ? ["Todos", "Granja", "Bosque", "Sabana"].map((label, index) => Chip({ label, pressed: index === 0, data: { f: label } })).join("") + Chip({ label: "Me alcanza", icon: "coin", pressed: Boolean(props.empty), data: { aff: 1 } }) : "";
    const args = { title: "Animales", hint: props.placing ? "Burro: toca un corral" : "Elige algo y tócalo en el mapa. Puedes poner varios.", chips, cards, empty: "Con $5 todavía no te alcanza para nada de aquí. Espera a juntar un poco más.", back: Boolean(props.phone) };
    html = '<div class="kit-screen ' + (props.phone ? 'kit-phone" data-device="compact"' : 'kit-build"') + '><div class="zk-cat open"' + (props.placing ? " data-placing" : "") + ' role="dialog" aria-label="Animales">' + BuildCatalog(args) + "</div></div>";
    call = "BuildCatalog(" + JSON.stringify({ ...args, chips: "Chip(…)", cards: "ItemCard(…)" }) + ")";
  } else if (id === "pantalla-corral") {
    const mood = props.mood || "feliz";
    const species = props.mixed
      ? [{ id: "jirafa", name: "Jirafa", count: 1, mood }, { id: "cebra", name: "Cebras", count: 3, mood: "regular" }]
      : [{ id: "hipopotamo", name: "Hipopótamos", count: 2, mood }];
    const animals = PenAnimals(species.map((item) => ({ ...item, src: "sprites/" + item.id + ".webp", face: faceSvg(item.mood), label: item.count + " " + item.name.toLowerCase() })));
    const issue =
      mood === "feliz"
        ? ""
        : PenIssue({ mood, text: props.mixed ? "Jirafa: les falta compañía. Trae 1 más de su especie." : "Tienen sed. Necesitan 2 bebederos.", action: props.mixed ? "" : Button({ label: "Bebedero", icon: "bebedero", size: "s", role: "secondary" }) });
    const tools = [{ label: "Cuidado", icon: "cuidado" }, { label: "Animales", icon: "pata" }, { label: "Suelo", icon: "piso" }, { label: "Puerta", icon: "puerta", detail: "$90" }, { label: "Quitar", icon: "borrar", danger: true }];
    const args = { title: props.mixed ? "Corral mixto" : "Corral de hipopótamos", face: faceSvg(mood), mood, status: { feliz: "Están felices", regular: "Les falta algo", enojado: "Están enojados" }[mood], income: "+20,9/s", body: animals + issue, footer: PenFooter({ tools }) };
    html = '<div class="kit-screen ' + (props.phone ? 'kit-phone" data-device="compact"' : 'kit-build"') + '><div class="zk-pen open" role="dialog" aria-label="' + args.title + '">' + PenSheet(args) + "</div></div>";
    call = "PenSheet(" + JSON.stringify({ ...args, face: "faceSvg(…)", body: "PenAnimals(…) + PenIssue(…)", footer: "PenFooter(…)" }) + ")";
  }
  frame.innerHTML = html;
  if (id === "pantalla-barra") fillTopBar(frame, props);
  if (id === "pantalla-catalogo") wireCatalogStrip(frame);
  if (id === "kit-pestanas") wireTabs(frame.querySelector(".zk-tabs"), (tab) => (status.textContent = tab));
  stage.append(frame);
  if (id.startsWith("pantalla-")) fitPreview(stage, frame);
  status.textContent = kitPages[id].title;
  code.textContent = 'import { ' + call.split("(")[0] + ' } from "./ui/kit/index.js"\n\n' + call;
}

function fitPreview(stage, frame) {
  frame.style.zoom = "";
  const room = stage.clientWidth - parseFloat(getComputedStyle(stage).paddingLeft) - parseFloat(getComputedStyle(stage).paddingRight);
  const need = frame.scrollWidth;
  if (need > room && room > 0) frame.style.zoom = String(Math.floor((room / need) * 100) / 100);
}

const money = (value) => (value < 0 ? "−" : "") + Math.abs(value).toLocaleString("es-AR");

function fillTopBar(root, props) {
  const byId = (name) => root.querySelector("#" + name);
  const level = Number(props.level) || 1;
  const happy = Number(props.happy);
  const animals = Number(props.animals);
  const income = Number(props.income);
  byId("qtab").textContent = props.free ? "Mi zoo" : "Primer corral";
  byId("qh").textContent = props.free ? "Mi zoo" : "Nivel " + level;
  byId("qs").innerHTML = props.free ? "" : Stars({ count: Math.min(3, happy >= 2 ? 1 : 0), size: "s" });
  byId("money").textContent = money(Number(props.cash));
  byId("zooB").classList.toggle("red", Number(props.cash) < 0);
  byId("inc").textContent = income ? (income > 0 ? "+" : "−") + Math.abs(income) + "/s" : "sin ingresos";
  byId("inc").className = "zu-1line " + (income > 0 ? "up" : income < 0 ? "dn" : "");
  byId("hap").textContent = animals ? Math.min(happy, animals) + " de " + animals : "Sin animales";
  byId("hapSub").textContent = animals ? "felices" : "todavía";
  byId("hapShort").textContent = animals ? Math.min(happy, animals) + "/" + animals : "";
  byId("bel").textContent = "24";
  byId("hapFace").dataset.tone = moodFor(Math.min(happy, animals), animals);
  byId("hapFace").innerHTML = svgI(FACE_FOR[byId("hapFace").dataset.tone], 22);
  byId("day").textContent = "Día 1";
  byId("clk").textContent = "09:25";
  byId("speedSeg").replaceWith(SpeedControl({ speed: 1 }));
  const bar = root.querySelector(".zk-top");
  bar.dataset.fit = props.mini ? "mini" : "";
  root.querySelector(".kit-screen").dataset.mini = String(Boolean(props.mini));
}
