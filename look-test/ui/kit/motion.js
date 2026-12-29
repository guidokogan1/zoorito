import { svgI } from "../icons.js";

export const COUNT_MS = 600;
export const FLY_MS = 700;
export const COUNT_MIN_STEP = 20;

export const easeOutCubic = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

export const countValue = (from, to, elapsed, duration = COUNT_MS) => {
  if (elapsed >= duration) return to;
  return Math.round(from + (to - from) * easeOutCubic(elapsed / duration));
};

export const arcPoint = (from, to, t, lift = 80) => {
  const eased = easeOutCubic(t);
  return {
    x: from.x + (to.x - from.x) * eased,
    y: from.y + (to.y - from.y) * eased - lift * 4 * t * (1 - t),
  };
};

export const coinsFor = (amount) => Math.max(1, Math.min(6, Math.round(Math.log10(Math.max(1, amount)) * 2)));

const prefersReduced = (win) => !!win.document?.documentElement?.hasAttribute?.("data-still") || !!win.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function createCounter(el, { format = (value) => String(value), minStep = COUNT_MIN_STEP, duration = COUNT_MS, win = globalThis } = {}) {
  let shown = null;
  let target = null;
  let from = 0;
  let start = 0;
  let frame = 0;
  const paint = (value) => {
    shown = value;
    el.textContent = format(value);
  };
  const tick = (now) => {
    const value = countValue(from, target, now - start, duration);
    paint(value);
    if (value === target) {
      frame = 0;
      el.removeAttribute("data-counting");
      return;
    }
    frame = win.requestAnimationFrame(tick);
  };
  const stop = () => {
    if (frame) win.cancelAnimationFrame?.(frame);
    frame = 0;
    el.removeAttribute("data-counting");
  };
  return {
    set(value) {
      if (value === target && (frame || shown === value)) return;
      if (frame) {
        target = value;
        return;
      }
      const jump = shown === null ? 0 : Math.abs(value - shown);
      target = value;
      if (jump >= minStep && !prefersReduced(win) && win.requestAnimationFrame) {
        from = shown;
        start = win.performance?.now() ?? 0;
        el.setAttribute("data-counting", value > from ? "up" : "down");
        frame = win.requestAnimationFrame(tick);
        return;
      }
      paint(value);
    },
    reset(value) {
      stop();
      target = value;
      paint(value);
    },
    get value() {
      return target;
    },
    get el() {
      return el;
    },
  };
}

export function bump(el) {
  if (!el) return;
  el.removeAttribute("data-bump");
  void el.offsetWidth;
  el.setAttribute("data-bump", "");
  el.addEventListener("animationend", () => el.removeAttribute("data-bump"), { once: true });
}

export function flyTo({ from, to, amount = 1, icon = "coin", doc = document, win = globalThis, onArrive }) {
  if (!to) return 0;
  const rect = to.getBoundingClientRect();
  const end = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  if (prefersReduced(win) || !doc.body.animate) {
    bump(to);
    onArrive?.();
    return 0;
  }
  const count = coinsFor(amount);
  let landed = 0;
  for (let i = 0; i < count; i++) {
    const coin = doc.createElement("span");
    coin.className = "zk-fly";
    coin.setAttribute("aria-hidden", "true");
    coin.innerHTML = svgI(icon, 18);
    doc.body.append(coin);
    const start = { x: from.x + (i % 2 ? 1 : -1) * i * 6, y: from.y - i * 4 };
    const frames = [];
    for (let step = 0; step <= 10; step++) {
      const point = arcPoint(start, end, step / 10, 90 + i * 12);
      frames.push({ transform: `translate(${point.x}px, ${point.y}px) translate(-50%, -50%) scale(${step === 0 ? 0.4 : step === 10 ? 0.7 : 1})` });
    }
    const run = coin.animate(frames, { duration: FLY_MS, delay: i * 70, easing: "linear", fill: "both" });
    run.onfinish = () => {
      coin.remove();
      landed++;
      bump(to);
      if (landed === count) onArrive?.();
    };
  }
  return count;
}
