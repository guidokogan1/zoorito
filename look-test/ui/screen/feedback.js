import { svgI } from "../icons.js";
import { Dialog } from "../dialog.js";
import { Chip } from "../kit/index.js";
import { attrs, esc } from "../kit/html.js";
import { words } from "../../feedback/words.js";
import { CHOICES, TEXT_LETTERS } from "../../feedback/report.js";

const choice = ({ icon, tone, label, hint = "", data }) =>
  "<button" +
  attrs({ type: "button", class: "zu-set-row", ...data }) +
  '><span class="zk-tell-mark" data-tone="' +
  tone +
  '">' +
  svgI(icon, 24) +
  '</span><span class="zu-set-name">' +
  esc(label) +
  (hint ? "<small>" + esc(hint) + "</small>" : "") +
  '</span><span class="zu-set-go">' +
  svgI("caret", 14) +
  "</span></button>";

export const FeedbackKinds = ({ goals = false } = {}) => {
  const kinds = Object.entries(words.kinds).map(([kind, { icon, tone, label }]) => choice({ icon, tone, label, data: { "data-kind": kind } }));
  const see = goals ? [choice({ ...words.see, icon: "star", tone: "reward", data: { "data-see": "goals" } })] : [];
  return Dialog({ title: words.title, size: "s", body: '<div class="zk-tell-kinds">' + [...see, ...kinds].join("") + "</div>" });
};

const question = ({ id, ask, options, picked }) =>
  `<div class="zk-tell-ask" role="group" aria-labelledby="${id}"><p id="${id}">${esc(ask)}</p><div class="zk-tell-chips">` +
  options.map(([key, label]) => Chip({ label, pressed: key === picked, data: { [id]: key } })).join("") +
  "</div></div>";

const picture = (shot, on) =>
  shot
    ? `<div class="zk-tell-shot"${on ? "" : " data-off"}><img src="${esc(shot)}" alt="${esc(words.pictureAlt)}"><span id="tellShotLabel">${esc(words.picture)}</span><button type="button" class="zu-switch" id="tellShot" role="switch" aria-labelledby="tellShotLabel" aria-checked="${on}"></button></div>`
    : "";

const contents = (sent) =>
  `<details class="zk-tell-what"><summary>${esc(words.what)}${svgI("caret", 14)}</summary><ul>${sent.map((line) => `<li>${esc(line)}</li>`).join("")}</ul><p>${esc(words.list.never)}</p></details>`;

export function FeedbackForm({ kind, draft, shot, sent }) {
  const { title, ask, hint } = words.kinds[kind];
  const about = words.about[kind];
  return Dialog({
    title,
    size: "s",
    body:
      '<div class="zk-tell">' +
      question({ id: "about", ask: about.ask, options: CHOICES[kind].about.map((key) => [key, about[key]]), picked: draft.about }) +
      `<label class="zk-tell-text"><span>${esc(ask)}</span><textarea id="tellText" rows="4" maxlength="${TEXT_LETTERS}" autocomplete="off" aria-describedby="tellNote tellMiss" placeholder="${esc(hint)}">${esc(draft.text)}</textarea></label>` +
      `<p class="zk-tell-note" id="tellNote">${esc(words.noNames)}</p><p class="zk-tell-miss" id="tellMiss" role="alert"></p>` +
      (CHOICES[kind].often ? question({ id: "often", ask: words.often.ask, options: CHOICES[kind].often.map((key) => [key, words.often[key]]), picked: draft.often }) : "") +
      picture(shot, draft.shot) +
      contents(sent) +
      "</div>",
    actions: [
      { id: "tellBack", label: words.back, tone: "ghost" },
      { id: "tellSend", label: words.send, tone: "primary" },
    ],
  });
}

const ENDS = { sent: "heart", kept: "clock", enough: "clock", failed: "miss" };

export const FeedbackEnd = (end) =>
  Dialog({
    title: words.thanks[end],
    size: "s",
    body: `<div class="zk-tell-end" data-end="${end}" role="status"><span class="zk-tell-mark" data-tone="${end === "sent" ? "primary" : end === "failed" ? "danger" : "reward"}">${svgI(ENDS[end], 40)}</span><p>${esc(words.after[end])}</p></div>`,
    actions: end === "failed" ? [{ label: words.play, tone: "ghost", closes: true }, { id: "tellAgain", label: words.retry, tone: "primary" }] : [{ label: words.play, tone: "primary", closes: true }],
  });
