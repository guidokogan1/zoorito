const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const base = process.argv[2] || "http://127.0.0.1:5420/";
const out = path.resolve(process.argv[3] || "ui-baseline");
const only = process.argv[4] ? process.argv[4].split(",") : null;

const VIEWPORTS = [
  ["d", { viewport: { width: 1440, height: 900 } }],
  ["t", { viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true }],
  ["m", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
];
const CAT_TABS = ["corral", "piso", "cuidado", "animales", "caminos", "servicios", "deco"];
const DIALOGS = ["goals", "menu", "money", "beauty", "visitors", "animals", "staff", "inbox", "settings", "zoos", "confirm", "fail", "win"];
const HUB_TABS = ["zoo", "guide", "shop"];
const ICON_ONLY_OK = /pausa|pause|velocidad|speed|cerrar|close|ajustes|settings|volver|back|deshacer|undo|más|more|\d×/i;

function seed() {
  if (localStorage.getItem("zoorito-v5-levels-v")) return;
  const pass = {};
  const stars = {};
  for (let i = 0; i < 30; i++) {
    pass[i] = 1;
    stars[i] = 3;
  }
  localStorage.setItem("zoorito-v5-prog", JSON.stringify({ stars, pass, seen: true }));
  localStorage.setItem("zoorito-v5-levels-v", "17");
}

function audit(iconOnlyOk) {
  const okIcon = new RegExp(iconOnlyOk, "i");
  const vw = innerWidth;
  const vh = innerHeight;
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.opacity !== "0" && el.closest("[hidden]") === null;
  };
  const label = (el) => (el.id ? "#" + el.id : el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "")) + (el.textContent.trim() ? ' "' + el.textContent.trim().slice(0, 28) + '"' : "");
  const inCanvasLayer = (el) => el.closest("canvas");
  const controls = [...document.querySelectorAll("button, [role=button], a[href], input, select")].filter((el) => shown(el) && !inCanvasLayer(el));
  const top = (el) => {
    const r = el.getBoundingClientRect();
    const x = Math.min(vw - 1, Math.max(0, r.left + r.width / 2));
    const y = Math.min(vh - 1, Math.max(0, r.top + r.height / 2));
    const hit = document.elementFromPoint(x, y);
    return hit && (hit === el || el.contains(hit) || hit.contains(el));
  };
  const reachable = controls.filter(top);
  const scrolls = (el) => {
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (/(auto|scroll)/.test(cs.overflow + cs.overflowX + cs.overflowY) && (n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1)) return true;
    }
    return false;
  };
  const issues = { smallTargets: [], offscreen: [], clipped: [], wrapped: [], overlaps: [], nativeTitle: [], iconOnly: [] };
  for (const el of reachable) {
    const r = el.getBoundingClientRect();
    if (Math.min(r.width, r.height) < 44) issues.smallTargets.push(label(el) + ` ${Math.round(r.width)}x${Math.round(r.height)}`);
    if ((r.right > vw + 1 || r.left < -1 || r.bottom > vh + 1 || r.top < -1) && !scrolls(el)) issues.offscreen.push(label(el));
    if (el.hasAttribute("title")) issues.nativeTitle.push(label(el) + " title=" + el.getAttribute("title").slice(0, 30));
    const visibleText = [...el.querySelectorAll("*"), el].some((n) => [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && shown(n));
    const name = el.getAttribute("aria-label") || el.textContent.trim();
    if (!visibleText && !okIcon.test(name)) issues.iconOnly.push(label(el) + " aria=" + (el.getAttribute("aria-label") || "-"));
  }
  const textEls = [...document.querySelectorAll("body *")].filter((el) => shown(el) && !inCanvasLayer(el) && [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim().length > 1));
  const sizes = new Map();
  const families = new Map();
  for (const el of textEls) {
    const cs = getComputedStyle(el);
    sizes.set(cs.fontSize, (sizes.get(cs.fontSize) || 0) + 1);
    const fam = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    families.set(fam, (families.get(fam) || 0) + 1);
    if (el.scrollWidth > el.clientWidth + 1 && /hidden|clip/.test(cs.overflow + cs.overflowX) && cs.textOverflow !== "ellipsis") issues.clipped.push(label(el));
    const short = el.textContent.trim().length <= 28;
    if (short && el.closest("button, .zk-panel, .chip, .nm, .tot, h2, h3")) {
      for (const node of el.childNodes) {
        if (node.nodeType !== 3 || !node.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const lines = new Set([...range.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.bottom)));
        if (lines.size > 1) issues.wrapped.push(label(el) + ` "${node.textContent.trim().slice(0, 24)}" ${lines.size} líneas`);
      }
    }
  }
  for (let i = 0; i < reachable.length; i++) {
    for (let j = i + 1; j < reachable.length; j++) {
      const a = reachable[i];
      const b = reachable[j];
      if (a.contains(b) || b.contains(a)) continue;
      const p = a.getBoundingClientRect();
      const q = b.getBoundingClientRect();
      const w = Math.min(p.right, q.right) - Math.max(p.left, q.left);
      const h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
      if (w <= 2 || h <= 2) continue;
      const smaller = Math.min(p.width * p.height, q.width * q.height);
      if ((w * h) / smaller > 0.15) issues.overlaps.push(label(a) + " ⟂ " + label(b));
    }
  }
  return {
    issues,
    fontSizes: [...sizes.entries()].sort((x, y) => parseFloat(x[0]) - parseFloat(y[0])),
    fontFamilies: [...families.entries()],
    controls: reachable.length,
  };
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  const report = {};
  const errors = [];

  for (const [vpName, vp] of VIEWPORTS) {
    const ctx = await browser.newContext({ ...vp, deviceScaleFactor: 1 });
    await ctx.addInitScript(seed);
    const page = await ctx.newPage();
    page.setDefaultTimeout(5000);
    page.on("pageerror", (e) => errors.push(vpName + " " + e.message));

    const shoot = async (state) => {
      if (only && !only.some((o) => state.startsWith(o))) return;
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(out, `${state}-${vpName}.png`) });
      report[`${state}-${vpName}`] = await page.evaluate(audit, ICON_ONLY_OK.source);
    };
    const closeModal = async () => {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(250);
      if (await page.locator("#modal:visible").count()) await page.locator("#modal .x:visible, #modal .dx:visible").first().click().catch(() => {});
      await page.waitForTimeout(250);
    };
    const startLevel = async (index) => {
      await page.goto(base + "?dev");
      await page.waitForTimeout(3000);
      await page.evaluate((lv) => {
        const node = document.querySelector('[data-lv="' + lv + '"]');
        node.scrollIntoView();
        node.click();
      }, index);
      await page.waitForTimeout(1200);
    };

    await page.goto(base + "?dev");
    await page.waitForTimeout(3000);
    await shoot("map");
    for (const tab of HUB_TABS) {
      await page.click(`[data-tab="${tab}"]`).catch((e) => errors.push(vpName + " tab " + tab + " " + e.message));
      await shoot("hub-" + tab);
      await closeModal();
    }

    await startLevel(0);
    await shoot("intro-1");
    await page.click("#mNext1").catch(() => {});
    await shoot("intro-2");
    await page.click("#mGo").catch(() => {});
    await page.waitForTimeout(4000);
    await shoot("play");
    const hasPen = await page.evaluate(() => window.__zoo.S().encs.length > 0);
    if (hasPen) {
      await page.evaluate(() => window.__zoo.openSheet(0));
      await shoot("pen-sheet");
      await page.keyboard.press("Escape");
      await page.click("#cx").catch(() => {});
    }

    await startLevel(9);
    await shoot("intro-boss-1");
    await page.click("#mNext1").catch(() => {});
    await shoot("intro-boss-2");
    await page.click("#mGo").catch(() => {});
    await page.waitForTimeout(4000);
    await shoot("play-boss");

    for (const tab of CAT_TABS) {
      const ok = await page.evaluate((name) => {
        const nav = document.querySelector('[data-mn="build"]');
        if (nav && nav.offsetParent && !document.querySelector(".zk-tool[data-t]")?.offsetParent) nav.click();
        const tool = document.querySelector('.zk-tool[data-t="' + name + '"]');
        if (!tool) return false;
        tool.click();
        return true;
      }, tab);
      if (!ok) {
        errors.push(vpName + " cat " + tab + " not in this level");
        continue;
      }
      await shoot("cat-" + tab);
      await page.click("#catX").catch(() => page.keyboard.press("Escape"));
      await page.waitForTimeout(300);
    }

    for (const dialog of DIALOGS) {
      await page.evaluate((name) => {
        const S = window.__zoo.S();
        if (name === "win") S.got = S.got.map((_, i) => i < 2);
        window.__zoo.dialogs[name]();
      }, dialog).catch((e) => errors.push(vpName + " dialog " + dialog + " " + e.message));
      await page.waitForTimeout(dialog === "win" ? 2200 : 400);
      await shoot("dlg-" + dialog);
      await closeModal();
    }
    await ctx.close();
  }
  await browser.close();

  fs.writeFileSync(path.join(out, "report.json"), JSON.stringify({ errors, report }, null, 1));
  const totals = {};
  const allSizes = new Set();
  const allFamilies = new Set();
  for (const [state, r] of Object.entries(report)) {
    for (const [kind, list] of Object.entries(r.issues)) totals[kind] = (totals[kind] || 0) + list.length;
    r.fontSizes.forEach(([s]) => allSizes.add(s));
    r.fontFamilies.forEach(([f]) => allFamilies.add(f));
  }
  console.log("states", Object.keys(report).length, "errors", errors.length);
  console.log("totals", JSON.stringify(totals));
  console.log("fontSizes", allSizes.size, [...allSizes].sort((a, b) => parseFloat(a) - parseFloat(b)).join(" "));
  console.log("fontFamilies", [...allFamilies].join(" | "));
  if (errors.length) console.log("errors", JSON.stringify(errors.slice(0, 10)));
})();
