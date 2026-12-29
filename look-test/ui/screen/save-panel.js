import { strings } from "../../content/strings.js";
import { Dialog } from "../dialog.js";
import { svgI } from "../icons.js";
import { attrs, esc } from "../kit/html.js";
import { Button } from "../kit/index.js";
import { insideApp, forgetsVisits } from "../../in-app.js";
import { Devices, GoogleButton } from "./account.js";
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

const fileRows = (undo) =>
  MenuRows(
    [
      { id: "saveOut", icon: "gift", tone: "good", label: text.out, hint: text.outHint },
      { id: "saveIn", icon: "back", tone: "reward", label: text.bring, hint: text.bringHint },
      undo && { id: "saveUndo", icon: "undo", label: text.undo, hint: text.undoHint },
    ].filter(Boolean),
  );

const LINKED = { google: "linked", account: "linked", waiting: "waiting" };
const TROUBLE = ["lost", "expired", "waiting"];

const status = (where) =>
  "<p" +
  attrs({ class: "zk-save-state", "data-where": where }) +
  ">" +
  svgI(TROUBLE.includes(where) ? "miss" : "check", 16) +
  "<span><b>" +
  esc(text.where[where].label) +
  "</b> " +
  esc(text.where[where].hint) +
  "</span></p>";

const joinTitle = { device: text.keep, expired: text.again };

export function SavePanel({ summary, where, avatarSrc, undo = false, join = false, email = "", fragile = forgetsVisits(), outside = insideApp() }) {
  const askToJoin = join && joinTitle[where];
  const onlyFiles = !join && !LINKED[where];
  return Dialog({
    title: askToJoin || text.title,
    size: "s",
    body:
      '<div class="zk-save">' +
      Devices({ avatarSrc, state: LINKED[where] || "alone" }) +
      tally(summary) +
      (askToJoin && where === "device"
        ? '<p class="lead zk-save-lead">' + esc(outside ? strings.account.outside : fragile ? text.keepFragile : text.keepLead) + "</p>"
        : status(where === "device" && fragile ? "fragile" : where)) +
      (join ? GoogleButton({ outside }) : "") +
      MenuRows([{ id: "saveAvatar", icon: "pata", label: strings.avatar.row }, email && { id: "saveAccount", icon: "gente", tone: "good", label: strings.account.row, hint: email }].filter(Boolean)) +
      (onlyFiles ? fileRows(undo) : '<p class="zk-account-have">' + Button({ label: text.file, role: "ghost", size: "s", id: "saveFile" }) + "</p>") +
      "</div>",
  });
}

export function SaveFile({ undo = false }) {
  return Dialog({
    title: text.file,
    size: "s",
    body:
      '<div class="zk-save"><p class="lead">' +
      esc(text.fileLead) +
      "</p>" +
      fileRows(undo) +
      '<p class="zk-account-have">' +
      Button({ label: text.fileBack, role: "ghost", size: "s", id: "saveBack" }) +
      "</p></div>",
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
