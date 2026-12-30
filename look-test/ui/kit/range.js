import { svgI } from "../icons.js";
import { attrs, esc } from "./html.js";

const share = (value) => value + " %";

export function Range({ label, id, icon = "", hush = "", value = 0, step = 10 }) {
  if (!label) throw Error("Range necesita un nombre");
  const now = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  const range =
    '<label class="zk-range"><span class="zk-range-label">' +
    esc(label) +
    "</span><input" +
    attrs({ type: "range", id, min: 0, max: 100, step, value: now, "aria-valuetext": share(now) }) +
    '><output class="zu-num" aria-hidden="true">' +
    share(now) +
    "</output></label>";
  return icon ? '<div class="zk-loud"><button' + attrs({ type: "button", class: "zk-hush", "aria-label": hush, "aria-pressed": String(!now) }) + ">" + svgI(icon, 24) + "</button>" + range + "</div>" : range;
}

export function wireRange(input, onChange) {
  const hush = input.closest(".zk-loud")?.querySelector(".zk-hush");
  let last = Number(input.value) || 100;
  const paint = () => {
    const now = share(Number(input.value));
    input.style.setProperty("--filled", now.replace(" ", ""));
    input.setAttribute("aria-valuetext", now);
    input.nextElementSibling.textContent = now;
    hush?.setAttribute("aria-pressed", String(!Number(input.value)));
    last = Number(input.value) || last;
  };
  input.addEventListener("input", () => {
    paint();
    onChange(Number(input.value));
  });
  hush?.addEventListener("click", () => {
    input.value = Number(input.value) ? 0 : last;
    input.dispatchEvent(new Event("input"));
    input.dispatchEvent(new Event("change"));
  });
  paint();
}
