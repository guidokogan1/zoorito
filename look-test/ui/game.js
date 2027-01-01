// Plantillas del juego. Los campos de texto se escapan en este límite.
// Los argumentos terminados en Html pertenecen al compositor, nunca a campos editables.
import { ICON, svgI } from "./icons.js";
import { Dialog } from "./dialog.js";
export { VersionsLink, VersionsHome, VersionsList } from "./screen/versions.js";
export { SavePanel, SaveChoice, SaveFile } from "./screen/save-panel.js";
export { googleFace, copiedFace, AccountInvite, AccountPanel, AccountConfirm, NewerSave, PlayingElsewhere } from "./screen/account.js";
import { HaveGameLink } from "./screen/account.js";
export { Dialog, DialogSection, DialogStat, DialogList } from "./dialog.js";
export { Badge, Meter, Banner, Chip, paintMeters } from "./primitives.js";
import { GoalLine } from "./screen/goal-list.js";
import { ItemCard, Button as KitButton, IconButton as KitIconButton, CloseButton, Stepper as KitStepper, Range } from "./kit/index.js";
import { strings } from "../content/strings.js";
import { words as tellWords } from "../feedback/words.js";
import { joinFigures } from "./figures.js";
const text = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const prose = (value) => text(joinFigures(value));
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
    closable: false,
    body: `<p>${prose(detail)}</p>`,
    actions: [
      { label: "Cancelar", tone: "ghost", closes: true },
      { id: "confirmAction", label, tone: "danger" },
    ],
  });
}
export function Toggle({ label, checked, id }) {
  return `<div class="zu-set-row"><span>${text(label)}</span><button class="zu-switch" id="${text(id)}" role="switch" aria-label="${text(label)}" aria-checked="${!!checked}"></button></div>`;
}
const settingRow = ({ label, id = "", icon = "", hint = "", tone = "", fresh = false }) =>
  `<button type="button" class="zu-set-row"${id ? ` id="${id}"` : ""}${tone ? ` data-tone="${tone}"` : ""}${fresh ? ' data-new="1"' : ""}>${icon ? `<span class="zu-set-icon">${svgI(icon, 24)}</span>` : ""}<span class="zu-set-name">${text(label)}${hint ? `<small>${text(hint)}</small>` : ""}</span><span class="zu-set-go">${svgI("caret", 14)}</span></button>`;
const flip = ({ id, icon, label, checked }) =>
  `<button type="button" class="zu-set-row" id="${id}" role="switch" aria-checked="${!!checked}"><span class="zu-set-icon">${svgI(icon, 24)}</span><span class="zu-set-name">${text(label)}</span><span class="zu-set-knob"></span></button>`;
export function Settings({ effects, music, big, still = false, zoomButtons = null, quick = [], saved = false, lab = false, game = false, tell = false }) {
  const words = strings.settings;
  const flips = [
    { id: "tBig", icon: "letra", label: words.big, checked: big },
    still !== null && { id: "tStill", icon: "quieto", label: words.still, checked: still },
    zoomButtons !== null && { id: "tZoom", icon: "lupa", label: words.zoom, checked: zoomButtons },
  ].filter(Boolean);
  const rows = [
    '<div class="zu-set-sound">' + Range({ label: words.music, icon: "musica", hush: words.hush.music, value: music * 100, id: "tMus" }) + Range({ label: words.effects, icon: "parlante", hush: words.hush.effects, value: effects * 100, id: "tSnd" }) + "</div>",
    '<div class="zu-set-list">' + flips.map(flip).join("") + (game ? settingRow({ id: "myGame", icon: "gente", label: strings.save.row }) : "") + (saved ? settingRow({ label: "Empezar mi zoo de cero", icon: "reini", tone: "danger", fresh: true }) : "") + (lab ? settingRow({ label: "Laboratorio", icon: "editar", id: "openLab" }) : "") + "</div>",
    tell && '<div class="zu-set-help">' + settingRow({ id: "tellB", icon: "pregunta", label: tellWords.open, hint: tellWords.openHint }) + "</div>",
    '<details class="zu-credits"><summary><span class="zu-set-icon">' + svgI("info", 24) + '</span><span class="zu-set-name">Créditos</span><span class="zu-set-go">' + svgI("caret", 14) + '</span></summary><ul><li>Animales, gente y objetos: hechos con código para Zoorito.</li><li>3D: Three.js (MIT). Cuentas: Firebase (Apache 2.0).</li><li>Íconos: <a href="https://game-icons.net" target="_blank" rel="noopener">game-icons.net</a>, de Lorc, Delapouite y otros (<a href="https://creativecommons.org/licenses/by/3.0/deed.es" target="_blank" rel="noopener">CC BY 3.0</a>, con otro tamaño y color), y Phosphor (MIT).</li><li>Letras: Lilita One y Nunito (SIL OFL).</li><li>Música: «Apple Cider» de Zane Little Music y «Bluebonnet» de Kistol, en OpenGameArt (CC0).</li><li>Efectos de sonido: <a href="https://elevenlabs.io" target="_blank" rel="noopener">elevenlabs.io</a>.</li><li>Voces de animales: AntumDeluge, Bidone, craigsmith, J0ck0, mikewest y qubodup, en <a href="https://opengameart.org" target="_blank" rel="noopener">OpenGameArt</a> y <a href="https://freesound.org" target="_blank" rel="noopener">Freesound</a> (CC0).</li><li>Espacios basados en normas alemanas de bienestar animal.</li></ul></details>',
  ];
  const actions = quick.map(({ id, icon, label }) => ({ id, icon, label, tone: "secondary" }));
  return Dialog({ title: "Ajustes", size: "s", body: '<div class="zu-set">' + rows.filter(Boolean).join("") + "</div>", actions });
}
export function Stepper({ value }) {
  return KitStepper({
    label: strings.dialogs.ticket,
    value: "$" + value,
    less: { id: "pMinus", label: "Bajar la entrada", disabled: value <= 1 },
    more: { id: "pPlus", label: "Subir la entrada" },
  });
}
export function PeopleStepper({ role, name, value, max }) {
  return KitStepper({
    label: name,
    value,
    less: { label: strings.staff.fire(name.toLowerCase()), disabled: !value, data: { fire: role } },
    more: { label: strings.staff.hire(name.toLowerCase()), disabled: value >= max, data: { hire: role } },
  });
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
    '</small></span><span class="tm" aria-hidden="true">' +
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
          `<button type="button" class="zk-nav-tab" data-tab="${text(id)}"${id === active ? ' aria-current="page"' : ""}>${svgI(icon, 26)}<span class="zk-nav-label">${text(label)}</span>${badge ? `<span class="zk-badge zu-num" data-tone="reward">${text(badge)}</span>` : ""}</button>`,
      )
      .join("") +
    "</nav>"
  );
}
const LIGHT_ICON = { Día: "sol", Atardecer: "amanecer", Noche: "luna" };
const photoTool = ({ id, icon = "", label, role = "surface", bare = false, extra = "" }) =>
  `<button type="button" class="zu-mat ${bare ? "zk-icon" : "zk-btn"}" data-role="${role}"${bare ? ` aria-label="${text(label)}" data-tip="${text(label)}"` : ' data-size="m"'} id="${id}"${extra}>${icon ? svgI(icon, 22) : ""}${bare ? "" : `<span>${text(label)}</span>`}</button>`;
export function setPhotoLight(button, mode) {
  button.innerHTML = svgI(LIGHT_ICON[mode], 22);
  for (const name of ["aria-label", "data-tip"]) button.setAttribute(name, mode);
}
export function PhotoBar({ mode = "Atardecer" } = {}) {
  return (
    '<div class="pbar"><div class="pwho" id="pWho" hidden>' +
    photoTool({ id: "pPrev", icon: "caretIzq", label: "Animal anterior", bare: true }) +
    '<b id="pName"></b>' +
    photoTool({ id: "pNext", icon: "caret", label: "Animal siguiente", bare: true }) +
    '</div><div class="ptools">' +
    photoTool({ id: "pNear", icon: "lupa", label: "De cerca", bare: true, extra: ' aria-pressed="false"' }) +
    photoTool({ id: "pMode", icon: LIGHT_ICON[mode], label: mode, bare: true }) +
    photoTool({ id: "pFeed", label: "Dar alimento", extra: " hidden" }) +
    photoTool({ id: "pShot", icon: "cam", label: "Sacar foto", role: "primary", extra: ' aria-label="Sacar foto"' }) +
    "</div></div>" +
    CloseButton({ label: "Salir", id: "pOut" })
  );
}
export const CoachStep = (step, total) =>
  total > 1
    ? '<span class="n" role="img" aria-label="Paso ' + Number(step) + " de " + Number(total) + '">' + Array.from({ length: Number(total) }, (_, i) => "<i" + (i + 1 === Number(step) ? ' data-now' : i + 1 < Number(step) ? ' data-done' : "") + "></i>").join("") + "</span>"
    : "";
const FACES = {
  feliz: { color: "#2f8f3a", mouth: "M7 14 Q12 19 17 14", brows: "" },
  triste: { color: "#d2491a", mouth: "M8 17 Q12 13.2 16 17", brows: "M6.2 7.6l3.2-1.6M17.8 7.6l-3.2-1.6" },
  enfermo: { color: "currentColor", mouth: "M7 16.5 Q9.5 14 12 16.5 T17 16.5", brows: "", shut: true },
};
export const NEED_ICON = { compania: "heart", solo: "recinto", ruido: "parlante", sucio: "escoba", reponer: "comida", reponerA: "bebedero", laguna: "agua", mojado: "agua", seco: "agua", acecho: "recinto", miradas: "gente", aburrido: "juguete", escalera: "arbol", hojas: "arbol", ramas: "arbol", claro: "farol", oscuro: "farol" };
export const needIcon = (need) => (ICON[NEED_ICON[need] || need] ? NEED_ICON[need] || need : "");
const needArt = (need) => ICON[needIcon(need)] || "";
const needBubble = (art, color, glad = false) =>
  '<svg viewBox="0 0 26 30" aria-hidden="true" class="need-bubble"><path d="M10 22 L13 29 L16 22Z" fill="#fff"/><circle cx="13" cy="13" r="11.5" fill="#fff" stroke="' +
  color +
  '" stroke-width="1.8"/><g color="#22313d" transform="translate(4.6 5) scale(.7)">' +
  art +
  '</g><g><circle cx="21.2" cy="5.2" r="4.8" fill="' +
  color +
  '" stroke="#fff" stroke-width="1"/><path d="M19.4 4h.01M23 4h.01" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><path d="' +
  (glad ? "M19.2 6Q21.2 8.2 23.2 6" : "M19.2 7.4Q21.2 5.6 23.2 7.4") +
  '" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round"/></g></svg>';
export const faceSvg = (m, badge) => {
  const art = badge ? needArt(badge) : "";
  const { color: c, mouth, brows, shut } = FACES[m] || FACES.triste;
  if (art) return needBubble(art, FACES.triste.color);
  return (
    '<svg viewBox="0 0 26 30" aria-hidden="true"' + (shut ? ' class="face-sick"' : "") + '><path d="M10 22 L13 29 L16 22Z" fill="#fff"/><circle cx="13" cy="13" r="11.5" fill="#fff" stroke="' +
    c +
    '" stroke-width="1.8"/><g transform="translate(1 1)">' +
    (shut
      ? '<path d="M7 9.5h3M14 9.5h3" stroke="' + c + '" stroke-width="1.8" stroke-linecap="round"/>'
      : '<circle cx="8.5" cy="9.5" r="1.5" fill="' + c + '"/><circle cx="15.5" cy="9.5" r="1.5" fill="' + c + '"/>') +
    '<path d="' +
    mouth +
    '" stroke="' +
    c +
    '" stroke-width="1.9" fill="none" stroke-linecap="round"/>' +
    (brows && '<path d="' + brows + '" stroke="' + c + '" stroke-width="1.4" stroke-linecap="round"/>') +
    "</g>" +
    "</svg>"
  );
};
export const Thought = ({ topic, glad }) => needBubble(ICON[topic] || ICON.heart, FACES[glad ? "feliz" : "triste"].color, glad);
export const MoodChange = (face, way) => faceSvg(face) + (way ? '<i class="say-way" data-way="' + way + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l8 9h-5v7H9v-7H4z"/></svg></i>' : "");
export const starSvg = (on, sz) => svgI(on ? "star" : "stare", sz);

const levelKicker = ({ level, hard }) => `${strings.levelName(level)}${hard ? " · " + hardLabel(hard) : ""}`;
const PAST = { Junta: "Juntaste", Gasta: "Gastaste", Gana: "Ganaste", Trae: "Trajiste", Pon: "Pusiste", Ten: "Tuviste", Usa: "Usaste", Llega: "Llegaste", Haz: "Hiciste", Consigue: "Conseguiste", Mantén: "Mantuviste", Sube: "Subiste" };
const pastGoal = (label) => label.replace(/^(\S+)/, (verb) => (verb in PAST ? PAST[verb] : verb));
function goalList(goals, intro = false, past = false, missing = null) {
  const pending = goals.findIndex(({ done }) => !done);
  const why = (i) => (missing && i === pending ? `<small class="zu-win-miss" data-kind="${text(missing.kind)}">${text(missing.text)}</small>` : "");
  return (
    '<ul class="goals">' +
    goals
      .map(
        ({ label, done }, i) =>
          `<li${intro ? "" : ` data-done="${done ? "true" : "false"}"`}>${starSvg(!intro && done, 26)}<span>${text(past && done ? pastGoal(label) : label)}${intro ? "<small>" + (i ? "Estrella extra" : "Objetivo del nivel") + "</small>" : ""}${why(i)}</span></li>`,
      )
      .join("") +
    "</ul>"
  );
}
const GOAL_ICON = [
  [/de tu mano|en la mano|^Dale tú/i, "mano"],
  [/lechugas/i, "pasto"],
  [/detrás de ti/i, "heart"],
  [/de comer|puñado|alimenta/i, "zanahorias"],
  [/mirarlos/i, "gente"],
  [/de paseo/i, "camino"],
  [/pagan \$/i, "ticket"],
  [/escalones/i, "subir"],
  [/crías?\b/i, "heart"],
  [/viajes? del barco/i, "barco"],
  [/iluminado|a oscuras/i, "farol"],
  [/^foto/i, "foto"],
  [/visitantes/i, "gente"],
  [/hora|\d\s?h\b|seguid/i, "clock"],
  [/feli|animal|cómod|10\/10/i, "pata"],
  [/\b(gana|junta|dinero)\b/i, "coin"],
  [/\bgasta\b/i, "precio"],
  [/visit|gente/i, "gente"],
  [/bell/i, "deco"],
];
const goalIcon = (label) => (GOAL_ICON.find(([re]) => re.test(label)) || [null, "star"])[1];
const goalSplit = (label) => {
  const titled = String(label).match(/^([^:]{3,40}):\s+(.+)$/);
  if (titled) return { big: titled[1], small: titled[2] };
  const half = String(label).match(/^(la mitad)\s+(.+)$/i);
  if (half) return { big: "La mitad", small: half[2] };
  const share = String(label).match(/^(\d+%)\s+(.+)$/);
  if (share) return { big: share[1], small: share[2] };
  const match = String(label).match(/^(\D*?)(\$?\d[\d.,]*\s?h?)(?:\s+(.*))?$/);
  if (!match) return { big: "", small: label };
  const [, head, big, rest = ""] = match;
  if (/^gasta\s*$/i.test(head)) return { big, small: "de gasto, como máximo" };
  if (/^belleza\s*$/i.test(head.trim()) && !rest) return { big, small: "de belleza" };
  const lead = head.replace(/^junta\s*/i, "").trim();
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
const partsSplit = (label, parts) => {
  const hunters = /^(\d+ .+) (felices, .+)$/.exec(label);
  if (hunters) return { big: hunters[1], small: hunters[2] };
  return { big: String(parts.reduce((sum, { need }) => sum + need, 0)), small: "animales felices" + (label.split(/\sfelices/)[1] || "") };
};
function goalRow({ label, parts = null, sprite = "" }, i, star = true) {
  const { big, small } = parts ? partsSplit(label, parts) : goalSplit(label);
  return `<li class="${i ? "extra" : "main"}">${sprite ? `<span class="gi" data-i="animal"><img src="sprites/${text(sprite)}.webp" alt=""></span>` : `<span class="gi" data-i="${goalIcon(label)}">${svgI(goalIcon(label), 30)}</span>`}<span class="gt">${big ? `<b${big.length > 12 ? ' class="long"' : ""}>${text(big)}</b><small>${prose(small)}</small>` : `<b class="long">${prose(label)}</b>`}${parts ? goalParts(parts, true) : ""}</span>${star ? `<span class="gs" aria-label="${i ? "Estrella extra" : "Objetivo del nivel"}">${starSvg(false, 26)}</span>` : ""}</li>`;
}
const speech = (who) =>
  who ? `<figure class="zu-say"><img src="cast/${text(who.id)}.webp" alt=""><figcaption><small>${text(who.name)}, ${text(who.role)}</small><p>${prose(who.text)}</p></figcaption></figure>` : "";
const factRow = (fact) =>
  `<li${fact.id ? ` id="${fact.id}"` : ""}><span class="zu-fact-mark" data-i="${fact.sprite ? "animal" : fact.icon}">${fact.sprite ? `<img src="sprites/${text(fact.sprite)}.webp" alt="">` : svgI(fact.icon, 26)}</span><span class="zu-fact-text"><b>${prose(fact.label)}</b>${fact.detail ? `<small>${prose(fact.detail)}</small>` : ""}</span></li>`;
const factList = (facts) => (facts.length ? `<ul class="zu-facts">${facts.map(factRow).join("")}</ul>` : "");
const introStep = (step) => `<span class="zu-pips" aria-hidden="true"><i${step === 1 ? ' class="on"' : ""}></i><i${step === 2 ? ' class="on"' : ""}></i></span>`;
const storyScene = ({ who, cast = [], crowd = [], night = false }) => {
  const actors = cast.slice(0, 3).map((name, i) => `<img class="zu-actor a${i}" src="sprites/${text(name)}.webp" alt="">`);
  const people = crowd.slice(0, 3).map((id) => `<img class="zu-fan" src="cast/${text(id)}.webp" alt="">`);
  const group = [...actors, ...people];
  return `<div class="zu-intro-stage" data-sky="${night ? "noche" : "dia"}"${who ? " data-told" : ""}><i class="cloud c1"></i><i class="cloud c2"></i><div class="zu-cast" data-count="${group.length}">${group.join("")}</div>${who ? `<img class="zu-teller" src="cast/${text(who.id)}.webp" alt="">` : ""}</div>`;
};
const talk = (who, badge, crown = false) =>
  !who
    ? ""
    : `<figure class="zu-talk"><figcaption><b>${text(who.name)}</b>${text(who.role)}</figcaption><span class="zu-intro-badge">${crown ? svgI("corona", 16) : ""}${text(badge)}</span><p>${prose(who.text)}</p></figure>`;
const titleRibbon = (title, role) => `<div class="zk-ribbon zu-story-ribbon" data-role="${role}"><h2 class="zk-ribbon-title zu-1line">${text(title)}</h2></div>`;
export function LevelStage({ who, level, part, parts, goal, out = null, grant, toBuy = false, night = false, cast = [], crowd = [] }) {
  const facts = [
    ...(out ? [{ sprite: out.sprite, label: strings.stages.goodbye(out.name, out.feminine), detail: strings.stages.goodbyeWhy }] : []),
    { icon: "coin", label: strings.stages.grant(grant, toBuy) },
  ];
  return `<div class="zu-dialog zu-intro" data-tone="calm" data-size="m" data-step="1">
${storyScene({ who, cast, crowd, night })}
${titleRibbon(strings.stages.part(part, parts), "secondary")}
<section class="zu-intro-step s1">${talk(who, strings.levelName(level))}<ul class="zu-intro-goals">${goalRow({ label: goal, sprite: cast.length === 1 ? cast[0] : "" }, 0, false)}</ul>${factList(facts)}
<footer data-single>${KitButton({ label: strings.stages.go, icon: "jugar", size: "l", id: "mStage" })}</footer></section>
</div>`;
}
export function LevelIntro({ free = false, title, level, hard, night = false, detail, goals = [], tools = [], cast = [], haveGame = false, who = null }) {
  if (free)
    return Dialog({
      title: "Mi zoo",
      closable: false,
      body: '<p class="lead">Con más fama llegan especies nuevas.</p>',
      actions: [{ id: "mGo", label: "Empezar", tone: "primary" }],
    });
  const NEW_ROWS = 2;
  const facts = [
    ...(detail ? [{ icon: "info", label: level <= 5 ? strings.intro.clue : strings.intro.hard, detail }] : []),
    ...tools.slice(0, NEW_ROWS).map(({ icon, sprite, label, detail: use }) => ({ icon, sprite, label: strings.intro.fresh(label), detail: use })),
  ];
  const rows = goals.map((goal, i) => goalRow(goal, i)).join("");
  return `<div class="zu-dialog zu-intro" data-tone="${hard ? "warn" : "calm"}" data-size="m" data-step="1">
${storyScene({ who, cast, night })}
${titleRibbon(title, hard ? "danger" : "secondary")}
<section class="zu-intro-step s1">${talk(who, hard ? hardLabel(hard) : strings.levelName(level), !!hard)}${factList(facts)}
<footer>${introStep(1)}${KitButton({ label: "Siguiente", icon: "flechaDer", size: "l", id: "mNext1" })}</footer>${haveGame ? HaveGameLink() : ""}</section>
<section class="zu-intro-step s2"><div class="zk-ribbon" data-role="secondary"><h2 class="zk-ribbon-title zu-1line">Para ganar</h2></div><ul class="zu-intro-goals">${rows}</ul>
<footer>${introStep(2)}${KitIconButton({ kind: "back", id: "mBack1", size: "l", role: "surface" })}${KitButton({ label: "Jugar", icon: "jugar", size: "l", id: "mGo" })}</footer></section>
</div>`;
}
export function LevelGoals({ goals, stage = null, tell = false, ...level }) {
  const next = stage ? -1 : goals.findIndex((g) => !g.done);
  const now = stage || goals[next];
  const canFix = !!now?.help?.label && !now.help.lack;
  const line = (goal, i) => GoalLine(goal, i, { open: i === next, split: goal.parts ? (label) => partsSplit(label, goal.parts) : goalSplit, parts: goal.parts ? goalParts(goal.parts, false) : "" });
  return Dialog({
    kicker: levelKicker(level) + (stage ? " · " + strings.stages.part(stage.part, stage.parts) : ""),
    title: level.title,
    body: `<ul class="zu-goals">${stage ? GoalLine(stage, -1, { open: true, split: goalSplit }) : ""}${goals.map(line).join("")}</ul>${tell ? `<div class="zk-tell-link">${KitButton({ label: tellWords.open, icon: "pregunta", role: "ghost", size: "s", id: "tellB" })}</div>` : ""}`,
    actions: [
      { id: "mRe", label: strings.goals.restart, icon: "reini", tone: "ghost" },
      { id: "mOk2", label: strings.goals.keep, tone: canFix ? "ghost" : "primary" },
    ],
  });
}
function winActions({ next, toMap, missing }) {
  const nextAction = { id: "mNext", label: next ? strings.win.next : toMap ? strings.win.map : strings.win.free };
  const other = missing?.kind === "open" ? { id: "mKeep", label: strings.win.keepPlaying } : { id: "mRe", label: strings.win.retry, icon: "reini" };
  return [{ ...other, tone: "ghost" }, { ...nextAction, tone: "primary" }];
}
function winTally(tally) {
  if (!tally) return "";
  const cell = (kind, icon, label, value) =>
    `<div data-kind="${kind}"><small>${text(label)}</small><b class="zu-num" id="${kind === "happy" ? "winHappy" : "winPeak"}">${svgI(icon, 26)}<span>${text(value)}</span></b></div>`;
  return `<div class="zu-win-tally">${cell("happy", "pata", strings.win.happy, tally.happy)}${tally.peak == null ? "" : cell("people", "gente", strings.win.peak, tally.peak)}</div>`;
}
export function LevelWin({ title, level, goals, next = true, gated = null, toMap = !!gated, missing = null, tally = null, who = null }) {
  const count = goals.filter((g) => g.done).length;
  const fallback = goals.map((_, i) => "<span>" + starSvg(i < count, i === 1 ? 78 : 62) + "</span>").join("");
  return Dialog({
    tone: "win",
    kicker: `${strings.levelName(level)} · ${title}`,
    title: count === goals.length ? strings.win.allThree : strings.win.title,
    body:
      `<div class="zu-win-stars bigstars" id="winStars" role="img" aria-label="${text(strings.win.stars(count, goals.length))}">${fallback}</div>` +
      speech(who) +
      (missing ? "" : winTally(tally)) +
      goalList(goals, false, true, missing) +
      (gated ? `<p class="zu-gate-note">${text(strings.win.gate(gated.have, gated.need))}</p>` : ""),
    actions: winActions({ next, toMap: toMap || !!gated, missing }),
  });
}
export function LevelFail({ level, title, out, income, tip }) {
  const flow = (kind, label, amount) => `<div data-kind="${kind}"><small>${text(label)}</small><b class="zu-num">${text(amount)}</b></div>`;
  return Dialog({
    tone: "warn",
    kicker: `${strings.levelName(level)} · ${title}`,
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
export function EventCard({ type, heading, icon, sprite = "", cub = false, title, detail, tickets = 0, action = "Entendido", decline = "" }) {
  const reward =
    tickets > 0
      ? `<p class="zu-event-reward">${svgI("ticket", 22)}<span>+<b class="zu-num" data-tickets>${text(tickets)}</b> tickets</span>${type === "reto" ? " · si lo logras, +15" : ""}</p>`
      : "";
  return Dialog({
    kicker: heading,
    title,
    tone: "calm",
    size: "s",
    closable: false,
    body: `<div class="zu-event zk-draw" data-type="${text(type)}"><div class="zk-draw-card" aria-hidden="true"><span class="zk-draw-side" data-side="back">${svgI("star", 60)}</span><span class="zk-draw-side" data-side="face">${sprite ? `<img src="sprites/${text(sprite)}.webp" alt="">${cub ? `<img data-cub src="sprites/${text(sprite)}.webp" alt="">` : ""}` : svgI(icon, 60)}</span></div><p>${prose(detail)}</p>${reward}</div>`,
    actions: [decline && { id: "cNo", label: decline }, { id: "cGo", label: action, tone: "primary" }].filter(Boolean),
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
