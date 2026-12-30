import { svgI } from "../icons.js";
import { Button } from "../kit/index.js";
import { esc, attrs, pick } from "../kit/html.js";

const TONES = ["none", "good", "ok", "bad", "reward", "beauty"];

export const MenuRow = ({ id, icon, tone = "none", label, hint = "", value = "", data = {} }) =>
  "<button" +
  attrs({ type: "button", class: "zk-list-row", "data-mrow": id, ...Object.fromEntries(Object.entries(data).map(([key, value]) => ["data-" + key, value])) }) +
  '><span class="zk-top-badge" data-tone="' +
  pick(tone, TONES, "none") +
  '">' +
  svgI(icon, 22) +
  '</span><span class="zk-list-text"><b class="zu-1line">' +
  esc(label) +
  "</b>" +
  (hint ? "<small>" + esc(hint) + "</small>" : "") +
  "</span>" +
  (value !== "" ? '<span class="zk-list-value zu-num">' + esc(value) + "</span>" : "") +
  '<span class="zk-list-go">' +
  svgI("caret", 14) +
  "</span></button>";

export function MenuRows(rows) {
  if (!rows.length) throw Error("MenuRows necesita al menos una fila");
  return '<div class="zk-list">' + rows.map((row) => MenuRow(row)).join("") + "</div>";
}

const alertRow = ({ mediaHtml = "", heading = "", text = "", action = null, status = "info" }) =>
  '<li class="zk-alert" data-status="' +
  (status === "bad" ? "bad" : "info") +
  '"><span class="zu-list-media">' +
  mediaHtml +
  '</span><div class="zk-alert-body"><div class="zk-alert-main">' +
  (heading ? '<b class="zk-alert-title">' + esc(heading) + "</b>" : "") +
  (text ? '<p class="zk-alert-text">' + esc(text) + "</p>" : "") +
  "</div>" +
  (action ? Button({ label: action.label, icon: action.icon, role: action.role || "surface", size: "s", data: { go: action.go } }) : "") +
  "</div></li>";

export function AlertRows(rows) {
  return '<ul class="zk-alerts">' + rows.map(alertRow).join("") + "</ul>";
}

export function FactRow(title, facts) {
  const items = facts.map(({ icon, text, spoken = "" }) => "<span>" + (icon ? svgI(icon, 16) : "") + esc(text) + (spoken ? '<span class="zk-sr"> ' + esc(spoken) + "</span>" : "") + "</span>");
  return "<b>" + esc(title) + '</b><small class="zk-facts">' + items.join("") + "</small>";
}
