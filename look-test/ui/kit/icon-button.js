import { svgI } from "../icons.js";
import { attrs, pick } from "./html.js";
import { glyph } from "./glyphs.js";

export const ICON_ONLY = {
  pause: { icon: "pause", label: "Pausa" },
  play: { icon: "resume", label: "Seguir" },
  close: { icon: "x", label: "Cerrar" },
  settings: { icon: "gear", label: "Ajustes" },
  back: { icon: "back", label: "Volver" },
  undo: { icon: "undo", label: "Deshacer" },
  more: { icon: "dots", label: "Más" },
  prev: { icon: "caretIzq", label: "Anterior" },
  next: { icon: "caret", label: "Siguiente" },
  swap: { icon: "catalogo", label: "Cambiar" },
  done: { icon: "check", label: "Listo" },
  erase: { icon: "borrar", label: "Eliminar" },
  move: { icon: "move", label: "Mover" },
  gate: { icon: "puertaMas", label: "Otra puerta" },
  fewer: { icon: "menos", label: "Uno menos" },
  discard: { icon: "tacho", label: "Eliminar" },
  rename: { icon: "editar", label: "Cambiar nombre" },
  raise: { icon: "subir", label: "Subir" },
  lower: { icon: "bajar", label: "Bajar" },
  oneMore: { icon: "mas", label: "Uno más" },
};

export function IconButton({ kind, label, role = "neutral", size = "m", id, data = {}, disabled = false }) {
  if (!Object.hasOwn(ICON_ONLY, kind)) throw Error("Sólo pausa, seguir, cerrar, ajustes, volver, deshacer, más, anterior, siguiente, cambiar, listo, eliminar, descartar, mover, puerta, menos, cambiar nombre y más van sin texto: " + kind);
  const spec = ICON_ONLY[kind];
  const name = label || spec.label;
  return (
    "<button" +
    attrs({
      type: "button",
      class: "zu-mat zk-icon",
      id,
      "data-role": pick(role, ["neutral", "primary", "secondary", "surface", "danger"], "neutral"),
      "data-size": size === "l" ? "l" : undefined,
      "data-kind": kind,
      "aria-label": name,
      "data-tip": name,
      ...Object.fromEntries(Object.entries(data).map(([key, value]) => ["data-" + key, value])),
      disabled,
    }) +
    ">" +
    (kind === "close" ? glyph("x", 20) : svgI(spec.icon, size === "l" ? 28 : 22)) +
    "</button>"
  );
}

export function CloseButton({ label = "Cerrar", id, className = "" } = {}) {
  return (
    "<button" +
    attrs({ type: "button", class: ("zu-mat zk-close " + className).trim(), id, "data-role": "danger", "aria-label": label, "data-close": true }) +
    ">" +
    glyph("x", 20) +
    "</button>"
  );
}
