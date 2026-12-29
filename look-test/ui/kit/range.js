import { attrs, esc } from "./html.js";

const share = (value) => value + " %";

export function Range({ label, id, value = 0, step = 10 }) {
  if (!label) throw Error("Range necesita un nombre");
  const now = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  return (
    '<label class="zk-range"><span class="zk-range-label">' +
    esc(label) +
    "</span><input" +
    attrs({ type: "range", id, min: 0, max: 100, step, value: now, "aria-valuetext": share(now) }) +
    '><output class="zu-num" aria-hidden="true">' +
    share(now) +
    "</output></label>"
  );
}

export function wireRange(input, onChange) {
  const paint = () => {
    const now = share(Number(input.value));
    input.style.setProperty("--filled", now.replace(" ", ""));
    input.setAttribute("aria-valuetext", now);
    input.nextElementSibling.textContent = now;
  };
  input.addEventListener("input", () => {
    paint();
    onChange(Number(input.value));
  });
  paint();
}
