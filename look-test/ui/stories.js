import { patternStories } from "./patterns.js";
import { pages } from "./playbooks.js";
import { kitStories } from "./kit-pages.js";
import { care } from "../content/care.js";

// El primer caso conserva los valores iniciales de la ficha.
// Las coordenadas representan una selección antes de confirmar la compra.
function story(key, title, expect, props = {}, cell) {
  return { key, title, expect, props, cell };
}
function series() {
  return [
    story("turnos", "Por turno", "La serie alterna ingresos y pérdidas."),
    story("perdidas", "Pérdidas", "Todos los importes están por debajo de cero.", {
      label: "Resultado neto",
      values: "-6, -17, -12, -3",
    }),
    story("ceros", "Todo en cero", "Una serie constante conserva la escala.", { values: "0, 0, 0, 0" }),
    story("unico", "Una muestra", "Se representa un único valor.", { values: "38" }),
    story("vacio", "Sin datos", "El gráfico anuncia que todavía no hay datos.", { values: "" }),
    story("mixto", "Datos inválidos", "Se omite el texto y se conservan las cifras válidas.", {
      values: "7, sin dato, -2, 11",
    }),
  ];
}
export const stories = {
  ...patternStories,
  ...kitStories,
  corral: [
    story("libre", "Explorar", "Elige un lugar libre. El cobro ocurre al confirmar."),
    story(
      "exacto",
      "Saldo justo",
      "Al confirmar el bebedero quedan cero monedas.",
      { money: care.agua.price },
      [1, 1],
    ),
    story(
      "insuficiente",
      "Sin saldo",
      "La compra se rechaza y el saldo se conserva.",
      { money: 0, item: "comida" },
      [2, 1],
    ),
    story("ocupado", "Casilla ocupada", "El árbol impide confirmar el juguete.", { item: "juguete" }, [3, 0]),
    story("agua", "Sobre el agua", "La sombrilla necesita tierra firme.", { item: "sombra" }, [0, 2]),
    story("juguete", "Juguete", "Confirma y vuelve a tocar la misma casilla.", { item: "juguete" }, [2, 1]),
  ],
  velocidad: [
    story("normal", "Normal", "La simulación arranca a velocidad normal."),
    story("rapida", "Rápida", "Pausa y reanudación conservan la velocidad 3×.", { speed: "3" }),
    story("pausa", "En pausa", "El botón de reproducción vuelve a 1×.", { speed: "0" }),
    story("reanudar", "Reanudar a 3×", "La etiqueta accesible indica a qué velocidad se vuelve.", {
      speed: "0",
      resumeSpeed: "3",
    }),
  ],
  barra: [
    story("poner", "Confirmar", "La compra muestra su costo antes de confirmar."),
    story("bloqueo", "Lugar inválido", "Solo se puede cancelar.", { valid: false }),
    story("quitar", "Quitar", "La acción destructiva cambia de nombre y tono.", {
      label: "Sombrilla",
      remove: true,
    }),
    story("largo", "Texto largo", "El texto puede ocupar varias líneas sin tapar las acciones.", {
      label: "Bebedero del corral de caballos · " + care.agua.price,
    }),
  ],
  boton: [
    story("principal", "Principal", "La acción destaca con el color del tema."),
    story("compacto", "Compacto", "El botón chico mantiene un área táctil cómoda.", {
      size: "compact",
      tone: "secondary",
      label: "Deshacer",
      icon: "undo",
    }),
    story("peligro", "Peligro", "El verbo explica la acción destructiva.", {
      tone: "danger",
      label: "Quitar",
      icon: "borrar",
    }),
    story("bloqueado", "Deshabilitado", "El botón ignora los clics.", { disabled: true }),
    story("largo", "Texto largo", "La etiqueta se adapta al ancho disponible.", {
      icon: "",
      label: "Confirmar la compra para el corral de caballos",
    }),
  ],
  icono: [
    story("volver", "Deshacer", "El lector de pantalla anuncia la acción."),
    story("cerrar", "Cerrar", "Una acción secundaria en tamaño compacto.", {
      icon: "x",
      label: "Cerrar",
      size: "compact",
      tone: "secondary",
    }),
    story("eliminar", "Eliminar", "El color y el dibujo indican peligro.", {
      icon: "borrar",
      label: "Eliminar",
      tone: "danger",
    }),
    story("inactivo", "Deshabilitado", "No responde hasta que haya algo para deshacer.", { disabled: true }),
  ],
  grupo: [
    story("compacto", "Compacto", "Cada acción emite un identificador independiente."),
    story("regular", "Normal", "El grupo se distribuye según el ancho disponible.", { size: "regular" }),
    story("inicio", "Sin historial", "Deshacer queda inactivo y el resto sigue disponible.", {
      disabled: true,
    }),
  ],
  precio: [
    story("simple", "Importe", "El precio coincide con el catálogo de cuidado."),
    story("gratis", "Cero", "Se sigue mostrando el importe.", { amount: 0 }),
    story("desde", "Desde", "Un mínimo lleva el prefijo desde.", { amount: 160, from: true }),
    story("tramo", "Por unidad", "Se distinguen miles y costo por casilla.", { amount: 12500, perUnit: true }),
  ],
  barras: series(),
  linea: series(),
  iconos: [
    story("todos", "Colección", "Elige un ícono para copiar su referencia."),
    story("animal", "Caballo", "El dibujo usa la escala grande.", { search: "caballo", pixels: "44" }),
    story("cuidado", "Bebedero", "Revisa el dibujo a 32 píxeles.", { search: "bebedero", pixels: "32" }),
    story("vacio", "Sin coincidencias", "Una búsqueda desconocida devuelve un estado vacío.", {
      search: "ninguno",
    }),
  ],
  material: [
    story("primario", "Primario", "Verde: la acción que hace avanzar."),
    story("premio", "Premio", "Dorado: recompensas y estrellas.", { role: "reward", label: "Reclamar" }),
    story("peligro", "Peligro", "Rojo: cerrar, vender o borrar.", { role: "danger", label: "Vender" }),
    story("largo", "Texto largo", "Una etiqueta larga se corta con puntos suspensivos y no se parte.", {
      label: "Construir el recinto de los hipopótamos",
    }),
  ],
  tokens: [
    story("todos", "Colección", "Elige una variable para copiarla."),
    story("accion", "Acción", "Se muestra el color resuelto del alias.", { search: "action-primary" }),
    story("tacto", "Área táctil", "La medida define el mínimo de los controles táctiles.", { search: "tap" }),
    story("vacio", "Sin coincidencias", "Una búsqueda desconocida devuelve un estado vacío.", {
      search: "ninguno",
    }),
  ],
};
export function argsFor(id, story, query = new URLSearchParams()) {
  const { fields, defaults } = pages[id];
  const args = {};
  for (const [k, field] of Object.entries(fields)) {
    const list = typeof field === "object";
    const initial = story.props[k] ?? defaults?.[k] ?? (list ? Object.keys(field)[0] : field);
    const value = query.get(k);
    args[k] = initial;
    if (value === null) continue;
    if (list) {
      if (Object.hasOwn(field, value)) args[k] = value;
    } else if (typeof field === "boolean") {
      if (["true", "false"].includes(value)) args[k] = value === "true";
    } else if (typeof field === "number") {
      if (Number.isFinite(+value) && +value >= 0) args[k] = +value;
    } else args[k] = value;
  }
  return args;
}
