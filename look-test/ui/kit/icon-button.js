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
};

export function IconButton({ kind, label, role = "neutral", id, disabled = false }) {
  if (!Object.hasOwn(ICON_ONLY, kind)) throw Error("Sólo pausa, seguir, cerrar, ajustes, volver, deshacer, más, anterior y siguiente van sin texto: " + kind);
  const spec = ICON_ONLY[kind];
  const name = label || spec.label;
  return (
    "<button" +
    attrs({
      type: "button",
      class: "zu-mat zk-icon",
      id,
      "data-role": pick(role, ["neutral", "primary", "secondary", "surface"], "neutral"),
      "data-kind": kind,
      "aria-label": name,
      "data-tip": name,
      disabled,
    }) +
    ">" +
    (kind === "close" ? glyph("x", 20) : svgI(spec.icon, 22)) +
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
