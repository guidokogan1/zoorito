import { esc, attrs, pick } from "../kit/html.js";

const TONES = ["none", "bad", "reward"];

const good = ({ id, art, tone = "none", label, hint = "", value }) =>
  "<button" +
  attrs({ type: "button", class: "zu-ware", "data-mrow": id, "data-tone": pick(tone, TONES, "none"), "aria-label": [label, value, hint].filter(Boolean).join(", ") }) +
  '><img src="sprites/' +
  esc(art) +
  '.webp" alt="" decoding="async"><b class="zu-1line">' +
  esc(label) +
  '</b><span class="zu-ware-tag zu-num">' +
  esc(value) +
  "</span></button>";

export function ZooShelf(rows) {
  if (!rows.length) throw Error("ZooShelf necesita al menos una fila");
  const perShelf = rows.length % 3 === 1 ? 4 : Math.min(3, rows.length);
  return '<div class="zu-wares" data-per="' + perShelf + '">' + rows.map(good).join("") + "</div>";
}
