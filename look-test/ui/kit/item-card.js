import { svgI } from "../icons.js";
import { esc, attrs, pick } from "./html.js";

export const CARD_STATES = ["normal", "selected", "locked", "poor", "new"];
const TINTS = ["primary", "secondary", "reward", "danger", "neutral", "surface"];

const money = (price) => (typeof price === "number" ? Math.floor(price).toLocaleString("es-AR") : String(price ?? ""));

const priceRow = ({ price, prefix, suffix, currency }) =>
  '<span class="zk-card-price">' +
  svgI(currency === "ticket" ? "ticket" : "coin", 18) +
  (prefix ? '<small class="zk-card-unit">' + esc(prefix) + "</small>" : "") +
  '<span class="zu-num">' +
  esc(money(price)) +
  "</span>" +
  (suffix ? '<small class="zk-card-unit">' + esc(suffix) + "</small>" : "") +
  "</span>";

export function ItemCard({
  name,
  price,
  icon,
  art = "",
  tint = "primary",
  state = "normal",
  short = false,
  unlock = "",
  id,
  variant = "",
  meta = "",
  prefix = "",
  suffix = "",
  count = 0,
  countLabel = "",
  tip = "",
  label = "",
  attention = false,
  later = false,
  data = {},
  currency = "coin",
  note = "",
  clay = false,
  wide = false,
}) {
  if (!name) throw Error("ItemCard necesita un nombre");
  const safeState = pick(state, CARD_STATES, "normal");
  const locked = safeState === "locked";
  const priceText = money(price);
  const priced = price !== undefined && price !== null;
  const footer = locked
    ? '<span class="zk-card-lock">' + svgI("lock", 16) + '<span class="zu-1line">' + esc(unlock || "Bloqueado") + "</span></span>"
    : note
      ? '<span class="zk-card-note zu-1line">' + esc(note) + "</span>"
      : priced
        ? priceRow({ price, prefix, suffix, currency })
        : "";
  const cost = !priced ? "" : currency === "ticket" ? priceText + " tickets" : (prefix ? prefix + " " : "") + "$" + priceText + (suffix ? " " + suffix : "");
  const spoken =
    (label || name + (variant ? ", " + variant : "")) +
    (locked ? ", " + (unlock || "bloqueado") : note || cost ? ", " + (note || cost) : "") +
    (safeState === "poor" || short ? (currency === "ticket" ? ", no alcanzan los tickets" : ", no alcanza el dinero") : "") +
    (count && countLabel ? ", " + countLabel : "") +
    (tip ? ". " + tip : "");
  const dataAttrs = Object.fromEntries(Object.entries(data).map(([key, value]) => ["data-" + key, value]));
  return (
    "<button" +
    attrs({
      type: "button",
      class: "zk-card",
      id,
      ...dataAttrs,
      "data-state": safeState,
      "data-short": short || undefined,
      "data-tint": pick(tint, TINTS, "primary"),
      "data-clay": clay || undefined,
      "data-wide": wide || undefined,
      "data-attention": attention || undefined,
      "data-later": later || undefined,
      "aria-pressed": safeState === "selected" ? "true" : "false",
      "aria-disabled": locked ? "true" : undefined,
      "aria-label": spoken,
      "data-tip": tip || undefined,
    }) +
    '><span class="zk-card-art">' +
    (art || svgI(icon, 48)) +
    (locked && !clay ? '<span class="zk-card-veil">' + svgI("lock", 28) + "</span>" : "") +
    "</span>" +
    (count ? '<span class="zk-card-count zu-num" aria-hidden="true">' + Number(count) + "</span>" : "") +
    (safeState === "new" ? '<span class="zk-card-new">Nuevo</span>' : "") +
    '<span class="zk-card-name">' +
    esc(name) +
    "</span>" +
    (variant ? '<span class="zk-card-variant zu-1line">' + esc(variant) + "</span>" : "") +
    (meta ? '<span class="zk-card-meta" aria-hidden="true">' + meta + "</span>" : "") +
    footer +
    "</button>"
  );
}
