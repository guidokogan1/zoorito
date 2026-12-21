import { svgI } from "../icons.js";
import { esc, attrs, pick } from "./html.js";
import { glyph } from "./glyphs.js";

export const PILL_TONES = ["reward", "danger", "secondary", "primary"];

export function ResourcePill({ icon, label, value, tone = "reward", plus = false, minDigits = 4, id }) {
  const text = String(value ?? "");
  const digits = Math.min(8, Math.max(3, minDigits, text.length));
  return (
    "<button" +
    attrs({ type: "button", class: "zk-pill", id, "data-tone": pick(tone, PILL_TONES, "reward"), "aria-label": label + ": " + text }) +
    '><span class="zk-pill-icon">' +
    svgI(icon, 26) +
    '</span><span class="zk-pill-value zu-num zu-1line" data-digits="' +
    digits +
    '">' +
    esc(text) +
    "</span>" +
    (plus ? '<span class="zk-pill-plus" aria-hidden="true">' + glyph("plus", 14) + "</span>" : "") +
    "</button>"
  );
}
