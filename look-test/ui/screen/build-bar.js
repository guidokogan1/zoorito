import { svgI } from "../icons.js";
import { attrs, esc } from "../kit/html.js";
import { IconButton } from "../kit/icon-button.js";

const Tool = ({ id, kind, label, icon, pressed, pulse, disabled, alert }) =>
  "<button" +
  attrs({
    type: "button",
    class: "zk-tool",
    id,
    "data-t": kind,
    "aria-pressed": pressed === undefined ? undefined : String(pressed),
    "data-pulse": pulse || undefined,
    "data-alert": alert || undefined,
    disabled,
  }) +
  ">" +
  svgI(icon, 28) +
  '<span class="zk-tool-label">' +
  esc(label) +
  "</span></button>";

const SEPARATOR = '<i class="zk-build-sep" aria-hidden="true"></i>';

export function BuildBar({ tabs = [], active = null, pulse = null, canErase = false, zoo = false, alert = false } = {}) {
  const categories = tabs
    .map(([kind, label, icon]) => Tool({ kind, label, icon, pressed: kind === active, pulse: kind === pulse }))
    .join("");
  const erase = canErase ? SEPARATOR + Tool({ id: "eraseB", label: "Quitar", icon: "borrar", pressed: active === "borrar" }) : "";
  const park = zoo ? SEPARATOR + Tool({ id: "zooT", label: "Zoo", icon: "feliz", alert }) : "";
  const count = tabs.filter(([kind]) => kind !== "animales").length + (canErase ? 1 : 0);
  const columns = count < 5 ? Math.max(count, 1) : Math.ceil(count / 2);
  const head =
    '<div class="zk-build-head"><b>Construir</b>' +
    IconButton({ kind: "close", role: "danger", id: "buildX" }) +
    "</div>";
  return (
    '<div class="zk-build" role="toolbar" aria-label="Construir" data-columns="' + columns + '">' + head + categories + erase + park + "</div>"
  );
}

export const NAV_TABS = [
  ["build", "recinto", "Construir"],
  ["anim", "pata", "Animales"],
  ["zoo", "feliz", "Zoo"],
  ["set", "gear", "Ajustes"],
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
