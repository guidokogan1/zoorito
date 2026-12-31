const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const args = process.argv.slice(2);
const flag = (name) => args.find((a) => a.startsWith("--" + name + "="))?.split("=")[1];
const base = args.find((a) => !a.startsWith("--")) || "http://127.0.0.1:3000/";
const shots = flag("shots");
const only = flag("screen")?.split(",");
const SIZES = {
  390: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  768: { viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true },
  1440: { viewport: { width: 1440, height: 900 } },
};
const sizes = (flag("sizes")?.split(",") ?? Object.keys(SIZES)).map(Number);
const accepted = JSON.parse(fs.readFileSync(path.join(__dirname, "qa-accept.json"), "utf8"));

function audit() {
  const vw = innerWidth;
  const vh = innerHeight;
  const issues = [];
  const report = (kind, el, detail = "") => issues.push({ kind, who: name(el), detail });
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0) return false;
    }
    return true;
  };
  const name = (el) => {
    const id = el.id ? "#" + el.id : "";
    const cls = typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "";
    const text = (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 32);
    return el.tagName.toLowerCase() + id + cls + (text ? ' "' + text + '"' : "");
  };
  const scroller = (el) => {
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (/(auto|scroll)/.test(cs.overflowX + cs.overflowY) && (n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 1)) return n;
    }
    return null;
  };
  const visibleRect = (el) => {
    const r = el.getBoundingClientRect();
    let box = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.overflowX === "visible" && cs.overflowY === "visible") continue;
      const c = n.getBoundingClientRect();
      box = { left: Math.max(box.left, c.left), right: Math.min(box.right, c.right), top: Math.max(box.top, c.top), bottom: Math.min(box.bottom, c.bottom) };
    }
    return { ...box, width: Math.max(0, box.right - box.left), height: Math.max(0, box.bottom - box.top) };
  };
  const controls = [...document.querySelectorAll("button, [role=button], [role=tab], [role=switch], a[href], input, select")].filter(shown);
  const onTop = (el) => {
    const r = visibleRect(el);
    if (r.width < 1 || r.height < 1) return false;
    const x = Math.min(vw - 1, Math.max(0, r.left + r.width / 2));
    const y = Math.min(vh - 1, Math.max(0, r.top + r.height / 2));
    const hit = document.elementFromPoint(x, y);
    return hit && (hit === el || el.contains(hit) || hit.contains(el));
  };
  const reachable = controls.filter(onTop);
  const hitBox = (el) => {
    const r = el.getBoundingClientRect();
    const pad = getComputedStyle(el, "::before");
    if (pad.content === "none" || pad.position !== "absolute") return [r.width, r.height];
    const grow = (side) => Math.max(0, -parseFloat(pad[side]) || 0);
    return [r.width + grow("left") + grow("right"), r.height + grow("top") + grow("bottom")];
  };
  const minTarget = matchMedia("(pointer: coarse)").matches ? 44 : 32;
  for (const el of reachable) {
    const r = el.getBoundingClientRect();
    const [hitW, hitH] = hitBox(el);
    if (Math.min(hitW, hitH) < minTarget - 0.5) report("botón chico", el, Math.round(hitW) + "×" + Math.round(hitH));
    const outside = r.right > vw + 1 || r.left < -1 || r.bottom > vh + 1 || r.top < -1;
    if (outside && !scroller(el)) report("fuera de pantalla", el);
  }
  for (let i = 0; i < reachable.length; i++) {
    for (let j = i + 1; j < reachable.length; j++) {
      const a = reachable[i];
      const b = reachable[j];
      if (a.contains(b) || b.contains(a)) continue;
      const p = visibleRect(a);
      const q = visibleRect(b);
      const w = Math.min(p.right, q.right) - Math.max(p.left, q.left);
      const h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
      if (w <= 2 || h <= 2) continue;
      if ((w * h) / Math.min(p.width * p.height, q.width * q.height) > 0.15) report("se pisan", a, name(b));
    }
  }
  const textEls = [...document.querySelectorAll("body *")].filter(
    (el) => !el.closest("svg, canvas, #c, .thought") && [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && shown(el) && getComputedStyle(el).clipPath === "none",
  );
  const ONE_LINE = ".zu-1line, .zu-button, .zk-tab, .zk-chip, .zk-panel-tab, .zu-dialog-head h2, .zk-pill-value";
  for (const el of textEls) {
    const cs = getComputedStyle(el);
    const cut =
      (/hidden|clip/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) ||
      (/hidden|clip/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 2);
    if (cut) report("texto cortado", el, cs.textOverflow === "ellipsis" ? "con puntos suspensivos" : "");
    const words = el.textContent.trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2 && !el.closest(".thought, .zu-1line")) {
      const rows = new Set();
      for (const node of el.childNodes) {
        if (node.nodeType !== 3 || !node.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const q of range.getClientRects()) if (q.width > 1) rows.add(Math.round(q.top / 4));
      }
      if (rows.size >= 3 && rows.size >= words.length) report("texto apretado", el, "una palabra por línea");
    }
    if (el.closest(ONE_LINE)) {
      const lines = new Set();
      for (const node of el.childNodes) {
        if (node.nodeType !== 3 || !node.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const q of range.getClientRects()) if (q.width > 1) lines.add(Math.round(q.top / 4));
      }
      if (lines.size > 1) report("texto partido", el, lines.size + " líneas");
    }
  }
  const rgba = (value) => {
    const m = value.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return [r, g, b, a];
  };
  const colorsIn = (image) => [...image.matchAll(/rgba?\([^)]+\)/g)].map((m) => rgba(m[0]));
  const over = (top, under) => {
    const a = top[3];
    return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat(1);
  };
  const lum = ([r, g, b]) => {
    const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (x, y) => {
    const [hi, lo] = [lum(x), lum(y)].sort((m, n) => n - m);
    return (hi + 0.05) / (lo + 0.05);
  };
  const backdrops = (el) => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      const image = cs.backgroundImage.includes("gradient") ? colorsIn(cs.backgroundImage) : [];
      const color = rgba(cs.backgroundColor);
      if (image.length) return { layers, base: image };
      if (color && color[3] > 0) {
        if (color[3] >= 0.99) return { layers, base: [color] };
        layers.push(color);
      }
      if (cs.backgroundImage.includes("url(")) return null;
    }
    return null;
  };
  for (const el of textEls) {
    const cs = getComputedStyle(el);
    const fg = rgba(cs.color);
    const ground = backdrops(el);
    if (!fg || !ground) continue;
    const size = parseFloat(cs.fontSize);
    const large = size >= 24 || (size >= 18.6 && Number(cs.fontWeight) >= 700);
    const need = large ? 3 : 4.5;
    const halo = parseFloat(cs.webkitTextStrokeWidth) >= 1 ? rgba(cs.webkitTextStrokeColor) : null;
    const worst = Math.min(
      ...ground.base.map((b) => {
        const back = ground.layers.reduceRight((acc, layer) => over(layer, acc), b.length === 4 && b[3] < 1 ? over(b, [255, 255, 255, 1]) : b);
        const ink = fg[3] < 1 ? over(fg, back) : fg;
        return Math.max(ratio(ink, back), halo ? ratio(ink, halo) : 0);
      }),
    );
    if (worst < need) report("contraste", el, worst.toFixed(2) + " de " + need);
  }
  const PANELS = ".zu-dialog, .zk-pen.open, .zk-cat.open, .zu-event, .photo .pbar";
  const inkOf = (el) => {
    const boxes = [];
    for (const node of el.querySelectorAll("*")) {
      if (!shown(node) || node.closest(".zk-close, .zu-hand, .zk-hand, .zk-pointer, [data-guide-hand]") || node.closest("svg") !== null && node.tagName !== "svg") continue;
      if (/^(svg|IMG|CANVAS)$/i.test(node.tagName)) boxes.push({ el: node, art: true, r: node.getBoundingClientRect() });
      for (const child of node.childNodes) {
        if (child.nodeType !== 3 || !child.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(child);
        for (const r of range.getClientRects()) if (r.width > 1) boxes.push({ el: node, r });
      }
    }
    return boxes;
  };
  const frameOf = (el, panel) => {
    let frame = null;
    for (let n = el; n && n !== panel; n = n.parentElement) {
      const cs = getComputedStyle(n);
      const whole = n.matches("button, progress, input, canvas");
      const painted = whole || parseFloat(cs.borderLeftWidth) > 0 && cs.borderLeftStyle !== "none";
      if (painted || (rgba(cs.backgroundColor)?.[3] > 0 && n.getBoundingClientRect().width < panel.getBoundingClientRect().width - 4) || cs.backgroundImage !== "none") frame = n;
    }
    return frame;
  };
  const rowsOf = (panel) => {
    const seen = new Set();
    const boxes = inkOf(panel).filter(({ r }) => r.bottom > 0 && r.top < vh).map(({ el, r }) => {
      const frame = frameOf(el, panel);
      return { el: frame || el, r: frame ? frame.getBoundingClientRect() : r, framed: !!frame };
    }).filter(({ el, framed }) => !framed || (!seen.has(el) && seen.add(el)));
    const rows = [];
    for (const box of boxes.sort((a, b) => a.r.top - b.r.top)) {
      const middle = (box.r.top + box.r.bottom) / 2;
      const row = rows.find(({ top, bottom }) => (middle > top && middle < bottom) || ((top + bottom) / 2 > box.r.top && (top + bottom) / 2 < box.r.bottom));
      if (!row) rows.push({ top: box.r.top, bottom: box.r.bottom, left: box.r.left, right: box.r.right, first: box.el, firstBox: box.r });
      else {
        if (box.r.left < row.left) Object.assign(row, { left: box.r.left, first: box.el, firstBox: box.r });
        row.right = Math.max(row.right, box.r.right);
        row.top = Math.min(row.top, box.r.top);
        row.bottom = Math.max(row.bottom, box.r.bottom);
      }
    }
    return rows;
  };
  for (const panel of [...document.querySelectorAll(PANELS)].filter(shown)) {
    const area = panel.getBoundingClientRect();
    const rows = rowsOf(panel);
    const centered = ({ left, right }) => Math.abs((left + right) / 2 - (area.left + area.right) / 2) < 6;
    const sameColumn = (row) => rows.some((other) => other !== row && Math.abs((other.firstBox.left + other.firstBox.right) / 2 - (row.firstBox.left + row.firstBox.right) / 2) < 4);
    const reach = Math.max(...rows.map(({ right }) => right));
    const edges = [];
    for (const row of rows.filter((one) => !centered(one) && !sameColumn(one) && Math.abs(one.right - reach) > 4 && one.left - area.left < area.width / 3)) {
      const edge = edges.find(({ at }) => Math.abs(at - row.left) <= 4);
      if (edge) edge.rows.push(row);
      else edges.push({ at: row.left, rows: [row] });
    }
    if (edges.length > 1) {
      const main = edges.reduce((a, b) => (b.rows.length > a.rows.length ? b : a));
      for (const edge of edges) if (edge !== main) report("borde corrido", edge.rows[0].first, Math.round(edge.at - main.at) + " px del resto");
    }
    const gaps = rows.slice(1).map((row, i) => ({ row, gap: row.top - rows[i].bottom, limit: row.first.closest(".zu-dialog-actions") || rows[i].first.closest("header, .zu-dialog-head") ? 48 : 32 }));
    const usual = gaps.map(({ gap }) => gap).sort((a, b) => a - b)[Math.floor(gaps.length / 2)] || 0;
    for (const { row, gap, limit } of gaps) if (gap > limit && gap > usual * 2.2) report("hueco", row.first, Math.round(gap) + " px");
    for (const group of [panel, ...panel.querySelectorAll("*")]) {
      const kids = [...group.querySelectorAll("button")].filter(shown);
      if (kids.length < 3 || inkOf(group).some(({ el }) => !el.closest("button"))) continue;
      const lines = [];
      for (const kid of kids) {
        const { top } = kid.getBoundingClientRect();
        const line = lines.find((one) => Math.abs(one.top - top) < 6);
        if (line) line.n++;
        else lines.push({ top, n: 1 });
      }
      if (lines.length > 1 && lines[0].n > 1 && lines.at(-1).n === 1) report("fila coja", group, lines.map(({ n }) => n).join(" + "));
    }
    for (const button of controls.filter((one) => panel.contains(one) && getComputedStyle(one).flexDirection === "row")) {
      const parts = inkOf(button).map(({ r }) => (r.top + r.bottom) / 2);
      const spread = Math.max(...parts) - Math.min(...parts);
      if (parts.length === 2 && spread > 3) report("ícono y texto desnivelados", button, spread.toFixed(1) + " px");
    }
  }
  return issues;
}

const keyOf = (issue) => issue.kind + " · " + issue.who + (issue.detail ? " · " + issue.detail : "");
const allowed = (state, issue) =>
  accepted.find(
    (rule) =>
      rule.kind === issue.kind &&
      new RegExp(rule.who).test(issue.who) &&
      (!rule.screens || rule.screens.includes(state.split("@")[0])) &&
      (!rule.sizes || rule.sizes.includes(Number(state.split("@")[1]))),
  );

async function run() {
  const { screens } = await import("../look-test/ui/screens.js");
  for (const id of only ?? []) assert.ok(Object.hasOwn(screens, id), "Pantalla desconocida " + id);
  const url = new URL("?demo&pantallas&calidad=" + (flag("calidad") || "minima") + "#parque", base);
  assert.ok(["127.0.0.1", "localhost"].includes(url.hostname));
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ["--enable-unsafe-swiftshader"] });
  const found = {};
  const errors = [];
  try {
    for (const width of sizes) {
      const page = await browser.newPage(SIZES[width]);
      page.setDefaultTimeout(90000);
      page.on("pageerror", (e) => errors.push(width + " " + e.message));
      if (!flag("scene"))
        await page.addInitScript(() => {
          for (const draw of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) WebGL2RenderingContext.prototype[draw] = () => {};
        });
      const start = Date.UTC(2026, 0, 1);
      await page.clock.install({ time: start });
      await page.goto(url.href);
      await page.waitForSelector('[data-screen="parque"]');
      await page.clock.pauseAt(start + 3600000);
      await page.addStyleTag({ content: "*{transition:none!important;animation-duration:0s!important;animation-delay:0s!important}" });
      for (const [id, [, , selector]] of Object.entries(screens)) {
        if (only && !only.includes(id)) continue;
        await page.evaluate((key) => (location.hash = key), id);
        await page.clock.runFor(18);
        await page.waitForSelector('[data-screen="' + id + '"]');
        await page.locator(selector).first().waitFor({ state: "visible", timeout: 20000 });
        await page.clock.runFor(700);
        const state = id + "@" + width;
        found[state] = await page.evaluate(audit);
        if (shots) await page.screenshot({ path: path.join(shots, state + ".png") });
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
  const fresh = [];
  const used = new Set();
  const totals = {};
  for (const [state, issues] of Object.entries(found)) {
    for (const issue of issues) {
      totals[issue.kind] = (totals[issue.kind] || 0) + 1;
      const rule = allowed(state, issue);
      if (rule) used.add(rule);
      else fresh.push(state + " · " + keyOf(issue));
    }
  }
  if (shots) fs.writeFileSync(path.join(shots, "report.json"), JSON.stringify(found, null, 1));
  console.log("pantallas", Object.keys(found).length, "· hallazgos", JSON.stringify(totals));
  const stale = accepted.filter((rule) => !used.has(rule) && !only && sizes.length === 3);
  for (const rule of stale) console.log("excepción que ya no hace falta:", rule.kind, rule.who);
  for (const line of [...new Set(fresh)]) console.log("ROTURA", line);
  assert.deepEqual(errors, []);
  assert.equal(fresh.length, 0, fresh.length + " roturas nuevas");
  assert.equal(stale.length, 0, "hay excepciones que ya no hacen falta: borralas de tools/qa-accept.json");
  console.log("OK — " + Object.keys(found).length + " pantallas sin roturas nuevas");
}
run().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
