import { CloseButton, IconButton } from "../kit/index.js";
import { esc } from "../kit/html.js";

export function BuildCatalog({ title, hint = "", chips = "", cards = "", empty = "", canUndo = false }) {
  return (
    '<span class="zk-panel-tab">' +
    esc(title) +
    "</span>" +
    '<div class="zk-cat-head">' +
    (hint ? '<p class="zk-cat-hint">' + esc(hint) + "</p>" : "") +
    (chips ? '<div class="zk-cat-chips" role="group" aria-label="Filtrar">' + chips + "</div>" : "") +
    (canUndo ? '<span class="zk-cat-undo">' + IconButton({ kind: "undo", id: "catU", role: "surface" }) + "</span>" : "") +
    "</div>" +
    CloseButton({ label: "Cerrar " + title.toLowerCase(), id: "catX" }) +
    '<div class="zk-cat-strip" data-edge="none">' +
    (cards || '<p class="zk-cat-empty">' + esc(empty) + "</p>") +
    "</div>"
  );
}

const edgeOf = (strip) => {
  const max = strip.scrollWidth - strip.clientWidth;
  if (max <= 1) return "none";
  const atStart = strip.scrollLeft <= 1;
  const atEnd = strip.scrollLeft >= max - 1;
  return atStart ? "end" : atEnd ? "start" : "both";
};

const trackEdges = (row) => {
  const mark = () => (row.dataset.edge = edgeOf(row));
  row.addEventListener("scroll", mark, { passive: true });
  requestAnimationFrame(mark);
};

export function wireCatalogStrip(root) {
  root.querySelectorAll(".zk-cat-chips").forEach(trackEdges);
  const strip = root.querySelector(".zk-cat-strip");
  if (!strip) return;
  trackEdges(strip);
  strip.addEventListener(
    "wheel",
    (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || strip.scrollWidth <= strip.clientWidth) return;
      strip.scrollLeft += event.deltaY;
      event.preventDefault();
    },
    { passive: false },
  );
}
