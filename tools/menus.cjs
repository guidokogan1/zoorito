const { chromium, devices } = require("playwright");
const assert = require("node:assert/strict");

const PHONE = { ...devices["iPhone 14 Pro"], deviceScaleFactor: 1 };
const DESK = { viewport: { width: 1180, height: 720 } };
const TABS = ["corral", "piso", "cuidado", "animales", "caminos", "servicios", "deco"];

async function open(browser, device, url, level) {
  const context = await browser.newContext(device);
  const page = await context.newPage();
  await page.addInitScript(() => {
    for (const draw of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) WebGL2RenderingContext.prototype[draw] = () => {};
    const stars = Object.fromEntries(Array.from({ length: 65 }, (_, i) => [i, 3]));
    localStorage["zoorito-v5-prog"] = JSON.stringify({ seen: true, stars });
  });
  await page.goto(url + "/index.html?dev&calidad=minima");
  await page.waitForFunction(() => window.__zoo && getComputedStyle(document.getElementById("load")).display === "none", null, { timeout: 60000 });
  await page.evaluate((to) => __zoo.goLevel(to, true), level);
  await page.waitForTimeout(700);
  for (const id of ["mNext1", "mGo"]) {
    await page.evaluate((button) => document.getElementById(button)?.click(), id);
    await page.waitForTimeout(250);
  }
  return { context, page };
}

const strip = (page) =>
  page.evaluate(() => {
    const row = document.querySelector(".zk-cat.open .zk-cat-strip");
    if (!row) return null;
    const { x, y, width, height } = row.getBoundingClientRect();
    return { x, y, width, height, left: row.scrollLeft, room: row.scrollWidth - row.clientWidth };
  });

async function swipe(page, context, phone) {
  const row = await strip(page);
  const y = row.y + row.height / 2;
  if (!phone) {
    await page.mouse.move(row.x + row.width / 2, y);
    await page.mouse.wheel(0, 260);
  } else {
    const cdp = await context.newCDPSession(page);
    const send = (type, x) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x ? [{ x, y }] : [] });
    await send("touchStart", row.x + row.width - 40);
    for (let step = 1; step <= 8; step++) await send("touchMove", row.x + row.width - 40 - step * 30);
    await send("touchEnd");
  }
  await page.waitForTimeout(1300);
  return (await strip(page)).left;
}

const watch = (page) =>
  page.evaluate(() => {
    window.__churn = {};
    window.__watcher?.disconnect();
    window.__watcher = new MutationObserver((records) => {
      const names = new Set(records.filter((record) => record.addedNodes.length && record.target.nodeType === 1 && [...record.addedNodes].some((node) => node.nodeType === 1)).map(({ target }) => target.id || target.className || target.tagName));
      for (const name of names) window.__churn[name] = (window.__churn[name] || 0) + 1;
    });
    window.__watcher.observe(document.body, { childList: true, subtree: true });
  });

async function main() {
  const url = process.argv[2] || "http://127.0.0.1:3000";
  const levels = (process.argv[3] || "20,44,free").split(",").map((level) => (level === "free" ? level : Number(level)));
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  const faults = [];
  let checked = 0;
  for (const phone of process.argv[4] === "desk" ? [false] : process.argv[4] === "phone" ? [true] : [true, false])
    for (const level of levels) {
      const { context, page } = await open(browser, phone ? PHONE : DESK, url, level);
      page.on("pageerror", (error) => faults.push(error.message));
      for (const tab of TABS) {
        const where = [phone ? "teléfono" : "compu", level, tab].join(" ");
        await page.evaluate((to) => {
          document.querySelector(".zk-cat.open #catX")?.click();
          document.querySelector(`[data-t=${to}]`)?.click();
        }, tab);
        await page.waitForTimeout(400);
        const first = await strip(page);
        if (!first) continue;
        checked++;
        const armed = await page.evaluate(() => {
          const card = [...document.querySelectorAll(".zk-cat-strip .zk-card[data-k]:not([data-state=locked])")][0];
          card?.click();
          return !!card;
        });
        await page.waitForTimeout(400);
        const row = await strip(page);
        if (!row) continue;
        await watch(page);
        const left = row.room > 40 ? await swipe(page, context, phone) : 0;
        if (row.room > 40 && left < 20) faults.push(where + ": la fila no se desliza (" + left + " de " + row.room + ")");
        await page.waitForTimeout(2200);
        const later = await strip(page);
        if (later && Math.abs(later.left - left) > 60) faults.push(where + ": la fila volvió sola de " + left + " a " + later.left);
        const churn = await page.evaluate(() => window.__churn);
        for (const [name, times] of Object.entries(churn)) if (times > 3 && name !== "fx") faults.push(where + ": «" + name + "» se redibujó " + times + " veces" + (armed ? "" : " sin elegir nada"));
      }
      await context.close();
    }
  await browser.close();
  console.log("menús revisados: " + checked);
  assert.deepEqual([...new Set(faults)], []);
  console.log("OK — los menús se deslizan, se quedan quietos y no se redibujan solos");
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
