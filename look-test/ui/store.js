import { svgI } from "./icons.js";
import { attrs, esc } from "./kit/html.js";
import { IconButton } from "./kit/icon-button.js";

export const thumb = (id) => (/^(cosa|estatua):/.test(id) ? "sprites/" + id.split(":")[1] : "sprites/tienda/" + id.replace(":", "-")) + ".webp";
const picture = (id, lazy = true) => "<img" + attrs({ src: thumb(id), alt: "", width: 112, height: 112, loading: lazy ? "lazy" : undefined, draggable: "false" }) + ">";
const ticket = (size) => svgI("ticket", size);

export function Store({ title, tickets, ticketsLabel, rail }) {
  return (
    '<div class="zu-store"><div class="zu-store-stage"><div class="zu-store-view" id="storeView" aria-hidden="true"></div>' +
    '<span class="zu-store-purse">' + ticket(22) + '<b class="zu-num" id="storeTix">' + esc(tickets) + '</b><span class="zu-store-heard">' + esc(ticketsLabel) + "</span></span>" +
    '<h2 class="zu-store-heard">' + esc(title) + "</h2>" +
    IconButton({ kind: "close", role: "danger", id: "storeOut" }) +
    "</div>" +
    '<div class="zu-store-counter">' + rail + '<div class="zu-store-shelves" id="storeShelves"></div><footer class="zu-store-till" id="storeTill"></footer></div></div>'
  );
}

export const Rail = ({ label, kinds, active }) =>
  '<div class="zu-store-rail" role="tablist"' + attrs({ "aria-label": label }) + ">" +
  kinds
    .map(({ id, label: name, face, deal }) => {
      const on = id === active;
      return "<button" + attrs({ type: "button", class: "zu-store-tab zk-tab", role: "tab", "data-tab": id, "data-deal": deal || undefined, "aria-label": name, "aria-selected": String(on), tabindex: on ? "0" : "-1" }) + ">" + picture(face, false) + "<span>" + esc(name) + "</span></button>";
    })
    .join("") +
  "</div>";

const tag = ({ own, inUse, price, full, deal }, words) => {
  if (inUse) return '<span class="zu-store-tag" data-tag="use">' + esc(words.inUse) + "</span>";
  if (own) return '<span class="zu-store-tag" data-tag="own">' + svgI("check", 16) + '<span class="zu-store-heard">' + esc(words.owned) + "</span></span>";
  return '<span class="zu-store-tag"' + attrs({ "data-tag": deal ? "deal" : undefined }) + ">" + ticket(15) + (deal ? "<s>" + full + "</s>" : "") + '<b class="zu-num">' + price + "</b></span>";
};

export const Good = (item, { selected, short, words }) =>
  "<button" +
  attrs({
    type: "button",
    class: "zu-good",
    "data-shop": item.id,
    "data-short": short || undefined,
    "aria-pressed": String(selected),
    "aria-label": item.name + ", " + (item.inUse ? words.inUse : item.own ? words.owned : item.price + " tickets" + (short ? ", " + words.poor : "")),
  }) +
  ">" + picture(item.id) + tag(item, words) + "</button>";

export const Till = ({ item, pieces, shown, action, words }) =>
  (pieces.length
    ? '<div class="zu-store-haul" role="group"' + attrs({ "aria-label": words.haul }) + ">" + pieces.map(({ id, name }) => "<button" + attrs({ type: "button", "data-peek": id, "aria-label": name, "aria-pressed": String(shown === id) }) + ">" + picture(id, false) + "</button>").join("") + "</div>"
    : "") +
  '<p class="zu-store-name" aria-live="polite"><b>' + esc(item.name) + "</b>" + (item.line ? "<small>" + esc(item.line) + "</small>" : "") + "</p>" +
  (action
    ? "<button" + attrs({ type: "button", class: "zu-button", id: action.id, "data-tone": action.tone, "data-size": "regular", disabled: action.disabled }) + "><span>" + esc(action.label) + "</span>" + (action.price === undefined ? "" : ticket(22) + '<b class="zu-num">' + action.price + "</b>") + "</button>"
    : '<span class="zu-store-done">' + svgI("check", 22) + "<b>" + esc(words.inUse) + "</b></span>");
