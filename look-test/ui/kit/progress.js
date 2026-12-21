import { esc, attrs, pick } from "./html.js";

export function Progress({ value = 0, max = 1, label, text = "", role = "primary", id }) {
  if (!label) throw Error("Progress necesita una etiqueta accesible");
  const safeMax = max > 0 ? max : 1;
  const safeValue = Math.max(0, Math.min(safeMax, Number(value) || 0));
  return (
    '<span class="zk-progress"' +
    attrs({ "data-role": pick(role, ["primary", "secondary", "reward", "danger"], "primary") }) +
    "><progress" +
    attrs({ id, value: safeValue, max: safeMax, "aria-label": label }) +
    "></progress>" +
    (text ? '<span class="zk-progress-text zu-num zu-1line">' + esc(text) + "</span>" : "") +
    "</span>"
  );
}
