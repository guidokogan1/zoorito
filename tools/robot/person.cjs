const { chromium } = require("playwright");
const builds = require("./builds.js");

const levels = process.argv[2].split(",").map(Number);
const rounds = Number(process.argv[3] || 3);
const maxGame = Number(process.argv[4] || 2400);
const realLimit = Number(process.env.LIMIT || 600) * 1000;
const host = process.env.HOST || "http://127.0.0.1:5420";
const SKILL = {
  normal: { slow: 1, slip: 0.12, notice: 8, catches: 0.75, spare: 1.3 },
  novato: { slow: 1.7, slip: 0.25, notice: 16, catches: 0.45, spare: 1.6 },
}[process.env.SKILL || "normal"];

const person = async ({ spec, skill, pace }) => {
  const { SP, needM2 } = await import("/animal-catalog.js");
  const care = await import("/content/care.js");
  const { TILE_M2, tilesFor } = await import("/scale.js");
  const z = window.__zoo;
  const play = z.play;
  const level = z.level();
  const S = () => z.S();
  const chance = (p) => Math.random() < p;
  const between = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const has = (tool) => level.tools.includes(tool);
  const life = { acts: 0, waited: 0, slips: 0, escapes: 0, caught: 0, floor: S().money, at: {}, log: [], blocked: {}, sad: 0, events: {}, lasting: {} };
  window.__life = life;
  const note = (text) => life.log.push(Math.round(S().gt || 0) + "s $" + Math.round(S().money) + " " + text);
  const blocked = (text) => (life.blocked[text] = (life.blocked[text] || 0) + 1);

  const groups = () => z.groups();
  const penCells = (e) => {
    const cells = [];
    for (let r = e.r0 + e.h - 1; r >= e.r0; r--) for (let c = e.c0; c < e.c0 + e.w; c++) cells.push([c, r]);
    return cells;
  };
  const ground = (c, r) => S().terr[c + "," + r] || "tierra";
  const free = (c, r) => !(S().deco || []).some((d) => d.c === c && d.r === r) && !S().objs.some((o) => o.c === c && o.r === r);
  const countsIn = (e) =>
    S()
      .anims.filter((a) => a.enc === e.id)
      .reduce((counts, a) => ({ ...counts, [a.sp]: (counts[a.sp] || 0) + 1 }), {});
  const inPen = (e, type) => S().objs.filter((o) => o.t === type && o.c >= e.c0 && o.c < e.c0 + e.w && o.r >= e.r0 && o.r < e.r0 + e.h).length;
  const putInside = (e, kind, type) => {
    const spot = penCells(e).find(([c, r]) => free(c, r) && ground(c, r) !== "agua");
    if (!spot) return play.grow(S().encs.indexOf(e));
    return kind === "o" ? play.obj(...spot, type) : play.deco(...spot, type);
  };
  const paintSome = (e, terrain, amount) => {
    const asked = {};
    for (const sp of Object.keys(countsIn(e))) for (const [t, share] of Object.entries(SP[sp].terr)) asked[t] = Math.max(asked[t] || 0, share);
    const cellsNow = penCells(e);
    const spare = {};
    for (const [t, share] of Object.entries(asked)) spare[t] = cellsNow.filter(([c, r]) => ground(c, r) === t).length - Math.ceil(share * cellsNow.length);
    const cells = cellsNow
      .reverse()
      .filter(([c, r]) => {
        const t = ground(c, r);
        if (!(t in asked)) return true;
        if (t === terrain || spare[t] <= 0) return false;
        spare[t]--;
        return true;
      })
      .filter(([c, r]) => ground(c, r) !== terrain && ground(c, r) !== "agua" && (terrain !== "agua" || free(c, r)));
    let done = false;
    for (const [c, r] of cells.slice(0, amount)) done = play.paint(c, r, c, r, terrain) || done;
    return done;
  };
  const place = (w, h) => {
    const spots = [];
    for (let c = -12; c < level.W + 12; c++)
      for (let r = -12; r < level.H + 12; r++) {
        const plan = z.penPlan(c, r, w, h);
        if (plan.ok) spots.push({ c, r, cost: plan.cost + (plan.remove?.length || 0) * 12 });
      }
    const cheapest = Math.min(...spots.map((s) => s.cost));
    return pick(spots.filter((s) => s.cost <= cheapest + 40));
  };
  const buyLand = () => {
    const lots = play.lots().filter((lot) => lot.state === "buy" && lot.cost < S().money - 300);
    if (!lots.length) return false;
    const before = S().money;
    z.lotSel(lots.sort((a, b) => a.cost - b.cost)[0].id);
    z.buyLot();
    play.closeLand();
    if (S().money < before) note("compró terreno");
    return S().money < before;
  };
  const openPen = (animals) => {
    const roomy = Math.max(9, Math.round(tilesFor(needM2(animals)) * between(1, skill.spare)), 5 + Object.values(animals).reduce((a, b) => a + b, 0));
    const w = Math.max(3, Math.round(Math.sqrt(roomy) * between(0.85, 1.25)));
    const h = Math.max(3, Math.ceil(roomy / w));
    const spot = place(w, h) || place(h, w);
    if (!spot) return false;
    return play.pen(spot.c, spot.r, w, h) || play.pen(spot.c, spot.r, h, w);
  };

  const plan = [];
  const wanted = level.key;
  const open = { granapertura: 3, gransequia: 2, reydelasabana: 4, elpanda: 5, elzoomasgrande: 10 }[wanted];
  if (open) {
    const known = new Set(S().anims.map((a) => a.sp));
    const target = { granapertura: 9, gransequia: 12, reydelasabana: 12, elpanda: 21, elzoomasgrande: 31 }[wanted];
    const pool = level.tools
      .filter((t) => t.startsWith("a:"))
      .map((t) => t.slice(2))
      .filter((sp) => !SP[sp].star && !known.has(sp))
      .sort((a, b) => SP[a].price * between(0.6, 1.5) - SP[b].price * between(0.6, 1.5));
    if (wanted === "elpanda") plan.push({ panda: 1 });
    const kinds = pool.slice(0, open - known.size);
    let missing = target - S().anims.length - plan.length;
    kinds.forEach((sp, i) => {
      const n = Math.max(2, Math.ceil(missing / (kinds.length - i)));
      missing -= n;
      plan.push({ [sp]: n });
    });
  } else for (const pen of spec.pens || []) plan.push({ ...pen.animals });
  note("plan " + plan.map((p) => JSON.stringify(p)).join(" "));

  const promised = plan.reduce((total, animals) => {
    for (const [sp, n] of Object.entries(animals)) total[sp] = (total[sp] || 0) + n;
    return total;
  }, {});
  const replan = () => {
    if (S().got.every(Boolean)) return;
    for (const [sp, n] of Object.entries(promised)) {
      const have = S().anims.filter((a) => a.sp === sp).length;
      if (have >= n) continue;
      const home = S().encs.find((e) => S().anims.some((a) => a.enc === e.id && a.sp === sp)) || S().encs.find((e) => !S().anims.some((a) => a.enc === e.id));
      if (home) current = { id: home.id, left: { [sp]: n - have } };
      else plan.push({ [sp]: n - have });
      life.redo = (life.redo || 0) + 1;
      return;
    }
  };

  let current = null;
  const buildStep = () => {
    if (!current && !plan.length) replan();
    if (!current) {
      if (!plan.length) return null;
      const animals = plan[0];
      const [sp] = Object.keys(animals);
      if (S().money < 150 + SP[sp].price) return "money";
      if (!openPen(animals)) return buyLand() ? 6 : (blocked("sin lugar para " + sp), plan.push(plan.shift()), "stuck");
      current = { id: S().encs.at(-1).id, left: { ...animals } };
      plan.shift();
      return between(8, 16);
    }
    const e = S().encs.find((pen) => pen.id === current.id);
    const sp = Object.keys(current.left).find((k) => current.left[k] > 0);
    if (!e || !sp) {
      current = null;
      return between(2, 5);
    }
    if (S().money < SP[sp].price) return "money";
    if (play.animal(S().encs.indexOf(e), sp)) current.left[sp]--;
    else {
      blocked("no pudo comprar " + sp);
      current.left[sp] = 0;
    }
    return between(1.5, 3.5);
  };

  const fixes = {
    space: (e) => play.grow(S().encs.indexOf(e)) || (blocked("no puede agrandar"), false),
    compania: (e, sp) => play.animal(S().encs.indexOf(e), sp),
    bebedero: (e) => {
      const capped = level.limits?.agua != null && S().objs.filter((o) => o.t === "agua").length >= level.limits.agua;
      if (has("o:agua") && !capped && inPen(e, "agua") < 2 && putInside(e, "o", "agua")) return true;
      return has("p:agua") && paintSome(e, "agua", 1);
    },
    comida: (e) => putInside(e, "o", "comida"),
    sombra: (e) => has("o:sombra") && putInside(e, "o", "sombra"),
    reponer: () => hireMore("keeper"),
    reponerA: () => hireMore("keeper"),
    sucio: () => hireMore("cleaner"),
    enfermo: () => hireMore("vet"),
  };
  const hiredAt = {};
  const hireMore = (role) => {
    const field = { keeper: "keepers", cleaner: "cleaners", vet: "vets" }[role];
    const have = S()[field] || 0;
    const most = Math.max(1, Math.ceil(S().encs.length / 3));
    if (have >= most || (have && (S().gt || 0) - (hiredAt[role] || 0) < 40)) return false;
    play.hire(role);
    hiredAt[role] = S().gt || 0;
    if (S()[field] > have) note("contrató " + role);
    life.canUndo = false;
    return S()[field] > have;
  };
  const fixStep = () => {
    for (const g of groups().filter((q) => q.keys.length)) {
      const e = S().encs.find((pen) => pen.id === g.pen);
      for (const k of g.keys) {
        if (!fixes[k]) {
          blocked("problema sin arreglo: " + k);
          continue;
        }
        if (fixes[k](e, g.k)) return between(3, 7);
      }
    }
    return null;
  };

  const terrainOf = (label) => ["pasto", "arena", "roca", "nieve", "tierra", "agua"].find((t) => label.toLowerCase().includes(t));
  const comfortStep = (min) => {
    const low = groups()
      .filter((g) => !g.keys.length && g.score < min)
      .sort((a, b) => b.score - a.score);
    for (const g of low) {
      const e = S().encs.find((pen) => pen.id === g.pen);
      for (const label of g.next) {
        let ok = false;
        if (/^Suelo de/.test(label)) ok = paintSome(e, terrainOf(label), Math.ceil(between(1, 4))) || play.grow(S().encs.indexOf(e));
        else if (/rbol/.test(label) && has("d:arbol")) ok = putInside(e, "d", "arbol");
        else if (/Juguete/.test(label) && has("o:juguete")) ok = putInside(e, "o", "juguete");
        else if (/Cobertura/.test(label)) ok = putInside(e, "d", has("d:arbusto") ? "arbusto" : "arbol");
        else if (/Espacio/.test(label)) ok = play.grow(S().encs.indexOf(e));
        else if (/Belleza/.test(label)) return decorStep();
        else if (terrainOf(label)) ok = paintSome(e, terrainOf(label), 3);
        if (ok) return between(3, 7);
        blocked("puntaje de " + g.k + ": " + label);
      }
    }
    return null;
  };

  const decorStep = () => {
    const extras = ["flores", "arbol", "arbusto", "banco", "fuente", "farol", "puesto", "bebidas", "banos", "tacho"].filter((t) => has("d:" + t));
    const services = ["puesto", "bebidas", "banos", "tacho"];
    const kinds = extras.filter((t) => !services.includes(t) || !(S().deco || []).some((d) => d.t === t));
    const night = level.night && has("d:farol") && chance(0.5);
    const type = night ? "farol" : pick(kinds);
    if (!type) return null;
    for (let tries = 0; tries < 60; tries++) {
      const road = pick(Object.keys(S().paths)) || "0,0";
      const [a, b] = road.split(",").map(Number);
      const c = a + Math.round(between(-2, 2));
      const r = b + Math.round(between(-2, 2));
      if (free(c, r) && !S().encs.some((e) => c >= e.c0 && c < e.c0 + e.w && r >= e.r0 && r < e.r0 + e.h) && play.deco(c, r, type)) return between(2, 5);
    }
    blocked("no encontró lugar para " + type);
    return null;
  };

  const slip = () => {
    life.slips++;
    const e = pick(S().encs);
    if (!e || S().money < 200) return null;
    const wrong = pick(["dupe", "floor", "undo"]);
    if (wrong === "dupe") putInside(e, "o", "comida");
    if (wrong === "floor") {
      const floors = level.tools.filter((t) => t.startsWith("p:") && t !== "p:agua").map((t) => t.slice(2));
      paintSome(e, pick(floors), 2);
    }
    if (wrong === "undo" && life.canUndo) play.undo();
    return between(4, 9);
  };

  const missing = (test) => level.goals.some((g, i) => !S().got[i] && test(g));
  const decide = () => {
    if (chance(skill.slip) && S().encs.length) return slip() ?? 3;
    const fix = groups().some((g) => g.keys.length) && !current ? fixStep() : null;
    if (fix != null) return fix;
    const step = buildStep();
    if (typeof step === "number") return step;
    if (step === "money") return "money";
    if (missing((g) => g.asks === "well" || g.cozy || /10\/10/.test(g.t))) {
      const tenner = level.goals.some((g, i) => !S().got[i] && /10\/10/.test(g.t));
      const up = comfortStep(tenner ? 10 : 7);
      if (up != null) return up;
    }
    if (missing((g) => g.asks === "crowd" || g.asks === "beauty")) return decorStep() ?? "stuck";
    if (missing(() => true)) return comfortStep(7) ?? "stuck";
    return "done";
  };

  let nextAt = (S().gt || 0) + between(12, 25) * skill.slow;
  let chasing = null;
  let last = S().gt || 0;
  play.speed(pace);
  const born = performance.now();
  const realNow = performance.now.bind(performance);
  let lived = 0;
  let seenGame = S().gt || 0;
  performance.now = () => {
    const game = S().gt || 0;
    lived += Math.max(0, game - seenGame);
    seenGame = game;
    return born + lived * 1000 + (realNow() - born) * 0.05;
  };
  let reading = null;
  setInterval(() => {
    const now = S().gt || 0;
    if (!life.broken && !Number.isFinite(S().money)) {
      life.broken = Math.round(now);
      note("PLATA ROTA");
    }
    life.floor = Math.min(life.floor, Math.round(S().money));
    document.querySelector("#mKeep")?.click();
    S().got.forEach((g, i) => {
      if (g && life.at[i] == null) {
        life.at[i] = Math.round(now);
        note("ESTRELLA " + (i + 1));
      }
    });
    if (groups().some((g) => g.keys.length)) {
      life.sad += now - last;
      for (const g of groups()) for (const k of g.keys) life.lasting[k] = (life.lasting[k] || 0) + (now - last);
    }
    last = now;
    if (document.querySelector("#cGo")?.offsetParent) {
      reading ??= now + between(3, 7) * skill.slow;
      if (now < reading) return;
      document.querySelector("#cGo").click();
      reading = null;
      life.cards = (life.cards || 0) + 1;
      nextAt = Math.max(nextAt, now + 1);
    }
    const ev = S().ev;
    if (ev && ev !== life.seenEv) {
      life.seenEv = ev;
      life.events[ev.k] = (life.events[ev.k] || 0) + 1;
      if (ev.k === "escape") {
        life.escapes++;
        chasing = chance(skill.catches) ? now + between(2, 6) * skill.slow : Infinity;
      }
    }
    if (ev?.k === "escape" && now >= chasing) {
      document.querySelector("#catchB")?.click();
      chasing = now + 0.6;
      if (S().ev !== ev) life.caught++;
    }
    if (now < nextAt || S().failed || (ev?.k === "escape" && chasing !== Infinity)) return;
    const took = decide();
    if (typeof took === "number") {
      life.acts++;
      life.canUndo = true;
      nextAt = now + took * skill.slow + (chance(0.15) ? skill.notice : 0);
      return;
    }
    if (took === "money" || took === "stuck") {
      life.waited += 6;
      life[took] = (life[took] || 0) + 1;
    }
    nextAt = now + 6;
  }, 60);
};

(async () => {
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  for (const n of levels)
    for (let round = 0; round < rounds; round++) {
      const page = await browser.newPage({ viewport: { width: 420, height: 320 } });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
      await page.addInitScript(() => {
        for (const m of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) WebGL2RenderingContext.prototype[m] = () => {};
        const stars = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [i, 3]));
        localStorage["zoorito-v5-prog"] = JSON.stringify({ seen: true, stars });
      });
      try {
        await page.goto(host + "/index.html?dev&calidad=minima", { waitUntil: "commit" });
        await page.waitForFunction(() => window.__zoo && getComputedStyle(document.getElementById("load")).display === "none", null, { timeout: 90000, polling: 200 });
        await page.evaluate((i) => window.__zoo.goLevel(i, true), n - 1);
        await page.waitForTimeout(900);
        for (const id of ["#mNext1", "#mGo"]) {
          await page.evaluate((q) => document.querySelector(q)?.click(), id);
          await page.waitForTimeout(250);
        }
        const key = await page.evaluate(() => window.__zoo.level().key);
        await page.evaluate(person, { spec: builds[key] || {}, skill: SKILL, pace: Number(process.env.PACE || 8) });
        const started = Date.now();
        let state;
        do {
          await page.waitForTimeout(1000);
          state = await page.evaluate(() => ({ gt: window.__zoo.S().gt || 0, got: window.__zoo.S().got, failed: window.__zoo.S().failed || null }));
        } while (!state.got.every(Boolean) && !state.failed && state.gt < maxGame && Date.now() - started < realLimit);
        const end = await page.evaluate(() => {
          const { seenEv, canUndo, ...life } = window.__life;
          const S = window.__zoo.S();
          return {
            ...life,
            peak: S.peak,
            rates: window.__zoo.rates?.(),
            money: Math.round(S.money),
            spent: Math.round(S.spent),
            beauty: document.getElementById("bel").textContent,
            pens: window.__zoo.groups().map((g) => g.k + g.cnt + ":" + g.score + (g.keys.length ? "!" + g.keys : "")),
            goals: window.__zoo.level().goals.map((g, i) => (S.got[i] ? "ok" : g.t.slice(0, 40) + " " + (g.prog ? g.prog(S) : ""))),
          };
        });
        console.log(JSON.stringify({ n, key, round, gt: Math.round(state.gt), got: state.got.filter(Boolean).length, failed: state.failed, real: Math.round((Date.now() - started) / 1000), ...end, errors: [...new Set(errors)] }));
      } catch (e) {
        console.log(JSON.stringify({ n, round, crash: e.message.slice(0, 300), errors }));
      }
      await page.close();
    }
  await browser.close();
})();
