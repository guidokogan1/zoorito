import { IconButton } from "./icon-button.js";
import { attrs, esc } from "./html.js";

export function Stepper({ value, label, less = {}, more = {} }) {
  if (!label) throw Error("Stepper necesita un nombre");
  return (
    "<div" +
    attrs({ class: "zk-stepper", role: "group", "aria-label": label }) +
    ">" +
    IconButton({ kind: "fewer", role: "surface", ...less }) +
    '<output class="zu-num" aria-live="polite">' +
    esc(value) +
    "</output>" +
    IconButton({ kind: "oneMore", role: "surface", ...more }) +
    "</div>"
  );
}
