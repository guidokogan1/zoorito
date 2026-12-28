import { esc, attrs } from "./html.js";

export function Swatch({ label, colors, pressed = false, data = {} }) {
  if (!label) throw Error("Swatch necesita un nombre");
  const dataAttrs = Object.fromEntries(Object.entries(data).map(([key, value]) => ["data-" + key, value]));
  const share = 100 / colors.length;
  const bands = colors.map((color, i) => '<rect x="' + i * share + '" width="' + (share + 0.5) + '" height="100" fill="' + esc(color) + '"/>').join("");
  return (
    "<button" +
    attrs({ type: "button", class: "zk-swatch", "aria-pressed": String(pressed), "aria-label": label, "data-tip": label, ...dataAttrs }) +
    '><svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(-45 50 50) translate(-21 -21) scale(1.42)">' +
    bands +
    "</g></svg></button>"
  );
}
