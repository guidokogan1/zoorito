import { svgI } from "../icons.js";
import { esc, pick } from "./html.js";

const PX = { s: 18, m: 28, l: 56 };

export function Stars({ count = 0, of = 3, size = "m", label } = {}) {
  const safeSize = pick(size, ["s", "m", "l"], "m");
  const total = Math.max(1, Math.min(5, Math.round(of)));
  const won = Math.max(0, Math.min(total, Math.round(count)));
  const name = label || won + " de " + total + " estrellas";
  let html = '<span class="zk-stars" role="img" data-size="' + safeSize + '" aria-label="' + esc(name) + '">';
  for (let index = 0; index < total; index++)
    html += '<span class="zk-star" data-on="' + (index < won) + '">' + svgI("star", PX[safeSize]) + "</span>";
  return html + "</span>";
}
