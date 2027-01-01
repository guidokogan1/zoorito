import { svgI } from "../icons.js";
import { esc, attrs } from "./html.js";

export function Menu({ label, items = [] }) {
  if (!label) throw Error("Menu necesita un nombre");
  let group = items[0]?.group;
  return (
    "<div" +
    attrs({ class: "zk-menu", role: "menu", "aria-label": label }) +
    ">" +
    items
      .map((item, index) => {
        const sep = index && item.group !== group ? '<hr class="zk-menu-sep">' : "";
        group = item.group;
        return (
          sep +
          "<button" +
          attrs({ type: "button", role: "menuitem", class: "zk-menu-item", "data-ci": index, "data-tone": item.danger ? "danger" : undefined }) +
          ">" +
          svgI(item.icon, 20) +
          "<span>" +
          esc(item.label) +
          "</span>" +
          (item.loss ? '<small class="zk-menu-loss">' + esc(item.loss) + "</small>" : "") +
          (item.price
            ? '<span class="zk-menu-price">' + (String(item.price).startsWith("+") ? "" : svgI("coin", 16)) + '<b class="zu-num">' + esc(item.price) + "</b></span>"
            : "") +
          "</button>"
        );
      })
      .join("") +
    "</div>"
  );
}
