import { Button, IconButton, CloseButton, ResourcePill, Stars, Progress, Tabs, wireTabs, installTooltip, ICON_ONLY } from "./kit/index.js";

const story = (key, title, expect, props = {}) => ({ key, title, expect, props });
const roles = { primary: "Primario", secondary: "Secundario", danger: "Peligro", reward: "Premio", neutral: "Neutro", surface: "Superficie", ghost: "Fantasma" };
const sizes = { m: "M · 44", l: "L · 56", s: "S · 36" };
const kinds = Object.fromEntries(Object.entries(ICON_ONLY).map(([kind, { label }]) => [kind, label]));
const tones = { reward: "Plata", danger: "Felicidad", secondary: "Visitantes", primary: "Comida" };
const toneIcons = { reward: "coin", danger: "heart", secondary: "gente", primary: "comida" };

export const kitPages = {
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
    desc: "Redondo y sin texto, sólo para siete acciones universales. Incluye el cerrar rojo.",
    fields: { kind: kinds },
    guide: "IconButton({ kind }) acepta pausa, seguir, cerrar, ajustes, volver, deshacer y más. Cualquier otro tira error. CloseButton() es la X roja única de las ventanas.",
    check: "Pasá el mouse o llegá con Tab: aparece nuestro cartel con flecha, nunca el nativo.",
  },
  "kit-contador": {
    group: "Kit",
    title: "Contador de recurso",
    icon: "coin",
    desc: "Plata, visitantes y felicidad en la barra de arriba.",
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
    check: "Se lee la cantidad sin color: la pendiente es hueca, no sólo gris.",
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

export const kitStories = {
  "kit-boton": [
    story("primario", "Primario", "Verde, la acción que avanza."),
    story("premio", "Premio grande", "Dorado y alto, para cobrar.", { label: "Reclamar", icon: "gift", role: "reward", size: "l" }),
    story("vender", "Vender", "Rojo con ícono.", { label: "Vender", icon: "coin", role: "danger" }),
    story("chico", "Chico", "36 a la vista, 44 al tacto.", { label: "Mover", icon: "move", role: "secondary", size: "s" }),
    story("fantasma", "Fantasma", "La acción menor.", { label: "Ahora no", icon: "", role: "ghost" }),
    story("largo", "Texto largo", "Termina en puntos suspensivos.", { label: "Construir el recinto de los hipopótamos pigmeos del río", role: "primary" }),
    story("apagado", "Deshabilitado", "Pierde el color.", { disabled: true }),
  ],
  "kit-icono": [
    story("pausa", "Pausa", "El único ícono suelto de la barra de velocidad.", { kind: "pause" }),
    story("mas", "Más", "Abre el menú de tres puntos.", { kind: "more" }),
    story("cerrar", "Cerrar", "Igual al CloseButton, en neutro.", { kind: "close" }),
  ],
  "kit-contador": [
    story("plata", "Plata", "Dorado con moneda."),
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
  "kit-pestanas": [
    story("animales", "Animales", "La primera elegida."),
    story("tienda", "Tienda", "La última elegida.", { active: "tienda" }),
  ],
};

export const kitLabels = { role: "Rol", kind: "Acción", tone: "Recurso", value: "Valor", plus: "Botón +", count: "Ganadas", max: "Total", text: "Texto", active: "Elegida" };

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
  frame.innerHTML = html;
  if (id === "kit-pestanas") wireTabs(frame.querySelector(".zk-tabs"), (tab) => (status.textContent = tab));
  stage.append(frame);
  status.textContent = kitPages[id].title;
  code.textContent = 'import { ' + call.split("(")[0] + ' } from "./ui/kit/index.js"\n\n' + call;
}
