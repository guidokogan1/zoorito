import { svgI } from "../icons.js";
import { Button, CloseButton } from "../kit/index.js";
import { esc, attrs } from "../kit/html.js";

const MOODS = ["feliz", "regular", "enojado"];
const safeMood = (mood) => (MOODS.includes(mood) ? mood : "regular");

export function PenSheet({ title, face = "", mood = "", status = "", income = "", body = "", footer = "" }) {
  if (!title) throw Error("PenSheet necesita un título");
  return (
    '<span class="zk-pen-grab" aria-hidden="true"></span>' +
    '<span class="zk-panel-tab zu-1line">' +
    esc(title) +
    "</span>" +
    CloseButton({ label: "Cerrar el corral", id: "cx" }) +
    '<header class="zk-pen-head">' +
    face +
    '<p class="zk-pen-status zu-1line"' +
    (mood ? ' data-mood="' + safeMood(mood) + '"' : "") +
    ">" +
    esc(status) +
    "</p>" +
    (income ? '<span class="zk-pen-income">' + svgI("coin", 18) + '<b class="zu-num">' + esc(income) + "</b></span>" : "") +
    "</header>" +
    (body ? '<div class="zk-pen-body">' + body + "</div>" : "") +
    (footer ? '<footer class="zk-pen-foot">' + footer + "</footer>" : "")
  );
}

export function PenAnimals(animals, { move = "" } = {}) {
  if (!animals.length) return "";
  return (
    '<ul class="zk-pen-animals">' +
    animals
      .map(
        ({ id, src, name, count, mood, face = "", label }) =>
          "<li><button" +
          attrs({ type: "button", class: "zk-pen-animal", "data-guide": id, "data-mood": safeMood(mood), "aria-label": label }) +
          '><span class="zk-pen-portrait"><img src="' +
          esc(src) +
          '" alt="">' +
          (count > 1 ? '<b class="zk-pen-count zu-num">×' + count + "</b>" : "") +
          '<span class="zk-pen-face">' +
          face +
          '</span></span><span class="zk-pen-animal-name zu-1line">' +
          esc(name) +
          "</span></button>" +
          (move ? Button({ label: move, role: "surface", size: "s", data: { move: id }, className: "zk-pen-move" }) : "") +
          "</li>",
      )
      .join("") +
    "</ul>"
  );
}

export function PenIssue({ text, action = "", mood = "regular", count = "" }) {
  if (!text) return "";
  return '<div class="zk-pen-issue" data-mood="' + safeMood(mood) + '">' + "<p>" + esc(text) + (count ? '<b class="zk-pen-issue-count">' + esc(count) + "</b>" : "") + "</p>" + action + "</div>";
}

export function PenScores(rows) {
  if (!rows.length) return "";
  return (
    '<ul class="zk-pen-scores">' +
    rows
      .map(
        ({ name, score, goal = 10, text = "", action = "" }) =>
          '<li class="zk-pen-score"><div class="zk-pen-score-head"><b class="zu-1line">' +
          esc(name) +
          '</b><span class="zu-num">' +
          Number(score) +
          '/10</span></div><div class="zk-pen-pips" aria-hidden="true">' +
          Array.from({ length: 10 }, (_, i) => "<i" + (i < score ? " data-on" : "") + (i === goal - 1 && goal < 10 ? " data-goal" : "") + "></i>").join("") +
          "</div>" +
          (text ? '<div class="zk-pen-score-next"><p>' + esc(text) + "</p>" + action + "</div>" : "") +
          "</li>",
      )
      .join("") +
    "</ul>"
  );
}

const dataOf = (data) => Object.fromEntries(Object.entries(data).map(([key, value]) => ["data-" + key, value]));

export function PenRows(rows) {
  if (!rows.length) return "";
  return (
    '<div class="zk-pen-rows">' +
    rows
      .map(({ icon, label, detail = "", price = "", id, data = {}, primary = false, passive = false }) => {
        const inner =
          '<span class="zk-pen-row-icon">' +
          svgI(icon, 22) +
          '</span><span class="zk-pen-row-text"><b class="zu-1line">' +
          esc(label) +
          "</b>" +
          (detail ? '<small class="zu-1line">' + esc(detail) + "</small>" : "") +
          "</span>" +
          (price ? '<span class="zk-pen-row-price">' + svgI("coin", 16) + '<b class="zu-num">' + esc(price) + "</b></span>" : "");
        if (passive) return '<div class="zk-pen-row" data-passive>' + inner + "</div>";
        return "<button" + attrs({ type: "button", class: "zk-pen-row" + (primary ? " zu-mat" : ""), "data-role": primary ? "primary" : undefined, id, ...dataOf(data) }) + ">" + inner + "</button>";
      })
      .join("") +
    "</div>"
  );
}

export function PenDoor(rows) {
  if (!rows.length) return "";
  const row = ({ id, src, label, action }) =>
    '<div class="zk-pen-row" data-passive><img class="zk-pen-row-art" src="' + esc(src) + '" alt=""><span class="zk-pen-row-text"><b>' + esc(label) + "</b></span>" + Button({ label: action, size: "s", data: { free: id } }) + "</div>";
  return '<div class="zk-pen-rows">' + rows.map(row).join("") + "</div>";
}

export function PenStrolls(rows) {
  if (!rows.length) return "";
  return (
    '<div class="zk-pen-rows">' +
    rows
      .map(
        ({ id, src, label, name, on }) =>
          '<div class="zk-pen-row" data-passive><img class="zk-pen-row-art" src="' +
          esc(src) +
          '" alt=""><span class="zk-pen-row-text"><b>' +
          esc(label) +
          "</b></span><button" +
          attrs({ type: "button", class: "zu-switch", role: "switch", "aria-checked": String(!!on), "aria-label": name + ": " + label, "data-stroll": id }) +
          "></button></div>",
      )
      .join("") +
    "</div>"
  );
}

export function PenFooter({ tools = [] }) {
  return tools
    .map(
      ({ label, icon, detail = "", data = {}, danger = false }) =>
        "<button" +
        attrs({ type: "button", class: "zk-tool zk-pen-tool", "data-tone": danger ? "danger" : undefined, "aria-label": detail ? label + ", " + detail : undefined, ...dataOf(data) }) +
        ">" +
        svgI(icon, 24) +
        '<span class="zk-tool-label">' +
        esc(label) +
        "</span></button>",
    )
    .join("");
}
