import { svgI } from "../icons.js";
import { esc, attrs, pick } from "./html.js";

export const ROLES = ["primary", "secondary", "danger", "reward", "neutral", "surface", "ghost"];
export const SIZES = ["s", "m", "l"];
const ICON_PX = { s: 18, m: 20, l: 24 };

export function Button({ label, icon = "", media = "", role = "primary", size = "m", disabled = false, id, data = {}, className = "", spoken = "" }) {
  if (!label) throw Error("Button necesita una etiqueta");
  const safeSize = pick(size, SIZES, "m");
  const dataAttrs = Object.fromEntries(Object.entries(data).map(([key, value]) => ["data-" + key, value]));
  return (
    "<button" +
    attrs({ type: "button", class: ("zu-mat zk-btn " + className).trim(), id, "data-role": pick(role, ROLES, "primary"), "data-size": safeSize, disabled, "aria-label": spoken || undefined, ...dataAttrs }) +
    ">" +
    media +
    (icon ? svgI(icon, ICON_PX[safeSize]) : "") +
    '<span class="zu-1line">' +
    esc(label) +
    "</span></button>"
  );
}
