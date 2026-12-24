import { strings } from "../../content/strings.js";
import { Dialog } from "../dialog.js";
import { svgI } from "../icons.js";
import { attrs, esc } from "../kit/html.js";
import { GoogleButton } from "./account.js";
import { MenuRows } from "./zoo-menu.js";

const text = strings.save;

const tally = ({ levels, stars, zoos }) =>
  '<ul class="zk-save-tally">' +
  [
    ["map", text.levels(levels), levels],
    ["star", text.stars(stars), stars],
    ["recinto", text.zoos(zoos), zoos],
  ]
    .filter(([, , count], index) => count || index < 2)
    .map(([icon, label, count]) => "<li>" + svgI(icon, 22) + "<b>" + esc(count) + "</b><span>" + esc(label) + "</span></li>")
    .join("") +
  "</ul>";

export function SavePanel({ summary, where, avatarSrc, undo = false, join = false, email = "" }) {
  const state = text.where[where];
  return Dialog({
    title: text.title,
    size: "s",
    body:
      '<div class="zk-save">' +
      "<img" +
      attrs({ src: avatarSrc, alt: "" }) +
      ">" +
      tally(summary) +
      "<p" +
      attrs({ class: "zk-save-state", "data-where": where }) +
      ">" +
      svgI(["lost", "expired", "waiting"].includes(where) ? "miss" : "check", 16) +
      "<span><b>" +
      esc(state.label) +
      "</b> " +
      esc(state.hint) +
      "</span></p>" +
      (join ? GoogleButton() : "") +
      MenuRows(
        [
          email && { id: "saveAccount", icon: "gente", tone: "good", label: strings.account.row, hint: email },
          { id: "saveOut", icon: "gift", tone: "good", label: text.out, hint: text.outHint },
          { id: "saveIn", icon: "back", tone: "reward", label: text.bring, hint: text.bringHint },
          undo && { id: "saveUndo", icon: "undo", label: text.undo, hint: text.undoHint },
        ].filter(Boolean),
      ) +
      "</div>",
  });
}

const side = ({ id, title, date, summary, best }) =>
  "<button" +
  attrs({ type: "button", class: "zk-save-side", id, "data-best": best ? "" : null }) +
  "><b>" +
  esc(title) +
  "</b><small>" +
  esc(date) +
  "</small>" +
  tally(summary) +
  '<span class="zk-save-pick">' +
  esc(text.play) +
  "</span></button>";

export function SaveChoice({ here, there }) {
  return Dialog({
    title: text.choose,
    size: "s",
    body:
      '<p class="lead">' +
      esc(text.chooseHint) +
      '</p><div class="zk-save-duel">' +
      side({ id: "keepHere", title: text.here, best: here.summary.stars > there.summary.stars, ...here }) +
      side({ id: "useThere", title: text.there, best: there.summary.stars > here.summary.stars, ...there }) +
      "</div>",
  });
}
