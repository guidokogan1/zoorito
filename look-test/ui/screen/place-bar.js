import { svgI } from "../icons.js";
import { IconButton, Button, Chip } from "../kit/index.js";
import { esc } from "../kit/html.js";

export function PlaceBar({ icon, name, price = "", hint = "", canUndo = false, canSwap = true, cancel = false, extra = null, tools = [], choices = null }) {
  if (!name) throw Error("PlaceBar necesita qué se está colocando");
  const detail = [price, hint].filter(Boolean).map(esc).join(" · ");
  const label =
    '<div class="zk-place-label" role="status">' +
    svgI(icon, 30) +
    '<span class="zk-place-text"><b class="zu-1line">' +
    esc(name) +
    "</b>" +
    (detail ? '<small class="zu-1line">' + detail + "</small>" : "") +
    "</span></div>";
  const more = extra ? Button({ ...extra, role: "surface", size: "m" }) : "";
  const actions =
    '<div class="zk-place-actions">' +
    more +
    (canUndo ? IconButton({ kind: "undo", id: "undoP", role: "surface" }) : "") +
    (canSwap ? IconButton({ kind: "swap", id: "changeTool", role: "surface", label: "Elegir otro" }) : "") +
    tools.map((tool) => IconButton({ role: "surface", ...tool })).join("") +
    (cancel
      ? IconButton({ kind: "close", id: "drop", role: "surface", size: "l", label: "Cancelar" })
      : IconButton({ kind: "done", id: "drop", role: "primary", size: "l", label: "Listo" })) +
    "</div>";
  const options = choices
    ? '<div class="zk-place-choices" role="group" aria-label="' + esc(choices.label) + '">' + choices.items.map((item) => Chip(item)).join("") + "</div>"
    : "";
  return '<div class="zk-place" role="group" aria-label="' + esc(name) + '">' + options + label + actions + "</div>";
}
