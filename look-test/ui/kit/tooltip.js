const GAP = 10;
const EDGE = 8;
let tip = null;
let owner = null;

function hide() {
  if (!tip) return;
  tip.hidden = true;
  owner?.removeAttribute("aria-describedby");
  owner = null;
}

function show(target) {
  if (target === owner) return;
  hide();
  owner = target;
  tip.textContent = target.dataset.tip;
  tip.hidden = false;
  target.setAttribute("aria-describedby", tip.id);
  const box = target.getBoundingClientRect();
  const width = tip.offsetWidth;
  const height = tip.offsetHeight;
  const above = box.top - height - GAP >= EDGE;
  const left = Math.max(EDGE, Math.min(innerWidth - width - EDGE, box.left + box.width / 2 - width / 2));
  tip.dataset.side = above ? "top" : "bottom";
  tip.style.left = left + "px";
  tip.style.top = (above ? box.top - height - GAP : box.bottom + GAP) + "px";
  tip.style.setProperty("--tip-arrow", box.left + box.width / 2 - left + "px");
}

export function installTooltip(doc = document) {
  if (tip) return tip;
  tip = doc.createElement("div");
  tip.id = "zk-tip";
  tip.className = "zk-tip";
  tip.setAttribute("role", "tooltip");
  tip.hidden = true;
  doc.body.append(tip);
  const hover = matchMedia("(hover: hover)").matches;
  const find = (event) => event.target.closest?.("[data-tip]");
  const track = (event) => {
    if (event.pointerType !== "mouse") return;
    const target = find(event);
    if (target) show(target);
    else if (owner && !owner.matches(":focus-visible")) hide();
  };
  if (hover) {
    doc.addEventListener("pointerover", track);
    doc.addEventListener("pointermove", track);
  }
  doc.addEventListener("focusin", (event) => {
    const target = find(event);
    if (target?.matches(":focus-visible")) show(target);
  });
  doc.addEventListener("focusout", hide);
  doc.addEventListener("pointerdown", hide, true);
  doc.addEventListener("scroll", hide, true);
  doc.addEventListener("keydown", (event) => event.key === "Escape" && hide());
  return tip;
}
