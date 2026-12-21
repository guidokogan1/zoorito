import { svgI } from "../icons.js";
import { esc, attrs, pick } from "./html.js";

export const CARD_STATES = ["normal", "selected", "locked", "poor", "new"];
const TINTS = ["primary", "secondary", "reward", "danger", "neutral", "surface"];

export function ItemCard({ name, price, icon, tint = "primary", state = "normal", unlock = "", id }) {
  if (!name) throw Error("ItemCard necesita un nombre");
  const safeState = pick(state, CARD_STATES, "normal");
  const locked = safeState === "locked";
  const priceText = typeof price === "number" ? price.toLocaleString("es-AR") : String(price ?? "");
  const footer = locked
    ? '<span class="zk-card-lock">' + svgI("lock", 16) + '<span class="zu-1line">' + esc(unlock || "Bloqueado") + "</span></span>"
    : '<span class="zk-card-price">' + svgI("coin", 18) + '<span class="zu-num zu-1line">' + esc(priceText) + "</span></span>";
  const label = name + (locked ? ", " + (unlock || "bloqueado") : ", $" + priceText) + (safeState === "poor" ? ", no alcanza la plata" : "");
  return (
    "<button" +
    attrs({
      type: "button",
      class: "zk-card",
      id,
      "data-state": safeState,
      "data-tint": pick(tint, TINTS, "primary"),
      "aria-pressed": safeState === "selected" ? "true" : "false",
      "aria-disabled": locked ? "true" : undefined,
      "aria-label": label,
    }) +
    '><span class="zk-card-art">' +
    svgI(icon, 48) +
    (locked ? '<span class="zk-card-veil">' + svgI("lock", 28) + "</span>" : "") +
    "</span>" +
    (safeState === "new" ? '<span class="zk-card-new">Nuevo</span>' : "") +
    '<span class="zk-card-name zu-1line">' +
    esc(name) +
    "</span>" +
    footer +
    "</button>"
  );
}
