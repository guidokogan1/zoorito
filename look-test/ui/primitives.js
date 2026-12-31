import { svgI } from "./icons.js";

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const STATUSES = ["info", "good", "warn", "bad"];
const statusOf = (value) => (STATUSES.includes(value) ? value : "info");
const clamp01 = (value) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0);

/** @param {{count:number, label?:string, max?:number}} props */
export function Badge({ count, label = "", max = 99 }) {
  const shown = count > max ? max + "+" : String(count);
  const aria = label ? ` aria-label="${escapeHtml(label)}"` : "";
  return `<span class="zu-badge"${aria}${count > 0 ? "" : " hidden"}>${escapeHtml(shown)}</span>`;
}

/**
 * @param {{label:string, value:number, max?:number, detail?:string,
 * status?:"info"|"good"|"warn"|"bad"}} props
 */
export function Meter({ label, value, max = 1, detail = "", status }) {
  const ratio = clamp01(max ? value / max : 0);
  const tone = statusOf(status ?? (ratio >= 1 ? "good" : ratio >= 0.5 ? "warn" : "bad"));
  const pct = Math.round(ratio * 100);
  return `<div class="zu-meter" data-status="${tone}" data-fill="${pct}"><span class="zu-meter-label">${escapeHtml(label)}</span><span class="zu-meter-track" role="meter" aria-label="${escapeHtml(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i></i></span>${detail ? `<b class="zu-meter-detail">${escapeHtml(detail)}</b>` : ""}</div>`;
}

/** @param {ParentNode} root */
export function paintMeters(root) {
  root.querySelectorAll(".zu-meter[data-fill]").forEach((meter) => {
    const fill = meter.querySelector(".zu-meter-track > i");
    if (fill) fill.style.width = meter.dataset.fill + "%";
  });
}

/**
 * @param {{text:string, icon?:string, status?:"info"|"good"|"warn"|"bad", actionHtml?:string}} props
 */
export function Banner({ text, icon = "", status = "info", actionHtml = "" }) {
  return `<div class="zu-banner" data-status="${statusOf(status)}">${icon ? svgI(icon, 20) : ""}<span>${text}</span>${actionHtml}</div>`;
}

/**
 * @param {{id:string, label:string, icon?:string, selected?:boolean, count?:number}} props
 */
export function Chip({ id, label, icon = "", selected = false, count }) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "zu-chip";
  chip.dataset.chip = id;
  chip.setAttribute("aria-pressed", String(selected));
  chip.innerHTML = (icon ? svgI(icon, 18) : "") + "<span>" + escapeHtml(label) + "</span>" + (count ? Badge({ count }) : "");
  return chip.outerHTML;
}

/** @param {HTMLElement} element */
const TOAST_LOOK = {
  info: ["neutral", "info"],
  good: ["primary", "check"],
  warn: ["reward", "info"],
  bad: ["danger", "x"],
};

const READ_BASE = 1500;
const READ_LETTER = 70;
const READ_AGAIN = 700;
export const readingTime = (text, ms) => (ms > 0 ? Math.max(ms, READ_BASE + String(text).length * READ_LETTER) : 0);

const HOLD_MIN = 2500;
const HOLD_STAR = 2600;
const TOUCH_ANSWER = 900;
const STALE = 15000;
const QUEUE_MAX = 3;

export function createToast(element, { covered = () => false, now = () => performance.now() } = {}) {
  let queue = [];
  let since = -Infinity;
  let touched = -Infinity;
  let waiting = null;
  let timer = null;
  let span = 0;
  let mouse = null;
  let held = false;
  const reading = () => {
    if (!mouse) return false;
    const { left, right, top, bottom } = element.getBoundingClientRect();
    return mouse.x >= left && mouse.x <= right && mouse.y >= top && mouse.y <= bottom;
  };
  const arm = (wait) => {
    clearTimeout(timer);
    timer = wait ? setTimeout(() => (reading() ? arm(READ_AGAIN) : hide()), wait) : null;
  };
  globalThis.addEventListener?.("pointermove", (event) => {
    mouse = event.pointerType === "mouse" ? { x: event.clientX, y: event.clientY } : null;
  }, { passive: true });
  for (const kind of ["pointerdown", "pointerup", "keydown"]) globalThis.addEventListener?.(kind, () => (touched = now()), { capture: true, passive: true });
  element.classList.add("zu-toast", "zk-toast");
  const isOpen = () => element.dataset.open === "true";
  const settled = () => !isOpen() || now() - since >= (held ? HOLD_STAR : HOLD_MIN);
  const next = () => {
    clearTimeout(waiting);
    waiting = null;
    queue = queue.filter(({ at, options }) => options.keep || now() - at < STALE);
    if (!queue.length) return;
    if (covered() || !settled()) {
      waiting = setTimeout(next, 300);
      return;
    }
    const { text, options } = queue.shift();
    draw(text, options);
    if (queue.length) waiting = setTimeout(next, 300);
  };
  function show(text, options = {}) {
    const answer = options.ms === 0 || now() - touched < TOUCH_ANSWER;
    if (options.star || (answer && (!held || settled())) || (!covered() && settled() && !queue.length)) {
      draw(text, options);
      return;
    }
    if (isOpen() && element.textContent === (options.heading || "") + text) return;
    queue = queue.filter((item) => item.text !== text);
    queue.push({ text, options, at: now() });
    if (queue.length > QUEUE_MAX) queue.shift();
    waiting ??= setTimeout(next, 300);
  }
  function clear() {
    queue = [];
    hide();
  }
  function draw(text, { ms = 2200, status = "info", action = null, heading = "", icon = "", star = false } = {}) {
    since = now();
    held = star;
    if (star) queue = queue.filter(({ options }) => options.keep || options.star);
    const [tone, mark] = TOAST_LOOK[statusOf(status)];
    const badge = document.createElement("span");
    badge.className = "zk-toast-icon";
    badge.setAttribute("aria-hidden", "true");
    badge.innerHTML = svgI(icon || mark, 22);
    const body = document.createElement("span");
    body.className = "zk-toast-text";
    if (heading) body.append(Object.assign(document.createElement("b"), { className: "zk-toast-title", textContent: heading }));
    body.append(Object.assign(document.createElement("span"), { textContent: text }));
    element.replaceChildren(badge, body);
    element.dataset.tone = tone;
    element.dataset.rich = String(!!heading);
    if (action) element.append(action);
    element.dataset.action = String(!!action);
    element.dataset.status = statusOf(status);
    element.dataset.open = "true";
    span = readingTime(heading + text, ms);
    arm(span);
  }
  function hide() {
    element.dataset.open = "false";
    clearTimeout(timer);
    timer = null;
  }
  return { show, hide, clear, get pinned() { return !span && isOpen(); } };
}
