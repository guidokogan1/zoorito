import { svgI } from "../icons.js";
import { attrs, esc } from "../kit/html.js";

const Tool = ({ id, kind, label, icon, pressed, pulse, disabled }) =>
  "<button" +
  attrs({
    type: "button",
    class: "zk-tool",
    id,
    "data-t": kind,
    "aria-pressed": pressed === undefined ? undefined : String(pressed),
    "data-pulse": pulse || undefined,
    disabled,
  }) +
  ">" +
  svgI(icon, 28) +
  '<span class="zk-tool-label">' +
  esc(label) +
  "</span></button>";

const SEPARATOR = '<i class="zk-build-sep" aria-hidden="true"></i>';

export function BuildBar({ tabs = [], active = null, pulse = null, canUndo = false, canErase = false } = {}) {
  const undo = Tool({ id: "undo", label: "Deshacer", icon: "undo", disabled: !canUndo });
  const categories = tabs
    .map(([kind, label, icon]) => Tool({ kind, label, icon, pressed: kind === active, pulse: kind === pulse }))
    .join("");
  const erase = canErase ? SEPARATOR + Tool({ id: "eraseB", label: "Quitar", icon: "borrar" }) : "";
  return '<div class="zk-build" role="toolbar" aria-label="Construir">' + undo + SEPARATOR + categories + erase + "</div>";
}

export const NAV_TABS = [
  ["build", "recinto", "Construir"],
  ["anim", "pata", "Animales"],
  ["zoo", "feliz", "Zoo"],
  ["mas", "dots", "Más"],
];

export function BottomNav({ active = "", animals = true } = {}) {
  return NAV_TABS.map(
    ([key, icon, label]) =>
      "<button" +
      attrs({
        type: "button",
        class: "zk-nav-tab",
        "data-mn": key,
        "aria-pressed": String(key === active),
        "data-tip": key === "build" ? "Construir" : undefined,
        "data-tip-key": key === "build" ? "B" : undefined,
        disabled: key === "anim" && !animals,
      }) +
      ">" +
      svgI(icon, 26) +
      '<span class="zk-nav-label">' +
      label +
      "</span></button>",
  ).join("");
}
