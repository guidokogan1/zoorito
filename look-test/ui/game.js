// Plantillas del juego. Los campos de texto se escapan en este límite.
// Los argumentos terminados en Html pertenecen al compositor, nunca a campos editables.
import { ICON, svgI } from "./icons.js";
import { Price, Button } from "./components.js";
import { Dialog } from "./dialog.js";
export { Dialog, DialogSection, DialogStat, DialogList } from "./dialog.js";
export { Badge, Meter, Banner, Chip, paintMeters } from "./primitives.js";
import { Banner } from "./primitives.js";
import { strings } from "../content/strings.js";
const text = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const percent = (value) => Math.round(Math.max(0, Math.min(1, value)) * 100);
export function Resources({ money = "", income = "", visitors = 0, happy = "–", beauty = "" } = {}) {
  const entries = [
    ["zooB", "money", "plata", "Plata del zoo", "coin", money, income, ""],
    ["visB", "vis", "vis", "Visitantes", "gente", visitors, "visitas", "kp"],
    ["hapB", "hap", "hap", strings.hud.happyName, "feliz", happy, strings.hud.happyUnit, "kp"],
    ["belB", "bel", "bel", "Belleza del zoo", "flor", beauty, "belleza", "bel"],
  ];
  return (
    '<div class="tr">' +
    entries
      .map(
        ([id, field, tip, label, icon, value, detail, variant]) =>
          `<button class="res ${variant}" id="${id}" aria-label="${label}" data-tipk="${tip}"><span class="rc">${svgI(icon, 22)}</span><span class="rv"><b id="${field}">${text(value)}</b><small${field === "money" ? ' id="inc"' : ""}>${text(detail)}</small></span></button>`,
      )
      .join("") +
    "</div>"
  );
}
export function Objective({ title = "", goal = "", progress = 0, stars = 0 } = {}) {
  return `<button class="quest" id="goal" aria-label="Ver objetivos" data-tipk="goal"><span class="qh"><span id="qh">${text(title)}</span><span class="qs" id="qs">${[0, 1, 2].map((i) => starSvg(i < stars, 16)).join("")}</span></span><span class="qt" id="qt">${text(goal)}</span><span class="qbar"><i id="qp" style="width:${percent(progress)}%"></i></span></button>`;
}
export function Navigation({ active = "", animals = true } = {}) {
  return [
    ["build", svgI("recinto", 26), "Construir"],
    ["anim", svgI("pata", 26), "Animales"],
    ["zoo", svgI("feliz", 26), "Resumen"],
    ["mas", svgI("dots", 26), "Más"],
  ]
    .map(
      ([k, ic, n]) =>
        `<button data-mn="${k}" aria-pressed="${k === active}"${k === "anim" && !animals ? " disabled" : ""}>${ic}<span>${n}</span></button>`,
    )
    .join("");
}
export function Menu({ title, rows }) {
  const list = rows
    .map(
      ([id, icon, label, detail]) =>
        '<button class="zu-menu-row" data-mrow="' +
        text(id) +
        '">' +
        svgI(icon, 22) +
        "<span>" +
        text(label) +
        "</span>" +
        (detail ? "<small>" + text(detail) + "</small>" : "") +
        "</button>",
    )
    .join("");
  return Dialog({ title, size: "s", body: '<div class="mlist">' + list + "</div>" });
}
export function Confirm({ title, detail, label }) {
  return Dialog({
    title,
    size: "s",
    body: `<p>${text(detail)}</p>`,
    actions: [
      { label: "Cancelar", tone: "ghost", closes: true },
      { id: "confirmAction", label, tone: "danger" },
    ],
  });
}
export function Toggle({ label, checked, id }) {
  return `<div class="toggle"><span>${text(label)}</span><button class="zu-switch" id="${text(id)}" role="switch" aria-label="${text(label)}" aria-checked="${!!checked}"></button></div>`;
}
export function Settings({ sound, big, saved, zoos, lab = false }) {
  const body =
    Toggle({ label: "Sonido", checked: sound, id: "tSnd" }) +
    Toggle({ label: "Texto grande", checked: big, id: "tBig" }) +
    (zoos
      ? '<div class="toggle"><span>Mi zoo</span><button class="link" id="manageZoos">Ver partidas</button></div>'
      : saved
        ? '<div class="toggle"><span>Mi zoo</span><button class="link warn" data-new="1">Empezar de cero</button></div>'
        : "") +
    (lab ? '<div class="toggle"><span>Desarrollo</span><button class="link" id="openLab">Laboratorio</button></div>' : "") +
    '<p class="small credits">Animales: «Ultimate Animated Animals» de Quaternius (CC0). Íconos: game-icons.net, de Lorc, Delapouite y otros (CC BY 3.0). Letras: Lilita One y Nunito (SIL OFL).</p>';
  return Dialog({ title: "Ajustes", size: "s", body });
}
export function FixList({ rows }) {
  return (
    '<div class="fixl">' +
    rows
      .map((row) => {
        const attrs = (row.id ? ' id="' + text(row.id) + '"' : "") + (row.pfix ? ' data-pfix="' + text(row.pfix) + '"' : "");
        const body =
          svgI(row.icon, 22) +
          '<span class="fn">' +
          text(row.label) +
          (row.detail ? "<small>" + text(row.detail) + "</small>" : "") +
          "</span>" +
          (row.price ? '<span class="fc">' + svgI("coin", 15) + text(row.price) + "</span>" : "");
        return row.passive
          ? '<div class="frow passive">' + body + "</div>"
          : '<button class="frow' + (row.primary ? " go" : "") + '"' + attrs + ">" + body + "</button>";
      })
      .join("") +
    "</div>"
  );
}
export function Need({ detail, actionHtml = "" }) {
  return "<li><span>" + text(detail) + "</span>" + actionHtml + "</li>";
}
export function Stepper({ value }) {
  return (
    '<div class="stepper"><button class="stp" id="pMinus" aria-label="Bajar la entrada"' +
    (value <= 1 ? " disabled" : "") +
    '>−</button><output aria-live="polite">$' +
    text(value) +
    '</output><button class="stp" id="pPlus" aria-label="Subir la entrada">+</button></div>'
  );
}
export function Fame({ value }) {
  const score = (Math.round(value * 10) / 10).toLocaleString("es-AR");
  return (
    '<span class="fstars" role="img" aria-label="Fama ' +
    score +
    ' de 5">' +
    [0, 1, 2, 3, 4]
      .map(
        (i) =>
          "<i>" +
          svgI("fama", 18) +
          '<b style="width:' +
          percent(value - i) +
          '%">' +
          svgI("fama", 18) +
          "</b></i>",
      )
      .join("") +
    "</span>"
  );
}
export function Tickets({ key, price, balance }) {
  return (
    '<span class="pp' +
    (balance < price ? " short" : "") +
    '" data-buy="' +
    text(key) +
    '" data-p="' +
    text(price) +
    '">' +
    svgI("ticket", 16) +
    text(price) +
    "</span>"
  );
}
export function EventBanner({ icon, title, detail = "", time }) {
  return (
    svgI(icon, 26) +
    "<span>" +
    text(title) +
    "<small>" +
    text(detail) +
    '</small></span><span class="tm">' +
    text(time) +
    "</span>"
  );
}
export function Tile({
  key,
  label,
  longLabel,
  description,
  price,
  poor,
  locked,
  pulse,
  from,
  perUnit,
  per = "",
  perLabel = "",
  count = 0,
  countLabel = "",
  previewHtml,
  dotsHtml = "",
}) {
  const name = text(label);
  if (locked)
    return (
      '<button class="tile lockd" disabled aria-label="' +
      name +
      ": se abre con " +
      text(locked.toLowerCase()) +
      '">' +
      previewHtml +
      "<b>" +
      name +
      '</b><span class="pr">' +
      svgI("lockk", 14) +
      text(locked) +
      "</span></button>"
    );
  return (
    '<button class="tile' +
    (poor ? " poor" : "") +
    (pulse ? " pulse" : "") +
    '" data-k="' +
    text(key) +
    '" title="' +
    text(description) +
    '" aria-label="' +
    text(longLabel || label) +
    ", " +
    (from ? "desde " : "") +
    text(price) +
    (perLabel ? " " + text(perLabel) : "") +
    ". " +
    (count ? text(countLabel) + ". " : "") +
    text(description) +
    '">' +
    (count ? '<i class="zu-badge zu-tile-count" aria-hidden="true">' + Number(count) + "</i>" : "") +
    previewHtml +
    "<b>" +
    name +
    "</b>" +
    dotsHtml +
    Price({ amount: price, from, perUnit, per }).outerHTML +
    "</button>"
  );
}
const hardLabel = (hard) => (hard === true ? "Difícil" : hard ? String(hard) : "");
export function LevelNode({ index, name, hard, boss = false, open, stars, current, x, y, avatar = "", gate = null }) {
  const state = !open ? "locked" : current ? "current" : stars ? "done" : "open";
  const starRow = open
    ? '<span class="st">' + [0, 1, 2].map((j) => starSvg(j < stars, current ? 18 : 16)).join("") + "</span>"
    : gate
      ? '<span class="st gate">' + starSvg(true, 16) + Number(gate.have) + "/" + Number(gate.need) + "</span>"
      : "";
  const mascot = current && avatar ? `<img class="mascot" src="sprites/${text(avatar)}.webp" alt="" />` : "";
  return (
    `<button class="node" data-state="${state}"${hard ? ' data-hard="true"' : ""}${boss ? ' data-boss="true"' : ""} style="left:${Number(x)}%;top:${Number(y)}px" ` +
    (open ? `data-lv="${Number(index)}"` : "disabled") +
    ` aria-label="Nivel ${index + 1}: ${text(name)}${open ? ", " + stars + " de 3 estrellas" : gate ? ", " + text(strings.win.gate(gate.have, gate.need)) : ", cerrado"}">` +
    mascot +
    `<span class="num">${open ? index + 1 : svgI("lockw", 26)}</span>` +
    starRow +
    `<span class="nm ${x > 50 ? "l" : "r"}">${text(name)}${hard ? "<em>" + text(hardLabel(hard)) + "</em>" : ""}</span></button>`
  );
}
export function MapTabs({ active = "map", tabs }) {
  return (
    '<nav class="htabs" aria-label="Secciones">' +
    tabs
      .map(
        ({ id, icon, label, badge = "" }) =>
          `<button data-tab="${text(id)}"${id === active ? ' aria-current="page"' : ""}>${svgI(icon, 26)}<span>${text(label)}</span>${badge ? `<i class="bdg">${text(badge)}</i>` : ""}</button>`,
      )
      .join("") +
    "</nav>"
  );
}
export function PhotoBar({ mode = "Atardecer" } = {}) {
  return (
    '<div class="pbar"><button id="pMode">' +
    text(mode) +
    '</button><button class="go" id="pShot">Sacar foto</button><button id="pOut">Salir</button></div>'
  );
}
export const CoachStep = (step, total) =>
  total > 1 ? '<span class="n">' + Number(step) + "/" + Number(total) + "</span>" : "";
const FCOL = { feliz: "#2f8f3a", regular: "#c48a12", enojado: "#d2491a" };
export const faceSvg = (m, badge) => {
  const c = FCOL[m];
  const mouth =
    m === "feliz" ? "M7 14 Q12 19 17 14" : m === "regular" ? "M8 15.5 L16 15.5" : "M7 17 Q12 12 17 17";
  const brows =
    m === "enojado"
      ? '<path d="M6.5 7l3.5 1.5M17.5 7l-3.5 1.5" stroke="' +
        c +
        '" stroke-width="1.6" stroke-linecap="round"/>'
      : "";
  return (
    '<svg viewBox="0 0 26 30" aria-hidden="true"><path d="M10 22 L13 29 L16 22Z" fill="#fff"/><circle cx="13" cy="13" r="11.5" fill="#fff" stroke="' +
    c +
    '" stroke-width="1.8"/><g transform="translate(1 1)"><circle cx="8.5" cy="9.5" r="1.5" fill="' +
    c +
    '"/><circle cx="15.5" cy="9.5" r="1.5" fill="' +
    c +
    '"/><path d="' +
    mouth +
    '" stroke="' +
    c +
    '" stroke-width="1.9" fill="none" stroke-linecap="round"/>' +
    brows +
    "</g>" +
    (badge
      ? '<circle cx="21" cy="5.5" r="5.5" fill="#fff" stroke="' +
        c +
        '" stroke-width="1.2"/><g transform="translate(16.4 0.9) scale(.38)">' +
        ICON[badge] +
        "</g>"
      : "") +
    "</svg>"
  );
};
export const starSvg = (on, sz) => svgI(on ? "star" : "stare", sz);

const levelKicker = ({ level, hard }) => `Nivel ${level}${hard ? " · " + hardLabel(hard) : ""}`;
const PAST = { Juntá: "Juntaste", Gastá: "Gastaste", Ganá: "Ganaste", Traé: "Trajiste", Poné: "Pusiste", Tené: "Tuviste", Usá: "Usaste", Llegá: "Llegaste", Hacé: "Hiciste", Conseguí: "Conseguiste", Mantené: "Mantuviste" };
const pastGoal = (label) => label.replace(/^(\S+)/, (verb) => (verb in PAST ? PAST[verb] : verb));
function goalList(goals, intro = false, past = false) {
  return (
    '<ul class="goals">' +
    goals
      .map(
        ({ label, done }, i) =>
          `<li>${starSvg(!intro && done, 26)}<span>${text(past && done ? pastGoal(label) : label)}${intro ? "<small>" + (i ? "Estrella extra" : "Objetivo del nivel") + "</small>" : ""}</span></li>`,
      )
      .join("") +
    "</ul>"
  );
}
const GOAL_ICON = [
  [/hora|\d\s?h\b|seguid/i, "clock"],
  [/feli|animal/i, "pata"],
  [/recaud|juntá|ganá|plata/i, "coin"],
  [/gastá/i, "precio"],
  [/visit|gente/i, "gente"],
  [/bell/i, "deco"],
];
const goalIcon = (label) => (GOAL_ICON.find(([re]) => re.test(label)) || [null, "star"])[1];
const goalSplit = (label) => {
  const match = String(label).match(/^(\D*?)([\d.,]+\s?h?)\s+(.*)$/);
  if (!match) return { big: "", small: label };
  const lead = /hasta|menos|más de/i.test(match[1]) ? match[1].trim() + " · " : "";
  return { big: match[2], small: lead + match[3] };
};
const introButton = (id, props) => {
  const button = Button(props);
  button.id = id;
  return button.outerHTML;
};
export function LevelIntro({ free = false, title, level, hard, detail, goals = [], tools = [], cast = [] }) {
  if (free)
    return Dialog({
      kicker: "Modo libre",
      title: "Mi zoo",
      closable: false,
      body: '<p class="lead">Terreno grande, todo desbloqueado y sin objetivo.</p>' + Banner({ text: "Se guarda solo. En Mis zoológicos podés crear otra partida.", icon: "check" }),
      actions: [{ id: "mGo", label: "Empezar", tone: "primary" }],
    });
  const pips = (step) => `<span class="zu-pips" aria-hidden="true"><i${step === 1 ? ' class="on"' : ""}></i><i${step === 2 ? ' class="on"' : ""}></i></span>`;
  const actors = cast
    .slice(0, 3)
    .map((name, i) => `<img class="zu-actor a${i}" src="sprites/${text(name)}.webp" alt="">`)
    .join("");
  const unlocked = tools.length
    ? '<div class="zu-intro-new"><small>Nuevo</small>' +
      tools.map(({ icon, label }) => `<span>${svgI(icon, 20)}${text(label)}</span>`).join("") +
      "</div>"
    : "";
  const rows = goals
    .map(({ label }, i) => {
      const { big, small } = goalSplit(label);
      return `<li class="${i ? "extra" : "main"}"><span class="gi" data-i="${goalIcon(label)}">${svgI(goalIcon(label), 30)}</span><span class="gt">${big ? `<b>${text(big)}</b>` : ""}<small>${text(big ? small : label)}</small></span><span class="gs" aria-label="${i ? "Estrella extra" : "Objetivo del nivel"}">${starSvg(!i, 26)}</span></li>`;
    })
    .join("");
  return `<div class="zu-dialog zu-intro" data-tone="${hard ? "warn" : "calm"}" data-size="m" data-step="1">
<div class="zu-intro-stage"><i class="cloud c1"></i><i class="cloud c2"></i><div class="zu-cast">${actors}</div><span class="zu-intro-badge">${hard ? svgI("corona", 20) : ""}Nivel ${text(level)}</span></div>
<section class="zu-intro-step s1">${hard ? `<small class="zu-intro-kicker">${text(hardLabel(hard))}</small>` : ""}<h2>${text(title)}</h2><p>${text(detail)}</p>
<footer>${pips(1)}${introButton("mNext1", { label: "Siguiente", icon: "flechaDer", tone: "primary" })}</footer></section>
<section class="zu-intro-step s2"><h2>Para ganar</h2><ul class="zu-intro-goals">${rows}</ul>${unlocked}
<footer>${pips(2)}${introButton("mBack1", { label: "Volver", icon: "back", iconOnly: true })}${introButton("mGo", { label: "Jugar", icon: "jugar", tone: "primary" })}</footer></section>
</div>`;
}
function results(goals) {
  const count = goals.filter((g) => g.done).length;
  return `<div class="gstars" role="img" aria-label="${count} de ${goals.length} estrellas">${goals.map(({ done }) => starSvg(done, 40)).join("")}</div>`;
}
export function LevelGoals({ goals, ...level }) {
  const rows = goals
    .map(
      ({ label, done, progress = "" }) =>
        `<li class="${done ? "done" : ""}">${starSvg(done, 22)}<span>${text(label)}</span>${done ? '<em class="ok" aria-label="Hecho">' + svgI("check", 18) + "</em>" : progress !== "" ? "<em>" + text(progress) + "</em>" : ""}</li>`,
    )
    .join("");
  return Dialog({
    kicker: levelKicker(level),
    title: level.title,
    body: results(goals) + `<ol class="gl">${rows}</ol>`,
    actions: [
      { id: "mRe", label: "Reiniciar nivel", icon: "reini", iconOnly: true, tone: "ghost" },
      { id: "mOk2", label: "Seguir jugando", tone: "primary" },
    ],
  });
}
export function LevelWin({ title, level, goals, next = true, gated = null }) {
  const count = goals.filter((g) => g.done).length;
  const fallback = goals.map((_, i) => "<span>" + starSvg(i < count, i === 1 ? 78 : 62) + "</span>").join("");
  return Dialog({
    tone: "win",
    kicker: `Nivel ${level} · ${title}`,
    title: strings.win.title,
    body:
      `<div class="zu-win-stars bigstars" id="winStars" role="img" aria-label="${text(strings.win.stars(count, goals.length))}">${fallback}</div>` +
      goalList(goals, false, true) +
      (gated ? `<p class="zu-gate-note">${text(strings.win.gate(gated.have, gated.need))}</p>` : ""),
    actions: [
      { id: "mRe", label: strings.win.retry, icon: "reini", iconOnly: true, tone: "secondary" },
      { id: "mNext", label: next ? strings.win.next : gated ? strings.win.map : strings.win.free, tone: "primary" },
    ],
  });
}
export function LevelFail({ detail, level, title }) {
  return Dialog({
    tone: "warn",
    kicker: `Nivel ${level} · ${title}`,
    title: "Te quedaste sin plata",
    body: `<p>${text(detail)}</p>`,
    actions: [
      { id: "fMap", label: "Ver el mapa", tone: "ghost" },
      { id: "fRe", label: "Reiniciar nivel", tone: "primary" },
    ],
  });
}
export function EventCard({ type, heading, icon, title, detail, tickets = 0, action = "Ok" }) {
  const reward =
    tickets > 0
      ? `<p class="zu-event-reward">${svgI("ticket", 22)}+${text(tickets)} tickets${type === "reto" ? " · si lo lográs, +15" : ""}</p>`
      : "";
  return Dialog({
    kicker: heading,
    title,
    tone: type === "malo" ? "warn" : "calm",
    size: "s",
    closable: false,
    body: `<div class="zu-event" data-type="${text(type)}"><span class="zu-event-art">${svgI(icon, 60)}</span><p>${text(detail)}</p>${reward}</div>`,
    actions: [{ id: "cGo", label: action, tone: "primary" }],
  });
}
