import { svgI } from "./icons.js";
import { Button } from "./components.js";

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const TONES = ["calm", "win", "warn"];

function actionButton({ id, label, tone = "secondary", icon, iconOnly = false, closes = false }) {
  const button = Button({ label, tone, icon, iconOnly });
  if (id) button.id = id;
  if (closes) button.classList.add("dx");
  return button.outerHTML;
}

/**
 * @param {{title:string, kicker?:string, tone?:"calm"|"win"|"warn", body:string,
 * actions?:{id?:string,label:string,tone?:"primary"|"secondary"|"danger"|"ghost",icon?:string,iconOnly?:boolean,closes?:boolean}[],
 * closable?:boolean, size?:"s"|"m"|"l"}} props
 */
export function Dialog({ title, kicker = "", tone = "calm", body, actions = [], closable = true, size = "m" }) {
  const safeTone = TONES.includes(tone) ? tone : "calm";
  const close = closable
    ? `<button class="x dx" aria-label="Cerrar">${svgI("x", 20)}</button>`
    : "";
  const footer = actions.length
    ? `<footer class="zu-dialog-actions" data-count="${actions.length}">${actions.map(actionButton).join("")}</footer>`
    : "";
  return `<div class="zu-dialog" data-tone="${safeTone}" data-size="${size}"><header class="zu-dialog-head"><span class="zu-dialog-handle" aria-hidden="true"></span>${kicker ? `<small>${escapeHtml(kicker)}</small>` : ""}<h2>${escapeHtml(title)}</h2>${close}</header><div class="zu-dialog-body">${body}</div>${footer}</div>`;
}
