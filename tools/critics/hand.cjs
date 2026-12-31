const { chromium, devices } = require("playwright");
const [, , HOST, out, lvs, T = "75"] = process.argv;
require("fs").mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  for (const n of lvs.split(",").map(Number)) {
    const c = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 1 });
    const p = await c.newPage();
    p.on("pageerror", (e) => console.log("ERR", e.message));
    await p.addInitScript((n) => {
      const stars = {};
      for (let i = 0; i < n; i++) stars[i] = 3;
      localStorage["zoorito-v5-prog"] = JSON.stringify({ seen: true, stars });
      localStorage["zoorito-v5-news"] = JSON.stringify("3113");
    }, n - 1);
    await p.goto(HOST + "/index.html?dev&calidad=minima", { waitUntil: "commit" });
    await p.waitForFunction(() => window.__zoo && getComputedStyle(document.getElementById("load")).display === "none", null, {
      timeout: 60000,
    });
    await p.evaluate((n) => __zoo.goLevel(n, true), n - 1);
    await p.waitForTimeout(1500);
    for (let i = 0; i < 4; i++) {
      await p.evaluate(() =>
        [...document.querySelectorAll(".zu-dialog button")]
          .find((x) => /Siguiente|Jugar|Listo/.test(x.innerText) && x.checkVisibility())
          ?.click(),
      );
      await p.waitForTimeout(350);
    }
    let last = "",
      k = 0;
    const t0 = Date.now();
    while (Date.now() - t0 < T * 1000) {
      const v = await p.evaluate(() => {
        const S = __zoo.S(),
          a = __zoo.guide.aim(),
          q = (s) => {
            const e = document.querySelector(s);
            return e && e.checkVisibility({ visibilityProperty: true, opacityProperty: true })
              ? e.innerText.replace(/\s+/g, " ").trim()
              : "";
          };
        return {
          won: /Nivel \d+ ·|tres estrellas|Superado/i.test(q("#modal")),
          got: S.got.map(Number).join(""),
          step: S.guide?.step,
          from: a?.from,
          to: a?.to,
          coach: q("#coach"),
          toast: document.querySelector(".zk-toast[data-open=true]")?.innerText.replace(/\s+/g, " "),
          bar: q("#sub").slice(0, 90),
          m: Math.round(S.money),
          sp: Math.round(S.spent),
          clk: Math.round(S.t || 0),
        };
      });
      const line = [v.got, v.step, v.coach, "|", v.bar, "|", v.toast || ""].join(" ");
      if (line !== last) {
        last = line;
        console.log(n, k, line, "$" + v.sp, v.from ? v.from.map(Math.round).join() : "-");
        await p.screenshot({ path: `${out}/n${n}-${String(k++).padStart(2, 0)}.png` });
      }
      if (v.won) break;
      await p.evaluate(() =>
        [...document.querySelectorAll(".zu-dialog button")].find((x) => /^\s*Vamos/.test(x.innerText) && x.checkVisibility())?.click(),
      );
      if (v.from) {
        if (v.to) {
          await p.mouse.move(...v.from);
          await p.mouse.down();
          for (let i = 1; i <= 8; i++) {
            await p.mouse.move(v.from[0] + ((v.to[0] - v.from[0]) * i) / 8, v.from[1] + ((v.to[1] - v.from[1]) * i) / 8);
            await p.waitForTimeout(25);
          }
          await p.mouse.up();
        } else await p.touchscreen.tap(...v.from);
      }
      await p.waitForTimeout(900);
    }
    await c.close();
  }
  await b.close();
})();
