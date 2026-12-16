// Las galerías 2D y los visores 3D comparten las mismas tarjetas.
export function SpeciesChip({ id, name, src, legend = false, compact = false }) {
  const b = document.createElement("button");
  b.type = "button";
  b.dataset.id = id;
  b.setAttribute("aria-pressed", "false");
  const img = document.createElement("img");
  img.alt = "";
  img.src = src ?? "sprites/" + id + ".webp";
  b.append(img);
  if (compact) b.append(name);
  else {
    b.className = "chip";
    const label = document.createElement("span");
    label.textContent = name;
    b.append(label);
  }
  if (legend) {
    const badge = document.createElement("small");
    badge.textContent = "Leyenda";
    b.append(badge);
  }
  return b;
}
export function AssetCard({ id, name, preview }) {
  const fig = document.createElement("figure");
  const cap = document.createElement("figcaption");
  const label = document.createElement("span");
  label.textContent = name;
  const code = document.createElement("code");
  code.textContent = id;
  cap.append(label, code);
  fig.append(preview, cap);
  return fig;
}
