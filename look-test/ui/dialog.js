import { CloseButton } from "./kit/icon-button.js";
import { Button } from "./components.js";

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const TONES = ["calm", "win", "warn"];

function actionButton({ id, label, tone = "secondary", icon, iconOnly = false, closes = false, disabled = false }) {
  const button = Button({ label, tone, icon, iconOnly, disabled });
  if (id) button.id = id;
  if (closes) button.classList.add("dx");
  return button.outerHTML;
}

/**
 * @param {{title:string, kicker?:string, tone?:"calm"|"win"|"warn", body:string,
 * actions?:{id?:string,label:string,tone?:"primary"|"secondary"|"danger"|"ghost",icon?:string,iconOnly?:boolean,closes?:boolean}[],
 * sections?:Array<{title?:string,body:string}|false|null>, headerExtra?:string,
 * tray?:string, closable?:boolean, size?:"s"|"m"|"l"}} props
 */
export function Dialog({ title, kicker = "", tone = "calm", body = "", sections, actions = [], closable = true, size = "m", headerExtra = "", tray = "" }) {
  const safeTone = TONES.includes(tone) ? tone : "calm";
  const close = closable
    ? CloseButton({ className: "x dx" })
    : "";
  const footer = actions.length
    ? `<footer class="zu-dialog-actions" data-count="${actions.length}">${actions.map(actionButton).join("")}</footer>`
    : "";
  return `<div class="zu-dialog" data-tone="${safeTone}" data-size="${size}"><header class="zu-dialog-head"><span class="zu-dialog-handle" aria-hidden="true"></span>${kicker ? `<small>${escapeHtml(kicker)}</small>` : ""}<h2>${escapeHtml(title)}</h2>${headerExtra}${close}</header>${sections ? `<div class="zu-dialog-body" data-sectioned>${body}${sections.filter(Boolean).map(DialogSection).join("")}</div>` : `<div class="zu-dialog-body">${body}</div>`}${tray ? `<div class="zu-dialog-tray" aria-live="polite">${tray}</div>` : ""}${footer}</div>`;
}

/** @param {{title?:string, body:string}} props */
export function DialogSection({ title = "", body }) {
  return `<section class="zu-dialog-section">${title ? `<h3>${escapeHtml(title)}</h3>` : ""}${body}</section>`;
}

/** @param {{value:string, label:string, leading?:string, trailing?:string}} props */
export function DialogStat({ value, label, leading = "", trailing = "" }) {
  return `<div class="zu-stat">${leading}<div class="zu-stat-main">${value ? `<b>${escapeHtml(value)}</b>` : ""}${label ? `<span>${escapeHtml(label)}</span>` : ""}</div>${trailing}</div>`;
}

/** @param {Array<{html:string, status?:"info"|"bad", actionHtml?:string}>} rows */
export function DialogList(rows) {
  return `<ul class="zu-list">${rows.map(({ html, status = "info", actionHtml = "", media = "" }) => `<li data-status="${status === "bad" ? "bad" : "info"}">${media ? `<span class="zu-list-media">${media}</span>` : ""}<span>${html}</span>${actionHtml}</li>`).join("")}</ul>`;
}
