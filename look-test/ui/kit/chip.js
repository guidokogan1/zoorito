import { svgI } from "../icons.js";
import { esc, attrs } from "./html.js";

export function Chip({ label, pressed = false, icon = "", id = "", data = {} }) {
  if (!label) throw Error("Chip necesita un texto");
  const dataAttrs = Object.fromEntries(Object.entries(data).map(([key, value]) => ["data-" + key, value]));
  return (
    "<button" +
    attrs({ type: "button", id: id || null, class: "zu-mat zk-chip", "data-role": pressed ? "reward" : "surface", "aria-pressed": String(pressed), ...dataAttrs }) +
    ">" +
    (icon ? svgI(icon, 16) : "") +
    '<span class="zu-1line">' +
    esc(label) +
    "</span></button>"
  );
}
