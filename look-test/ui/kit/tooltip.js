const GAP = 10;
const EDGE = 8;
let tip = null;
let owner = null;
let resolveTip = null;
let filled = "";

function hide() {
  if (!tip) return;
  tip.hidden = true;
  owner?.removeAttribute("aria-describedby");
  owner = null;
}

function contentFor(target) {
  const rich = resolveTip?.(target);
  if (rich) return rich;
  return {
    title: target.dataset.tip || target.getAttribute("aria-label"),
    detail: target.dataset.tipDetail,
    key: target.dataset.tipKey,
  };
}

function fill(target) {
  write(contentFor(target));
}

function write({ title, detail, key }) {
  const words = JSON.stringify([title, detail, key]);
  if (words === filled) return;
  filled = words;
  const parts = [];
  if (title) parts.push(Object.assign(document.createElement(detail || key ? "b" : "span"), { textContent: title }));
  if (detail) parts.push(Object.assign(document.createElement("span"), { className: "zk-tip-detail", textContent: detail }));
  if (key) parts.push(Object.assign(document.createElement("kbd"), { className: "zk-tip-key", textContent: key }));
  tip.replaceChildren(...parts);
  tip.dataset.rich = String(!!(detail || key));
}

export function refreshTooltip() {
  if (owner && tip && !tip.hidden) fill(owner);
}

function show(target) {
  if (target === owner) return;
  hide();
  owner = target;
  fill(target);
  tip.hidden = false;
  target.setAttribute("aria-describedby", tip.id);
  place(target);
}

export function trackTooltip() {
  if (owner && tip && !tip.hidden) {
    if (!owner.isConnected) hide();
    else place(owner);
  }
}

export function tipAt(title, x, y) {
  if (!tip || (!title && (owner || tip.hidden))) return;
  hide();
  if (!title) return;
  write({ title });
  tip.hidden = false;
  place(null, new DOMRect(x, y, 0, 0));
}

function place(target, box = target.getBoundingClientRect()) {
  const width = tip.offsetWidth;
  const height = tip.offsetHeight;
  const above = box.top - height - GAP >= EDGE;
  const left = Math.max(EDGE, Math.min(innerWidth - width - EDGE, box.left + box.width / 2 - width / 2));
  tip.dataset.side = above ? "top" : "bottom";
  tip.style.left = left + "px";
  tip.style.top = (above ? box.top - height - GAP : box.bottom + GAP) + "px";
  tip.style.setProperty("--tip-arrow", box.left + box.width / 2 - left + "px");
}

export function installTooltip(doc = document, { resolve } = {}) {
  if (resolve) resolveTip = resolve;
  if (tip) return tip;
  tip = doc.createElement("div");
  tip.id = "zk-tip";
  tip.className = "zk-tip";
  tip.setAttribute("role", "tooltip");
  tip.hidden = true;
  doc.body.append(tip);
  const hover = matchMedia("(hover: hover)").matches;
  const find = (event) => {
    const tagged = event.target.closest?.("[data-tip]");
    if (tagged) return tagged;
    const bare = event.target.closest?.("button[aria-label], [role='button'][aria-label]");
    return bare && !bare.textContent.trim() && !bare.matches("[role='switch'], [aria-checked]") ? bare : null;
  };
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
