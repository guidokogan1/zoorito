import { svgI } from "../icons.js";
import { esc, attrs } from "./html.js";

export function Tabs({ label, items, active }) {
  if (!items?.length) throw Error("Tabs necesita pestañas");
  const current = items.some((item) => item.id === active) ? active : items[0].id;
  return (
    '<div class="zk-tabs" role="tablist"' +
    attrs({ "aria-label": label }) +
    ">" +
    items
      .map(({ id, label: name, icon }) => {
        const on = id === current;
        return (
          "<button" +
          attrs({ type: "button", class: "zu-mat zk-tab", role: "tab", "data-role": "surface", "data-tab": id, "aria-selected": String(on), tabindex: on ? "0" : "-1" }) +
          ">" +
          (icon ? svgI(icon, 20) : "") +
          '<span class="zu-1line">' +
          esc(name) +
          "</span></button>"
        );
      })
      .join("") +
    "</div>"
  );
}

export function wireTabs(root, onSelect) {
  const tabs = () => Array.from(root.querySelectorAll(".zk-tab"));
  const select = (tab) => {
    for (const other of tabs()) {
      const on = other === tab;
      other.setAttribute("aria-selected", String(on));
      other.tabIndex = on ? 0 : -1;
    }
    tab.focus();
    onSelect?.(tab.dataset.tab);
  };
  root.addEventListener("click", (event) => {
    const tab = event.target.closest(".zk-tab");
    if (tab && root.contains(tab)) select(tab);
  });
  root.addEventListener("keydown", (event) => {
    const list = tabs();
    const index = list.indexOf(document.activeElement);
    if (index < 0) return;
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (step) {
      event.preventDefault();
      select(list[(index + step + list.length) % list.length]);
    }
  });
}
