import { esc, attrs, pick } from "./html.js";
import { Button } from "./button.js";
import { CloseButton } from "./icon-button.js";

const RIBBONS = ["primary", "secondary", "reward", "danger", "neutral"];
let windowCount = 0;

export function Window({ title, body = "", actions = [], ribbon = "secondary", size = "m", closable = true, id }) {
  if (!title) throw Error("Window necesita un título");
  if (actions.length > 2) throw Error("Window lleva como mucho dos botones");
  const titleId = (id || "zk-window-" + ++windowCount) + "-title";
  const footer = actions.length
    ? '<footer class="zk-window-actions" data-count="' + actions.length + '">' + actions.map((action) => Button({ size: "l", ...action })).join("") + "</footer>"
    : "";
  return (
    "<section" +
    attrs({ class: "zk-window", id, role: "dialog", "aria-modal": "true", "aria-labelledby": titleId, "data-size": pick(size, ["s", "m", "l"], "m") }) +
    '><span class="zk-window-handle" aria-hidden="true"></span><div class="zk-ribbon" data-role="' +
    pick(ribbon, RIBBONS, "secondary") +
    '"><h2 class="zk-ribbon-title zu-1line"' +
    attrs({ id: titleId }) +
    ">" +
    esc(title) +
    "</h2></div>" +
    (closable ? CloseButton() : "") +
    '<div class="zk-window-body">' +
    body +
    "</div>" +
    footer +
    "</section>"
  );
}

export function openWindow(html, { onClose, doc = document } = {}) {
  const scrim = doc.createElement("div");
  scrim.className = "zk-scrim";
  scrim.innerHTML = html;
  const panel = scrim.querySelector(".zk-window");
  const previous = doc.activeElement;
  const close = () => {
    doc.removeEventListener("keydown", onKey);
    scrim.remove();
    previous?.focus?.();
    onClose?.();
  };
  const onKey = (event) => event.key === "Escape" && close();
  scrim.addEventListener("click", (event) => {
    if (event.target === scrim || event.target.closest("[data-close]")) close();
  });
  doc.addEventListener("keydown", onKey);
  doc.body.append(scrim);
  (panel.querySelector(".zk-window-body [autofocus]") || panel.querySelector(".zk-window-actions button") || panel.querySelector("[data-close]"))?.focus();
  return close;
}
