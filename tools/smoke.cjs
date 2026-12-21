// Uses an isolated Chromium context. No changes to the developer's saves.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
async function main() {
  const url = new URL(process.argv[2] || "http://127.0.0.1:3000/");
  assert.ok(["localhost", "127.0.0.1"].includes(url.hostname), "Use a local server");
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 375, height: 740 },
      hasTouch: true,
      isMobile: true,
    });
    const issues = [];
    page.setDefaultTimeout(90000);
    page.on("pageerror", (e) => {
      console.error(e);
      issues.push(e.message);
    });
    page.on("response", (r) => {
      if (r.status() >= 400) issues.push(r.url());
    });
    page.on("console", (m) => {
      if (m.type() === "error") issues.push(m.text());
    });
    async function go(rel) {
      const target = new URL(rel, url);
      for (const [key, value] of url.searchParams) target.searchParams.append(key, value);
      await page.goto(target.href);
      assert.deepEqual(issues, []);
    }
    const click = (selector) => page.evaluate((sel) => document.querySelector(sel).click(), selector);
    await go("gen.html#vaca");
    await page.waitForSelector("[data-id=vaca][aria-pressed=true]");
    const ids = await page.locator("#strip button").evaluateAll((items) => items.map((i) => i.dataset.id));
    assert.equal(new Set(ids).size, 22);
    assert.ok(
      await page.evaluate(
        () => document.querySelector("#actions").getBoundingClientRect().width <= innerWidth,
      ),
    );
    await click("#baby");
    await click("#walk");
    for (const id of ids) {
      await click("[data-id=" + id + "]");
      await page.waitForFunction(
        (id) => document.querySelector("[data-id=" + id + "]").getAttribute("aria-pressed") === "true",
        id,
      );
      await click("#eat");
      await page.locator("#openCard").tap();
      const card = page.locator("#speciesDialog");
      assert.equal(await card.locator("#cardHeading").textContent(), await page.locator("#animal").textContent());
      assert.ok(await card.locator(".sp-map").isVisible());
      assert.match(await card.innerText(), /Excepcional/);
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Escape");
      assert.ok(!(await card.isVisible()));
      assert.equal(await page.locator("#eat").getAttribute("aria-pressed"), "true");
      assert.equal(await page.locator("#strip [aria-pressed=true]").getAttribute("data-id"), id);
      await page.locator("#ideal").tap();
      assert.equal(await page.locator("#ideal").getAttribute("aria-pressed"), "true");
      assert.equal(await page.locator("#eat").getAttribute("aria-pressed"), "false");
      const activity = await page.locator("#activityCaption").innerText();
      assert.ok(activity.length > 10);
      await page.evaluate(
        () =>
          new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))),
      );
      await click("#walk");
      assert.ok(await page.locator("#activityCaption").isHidden());
      assert.deepEqual(issues, []);
    }
    await click("#ideal");
    for (const [species, expected] of [["caballo", "Galopa"], ["hipopotamo", "laguna"]]) {
      await click("[data-id=" + species + "]");
      await page.waitForFunction(text => document.querySelector("#activityCaption").textContent.includes(text), expected);
      assert.equal(await page.locator("#ideal").getAttribute("aria-pressed"), "true");
      assert.equal(await page.locator("#baby").getAttribute("aria-pressed"), "true");
    }
    await click("#ideal");
    assert.ok(await page.locator("#activityCaption").isHidden());
    await click("#seed");
    await click("#in");
    await click("#reset");
    assert.ok(
      await page.evaluate(() =>
        [...document.querySelectorAll("#strip img")].every((i) => i.naturalWidth > 0),
      ),
    );
    console.log("OK — laboratorio, 22 especies, crías, caminar y comer");
    await go("corrales.html");
    await page.waitForSelector("[data-id=oveja]");
    await click("#baby");
    await click("[data-id=oveja]");
    assert.equal(await page.locator(".chip.on").getAttribute("data-id"), "oveja");
    console.log("OK — corrales");
    await page.setViewportSize({ width: 810, height: 590 });
    await go("./");
    await page.waitForSelector("#mNext1");
    await click("#mNext1");
    await click("#mGo");
    const saves = () => page.evaluate(() => ({ ...localStorage }));
    await go("?demo");
    await page.waitForSelector(".tag.ok");
    const before = await saves();
    assert.equal(JSON.parse(before["zoorito-v5-s-0"]).lv, 0);
    console.log("OK — primer nivel guardado al salir");
    assert.equal(await page.locator(".tag .score").count(), 0);
    const groupTags = await page.locator(".tag").count();
    assert.ok(groupTags >= 3 && groupTags < 12);
    assert.ok((await page.locator(".tag.bad").count()) > 0 && (await page.locator(".tag.ok").count()) > 0);
    await page.locator("#masB").evaluate((el) => el.click());
    await page.locator('[data-mrow="bellB"]').click();
    await page.waitForSelector(".zu-dialog h2");
    assert.equal(await page.locator(".zu-dialog h2").innerText(), "Avisos");
    assert.ok((await page.locator(".zu-dialog [data-go]").count()) > 0);
    await page.locator(".zu-dialog .dx").click();
    // Compare the actual 3D frames. Checking just the clock misses walking visitors.
    await page.setViewportSize({ width: 375, height: 740 });
    const speed = (value) => page.locator(`#speedSeg [data-sp="${value}"]`);
    const shown = async () => {
      const visible = [];
      for (const n of [0, 1, 3]) if (await speed(n).isVisible()) visible.push(n);
      return visible;
    };
    assert.deepEqual(await shown(), [1]);
    await speed(1).tap();
    assert.deepEqual(await shown(), [3]);
    await speed(3).tap();
    assert.deepEqual(await shown(), [0]);
    assert.equal(await speed(0).getAttribute("aria-pressed"), "true");
    const frozen = await page.evaluate(async () => {
      const canvas = document.querySelector("#c canvas");
      const frame = () =>
        new Promise((resolve) => requestAnimationFrame(() => resolve(canvas.toDataURL())));
      const stats = () =>
        ["clk", "money", "hap"].map((id) => document.getElementById(id).textContent).join("|");
      const first = await frame();
      const before = stats();
      await frame();
      return first === (await frame()) && stats() === before;
    });
    assert.ok(frozen, "La escena o los contadores avanzaron en pausa");
    const money = await page.locator("#money").textContent();
    await speed(0).tap();
    assert.deepEqual(await shown(), [1]);
    await page.waitForFunction((prev) => document.getElementById("money").textContent !== prev, money);
    await page.setViewportSize({ width: 810, height: 590 });
    console.log("OK — un solo botón de velocidad en pantalla chica: 1×, 3×, pausa");
    for (const tab of ["animales", "deco"]) {
      await click("[data-t=" + tab + "]");
      await page.waitForSelector(".zk-card .sprite");
      await page.evaluate(() =>
        Promise.all([...document.querySelectorAll(".sprite")].map((i) => i.decode())),
      );
    }
    assert.deepEqual(await saves(), before);
    assert.deepEqual(issues, []);
    console.log("OK — demo con un indicador por grupo, catálogo y partida intacta");
    await click("[data-t=terreno]");
    await page.waitForSelector(".zu-lot-sign", { state: "attached" });
    assert.ok((await page.locator(".zu-lot-sign").count()) >= 10);
    const pressShifts = await page.evaluate(() => {
      const copyActive = (rules, owner) => {
        for (let i = rules.length - 1; i >= 0; i--) {
          const rule = rules[i];
          if (rule instanceof CSSImportRule) copyActive(rule.styleSheet.cssRules, rule.styleSheet);
          else if (rule instanceof CSSStyleRule) {
            if (rule.selectorText.includes(":active")) owner.insertRule(rule.cssText.replaceAll(":active", "[data-pressed-probe]"), i + 1);
          } else if (rule.cssRules) copyActive(rule.cssRules, rule);
        }
      };
      for (const sheet of document.styleSheets) copyActive(sheet.cssRules, sheet);
      const still = document.createElement("style");
      still.textContent = "*{transition:none!important;animation-play-state:paused!important}";
      document.head.append(still);
      const shifts = [...document.querySelectorAll("button")]
        .filter((button) => button.offsetParent)
        .map((button) => {
          const resting = button.getBoundingClientRect();
          button.setAttribute("data-pressed-probe", "");
          const pressed = button.getBoundingClientRect();
          button.removeAttribute("data-pressed-probe");
          return { name: button.getAttribute("aria-label") || button.textContent.trim(), dx: pressed.x - resting.x, dy: pressed.y - resting.y };
        })
        .filter(({ dx, dy }) => Math.abs(dx) > 2 || Math.abs(dy) > 6);
      still.remove();
      return shifts;
    });
    assert.deepEqual(pressShifts, [], "a pressed button stays in place");
    await page.evaluate(() => [...document.querySelectorAll(".zu-lot-sign")].find((s) => s.style.visibility !== "hidden").click());
    await click(".zu-land [data-tone=primary]");
    await page.waitForFunction(() => document.querySelector(".zu-land [data-tone=primary]")?.textContent.includes("corral"));
    await click(".zu-land [data-tone=primary]");
    await page.waitForSelector("#sheet.open");
    assert.equal(await page.locator(".zu-lot-sign").count(), 0);
    assert.deepEqual(issues, []);
    console.log("OK · Terreno: lote comprado y corral puesto en el lote");
    const wins = await page.evaluate(async () => {
      const { LevelWin } = await import("./ui/game.js");
      const goals = (done) => done.map((d, i) => ({ label: "Objetivo " + i, done: d }));
      const read = (html) => {
        const box = document.createElement("div");
        box.innerHTML = html;
        return {
          title: box.querySelector("h2").textContent,
          miss: box.querySelector(".zu-win-miss")?.dataset.kind || "",
          actions: [...box.querySelectorAll(".zu-dialog-actions button")].map((b) => b.id + ":" + b.dataset.tone + ":" + b.textContent.trim()),
        };
      };
      return [
        read(LevelWin({ title: "Uno", level: 1, goals: goals([true, true, true]) })),
        read(LevelWin({ title: "Uno", level: 4, goals: goals([true, true, false]), missing: { kind: "open", text: "Juntá 500." } })),
        read(LevelWin({ title: "Uno", level: 1, goals: goals([true, false, true]), missing: { kind: "budget", text: "El tope era 750." } })),
      ];
    });
    assert.deepEqual(wins, [
      { title: "¡Las tres estrellas!", miss: "", actions: ["mRe:secondary:Reintentar", "mNext:primary:Siguiente nivel"] },
      { title: "¡Superado!", miss: "open", actions: ["mNext:secondary:Siguiente nivel", "mKeep:primary:Seguir jugando"] },
      { title: "¡Superado!", miss: "budget", actions: ["mRe:secondary:Reintentar", "mNext:primary:Siguiente nivel"] },
    ]);
    console.log("OK — victoria: tres estrellas, estrella que todavía sale y presupuesto perdido");
    const others = await page.evaluate(async () => {
      const { LevelGoals, LevelFail } = await import("./ui/game.js");
      const box = document.createElement("div");
      box.innerHTML = LevelGoals({
        title: "Uno",
        level: 5,
        goals: [
          { label: "3 cerdos felices", done: true, progress: null },
          { label: "Gastá hasta 900", done: false, progress: { budget: true, lost: true, text: "Te pasaste: llevás 1.200" } },
          { label: "Juntá 600 de recaudación", done: false, progress: { value: 10, max: 600, text: "10 de 600" } },
        ],
      });
      const goals = [...box.querySelectorAll(".zu-goals li")].map((li) => li.className + ":" + (li.querySelector("b")?.textContent || "") + ":" + !!li.querySelector("progress"));
      box.innerHTML = LevelFail({ title: "Uno", level: 5, out: "$3", income: "$1", tip: "Juntá animales felices." });
      const fail = [...box.querySelectorAll(".zu-fail-flow b")].map((b) => b.textContent).concat([...box.querySelectorAll(".zu-dialog-actions button")].map((b) => b.id));
      return { goals, fail };
    });
    assert.deepEqual(others, {
      goals: ["done:3:false", "lost:900:false", "open:600:true"],
      fail: ["$3", "$1", "fMap", "fRe"],
    });
    console.log("OK — metas con avance y derrota con lo que entraba y salía");
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
