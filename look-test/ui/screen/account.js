import { strings } from "../../content/strings.js";
import { insideApp } from "../../in-app.js";
import { SITE } from "../../site.js";
import { Dialog } from "../dialog.js";
import { Button } from "../kit/index.js";
import { svgI } from "../icons.js";
import { attrs, esc } from "../kit/html.js";
import { MenuRows } from "./zoo-menu.js";

const text = strings.account;

const CopyLink = () =>
  '<div class="zk-account-join">' +
  Button({ label: text.copyLink, size: "l", id: "copyLinkB" }) +
  "<small>" +
  esc(SITE) +
  "</small></div>";

export function copiedFace(button, copied) {
  button.querySelector(".zu-1line").textContent = copied ? text.linkCopied : text.linkByHand;
}

const GoogleJoin = () =>
  '<div class="zk-account-join"><p class="zk-account-problem" id="googleWhy" role="alert" hidden></p>' +
  Button({ label: text.google, media: '<img src="m/google.svg" alt="">', role: "surface", size: "l", id: "googleB", className: "zk-google" }) +
  "<small>" +
  esc(text.privacy) +
  " " +
  esc(text.young) +
  ' <a href="privacidad.html" target="_blank" rel="noopener">' +
  esc(text.privacyMore) +
  "</a></small></div>";

export const GoogleButton = ({ outside = insideApp() } = {}) => (outside ? CopyLink() : GoogleJoin());

export function googleFace(button) {
  const label = button.querySelector(".zu-1line");
  const why = button.parentElement.querySelector(".zk-account-problem");
  const show = (words, busy, problem = "") => {
    label.textContent = words;
    button.disabled = busy;
    button.toggleAttribute("aria-busy", busy);
    why.textContent = problem;
    why.hidden = !problem;
  };
  return {
    opening: () => show(text.opening, true),
    elsewhere: () => show(text.elsewhereWindow, false),
    rest: (problem) => show(text.google, false, problem),
  };
}

const screen = (kind, avatarSrc) =>
  "<span" + attrs({ class: "zk-device", "data-kind": kind }) + ">" + (avatarSrc ? "<img" + attrs({ src: avatarSrc, alt: "" }) + ">" : "") + "</span>";

const onPhone = () => globalThis.document?.documentElement.dataset.device === "compact";

export const Devices = ({ avatarSrc, state = "alone", phone = onPhone() }) =>
  "<div" +
  attrs({ class: "zk-devices", "data-state": state, "aria-hidden": "true" }) +
  ">" +
  screen(phone ? "phone" : "laptop", avatarSrc) +
  '<i class="zk-devices-link"></i>' +
  screen(phone ? "laptop" : "phone", state === "linked" ? avatarSrc : "") +
  "</div>";

export const HaveGameLink = () => '<p class="zk-account-have">' + Button({ label: text.have, role: "ghost", size: "s", id: "haveGame" }) + "</p>";

export function AccountInvite({ title, lead, avatarSrc, stars, later }) {
  return Dialog({
    title,
    size: "s",
    body:
      '<div class="zk-save zk-account-invite">' +
      '<p class="zk-account-mine"><img' +
      attrs({ src: avatarSrc, alt: "" }) +
      ">" +
      (stars > 0 ? "<b>" + svgI("star", 22) + Number(stars) + "</b>" : "") +
      "</p>" +
      '<p class="lead">' +
      esc(lead) +
      "</p>" +
      GoogleButton() +
      Button({ label: later, role: "ghost", size: "m", id: "laterB" }) +
      "</div>",
  });
}

export function AccountPanel({ email }) {
  return Dialog({
    title: text.title,
    size: "s",
    body:
      '<div class="zk-save"><p class="zk-account-mail zu-1line">' +
      esc(email) +
      "</p>" +
      MenuRows([
        { id: "accountOut", icon: "back", label: text.out, hint: text.outHint },
        { id: "accountErase", icon: "tacho", tone: "bad", label: text.erase },
      ]) +
      "</div>",
  });
}

export function AccountConfirm({ title, detail, yes, danger = false }) {
  return Dialog({
    title,
    size: "s",
    body:
      '<p class="lead">' +
      esc(detail) +
      '</p><div class="zk-account-answer">' +
      Button({ label: strings.zoos.cancel, role: "surface", size: "m", id: "confirmNo" }) +
      Button({ label: yes, role: danger ? "danger" : "primary", size: "m", id: "confirmYes" }) +
      "</div>",
  });
}

export function NewerSave() {
  return Dialog({
    title: text.newer,
    size: "s",
    closable: false,
    body: '<div class="zk-save"><p class="lead">' + esc(text.newerHint) + "</p>" + Button({ label: text.reload, size: "l", id: "reloadB" }) + "</div>",
  });
}

export function PlayingElsewhere() {
  return Dialog({
    title: text.elsewhere,
    size: "s",
    closable: false,
    body: '<div class="zk-save"><p class="lead">' + esc(text.elsewhereHint) + "</p>" + Button({ label: text.takeOver, size: "l", id: "takeOver" }) + "</div>",
  });
}
