import { svgI } from "../icons.js";
import { esc, pick } from "./html.js";

const TONES = ["neutral", "primary", "reward", "danger"];

export function Toast({ text, icon = "info", tone = "neutral" }) {
  return (
    '<div class="zk-toast" data-tone="' +
    pick(tone, TONES, "neutral") +
    '"><span class="zk-toast-icon">' +
    svgI(icon, 22) +
    '</span><span class="zk-toast-text">' +
    esc(text) +
    "</span></div>"
  );
}

export function createToaster(doc = document) {
  const region = doc.createElement("div");
  region.className = "zk-toaster";
  region.setAttribute("role", "status");
  region.setAttribute("aria-live", "polite");
  doc.body.append(region);
  const queue = [];
  let busy = false;
  const next = () => {
    const item = queue.shift();
    if (!item) {
      busy = false;
      return;
    }
    busy = true;
    region.innerHTML = Toast(item);
    setTimeout(() => {
      region.replaceChildren();
      next();
    }, item.ms ?? 2600);
  };
  return {
    show(text, options = {}) {
      queue.push({ text, ...options });
      if (!busy) next();
    },
    region,
  };
}
