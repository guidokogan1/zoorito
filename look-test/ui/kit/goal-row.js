import { svgI } from "../icons.js";
import { esc } from "./html.js";
import { glyph } from "./glyphs.js";

export function GoalRow({ icon, value = 0, target = 1, text }) {
  if (!text) throw Error("GoalRow necesita un texto");
  const done = Number(value) >= Number(target);
  const shown = Math.min(Number(value) || 0, Number(target));
  return (
    '<div class="zk-goal" data-done="' +
    done +
    '"><span class="zk-goal-icon">' +
    svgI(icon, 30) +
    (done ? '<span class="zk-goal-check" aria-hidden="true">' + glyph("check", 14) + "</span>" : "") +
    '</span><span class="zk-goal-count zu-num">' +
    shown +
    "/" +
    esc(target) +
    '</span><span class="zk-goal-text zu-1line">' +
    esc(text) +
    '</span><span class="zk-sr">' +
    (done ? "Cumplida" : "Pendiente") +
    "</span></div>"
  );
}
