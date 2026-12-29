import { Button, Progress } from "../kit/index.js";
import { esc } from "../kit/html.js";
import { svgI } from "../icons.js";
import { joinFigures } from "../figures.js";

const starSvg = (on, size) => svgI(on ? "star" : "stare", size);

const barOf = ({ label, progress }) =>
  progress?.max > 0 ? Progress({ value: progress.value, max: progress.max, label, role: progress.lost ? "danger" : "primary" }) : "";

const helpOf = ({ help }, i) =>
  help?.text
    ? `<span class="zu-goal-help"><span>${esc(joinFigures(help.short || help.text))}</span>${help.lack ? `<span class="zk-coach-lack zu-num">${esc(help.lack)}</span>` : help.label ? Button({ label: help.label, role: "primary", size: "s", data: { "move-goal": i } }) : ""}</span>`
    : "";

function nameOf(label, split) {
  const spend = /^(Gasta )(\$[\d.]+)( o menos)$/.exec(label);
  if (spend) return `${esc(spend[1])}<b>${esc(spend[2])}</b>${esc(spend[3])}`;
  const { big, small } = split(label);
  return big ? `<b>${esc(big)}</b>${/^\$?\d/.test(big) ? " " : ": "}${esc(small)}` : esc(label);
}

export function GoalLine(goal, i, { split, parts = "", open = false }) {
  const state = goal.done ? "done" : goal.progress?.lost ? "lost" : "open";
  const count = !goal.done && goal.progress?.text ? `<span class="zu-goal-count zu-num">${esc(goal.progress.text)}</span>` : "";
  const star = `<span class="gs" role="img" aria-label="${goal.done ? "Estrella ganada" : "Estrella pendiente"}">${svgI(goal.done ? "star" : "stare", 24)}</span>`;
  const line = `${star}<span class="zu-goal-name">${nameOf(goal.label, split)}</span>${count}`;
  const more = goal.done ? "" : parts + barOf(goal) + helpOf(goal, i);
  const body = more
    ? `<details name="goals"${open ? " open" : ""}><summary class="zu-goal-line">${line}<span class="zu-goal-caret" aria-hidden="true">${svgI("caret", 14)}</span></summary><span class="zu-goal-more">${more}</span></details>`
    : `<span class="zu-goal-line">${line}</span>`;
  return `<li class="${state}">${body}</li>`;
}
