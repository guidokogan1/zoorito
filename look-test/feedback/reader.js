import { Button, Chip, IconButton } from "../ui/kit/index.js";
import { svgI } from "../ui/icons.js";
import { packCase } from "./case.js";
import { boardOf, readRow, since } from "./board.js";
import { createDoor } from "./door.js";
import { nameOfLevel } from "./level-names.js";
import { readReport } from "./report.js";
import { timelineOf } from "./timeline.js";
import { words } from "./words.js";
import { readerWords as say } from "./reader-words.js";

const page = document.getElementById("mailbox");
const door = createDoor();
let rows = [];
let only = "";
let next = null;
let doomed = null;
let picked = "";
let looked = 0;

const make = (tag, className = "", text = "") => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== "") node.textContent = text;
  return node;
};
const fromKit = (html) => {
  const holder = document.createElement("template");
  holder.innerHTML = html;
  return holder.content.firstElementChild;
};
const press = (options, action) => {
  const button = fromKit(Button(options));
  button.addEventListener("click", () => action(button));
  return button;
};
const kindMark = (kind, size = "m") => {
  const mark = make("span", "zk-tell-mark");
  mark.dataset.tone = words.kinds[kind].tone;
  mark.dataset.size = size;
  mark.innerHTML = svgI(words.kinds[kind].icon, size === "s" ? 16 : 24);
  return mark;
};
const levelName = (level) => (level === "free" ? say.free : [say.level(level), nameOfLevel(level)].filter(Boolean).join(" · "));
const tagsOf = ({ kind, about, often }) => [about && words.about[kind][about], often && words.often[often]].filter(Boolean);

const message = ({ title, text }, extra = []) => {
  const box = make("div", "zk-mail-door");
  box.append(make("h2", "", title), make("p", "", text), ...extra);
  page.replaceChildren(box);
};

const filters = (board) => {
  const bar = make("div", "zk-mail-filters");
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Tipo de mensaje");
  for (const [kind, count] of [["", board.total], ...board.kinds]) {
    const chip = fromKit(Chip({ label: `${kind ? words.kinds[kind].label : say.all} · ${count}`, pressed: kind === only, data: { only: kind || "all" } }));
    chip.addEventListener("click", () => {
      only = kind;
      doomed = null;
      drawList();
      page.querySelector(`[data-only="${kind || "all"}"]`)?.focus();
    });
    bar.append(chip);
  }
  return bar;
};

const rowButton = (row) => {
  const button = make("button", "zk-mail-row");
  button.type = "button";
  button.dataset.id = row.id;
  if (row.id === picked) button.setAttribute("aria-current", "true");
  const told = make("span", "zk-mail-row-text");
  told.append(make("b", "", row.text || tagsOf(row).join(" · ") || say.noText), make("small", "", [words.kinds[row.kind].label, ...(row.text ? tagsOf(row) : []), since(row.at, Date.now())].join(" · ")));
  button.append(kindMark(row.kind, "s"), told);
  button.addEventListener("click", () => (location.hash = row.id));
  return button;
};

const forget = (ids) => {
  rows = rows.filter(({ id }) => !ids.includes(id));
};

const askToRemove = (ids, where, mark) => {
  doomed = { ids, where, mark };
  drawList();
  page.querySelector(".zk-mail-doom button")?.focus();
};

const removeDoomed = async (box) => {
  const { ids } = doomed;
  const told = make("p", "", say.removing(0, ids.length));
  let gone = 0;
  box.replaceChildren(told);
  try {
    await door.post.remove(ids, (some) => {
      forget(some);
      gone += some.length;
      told.textContent = say.removing(gone, ids.length);
    });
    doomed = null;
    if (!rows.length && next) await loadOlder();
    drawList();
  } catch {
    doomed = null;
    drawList();
    page.querySelector(".zk-mail-list").prepend(make("p", "zk-mail-foot", say.partly));
  }
  if (ids.includes(picked)) location.hash = "";
  page.querySelector("[data-only]")?.focus();
};

const doomBox = () => {
  const box = make("div", "zk-mail-doom");
  box.setAttribute("role", "status");
  const acts = make("div", "zk-mail-acts");
  acts.append(
    press({ label: say.no, role: "surface", size: "s" }, () => {
      const { mark } = doomed;
      doomed = null;
      drawList();
      page.querySelector(`[data-doom="${mark}"]`)?.focus();
    }),
    press({ label: say.yes, role: "danger", size: "s" }, () => removeDoomed(box)),
  );
  box.append(make("p", "", say.sureAll(doomed.ids.length, doomed.where)), acts);
  return box;
};

const loadOlder = async () => {
  const found = await door.post.list(next);
  const have = new Set(rows.map(({ id }) => id));
  rows = [...rows, ...found.rows.map(readRow).filter((row) => row && !have.has(row.id))];
  next = found.next;
};

const footOf = (shown) => {
  const foot = make("div", "zk-mail-acts zk-mail-foot");
  const where = only ? words.kinds[only].label : say.allTypes;
  if (next)
    foot.append(
      press({ label: say.older, role: "surface", size: "s" }, async (button) => {
        button.disabled = true;
        await loadOlder().then(drawList, () => (button.disabled = false));
      }),
    );
  if (shown.length) foot.append(press({ label: say.removeAll(shown.length), icon: "tacho", role: "ghost", size: "s", data: { doom: "all" } }, () => askToRemove(shown, where, "all")));
  return foot;
};

const drawList = () => {
  const board = boardOf(rows, only);
  const list = page.querySelector(".zk-mail-list");
  const groups = board.groups.map((group) => {
    const section = make("section", "zk-mail-group");
    const head = make("h2", "", levelName(group.level));
    const ids = group.rows.map(({ id }) => id);
    const clear = fromKit(IconButton({ kind: "discard", role: "surface", label: `${say.removeAll(ids.length)}: ${levelName(group.level)}`, data: { doom: group.level } }));
    clear.addEventListener("click", () => askToRemove(ids, [levelName(group.level), only && words.kinds[only].label].filter(Boolean).join(", "), group.level));
    head.append(make("span", "zk-mail-count", String(ids.length)));
    const top = make("div", "zk-mail-group-top");
    top.append(head, clear);
    section.append(top, ...(doomed?.mark === group.level ? [doomBox()] : []), ...group.rows.map(rowButton));
    return section;
  });
  list.replaceChildren(filters(board), ...groups, ...(doomed?.mark === "all" ? [doomBox()] : []), footOf(board.groups.flatMap((group) => group.rows.map(({ id }) => id))));
};

const factsOf = (state) => {
  const list = make("dl", "zk-mail-facts");
  for (const [key, label] of Object.entries(say.facts)) {
    const value = state[key];
    if (!value && value !== 0) continue;
    if (key === "part" && !value) continue;
    const pair = make("div");
    pair.append(make("dt", "", label), make("dd", "", key === "money" ? "$" + value.toLocaleString("es-AR") : String(value)));
    list.append(pair);
  }
  return list;
};

const goalsOf = (goals) => {
  const list = make("ul", "zk-mail-goals");
  for (const { label, done, progress } of goals) {
    const line = make("li");
    line.dataset.done = done;
    const mark = make("span");
    mark.innerHTML = svgI(done ? "check" : "clock", 16);
    mark.setAttribute("role", "img");
    mark.setAttribute("aria-label", done ? "Cumplida" : "Pendiente");
    line.append(mark, make("span", "", label), ...(progress && !done ? [make("small", "", progress)] : []));
    list.append(line);
  }
  return list;
};

const stepsOf = (steps) => {
  const list = make("ol", "zk-mail-steps");
  for (const { time, tone, text } of timelineOf(steps)) {
    const line = make("li");
    line.dataset.tone = tone;
    line.append(make("time", "", time), make("span", "", text));
    list.append(line);
  }
  return list;
};

const removal = (id) => {
  const place = make("div", "zk-mail-remove");
  const rest = () => place.replaceChildren(press({ label: say.remove, icon: "tacho", role: "ghost" }, ask));
  const ask = () => {
    const no = press({ label: say.no, role: "surface" }, () => {
      rest();
      place.querySelector("button").focus();
    });
    place.replaceChildren(
      make("span", "", say.sure),
      no,
      press({ label: say.yes, role: "danger" }, async (button) => {
        button.disabled = true;
        try {
          await door.post.remove([id]);
          forget([id]);
          location.hash = "";
          drawList();
        } catch {
          rest();
          place.append(make("span", "", say.broken.text));
        }
      }),
    );
    no.focus();
  };
  rest();
  return place;
};

const drawReport = (id, found, at) => {
  const paper = page.querySelector(".zk-mail-paper");
  const report = found && readReport(found);
  const back = press({ label: say.back, icon: "back", role: "ghost", size: "s" }, () => (location.hash = ""));
  back.classList.add("zk-mail-back");
  if (!report) {
    paper.replaceChildren(back, make("p", "", say.bad), removal(id));
    return;
  }
  const head = make("header", "zk-mail-head");
  const names = make("div");
  const title = make("h2", "", words.kinds[report.kind].label);
  title.tabIndex = -1;
  names.append(title, make("p", "", [levelName(report.level), since(at, Date.now())].join(" · ")));
  head.append(kindMark(report.kind), names);
  const told = make("blockquote", "zk-mail-text", report.text || say.noText);
  if (!report.text) told.dataset.empty = "true";
  const tags = make("p", "zk-mail-tags", tagsOf(report).join(" · "));
  const acts = make("div", "zk-mail-acts");
  acts.append(
    report.zoo
      ? press({ label: say.open, icon: "map", role: "primary" }, () => {
          packCase(report.zoo);
          const query = new URLSearchParams(location.search);
          query.set("informe", "1");
          location.href = "./?" + query + "#" + id;
        })
      : make("p", "", say.noZoo),
    removal(id),
  );
  const shot = report.shot ? make("img", "zk-mail-shot") : null;
  if (shot) {
    shot.src = report.shot;
    shot.alt = say.picture;
  }
  const goals = report.state.goals || [];
  paper.replaceChildren(
    ...[back, head, told, tags.textContent && tags, acts, shot, goals.length && make("h3", "", say.goals), goals.length && goalsOf(goals), factsOf(report.state), make("h3", "", say.steps), report.steps.length ? stepsOf(report.steps) : make("p", "", say.noSteps)].filter(Boolean),
  );
  paper.scrollTop = 0;
  title.focus({ preventScroll: true });
};

const follow = async () => {
  picked = location.hash.slice(1);
  const mine = ++looked;
  const desk = page.querySelector(".zk-mail-desk");
  if (!desk) return;
  desk.toggleAttribute("data-reading", !!picked);
  page.querySelectorAll(".zk-mail-row").forEach((row) => (row.dataset.id === picked ? row.setAttribute("aria-current", "true") : row.removeAttribute("aria-current")));
  const paper = page.querySelector(".zk-mail-paper");
  if (!rows.some(({ id }) => id === picked)) {
    desk.removeAttribute("data-reading");
    paper.replaceChildren(make("p", "zk-mail-pick", say.pick));
    return;
  }
  paper.replaceChildren(make("p", "zk-mail-pick", say.loading));
  try {
    const found = await door.post.read(picked);
    if (mine === looked) drawReport(picked, found?.report, found?.at);
  } catch {
    if (mine === looked) paper.replaceChildren(make("p", "zk-mail-pick", say.broken.text));
  }
};

const openMailbox = async (who) => {
  message({ title: say.loading, text: "" });
  try {
    rows = [];
    next = null;
    doomed = null;
    await loadOlder();
  } catch (error) {
    if (error.code === "refused" && who?.id) {
      const code = make("code", "zk-mail-code", who.id);
      message(say.stranger, [
        code,
        press({ label: say.stranger.action, role: "primary" }, async (button) => {
          await navigator.clipboard?.writeText(who.id).then(() => (button.textContent = say.copied), () => getSelection().selectAllChildren(code));
        }),
        press({ label: say.leave, role: "ghost" }, () => door.leave().then(knock)),
      ]);
    } else message(say.broken, [press({ label: say.broken.action, role: "primary" }, () => openMailbox(who))]);
    return;
  }
  const bar = make("header", "zk-mail-bar");
  bar.append(make("h1", "", say.title), press({ label: say.refresh, role: "surface", size: "s" }, () => openMailbox(who)), ...(door.leave ? [press({ label: say.leave, role: "ghost", size: "s" }, () => door.leave().then(knock))] : []));
  if (!rows.length) {
    message(say.empty);
    page.prepend(bar);
    return;
  }
  const desk = make("div", "zk-mail-desk");
  const list = make("nav", "zk-mail-list");
  list.setAttribute("aria-label", "Mensajes");
  desk.append(list, make("article", "zk-mail-paper"));
  page.replaceChildren(bar, desk);
  drawList();
  follow();
};

const knock = () => {
  const told = make("p", "zk-mail-why");
  told.setAttribute("role", "alert");
  message(say.closed, [
    press({ label: say.closed.action, role: "primary" }, async (button) => {
      button.disabled = true;
      told.textContent = "";
      try {
        const who = await door.enter(say.loading);
        if (who) return openMailbox(who);
      } catch ({ code }) {
        told.textContent = say.refused[code] ?? say.refused.other;
      }
      button.disabled = false;
    }),
    told,
  ]);
};

addEventListener("hashchange", follow);
if (door.state === "off") message(say.off);
else {
  message({ title: say.loading, text: "" });
  door.start().then((who) => (who ? openMailbox(who) : knock()), () => message(say.broken, [press({ label: say.broken.action, role: "primary" }, () => location.reload())]));
}
