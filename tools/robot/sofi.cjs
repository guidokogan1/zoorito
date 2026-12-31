const { chromium, devices } = require("playwright");

const levels = process.argv[2].split(",").map(Number);
const limit = Number(process.env.LIMIT || 150) * 1000;
const host = process.env.HOST || "http://127.0.0.1:5420";
const shots = process.env.SHOTS;
const STUCK_S = 40;

const eyes = async () => {
  const { barredAt } = await import("/fixed-cells.js");
  const seen = (el) => {
    if (!el || el.disabled || el.closest("[hidden],[inert]")) return false;
    const box = el.getBoundingClientRect();
    if (box.width < 8 || box.height < 8) return false;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
    const top = document.elementFromPoint(x, y);
    return !!top && (el.contains(top) || top.contains(el));
  };
  const words = (el) => (el?.innerText || "").replace(/\s+/g, " ").trim();
  const spot = (el) => {
    const box = el.getBoundingClientRect();
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, text: words(el) || el.getAttribute("aria-label") || el.id };
  };
  const dialog = document.querySelector(".zu-dialog");
  const open = document.body.classList.contains("modal-on") && dialog;
  const buttons = (root) => [...root.querySelectorAll("button")].filter(seen).map((el) => ({ ...spot(el), id: el.id, role: el.dataset.role || el.dataset.tone || "" }));
  const coach = document.querySelector("#coach");
  const world = window.__zoo;
  const state = world.S();
  const screen = (c, r) => {
    const [x, y] = [world.spot(c, r)].flat().map((v) => (typeof v === "object" ? [v.x, v.y] : v)).flat();
    return { c, r, x, y, clear: document.elementFromPoint(x, y)?.tagName === "CANVAS" };
  };
  const inside = (c, r) => state.encs.find((e) => c >= e.c0 && c < e.c0 + e.w && r >= e.r0 && r < e.r0 + e.h);
  const cells = [];
  const ground = Object.keys(state.landCells || {}).map((at) => at.split(",").map(Number)).filter(([c, r]) => c < 0 || r < 0 || c >= world.level().W || r >= world.level().H);
  for (let c = 0; c < world.level().W; c++) for (let r = 0; r < world.level().H; r++) ground.push([c, r]);
  for (const [c, r] of ground) cells.push({ ...screen(c, r), pen: inside(c, r)?.id || null, taken: barredAt(world.level(), c, r) || !!state.paths[c + "," + r] || state.objs.some((o) => o.c === c && o.r === r) || (state.deco || []).some((d) => d.c === c && d.r === r) });
  return {
    dialog: open ? { text: words(dialog), buttons: buttons(dialog), crew: [...dialog.querySelectorAll(".zk-stepper")].filter((el) => words(el.querySelector("output")) === "0").map((el) => ({ role: (el.getAttribute("aria-label") || "").toLowerCase(), ...spot([...el.querySelectorAll("button")].at(-1)) })) } : null,
    coach: seen(coach) ? { text: words(coach), buttons: buttons(coach).filter((b) => b.id !== "guideSkip") } : null,
    hand: world.guide?.aim() || null,
    guided: coach?.dataset.guide === "on",
    tray: [...document.querySelectorAll("button")].filter((el) => !el.closest(".zu-dialog, #coach") && el.getBoundingClientRect().y > innerHeight * 0.45 && seen(el)).map((el) => ({ ...spot(el), id: el.id, tool: el.dataset.k || el.dataset.tool || "", on: el.getAttribute("aria-pressed") === "true" })),
confirm: [...document.querySelectorAll("button")].filter((el) => (el.id === "cfOk" || /^(confirmar|listo|comprar)/i.test(words(el))) && !el.closest(".zu-dialog, #coach") && seen(el)).map(spot),
    pins: [...document.querySelectorAll("button")].filter((el) => /^(traer aquí|\$ ?[\d.]+|[\d.]+)$/i.test(words(el)) && !el.closest(".zu-dialog, #coach, .zk-tray, #tray, #sub") && seen(el)).map(spot),
    fixes: [...document.querySelectorAll("[data-pfix], [data-care=grow], button")].filter((el) => (el.dataset.pfix || el.dataset.care === "grow" || /^mover$/i.test(words(el))) && !el.closest(".zu-dialog, #coach") && seen(el)).map(spot),
    fringe: (state.deco || []).filter((d) => state.encs.some((e) => d.c >= e.c0 - 1 && d.c <= e.c0 + e.w && d.r >= e.r0 - 1 && d.r <= e.r0 + e.h)).map((d) => screen(d.c, d.r)).filter((d) => d.clear),
    toast: words(document.querySelector("#toast, .zu-toast, .zk-toast")),
    tool: world.tool() || "",
    marks: world.marks().map(String),
    ready: [...document.querySelectorAll("body *")].some((el) => !el.children.length && /^¡Listo! \d+\/10$/.test(el.textContent.trim()) && seen(el)),
    cells: cells.filter((cell) => cell.clear),
    room: (() => { let n = 0; for (let c = 0; c < world.level().W; c++) for (let r = 0; r < world.level().H; r++) if (world.penPlan(c, r, 3, 3).ok) n++; return n; })(),
    plots: state.encs.map((e) => [e.c0, e.r0, e.w, e.h].join(" ")).join(" | "),
    pens: state.encs.map((e) => ({ id: e.id, animals: state.anims.filter((a) => a.enc === e.id).map((a) => a.sp) })),
    money: Math.round(state.money),
    clock: Math.round(state.gt || 0),
    got: [...state.got],
    stage: state.stage || 0,
    won: !!state.won,
    failed: state.failed || null,
    moods: world.groups().map((g) => ({ key: g.k, mood: g.mood, why: g.P.join(" / ") })),
    mark: [state.encs.length, state.anims.length, state.objs.length, (state.deco || []).length, Object.keys(state.terr).length, Object.keys(state.paths).length, JSON.stringify(state.encs.map((e) => e.w * e.h))].join(),
  };
};

const any = (list) => list[Math.floor(Math.random() * list.length)];

const shuts = (b) => b.id === "catX" || /^cerrar/i.test(b.text);

async function play(browser, n) {
  const context = await browser.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push((e.stack || e.message).replace(/\s+/g, " ").slice(0, 420)));
  await page.addInitScript((level) => {
    const stars = {};
    for (let i = 0; i < level - 1; i++) stars[i] = 3;
    localStorage["zoorito-v5-prog"] = JSON.stringify({ seen: true, stars });
    localStorage["zoorito-v5-news"] = JSON.stringify("2912");
  }, n);
  if (process.env.BLIND)
    await page.addInitScript(() => {
      for (const draw of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) WebGL2RenderingContext.prototype[draw] = () => {};
    });
  await page.goto(host + "/index.html?dev&calidad=minima", { waitUntil: "commit" });
  await page.waitForFunction(() => window.__zoo && getComputedStyle(document.getElementById("load")).display === "none", null, { timeout: 90000, polling: 200 });
  await page.evaluate((level) => window.__zoo.goLevel(level, true), n - 1);
  await page.waitForTimeout(900);
  await page.evaluate(() => window.__zoo.play.speed(3));

  const report = { n, won: false, taps: 0, guided: 0, dead: {}, stuck: [], silent: [], undefined: [], advice: {}, end: null };
  const tap = async ({ x, y }) => {
    report.taps++;
    await page.touchscreen.tap(x, y);
    await page.waitForTimeout(260);
  };
  const drag = async (a, b) => {
    report.taps++;
    const cdp = await context.newCDPSession(page);
    const send = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] });
    await send("touchStart", a);
    for (let i = 1; i <= 6; i++) await send("touchMove", { x: a.x + ((b.x - a.x) * i) / 6, y: a.y + ((b.y - a.y) * i) / 6 });
    await send("touchEnd");
    await page.waitForTimeout(260);
  };

  let recalled = "";
  const wanted = (view) => {
    const text = (view.coach?.text || recalled).toLowerCase();
    return view.pens.find((pen) => pen.animals.some((sp) => view.moods.some((g) => g.key === sp && g.mood !== "feliz")) && text) || view.pens.at(-1);
  };
  const useTool = async (view) => {
    const marked = view.cells.filter((cell) => view.marks.includes(cell.c + "," + cell.r));
    if (view.tool === "borrar" && marked.length) return tap(any(marked));
    if (view.tool === "borrar" && /valla/i.test(recalled) && view.fringe.length) return tap(any(view.fringe));
    const lawn = view.cells.filter((cell) => !cell.pen && !cell.taken);
    if (view.tool === "recinto") {
      const at = (c, r) => lawn.find((cell) => cell.c === c && cell.r === r);
      const sizes = [[4, 4], [5, 4], [3, 4], [3, 3], [5, 5]];
      for (const [w, h] of sizes.sort(() => Math.random() - 0.4)) {
        const starts = lawn.filter(({ c, r }) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (!at(c + i, r + j)) return false; return true; });
        if (starts.length) {
          const from = any(starts);
          return drag(from, at(from.c + w - 1, from.r + h - 1));
        }
      }
      return tap({ x: 195, y: 330 });
    }
    if (/^(a|o|p|h):/.test(view.tool)) {
      const pen = view.tool.startsWith("a:") ? view.pens.find((q) => q.animals.includes(view.tool.slice(2))) || view.pens.find((q) => !q.animals.length) || wanted(view) : wanted(view);
      const cells = view.cells.filter((cell) => cell.pen === pen?.id && (view.tool.startsWith("p:") || !cell.taken));
      if (!cells.length) return tap(any(view.cells));
      return view.tool.startsWith("p:") ? drag(any(cells), any(cells)) : tap(any(cells));
    }
    if (/al lado de un camino/i.test(view.toast || "")) {
      const paved = new Set(await page.evaluate(() => Object.keys(window.__zoo.S().paths || {})));
      const beside = lawn.filter(({ c, r }) => !paved.has(c + "," + r) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => paved.has(c + dc + "," + (r + dr))));
      if (beside.length) return tap(any(beside));
    }
    return lawn.length ? tap(any(lawn)) : tap({ x: 195, y: 330 });
  };

  const started = Date.now();
  let last = null;
  let same = 0;
  let shelf = false;
  let strokes = 0;
  let visits = 0;
  let visiting = "";
  let quietSince = 0;
  let quietMark = "";
  const said = [];
  while (Date.now() - started < limit) {
    const moved = (await page.evaluate(() => window.__zoo.S()?.lv)) !== n - 1;
    if (moved) {
      report.won = !!last?.won;
      report.end = "pasó al nivel siguiente, estrellas al salir: " + (last?.got.filter(Boolean).length ?? 0);
      break;
    }
    const view = await page.evaluate(eyes);
    if (shots && report.taps % 8 === 0) await page.screenshot({ path: `${shots}/n${n}-${String(report.taps).padStart(3, "0")}.png` });
    recalled = view.coach?.text || recalled;
    const everything = [view.dialog?.text, view.coach?.text, view.toast].filter(Boolean).join(" | ");
    if (/undefined|NaN|\[object/.test(everything)) report.undefined.push(everything.slice(0, 160));
    if (view.toast) said.push(view.toast);
    if (view.hand) report.guided++;
    const progress = view.mark + view.got + view.stage + view.moods.map((g) => g.mood);
    if (progress !== quietMark) [quietMark, quietSince] = [progress, view.clock];
    if (view.clock - quietSince > STUCK_S) {
      report.stuck.push({ clock: view.clock, money: view.money, room: view.room, coach: view.coach?.text || "(nada en pantalla)", sad: view.moods.filter((g) => g.mood !== "feliz").map((g) => g.key + ": " + g.why) });
      quietSince = view.clock;
    }
    if (last) {
      for (const now of view.moods) {
        const before = last.moods.find((g) => g.key === now.key);
        if (before && before.mood !== "feliz" && now.mood === "feliz") {
          await page.waitForTimeout(400);
          const toast = await page.evaluate(() => document.querySelector("#toast, .zu-toast, .zk-toast")?.innerText || "");
          if (!/feli|conten|necesit/i.test(toast + view.toast)) report.silent.push(now.key + " quedó feliz (antes: " + before.why + ") y no se dijo nada");
        }
      }
    }
    if (view.failed) { report.end = "perdió: " + view.failed; break; }
    if (view.won && view.got.every(Boolean) && (view.dialog || view.coach)) { report.won = true; report.end = (view.dialog || view.coach).text.slice(0, 200); break; }
    const placed = last && last.tool === view.tool && /^([ad]:|recinto$)/.test(view.tool) && !view.hand && view.mark !== last.mark && view.tray.find(shuts);
    last = view;
    if (placed) {
      await tap(placed);
      continue;
    }

    const signature = JSON.stringify([view.mark, view.tool, view.dialog?.text, view.coach?.text]);
    if (view.hand && same < 3) {
      const { from, to } = view.hand;
      const at = ([x, y]) => ({ x, y });
      await (to ? drag(at(from), at(to)) : tap(at(from)));
    } else if (view.guided && !view.dialog && !view.tool && same < 3) {
      await page.waitForTimeout(900);
    } else if (view.dialog) {
      const lost = (/^(más|ajustes|guarda tu|usar un archivo|tu avatar|especies)/i.test(view.dialog.text) || view.dialog.buttons.some((b) => /^todas las especies/i.test(b.text))) && view.dialog.buttons.find((b) => /cerrar/i.test(b.text));
      if (lost) {
        await tap(lost);
        same = 0;
        continue;
      }
      const role = recalled.match(/cuidador|limpiador|veterinario/i)?.[0].toLowerCase();
      const missing = role && /^equipo/i.test(view.dialog.text) && view.dialog.crew.find((one) => one.role.includes(role));
      if (missing) {
        await tap(missing);
        continue;
      }
      const heading = view.dialog.text.slice(0, 12);
      visits = heading === visiting ? visits + 1 : 0;
      visiting = heading;
      const door = visits > 6 && view.dialog.buttons.find((b) => /cerrar/i.test(b.text));
      if (door) {
        visits = 0;
        await tap(door);
        continue;
      }
      const go = view.dialog.buttons.filter((b) => !/reiniciar|cerrar|vender|trasladar|volver|atrás/i.test(b.text));
      await tap(go.find((b) => /seguir jugando|cancelar/i.test(b.text)) || go.find((b) => b.role === "primary") || any(go.length ? go : view.dialog.buttons) || { x: 195, y: 20 });
    } else if (same > 2 && view.tool && view.tray.some(shuts)) {
      await tap(view.tray.find(shuts));
    } else if (view.pins.length && !view.tool && (view.pins.some((b) => /traer/i.test(b.text)) || /cartel/i.test(recalled))) {
      await tap(any(view.pins));
    } else if (view.fixes.length && !view.tool && view.tray.some((b) => b.id === "cx") && same < 3) {
      await tap(any(view.fixes));
    } else if (view.confirm.length) {
      await tap(view.confirm.find((b) => /listo|confirm|poner|comprar|construir/i.test(b.text)) || view.confirm.at(-1));
    } else if (view.tool && view.ready && view.tray.some(shuts)) {
      await tap(view.tray.find(shuts));
    } else if (view.tool?.startsWith("p:") && strokes >= 3 && view.tray.some(shuts)) {
      strokes = 0;
      await tap(view.tray.find(shuts));
    } else if (view.tool && same < 4) {
      strokes = view.tool.startsWith("p:") ? strokes + 1 : 0;
      await useTool(view);
    } else if (view.tool && view.tray.some((b) => b.id === "catX")) {
      await tap(view.tray.find((b) => b.id === "catX"));
    } else if (view.coach?.buttons.length) {
      const button = view.coach.buttons.find((b) => !/^nivel \d|ir al nivel|ver el mapa/i.test(b.text));
      if (button) {
        const key = view.coach.text.slice(0, 110);
        report.advice[key] = (report.advice[key] || 0) + 1;
        await tap(button);
        shelf = true;
      } else await page.waitForTimeout(700);
    } else if (/te faltan \$|en camino|ya llegan/i.test(view.coach?.text || "")) {
      await page.waitForTimeout(900);
    } else {
      const close = view.tray.find(shuts);
      const safe = view.tray.filter((b) => !/quitar/i.test(b.text));
      const cards = shelf ? view.tray.filter((b) => b.tool) : [];
      shelf = false;
      const choice = any(cards) || close || (safe.length && Math.random() < 0.6 ? any(safe) : null);
      if (choice) await tap(choice);
      else await page.waitForTimeout(900);
    }
    const after = await page.evaluate(eyes);
    const next = JSON.stringify([after.mark, after.tool, after.dialog?.text, after.coach?.text]);
    if (next === signature) {
      same++;
      if (view.tool) report.dead[view.tool] = (report.dead[view.tool] || 0) + 1;
    } else same = 0;
  }
  const end = await page.evaluate(eyes);
  report.got = end.got;
  report.clock = end.clock;
  report.room = end.room;
  report.plots = end.plots;
  report.end ||= "se acabó el tiempo: " + (end.coach?.text || "(nada)");
  report.advice = Object.fromEntries(Object.entries(report.advice).filter(([, times]) => times >= 4));
  report.errors = [...new Set(errors)];
  if (shots) await page.screenshot({ path: `${shots}/n${n}-fin.png` });
  await context.close();
  return report;
}

(async () => {
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  for (const n of levels) {
    try {
      console.log(JSON.stringify(await play(browser, n)));
    } catch (e) {
      console.log(JSON.stringify({ n, crash: e.message.slice(0, 300) }));
    }
  }
  await browser.close();
})();
