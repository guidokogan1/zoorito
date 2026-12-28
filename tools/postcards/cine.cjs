const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const BASE = process.env.BASE || "http://127.0.0.1:5420/";
const OUT = path.join(__dirname, "out");
const [, , only = "all", takes = "1", scale = "2"] = process.argv;
const SCENES = JSON.parse(fs.readFileSync(path.join(__dirname, "scenes.json"), "utf8"));
const wanted = only === "all" ? SCENES : SCENES.filter((s) => only.split(",").includes(s.id));
fs.mkdirSync(OUT, { recursive: true });

const build = (sc) => {
  const z = window.__zoo;
  const S = z.S();
  const L = z.level();
  document.getElementById("mGo")?.click();
  S.money = 1e8;
  let seed = sc.seed || 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const made = [];
  for (const pen of sc.pens) {
    const spots = [];
    for (let r = 0; r <= L.H - pen.h; r++)
      for (let c = 0; c <= L.W - pen.w; c++) {
        if (made.some((m) => c < m[0] + m[2] + 1 && c + pen.w + 1 > m[0] && r < m[1] + m[3] + 1 && r + pen.h + 1 > m[1])) continue;
        spots.push([Math.hypot(c + pen.w / 2 - L.W / 2, r + pen.h / 2 - L.H / 2), c, r]);
      }
    spots.sort((a, b) => a[0] - b[0]);
    const fixed = pen.at?.map((v, i) => {
      if (typeof v === "string") return Math.floor(L.W / 2) - 2 + (parseInt(v.slice(3), 10) || 0);
      return v < 0 ? (i ? L.H : L.W) + v : v;
    });
    const spot = (fixed ? [[0, ...fixed]] : spots).find(([, c, r]) => z.makeEnc(c, r, pen.w, pen.h));
    if (!spot) continue;
    const [, c0, r0] = spot;
    made.push([c0, r0, pen.w, pen.h]);
    const cells = [];
    for (let r = r0; r < r0 + pen.h; r++) for (let c = c0; c < c0 + pen.w; c++) cells.push([c, r]);
    for (const [c, r] of cells) z.paintAt(c, r, pen.floor || "pasto", true);
    for (const [dc, dr] of pen.pond || []) z.paintAt(c0 + dc, r0 + dr, "agua", true);
    for (const [dc, dr, steps] of pen.hill || []) for (let i = 0; i < steps; i++) z.paintAt(c0 + dc, r0 + dr, "subir", true);
    const objs = pen.objs || ["comida", "agua"];
    const corners = [[c0, r0], [c0 + pen.w - 1, r0], [c0, r0 + pen.h - 1]];
    objs.forEach((o, i) => corners[i] && z.placeObj(...corners[i], o));
    for (const sp of pen.sp)
      for (let i = 0; i < (pen.n || 2); i++) {
        const [c, r] = cells[Math.floor(rnd() * cells.length)];
        z.addAnimal(c, r, sp);
      }
  }
  const blocked = (c, r, gap) => made.some((m) => c >= m[0] - gap && c < m[0] + m[2] + gap && r >= m[1] - gap && r < m[1] + m[3] + gap);
  for (const [t, n] of Object.entries(sc.deco || {}))
    for (let k = 0, put = 0; k < 400 && put < n; k++) {
      const [c, r] = [Math.floor(rnd() * L.W), Math.floor(rnd() * L.H)];
      if (!blocked(c, r, 1) && z.placeDeco(c, r, t)) put++;
    }
  z.refresh();
  return { pens: made.length, animals: S.anims.length, size: [L.W, L.H] };
};

const search = ({ shot, takes: count }) => {
  const z = window.__zoo;
  const isMale = (b) => {
    let male = false;
    b.root.traverse((node) => (male ||= !!node.userData.male));
    return male;
  };
  const heads = [...z.beasts()].filter((b) => (!shot.hero || b.sp === shot.hero) && !b.baby && (!shot.mane || isMale(b)));
  const found = [];
  const rad = Math.PI / 180;
  z.settleSight();
  for (const [index, b] of heads.entries()) {
    const at = b.root.position;
    const [long, tall] = z.bulk(b);
    const front = b.root.rotation.y;
    const poise = b.cur === b.acts.Eating || b.cur === b.acts.Low ? -4 : b.cur === b.acts.Idle ? 1.5 : 0.8;
    const [fx, fz] = [Math.sin(front), Math.cos(front)];
    for (let turn = -70; turn <= 70; turn += 14)
      for (const el of shot.rise || [6, 11, 17]) {
        const angle = front + turn * rad;
        const dist = Math.max(long * 1.05, tall * 1.25) * (shot.far || 2.1) + 0.6;
        const look = [at.x + fx * tall * 0.2, at.y + tall * (shot.lift ?? 0.72), at.z + fz * tall * 0.2];
        const eye = [look[0] + Math.sin(angle) * Math.cos(el * rad) * dist, Math.max(2.1, look[1] + Math.sin(el * rad) * dist), look[2] + Math.cos(angle) * Math.cos(el * rad) * dist];
        const near = [...z.beasts()].some((o) => o !== b && Math.hypot(o.root.position.x - eye[0], o.root.position.z - eye[2]) < 4);
        if (near) continue;
        const goals = [[0.35, 0.92], [0.45, 0.75], [0.3, 0.5], [-0.1, 0.55], [-0.4, 0.6]].map(([f, h]) => [at.x + fx * tall * f, at.y + tall * h, at.z + fz * tall * f]);
        const seen = goals.map((g, i) => {
          const far = Math.hypot(g[0] - eye[0], g[1] - eye[1], g[2] - eye[2]);
          return z.sight(eye, g) > far - tall * 0.75 ? [3, 3, 1.4, 1, 1][i] : 0;
        });
        const span = Math.tan((shot.fov / 2) * rad) * dist;
        const [sx, sz] = [Math.cos(angle), -Math.sin(angle)];
        let clutter = 0;
        for (const [u, v, cost] of [[0, 0, 1.4], [-0.35, 0, 1], [0.35, 0, 1], [0, 0.4, 0.8], [-0.4, 0.45, 0.6], [0.4, 0.45, 0.6], [0, -0.45, 0.8], [-0.35, -0.5, 0.6], [0.35, -0.5, 0.6], [-0.75, 0, 0.45], [0.75, 0, 0.45], [-0.7, -0.6, 0.3], [0.7, -0.6, 0.3]]) {
          const g = [look[0] + sx * u * span, look[1] + v * span, look[2] + sz * u * span];
          if (z.sight(eye, g) < dist * 0.6) clutter += cost * 2;
        }
        const score = seen.reduce((t, v) => t + v, 0) - Math.abs(Math.abs(turn) - 38) / 40 - Math.abs(el - 10) / 30 + poise - clutter;
        found.push({ score, eye, at: look, index, turn, el, focus: Math.hypot(at.x + fx * tall * 0.35 - eye[0], at.y + tall * 0.8 - eye[1], at.z + fz * tall * 0.35 - eye[2]) });
      }
  }
  found.sort((a, b) => b.score - a.score);
  const picks = [];
  for (const f of found) {
    if (picks.length >= count) break;
    if (picks.some((p) => p.index === f.index && Math.abs(p.turn - f.turn) < 50)) continue;
    picks.push(f);
  }
  return picks;
};

(async () => {
  const browser = await chromium.launch();
  for (const sc of wanted) {
    const shot = { fov: 32, blur: 0.75, haze: [24, 190], ...sc.shot };
    const [w, h] = sc.size || [720, 720];
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +scale });
    page.on("pageerror", (e) => console.log("ERR", sc.id, e.message));
    await page.goto(BASE + "index.html?dev&calidad=alta", { waitUntil: "commit" });
    await page.waitForFunction(() => window.__zoo && getComputedStyle(document.getElementById("load")).display === "none", null, { timeout: 90000, polling: 500 });
    await page.evaluate((lv) => window.__zoo.goLevel(lv, true), sc.level);
    await page.waitForTimeout(2500);
    const made = await page.evaluate(build, sc);
    await page.addStyleTag({ content: "body>*:not(canvas):not(#c):not(#stage){visibility:hidden!important}canvas{visibility:visible!important}#fx,.bub,.bubble{display:none!important}" });
    const picks = await page.evaluate(({ shot, takes, search }) => {
      const z = window.__zoo;
      z.play.speed(1);
      z.stroll(25, shot.people ?? 16, () => {});
      for (let i = 0; i < (shot.settle || 420); i++) z.graze(1 / 30);
      document.body.classList.add("photoing");
      z.sky(shot.sky || { dia: 0.62, tarde: 0.38 });
      if (shot.gate) {
        const gate = z.level().H + 8.8;
        const { eye, look } = shot.gate;
        const at = [look[0], look[1], gate + look[2]];
        const from = [eye[0], eye[1], gate + eye[2]];
        z.play.speed(0);
        return [{ eye: from, at, focus: Math.hypot(from[0], from[1] - 3, from[2] - gate), turn: 1, score: 0 }];
      }
      const find = new Function("return " + search)();
      let picks = [];
      for (let round = 0; round < 14; round++) {
        picks = find({ shot, takes });
        if (picks[0]?.score > 9.6) break;
        for (let i = 0; i < 45; i++) z.graze(1 / 30);
      }
      z.play.speed(0);
      return picks;
    }, { shot, takes: +takes, search: search.toString() });
    for (const [k, pick] of [[0, picks[0]], ...picks.entries()]) {
      await page.evaluate(({ pick, shot }) => {
        const z = window.__zoo;
        const dx = pick.eye[0] - pick.at[0];
        const dz = pick.eye[2] - pick.at[2];
        const turn = Math.atan2(dx, dz) + (pick.turn > 0 ? -1 : 1) * (shot.sun ?? 62) * Math.PI / 180;
        const lift = ((shot.high ?? 36) * Math.PI) / 180;
        z.look(pick.at[0], pick.at[2], shot.gate ? 24 : 13);
        z.sunAt(Math.sin(turn) * Math.cos(lift) * 98, Math.sin(lift) * 98, Math.cos(turn) * Math.cos(lift) * 98);
        z.cine({ ...pick, fov: shot.fov, blur: shot.blur, mood: shot.mood || "dia", cover: shot.cover, haze: shot.haze });
      }, { pick, shot });
      await page.waitForTimeout(+(process.env.HOLD || 4000));
      await page.screenshot({ path: path.join(OUT, sc.id + (k ? "-" + k : "") + ".png") });
    }
    console.log(sc.id, JSON.stringify(made), picks.map((p) => p.score.toFixed(1) + "/" + p.turn).join(" "));
    await page.close();
  }
  await browser.close();
})();
