import { stepAt, guideState, lessonDue, lessonsBehind, waitsForCalm, pathOf, deepest, skippedWith, worldTarget, helpInHand, gestureShare, PRAISE_MS } from "./guide-steps.js";

const LOOK_EVERY = 160;
const EDGE = 44;
const FRAME_MAX = 400;
const LOST_AFTER = 1200;

const onTop = (el) => {
  const box = el.getBoundingClientRect();
  if (!box.width || !box.height) return false;
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
  const top = document.elementFromPoint(x, y);
  return !!top && (el === top || el.contains(top) || top.contains(el));
};

const shown = (selector) => {
  const drawn = [...document.querySelectorAll(selector)].filter((el) => el.getClientRects().length);
  return drawn.find(onTop) || drawn[0];
};
const middleOf = (el) => {
  const box = el.getBoundingClientRect();
  return [box.left + box.width / 2, box.top + box.height / 2];
};
const LABELLED = 72;
const HAND_ROOM = 36;
const SIGN = 22;
const SMALL_ICON = 40;
const besideLabel = (el) => {
  const box = el.getBoundingClientRect();
  const icon = el.querySelector("svg")?.getBoundingClientRect();
  if (el.matches("[aria-label]") && !el.textContent.trim()) return [Math.min(box.right - 6, innerWidth - 24), box.bottom - 6];
  if (icon?.width && !el.closest("#hudTop") && icon.width <= SMALL_ICON && icon.bottom < box.bottom - icon.height / 2) return [icon.right + 1, icon.top + icon.height / 2, "side"];
  if (box.width < LABELLED) return middleOf(el);
  if (el.dataset.left) return [box.right, box.bottom + SIGN];
  const low = innerHeight - box.bottom < HAND_ROOM;
  return low ? [box.right - 8, box.top + box.height * 0.4] : [box.right - box.width / 5, box.bottom - 6];
};

export function createGuide(view) {
  const { lessons, store, pointer, cells } = view;
  let since = 0;
  let stamp = "";
  let praise = null;
  let target = null;
  let lookedAt = 0;
  let framed = "";
  let framedAt = 0;
  let seenAt = 0;

  const learned = () => store.get("lessons", null) || {};
  const seed = () => {
    if (store.get("lessons", null)) return;
    store.set("lessons", Object.fromEntries(lessonsBehind(lessons, view.passed).map((id) => [id, 1])));
  };

  const progressOf = (S, lesson) => {
    if (!lesson) return (S.guide = guideState(S.guide));
    const all = (S.lessons = S.lessons && typeof S.lessons === "object" ? S.lessons : {});
    return (all[lesson.id] = guideState(all[lesson.id]));
  };

  const read = () => {
    const S = view.state();
    const L = view.level();
    if (!S || !L || S.lv === "free" || S.failed || (S.won && S.got.every(Boolean))) return null;
    const holds = (step) => !!step.done?.(S);
    const open = (steps, lesson) => {
      const progress = progressOf(S, lesson);
      const i = stepAt(steps, progress, holds);
      progress.step = i;
      return i < steps.length ? { steps, step: steps[i], i, progress, id: (lesson?.id || L.key) + ":" + i } : null;
    };
    const own = L.steps?.length ? open(L.steps, null) : null;
    if (own) return view.short?.(own.step) ? null : own;
    const lesson = lessonDue(lessons, { learned: learned(), passed: view.passed, key: L.key, state: S, game: view.game });
    if (!lesson) return null;
    const now = open(lesson.steps, lesson);
    if (now) return view.trouble() && waitsForCalm(lesson, now.i) ? null : now;
    store.set("lessons", { ...learned(), [lesson.id]: 1 });
    return null;
  };

  const sync = () => {
    seed();
    const was = praise?.of || last;
    const now = read();
    if (praise && performance.now() < praise.until) return { ...praise.of, praise: true };
    praise = null;
    const id = now?.id || "";
    if (id !== stamp) {
      const S = view.state();
      const earned = was && stamp && !was.step.mute && was.key === view.level()?.key && was.step.done?.(S) && !was.progress.skipped.includes(was.i);
      stamp = id;
      since = 0;
      target = null;
      framed = "";
      last = now && { ...now, key: view.level().key };
      if (earned) {
        praise = { of: was, until: performance.now() + PRAISE_MS };
        if (was.step.teaches) store.set("lessons", { ...learned(), [was.step.teaches]: 1 });
        view.chime();
        return { ...was, praise: true };
      }
    }
    return now;
  };
  let last = null;

  const pass = () => {
    const now = read();
    if (!now) return;
    now.progress.skipped.push(...skippedWith(now.steps, now.i));
    view.render();
  };

  const look = (now) => {
    const { step } = now;
    const confirm = shown("#cfm.on #cfOk");
    if (confirm && !confirm.disabled) return view.affords() ? { el: confirm } : null;
    if (step.point === "pan") return view.covered() ? null : { sweep: view.sweep() };
    const tool = view.tool();
    if (step.fix) {
      const using = tool && helpInHand(step, tool, view.asks(step.look));
      if (using) return { world: worldTarget(using, view.state(), view) };
      const fix = view.openPen() && shown(".zk-pen-issue button");
      if (!tool && fix && reach(fix)) return { el: fix };
      const moving = shown('.dest [data-role="primary"]') || (!fix && view.openPen() && view.asks(step.look).length && shown(`[data-move="${step.look}"]`));
      if (!tool && moving && reach(moving)) return { el: moving };
    }
    if (tool && !step.tool && !step.stay) {
      const close = ["#catX", "#toolDone"].map(shown).find((el) => el && reach(el));
      return close ? { el: close } : null;
    }
    if (step.tool && tool === step.tool) return { world: worldTarget(step, view.state(), view) };
    if (step.grow) {
      const handle = view.handle();
      if (handle) return { el: handle, pull: 1 };
      return view.openPen() ? null : { world: worldTarget({ look: step.grow }, view.state(), view) };
    }
    const need = !tool && view.openPen() && view.sheetAnswers(step) && shown(".zk-pen-issue button");
    if (need && reach(need)) return { el: need };
    const button = deepest(pathOf(step, view.groupOf).filter((one) => shown(one)), (one) => reach(shown(one)));
    if (button) return { el: shown(button) };
    const leave = ["#modal .zu-dialog-actions [data-tone=primary]", "#modal .dx"].map(shown).find((el) => el && reach(el));
    if (leave) return { el: leave };
    if (step.beast && !view.openPen()) return { beast: step.beast };
    if ((step.look && !view.openPen()) || (step.cell && !step.tool)) return { world: worldTarget(step, view.state(), view) };
    return null;
  };

  const reach = (el) => {
    if (onTop(el)) return true;
    if (!el.closest(".zk-cat-strip, .zk-pen-body")) return false;
    el.scrollIntoView({ block: "nearest", inline: "center" });
    return onTop(el);
  };

  const spots = (world) => [world.from, world.to || world.from].map(([c, r]) => view.cellAt(c, r));

  const keepInView = (world, id) => {
    if (framed === id) return;
    framed = id;
    const { left, right, top, bottom } = view.room();
    const all = (world.cells.length ? world.cells : [world.from]).map(([c, r]) => view.cellAt(c, r));
    const xs = all.map(([x]) => x);
    const ys = all.map(([, y]) => y);
    const push = (low, high, from, to) => (low < from + EDGE ? from + EDGE - low : high > to - EDGE ? to - EDGE - high : 0);
    const dx = push(Math.min(...xs), Math.max(...xs), left, right);
    const dy = push(Math.min(...ys), Math.max(...ys), top, bottom);
    if (dx || dy) view.pan(dx, dy);
  };

  const inView = (world) => {
    const { left, right, top, bottom } = view.room();
    return spots(world).some(([x, y]) => x > left && x < right && y > top && y < bottom);
  };

  const pointsOf = () => {
    if (target.beast) return [view.beastAt(target.beast)].filter(Boolean);
    return target.world ? spots(target.world).slice(0, target.world.to ? 2 : 1) : [];
  };

  const covered = () => pointsOf().find(([x, y]) => !document.elementFromPoint(x, y)?.closest("#c, #tags, #fx"));

  const uncover = () => {
    const [x, y] = covered();
    const { left, right, top, bottom } = view.room();
    view.pan((left + right) / 2 - x, (top + bottom) / 2 - y);
  };

  const penWorld = (id) => {
    const { c0, r0, w, h } = view.state().encs.find((pen) => pen.id === id) || { c0: 0, r0: 0, w: 1, h: 1 };
    const cells = [[c0, r0], [c0 + w - 1, r0], [c0, r0 + h - 1], [c0 + w - 1, r0 + h - 1]];
    return { cells, from: cells[0] };
  };

  const hide = () => {
    pointer.hide();
    cells.hide();
  };

  const place = (ms) => {
    const share = gestureShare(ms, view.still());
    if (target.el) {
      if (!target.el.isConnected) return pointer.hide();
      const [x, y, from] = target.pull ? middleOf(target.el) : besideLabel(target.el);
      cells.hide();
      if (!target.pull) return pointer.at(x, y, "tap", from);
      const [dx, dy] = view.pullOf(target.el, target.pull);
      return pointer.at(x + dx * share, y + dy * share, "drag");
    }
    if (target.sweep) {
      const [from, to] = target.sweep;
      cells.hide();
      return pointer.at(from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share, "drag");
    }
    if (target.beast) {
      const at = view.beastAt(target.beast);
      cells.hide();
      return at ? pointer.at(at[0], at[1], "tap") : pointer.hide();
    }
    const { world } = target;
    if (!world || !inView(world)) return hide();
    if (world.cells.length) cells.show(world.cells);
    else cells.hide();
    if (view.busy()) return pointer.hide();
    const [from, to] = spots(world);
    pointer.at(from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share, world.gesture);
  };

  const frame = (ms) => {
    const passedMs = Math.min(FRAME_MAX, ms - framedAt);
    framedAt = ms;
    if (praise && ms >= praise.until) view.render();
    if (!stamp || view.away()) return hide();
    const now = last;
    if (!now || praise) return hide();
    if (!view.covered()) since += passedMs;
    if (now.step.hold && since >= now.step.hold) return pass();
    if (ms - lookedAt > LOOK_EVERY || !target) {
      lookedAt = ms;
      target = look(now);
      if (target?.world) keepInView(target.world, now.id + (view.tool() || "") + target.world.from);
    }
    if (now.step.show && framed !== now.id) keepInView(penWorld(now.step.show), now.id);
    if (!target) return hide();
    const inWindow = target.el?.closest?.("#modal");
    if (view.covered() && !inWindow) return hide();
    place(ms);
    if (view.busy() || view.covered() || !covered()) {
      seenAt = ms;
      return;
    }
    if (target.beast) pointer.hide();
    if (ms - seenAt < LOST_AFTER) return;
    seenAt = ms;
    uncover();
  };

  const sameShelf = (step, k) => !!step?.tab && step.tool.slice(0, 2) === k.slice(0, 2);
  const later = (k) => {
    const wanted = last?.step.tool;
    return !!stamp && !!wanted && wanted !== "borrar" && wanted !== k && k !== "borrar" && !sameShelf(last.step, k);
  };

  const aim = () => {
    if (!target || praise || view.away()) return null;
    if (target.el) {
      const from = middleOf(target.el);
      const pull = target.pull ? view.pullOf(target.el, target.pull) : null;
      return { from, to: pull ? [from[0] + pull[0], from[1] + pull[1]] : null };
    }
    if (target.sweep) return { from: target.sweep[0], to: target.sweep[1] };
    if (target.beast) return covered() ? null : { from: view.beastAt(target.beast), to: null };
    if (!target.world || !inView(target.world)) return null;
    const [from, to] = spots(target.world);
    return { from, to: target.world.gesture === "drag" ? to : null };
  };

  const stale = () => !praise && !!stamp && (read()?.id || "") !== stamp;

  return { sync, stale, pass, aim, frame, later, hide, on: () => !!stamp || !!praise, step: () => read()?.step || null, due: () => !stamp && !praise && !!read(), reset: () => { stamp = ""; last = null; praise = null; target = null; hide(); } };
}
