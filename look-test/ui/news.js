import { Dialog } from "./dialog.js";

const row = ({ title, detail, art }) => `<li class="zu-news-row"><span class="zu-news-art" aria-hidden="true">${art}</span><span class="zu-news-text"><b>${title}</b><small>${detail}</small></span></li>`;
const sprite = (id) => `<img src="sprites/${id}.webp" alt="" loading="lazy">`;

export function News({ title, groups, skins, canShop = true }) {
  const rows = groups.map((group) => row({ ...group, art: group.sprites.map(sprite).join("") }));
  rows.push(row({ ...skins, art: skins.art }));
  return Dialog({
    title,
    body: `<ul class="zu-news">${rows.join("")}</ul>`,
    actions: [...(canShop ? [{ id: "newsShop", label: "Ver la tienda", tone: "secondary" }] : []), { id: "newsOk", label: "¡Genial!", tone: "primary", closes: true }],
  });
}
