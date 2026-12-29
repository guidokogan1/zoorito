import { svgI } from "./icons.js";

const escapeHtml = (value) =>
  String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

const BANDS = ["bronze", "bronze", "bronze", "silver", "silver", "silver", "gold", "gold", "gold", "leaf", "leaf", "leaf"];

export function Rosette(index, { locked = false, size = 120 } = {}) {
  const band = locked ? "clay" : BANDS[index] || BANDS[0];
  const petals = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return `<circle class="m-face" cx="${(60 + Math.cos(a) * 38).toFixed(1)}" cy="${(56 + Math.sin(a) * 38).toFixed(1)}" r="12"/>`;
  }).join("");
  return `<svg class="fm-rosette" data-band="${band}" viewBox="0 0 120 150" width="${size}" height="${Math.round(size * 1.25)}" aria-hidden="true"><path class="m-tail" d="M44 84 34 144l16-10 8 14 6-58Z"/><path class="m-tail" d="M76 84l10 60-16-10-8 14-6-58Z"/>${petals}<circle class="m-face" cx="60" cy="56" r="34"/><circle class="m-ring" cx="60" cy="56" r="26"/><text class="m-num" x="60" y="68" text-anchor="middle">${index + 1}</text></svg>`;
}

const sprite = (id, cls = "") => `<img class="fm-sprite ${cls}" src="./sprites/${escapeHtml(id)}.webp" alt="" loading="lazy">`;

function Carousel(cats, cat) {
  const slot = (i, where) =>
    i < 0 || i >= cats.length ? `<span class="fm-slot" data-where="${where}"></span>` : `<span class="fm-slot" data-where="${where}">${Rosette(i, { locked: i > cat, size: where === "now" ? 132 : 84 })}</span>`;
  return `<div class="fm-carousel">${slot(cat - 1, "prev")}${slot(cat, "now")}${slot(cat + 1, "next")}</div>`;
}

function Progress({ cats, cat, renown, waits }) {
  const cur = cats[cat];
  const nx = cats[cat + 1];
  const pct = nx ? Math.max(0, Math.min(100, Math.round(((renown - cur.at) / (nx.at - cur.at)) * 100))) : 100;
  const left = nx ? Math.max(0, Math.ceil(nx.at - renown)) : 0;
  const steps = cats.map((_, i) => `<i data-on="${i <= cat}"></i>`).join("");
  return `<div class="fm-progress"><div class="fm-progress-row"><span>${nx ? "Hasta <b>" + escapeHtml(nx.n) + "</b>" : "Llegaste a lo más alto"}</span><b>${waits ? "Falta el encargo" : nx ? "faltan " + left.toLocaleString("es-AR") : ""}</b></div><div class="fm-track" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Fama hasta la próxima categoría"><i data-w="${pct}"></i></div><div class="fm-steps" aria-hidden="true">${steps}</div></div>`;
}

function Ways(tiles) {
  return `<ul class="fm-ways">${tiles
    .map((t) => `<li data-tone="${t.tone || "calm"}"><b>${escapeHtml(t.value)}</b><span>${escapeHtml(t.label)}</span>${t.hint ? `<small>${escapeHtml(t.hint)}</small>` : ""}</li>`)
    .join("")}</ul>`;
}

const Step = (step) => (step ? `<div class="fm-next"><p>${step.detail ? `<b>${escapeHtml(step.detail)}</b> ` : ""}${escapeHtml(step.text)}</p>${step.actionHtml || ""}</div>` : "");

const DRAW_ICON = { new: "star", classic: "check", needs: "miedo" };

function Draw(draw) {
  if (!draw.length) return "";
  return `<section class="fm-sec"><h3>Lo que viene a ver la gente</h3><ul class="fm-draw">${draw
    .map((d) => `<li>${sprite(d.id)}<span>${escapeHtml(d.name)}</span><small data-state="${d.state}">${svgI(DRAW_ICON[d.state], 14)}${escapeHtml(d.label)}</small></li>`)
    .join("")}</ul></section>`;
}

function Ladder(cats, cat) {
  return `<section class="fm-sec"><h3>La escalera</h3><ol class="fm-ladder">${cats
    .map((c, i) => {
      const state = i < cat ? "done" : i === cat ? "now" : "ahead";
      const sp = (c.species || []).slice(0, 6).map((s) => sprite(s, i > cat ? "is-clay" : "")).join("");
      const extra = c.staff ? "+1 empleado por puesto" : "";
      return `<li data-state="${state}"><span class="fm-node">${Rosette(i, { locked: i > cat, size: 40 })}</span><div class="fm-rung"><div class="fm-rung-head"><b>${escapeHtml(c.n)}</b>${state === "now" ? '<em class="fm-here">Estás aquí</em>' : ""}</div>${extra ? `<small>${escapeHtml(extra)}</small>` : ""}${sp ? `<div class="fm-rung-sp">${sp}</div>` : ""}</div></li>`;
    })
    .join("")}</ol></section>`;
}

export function FameScreen({ cats, cat, renown, tiles, draw, step, waits, work, worksTitle }) {
  return `<div class="fm" role="dialog" aria-modal="true" aria-label="Fama del zoo"><div class="fm-in"><header class="fm-top"><span>Fama del zoo</span><button class="fm-x" type="button" aria-label="Cerrar">×</button></header>${Carousel(cats, cat)}<h2 class="fm-name">${escapeHtml(cats[cat].n)}</h2><p class="fm-of">${cat + 1} de ${cats.length}</p>${Progress({ cats, cat, renown, waits })}${step?.task ? `<section class="fm-sec"><h3>Encargo para subir</h3>${Step(step)}</section>` : ""}<section class="fm-sec"><h3>Cómo ganar fama</h3>${Ways(tiles)}${step?.task ? "" : Step(step)}</section>${work ? `<section class="fm-sec"><h3>${escapeHtml(worksTitle)}</h3>${Step(work)}</section>` : ""}${Draw(draw)}${Ladder(cats, cat)}</div></div>`;
}

export function FameCeremony({ cats, cat, species }) {
  const sp = (species || []).slice(0, 6).map((s) => sprite(s)).join("");
  return `<div class="fm-cer" role="status" aria-live="polite"><div class="fm-cer-in"><span class="fm-cer-medal">${Rosette(cat, { size: 170 })}</span><p class="fm-cer-kick">Subió la fama del zoo</p><h2 class="fm-name">${escapeHtml(cats[cat].n)}</h2>${sp ? `<p class="fm-cer-sub">Ya puedes traer</p><div class="fm-cer-sp">${sp}</div>` : ""}<p class="fm-cer-tap">Toca para seguir</p></div></div>`;
}

export function paintFame(root) {
  root.querySelectorAll("[data-w]").forEach((bar) => {
    bar.style.width = bar.dataset.w + "%";
  });
}
