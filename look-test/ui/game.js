// Plantillas del juego. Los campos de texto se escapan en este límite.
// Los argumentos terminados en Html pertenecen al compositor, nunca a campos editables.
import { ICON, svgI } from "./icons.js";
import { Dialog } from "./dialog.js";
export { VersionsLink, VersionsHome, VersionsList } from "./screen/versions.js";
export { SavePanel, SaveChoice, SaveFile } from "./screen/save-panel.js";
export { googleFace, AccountInvite, AccountPanel, AccountConfirm, PlayingElsewhere } from "./screen/account.js";
import { HaveGameLink } from "./screen/account.js";
export { Dialog, DialogSection, DialogStat, DialogList } from "./dialog.js";
export { Badge, Meter, Banner, Chip, paintMeters } from "./primitives.js";
import { Banner } from "./primitives.js";
import { Progress, ItemCard, Button as KitButton, IconButton as KitIconButton } from "./kit/index.js";
import { strings } from "../content/strings.js";
const text = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const percent = (value) => Math.round(Math.max(0, Math.min(1, value)) * 100);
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
export function Settings({ sound, music, big, saved, zoos, lab = false, avatar = null, game = false }) {
  const body =
    (avatar
      ? `<div class="toggle"><span>${text(strings.avatar.row)}</span>${KitButton({ label: strings.avatar.change, media: `<img src="${text(avatar.src)}" alt="">`, role: "surface", size: "m", id: "avatarB", className: "zk-avatar-pick" })}</div>`
      : "") +
    Toggle({ label: "Sonido", checked: sound, id: "tSnd" }) +
    Toggle({ label: "Música", checked: music, id: "tMus" }) +
    Toggle({ label: "Texto grande", checked: big, id: "tBig" }) +
    (game ? `<div class="toggle"><span>${text(strings.save.row)}</span><button class="link" id="myGame">${text(strings.save.see)}</button></div>` : "") +
    (zoos
      ? '<div class="toggle"><span>Mi zoo</span><button class="link" id="manageZoos">Ver partidas</button></div>'
      : saved
        ? '<div class="toggle"><span>Mi zoo</span><button class="link warn" data-new="1">Empezar de cero</button></div>'
        : "") +
    (lab ? '<div class="toggle"><span>Desarrollo</span><button class="link" id="openLab">Laboratorio</button></div>' : "") +
    '<details class="zu-credits"><summary><span>Créditos</span>' + svgI("caret", 18) + '</summary><ul><li>Animales: «Ultimate Animated Animals» de Quaternius (CC0).</li><li>Íconos: game-icons.net, de Lorc, Delapouite y otros (CC BY 3.0).</li><li>Letras: Lilita One y Nunito (SIL OFL).</li><li>Música: «Apple Cider» de Zane Little Music y «Bluebonnet» de Kistol, en OpenGameArt (CC0).</li></ul></details>';
  return Dialog({ title: "Ajustes", size: "s", body });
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
const hardLabel = (hard) => (hard === true ? "Difícil" : hard ? String(hard) : "");
export function MapTabs({ active = "map", tabs }) {
  return (
    '<nav class="zk-hub-nav" aria-label="Secciones">' +
    tabs
      .map(
        ({ id, icon, label, badge = "" }) =>
          `<button type="button" class="zk-nav-tab" data-tab="${text(id)}"${id === active ? ' aria-current="page"' : ""}>${svgI(icon, 26)}<span class="zk-nav-label">${text(label)}</span>${badge ? `<span class="zk-badge zu-num">${text(badge)}</span>` : ""}</button>`,
      )
      .join("") +
    "</nav>"
  );
}
export function PhotoBar({ mode = "Atardecer" } = {}) {
  return (
    '<div class="pbar"><div class="pwho" id="pWho" hidden><button id="pPrev" aria-label="Animal anterior">' +
    svgI("rotl", 18) +
    '</button><b id="pName"></b><button id="pNext" aria-label="Animal siguiente">' +
    svgI("rotr", 18) +
    '</button></div><button id="pNear" aria-pressed="false">De cerca</button><button id="pMode">' +
    text(mode) +
    '</button><button class="go" id="pShot">Sacar foto</button><button id="pOut">Salir</button></div>'
  );
}
export const CoachStep = (step, total) =>
  total > 1 ? '<span class="n">' + Number(step) + "/" + Number(total) + "</span>" : "";
const FCOL = { feliz: "#2f8f3a", regular: "#c48a12", enojado: "#d2491a", enfermo: "currentColor" };
export const faceSvg = (m, badge) => {
  const c = FCOL[m];
  const mouth =
    m === "feliz" ? "M7 14 Q12 19 17 14" : m === "regular" ? "M8 15.5 L16 15.5" : m === "enfermo" ? "M7 16.5 Q9.5 14 12 16.5 T17 16.5" : "M7 17 Q12 12 17 17";
  const eyes =
    m === "enfermo"
      ? '<path d="M7 9.5h3M14 9.5h3" stroke="' + c + '" stroke-width="1.8" stroke-linecap="round"/>'
      : '<circle cx="8.5" cy="9.5" r="1.5" fill="' + c + '"/><circle cx="15.5" cy="9.5" r="1.5" fill="' + c + '"/>';
  const brows =
    m === "enojado"
      ? '<path d="M6.5 7l3.5 1.5M17.5 7l-3.5 1.5" stroke="' +
        c +
        '" stroke-width="1.6" stroke-linecap="round"/>'
      : "";
  return (
    '<svg viewBox="0 0 26 30" aria-hidden="true"' + (m === "enfermo" ? ' class="face-sick"' : "") + '><path d="M10 22 L13 29 L16 22Z" fill="#fff"/><circle cx="13" cy="13" r="11.5" fill="#fff" stroke="' +
    c +
    '" stroke-width="1.8"/><g transform="translate(1 1)">' +
    eyes +
    '<path d="' +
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
          `<li${intro ? "" : ` data-done="${done ? "true" : "false"}"`}>${starSvg(!intro && done, 26)}<span>${text(past && done ? pastGoal(label) : label)}${intro ? "<small>" + (i ? "Estrella extra" : "Objetivo del nivel") + "</small>" : ""}</span></li>`,
      )
      .join("") +
    "</ul>"
  );
}
const GOAL_ICON = [
  [/iluminado/i, "farol"],
  [/hora|\d\s?h\b|seguid/i, "clock"],
  [/feli|animal|cómod|10\/10/i, "pata"],
  [/recaud|juntá|ganá|plata/i, "coin"],
  [/gastá/i, "precio"],
  [/visit|gente/i, "gente"],
  [/bell/i, "deco"],
];
const goalIcon = (label) => (GOAL_ICON.find(([re]) => re.test(label)) || [null, "star"])[1];
const goalSplit = (label) => {
  const held = String(label).match(/^(\d+ animales o más), todos felices (\d+ h) seguidas$/);
  if (held) return { big: held[2], small: "seguidas con todos felices, y " + held[1] };
  const titled = String(label).match(/^([^:]{3,40}):\s+(.+)$/);
  if (titled) return { big: titled[1], small: titled[2] };
  const share = String(label).match(/^(\d+%)\s+(.+)$/);
  if (share) return { big: share[1], small: share[2] };
  const match = String(label).match(/^(\D*?)(\$?\d[\d.,]*\s?h?)(?:\s+(.*))?$/);
  if (!match) return { big: "", small: label };
  const [, head, big, rest = ""] = match;
  if (/gastá hasta/i.test(head)) return { big, small: rest || "de gasto, como máximo" };
  if (/^belleza\s*$/i.test(head.trim()) && !rest) return { big, small: "de belleza: sumá plantas, flores y bancos" };
  const lead = head.replace(/^juntá\s*/i, "").trim();
  if (!lead) return { big, small: rest };
  if (/\bh$/.test(big)) return { big, small: rest + " con " + lead.toLowerCase() };
  if (!rest) return { big, small: "de " + lead.toLowerCase() };
  return { big: "", small: label };
};
const goalParts = (parts, intro) =>
  '<span class="zu-goal-parts">' +
  parts
    .map(({ sp, name, have, need }) => {
      const words = strings.goals.part(name, have, need);
      return `<span data-done="${!intro && have >= need}" role="img" aria-label="${text(intro ? need + " " + name : words)}"><img src="sprites/${text(sp)}.webp" alt=""><b class="zu-num">${intro ? need : have + "/" + need}</b></span>`;
    })
    .join("") +
  "</span>";
const partsSplit = (label, parts) => ({ big: String(parts.reduce((sum, { need }) => sum + need, 0)), small: "animales felices" + (label.split(/\sfelices/)[1] || "") });
function goalRow({ label, done = false, progress = null, parts = null }, i, { intro = false } = {}) {
  const { big, small } = parts ? partsSplit(label, parts) : goalSplit(label);
  const state = intro ? (i ? "extra" : "main") : done ? "done" : progress?.lost ? "lost" : "open";
  const bar = intro || done || !progress ? "" : progress.budget ? `<span class="zu-goal-note zu-num">${text(progress.text)}</span>` : Progress({ value: progress.value, max: progress.max, label, text: progress.text });
  const starLabel = intro ? (i ? "Estrella extra" : "Objetivo del nivel") : done ? "Estrella ganada" : "Estrella pendiente";
  return `<li class="${state}"><span class="gi" data-i="${goalIcon(label)}">${svgI(goalIcon(label), 30)}</span><span class="gt">${big ? `<b>${text(big)}</b>` : ""}<small>${text(big ? small : label)}</small>${parts && !done ? goalParts(parts, intro) : ""}${bar}</span><span class="gs" aria-label="${starLabel}">${starSvg(intro ? !i : done, 26)}</span></li>`;
}
export function LevelIntro({ free = false, title, level, hard, night = false, detail, goals = [], tools = [], cast = [], haveGame = false }) {
  if (free)
    return Dialog({
      kicker: "Modo libre",
      title: "Mi zoo",
      closable: false,
      body: '<p class="lead">Tu zoo, a tu ritmo. Arrancás con animales de granja y cada vez que sube tu fama llegan especies nuevas.</p>' + Banner({ text: "Se guarda solo. En Mis zoológicos podés crear otra partida.", icon: "check" }),
      actions: [{ id: "mGo", label: "Empezar", tone: "primary" }],
    });
  const pips = (step) => `<span class="zu-pips" aria-hidden="true"><i${step === 1 ? ' class="on"' : ""}></i><i${step === 2 ? ' class="on"' : ""}></i></span>`;
  const actors = cast
    .slice(0, 3)
    .map((name, i) => `<img class="zu-actor a${i}" src="sprites/${text(name)}.webp" alt="">`)
    .join("");
  const NEW_ROWS = 3;
  const newMark = ({ icon, sprite }) => (sprite ? `<img src="sprites/${text(sprite)}.webp" alt="">` : svgI(icon, 22));
  const newRow = (tool) =>
    `<li class="zu-intro-new-item"><span class="zu-intro-new-mark">${newMark(tool)}</span><span class="zu-intro-new-text"><b>${text(tool.label)}</b>${tool.detail ? `<small>${text(tool.detail)}</small>` : ""}</span></li>`;
  const extra = tools.length - NEW_ROWS;
  const unlocked = tools.length
    ? '<div class="zu-intro-new"><small class="zu-intro-new-title">' +
      text(strings.intro.newTitle(tools.length)) +
      '</small><ul class="zu-intro-new-list">' +
      tools.slice(0, NEW_ROWS).map(newRow).join("") +
      "</ul>" +
      (extra > 0 ? `<small class="zu-intro-new-more">${text(strings.intro.newMore(extra))}</small>` : "") +
      "</div>"
    : "";
  const rows = goals.map((goal, i) => goalRow(goal, i, { intro: true })).join("");
  return `<div class="zu-dialog zu-intro" data-tone="${hard ? "warn" : "calm"}" data-size="m" data-step="1">
<div class="zu-intro-stage" data-sky="${night ? "noche" : "dia"}"><i class="cloud c1"></i><i class="cloud c2"></i><div class="zu-cast">${actors}</div><span class="zu-intro-badge">${hard ? svgI("corona", 20) : ""}Nivel ${text(level)}</span></div>
<section class="zu-intro-step s1">${hard ? `<small class="zu-intro-kicker">${text(hardLabel(hard))}</small>` : ""}<h2>${text(title)}</h2><p>${text(detail)}</p>${unlocked}
<footer>${pips(1)}${KitButton({ label: "Siguiente", icon: "flechaDer", size: "l", id: "mNext1" })}</footer>${haveGame ? HaveGameLink() : ""}</section>
<section class="zu-intro-step s2"><div class="zk-ribbon" data-role="secondary"><h2 class="zk-ribbon-title zu-1line">Para ganar</h2></div><ul class="zu-intro-goals">${rows}</ul>
<footer>${pips(2)}${KitIconButton({ kind: "back", id: "mBack1", size: "l", role: "surface" })}${KitButton({ label: "Jugar", icon: "jugar", size: "l", id: "mGo" })}</footer></section>
</div>`;
}
export function LevelGoals({ goals, ...level }) {
  const count = goals.filter((g) => g.done).length;
  return Dialog({
    kicker: levelKicker(level),
    title: level.title,
    body:
      `<p class="zu-goals-sum">${text(strings.goals.summary(count, goals.length))}</p>` +
      `<ul class="zu-intro-goals zu-goals">${goals.map((goal, i) => goalRow(goal, i)).join("")}</ul>`,
    actions: [
      { id: "mRe", label: strings.goals.restart, icon: "reini", tone: "ghost" },
      { id: "mOk2", label: strings.win.keepPlaying, tone: "primary" },
    ],
  });
}
function missingNote(missing) {
  if (!missing) return "";
  const icon = missing.kind === "budget" ? "precio" : "stare";
  return `<p class="zu-win-miss" data-kind="${text(missing.kind)}">${svgI(icon, 24)}<span><b>${text(strings.win.missingTitle)}</b>${text(missing.text)}</span></p>`;
}
function winActions({ next, gated, missing }) {
  const nextAction = { id: "mNext", label: next ? strings.win.next : gated ? strings.win.map : strings.win.free };
  if (missing?.kind === "open") return [{ ...nextAction, tone: "secondary" }, { id: "mKeep", label: strings.win.keepPlaying, tone: "primary" }];
  if (missing) return [{ id: "mRe", label: strings.win.retry, icon: "reini", tone: "secondary" }, { ...nextAction, tone: "primary" }];
  return [{ id: "mRe", label: strings.win.retry, icon: "reini", tone: "secondary" }, { ...nextAction, tone: "primary" }];
}
function winTally(tally) {
  if (!tally) return "";
  const cell = (kind, icon, label, value, note) =>
    `<div data-kind="${kind}"><small>${text(label)}</small><b class="zu-num" id="${kind === "money" ? "winEarned" : "winPeak"}">${svgI(icon, 26)}<span>${text(value)}</span></b><span>${text(note)}</span></div>`;
  return `<div class="zu-win-tally">${cell("money", "coin", strings.win.earned, tally.earned, strings.win.earnedNote)}${cell("people", "gente", strings.win.peak, tally.peak, strings.win.peakNote)}</div>`;
}
export function LevelWin({ title, level, goals, next = true, gated = null, missing = null, tally = null }) {
  const count = goals.filter((g) => g.done).length;
  const fallback = goals.map((_, i) => "<span>" + starSvg(i < count, i === 1 ? 78 : 62) + "</span>").join("");
  return Dialog({
    tone: "win",
    kicker: `Nivel ${level} · ${title}`,
    title: count === goals.length ? strings.win.allThree : strings.win.title,
    body:
      `<div class="zu-win-stars bigstars" id="winStars" role="img" aria-label="${text(strings.win.stars(count, goals.length))}">${fallback}</div>` +
      winTally(tally) +
      goalList(goals, false, true) +
      missingNote(missing) +
      (gated ? `<p class="zu-gate-note">${text(strings.win.gate(gated.have, gated.need))}</p>` : ""),
    actions: winActions({ next, gated, missing }),
  });
}
export function LevelFail({ level, title, out, income, tip }) {
  const flow = (kind, label, amount) => `<div data-kind="${kind}"><small>${text(label)}</small><b class="zu-num">${text(amount)}</b><span>${text(strings.fail.perSecond)}</span></div>`;
  return Dialog({
    tone: "warn",
    kicker: `Nivel ${level} · ${title}`,
    title: strings.fail.title,
    body:
      `<div class="zu-fail-flow">${flow("out", strings.fail.out, out)}${flow("in", strings.fail.in, income)}</div>` +
      `<p class="zu-fail-tip">${svgI("info", 22)}<span>${text(tip)}</span></p>`,
    actions: [
      { id: "fMap", label: strings.win.map, tone: "ghost" },
      { id: "fRe", label: strings.win.retry, icon: "reini", tone: "primary" },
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
export function AvatarPicker({ choices }) {
  const cards = choices
    .map(({ id, name, src, state, unlock }) =>
      ItemCard({ name, art: `<img src="${text(src)}" alt="">`, tint: "surface", state, unlock, clay: state === "locked", data: state === "locked" ? {} : { avatar: id } }),
    )
    .join("");
  return Dialog({
    title: strings.avatar.title,
    size: "m",
    body: `<p class="zk-avatar-lead">${text(strings.avatar.lead)}</p><div class="zu-species-grid zk-avatar-grid">${cards}</div>`,
  });
}
