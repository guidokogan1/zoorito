import { esc, attrs } from "./html.js";

export function Panel({ label, body = "", id, tabId, as = "button", className = "", ariaLabel, tip }) {
  if (!label) throw Error("Panel necesita un nombre para su pestaña");
  const tag = as === "div" ? "div" : "button";
  return (
    "<" +
    tag +
    attrs({ type: tag === "button" ? "button" : undefined, class: ("zk-panel " + className).trim(), id, "aria-label": ariaLabel, "data-tip": tip }) +
    '><span class="zk-panel-tab zu-1line"' +
    attrs({ id: tabId }) +
    ">" +
    esc(label) +
    "</span>" +
    body +
    "</" +
    tag +
    ">"
  );
}
