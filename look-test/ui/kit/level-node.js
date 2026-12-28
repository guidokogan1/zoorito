import { svgI } from "../icons.js";
import { esc, attrs, pick } from "./html.js";
import { Stars } from "./stars.js";

export const NODE_STATES = ["done", "current", "locked", "boss", "gate"];

export function LevelNode({ level, state = "locked", stars = 0, name = "", gateStars = 0, avatar = "pata", avatarSrc = "", id, showName = null }) {
  const safeState = pick(state, NODE_STATES, "locked");
  const current = safeState === "current";
  const named = (showName ?? current) && name;
  const label =
    "Nivel " +
    level +
    (named ? ", " + name : "") +
    { done: ", " + stars + " de 3 estrellas", current: ", el que sigue", locked: ", bloqueado", boss: ", nivel complejo", gate: ", se abre con " + gateStars + " estrellas" }[safeState];
  const face =
    safeState === "gate"
      ? svgI("lock", 26)
      : '<span class="zk-node-number zu-num">' + esc(level) + "</span>";
  return (
    '<div class="zk-node" data-state="' +
    safeState +
    '">' +
    (current ? '<span class="zk-node-pin" aria-hidden="true"><span class="zk-node-avatar">' + (avatarSrc ? '<img src="' + esc(avatarSrc) + '" alt="">' : svgI(avatar, 26)) + "</span></span>" : "") +
    (safeState === "boss" ? '<span class="zk-node-crown" aria-hidden="true">' + svgI("corona", 26) + "</span>" : "") +
    "<button" +
    attrs({ type: "button", class: "zk-node-button", id, "aria-label": label, "aria-disabled": safeState === "locked" || safeState === "gate" ? "true" : undefined }) +
    ">" +
    face +
    "</button>" +
    (safeState === "done" ? Stars({ count: stars, size: "s" }) : "") +
    (safeState === "gate" ? '<span class="zk-node-gate zu-num">' + svgI("star", 14) + esc(gateStars) + "</span>" : "") +
    (named ? '<span class="zk-node-name zu-1line">' + esc(name) + "</span>" : "") +
    "</div>"
  );
}
