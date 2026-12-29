import { changesBetween, footprint, marksOf } from "./changes.js";

export function createWitness({ flight, state, nameOf }) {
  let print = null;
  let marks = "";
  let touched = false;
  let hint = "";
  let got = [];
  let ended = "";

  const rest = () => {
    const now = state();
    print = now && footprint(now);
    marks = now ? marksOf(now) : "";
    touched = false;
  };
  const look = () => {
    const now = state();
    if (!now || !print) return;
    const fresh = marksOf(now);
    if (!touched && fresh === marks) return;
    const was = print;
    rest();
    for (const { kind, words, cell, count } of changesBetween(was, print, nameOf)) flight.add(kind, words, { cell, count });
  };
  flight.catchUp(look);

  return {
    look,
    touch: () => (touched = true),
    level(name) {
      const now = state();
      got = [...(now.got || [])];
      ended = now.won ? "won" : now.failed ? "lost" : "";
      hint = "";
      rest();
      flight.add("level", name);
    },
    undone() {
      rest();
      flight.add("undo");
    },
    see({ hint: shown = "", goals = [] }) {
      const now = state();
      if (!now) return;
      look();
      if (shown && shown !== hint) flight.add("hint", shown);
      hint = shown;
      goals.forEach((label, i) => now.got?.[i] && !got[i] && flight.add("goal", label));
      got = [...(now.got || [])];
      const end = now.won ? "won" : now.failed ? "lost" : "";
      if (end && end !== ended) flight.add(end);
      ended = end;
    },
  };
}

const wordsIn = (node) => {
  if (node.nodeType === 3) return [node.textContent.trim()];
  return node.matches?.("button, .n, svg") ? [] : [...node.childNodes].flatMap(wordsIn);
};

export function hintIn(coach) {
  return coach.style.display === "none" ? "" : wordsIn(coach).filter(Boolean).join(" ");
}

export function windowName(box, { title, zoos, versions }) {
  if (box.querySelector("#versionsBack")) return versions;
  if (box.querySelector("#zooRename")) return title === zoos.fresh ? zoos.fresh : zoos.rename;
  return box.querySelector("#confirmAction")?.textContent.trim() === zoos.remove ? zoos.remove : title;
}
