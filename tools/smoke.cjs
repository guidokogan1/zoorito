// Uses an isolated Chromium context. No changes to the developer's saves.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
async function main() {
  const { createLevels } = await import("../look-test/content/levels.js");
  const levelName = (number) => createLevels([])[number - 1].name;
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
    assert.equal(new Set(ids).size, 60);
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
    const saves = () => page.evaluate(() => Object.fromEntries(Object.entries({ ...localStorage }).filter(([key]) => key !== "zoorito-gfx")));
    await go("?demo");
    await page.waitForSelector(".tag.ok");
    const before = await saves();
    assert.equal(JSON.parse(before["zoorito-v5-s-0"]).lv, 0);
    console.log("OK — primer nivel guardado al salir");
    assert.equal(await page.locator(".tag .score").count(), 0);
    const groupTags = await page.locator(".tag").count();
    assert.ok(groupTags >= 3);
    assert.ok((await page.locator(".tag.bad").count()) > 0 && (await page.locator(".tag.ok").count()) > 0);
    await page.locator("#bellV").evaluate((el) => el.click());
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
          const center = (box) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
          const [from, to] = [center(resting), center(pressed)];
          return { name: button.getAttribute("aria-label") || button.textContent.trim(), dx: to.x - from.x, dy: to.y - from.y };
        })
        .filter(({ dx, dy }) => Math.abs(dx) > 2 || Math.abs(dy) > 6);
      still.remove();
      return shifts;
    });
    assert.deepEqual(pressShifts, [], "a pressed button stays in place");
    await page.waitForFunction(() => {
      const places = [...document.querySelectorAll(".zu-lot-sign")].map((sign) => sign.style.cssText).join();
      const settled = places === window.lotPlaces;
      window.lotPlaces = places;
      return settled;
    }, null, { polling: 400 });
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
          tally: [...box.querySelectorAll(".zu-win-tally b")].map((b) => b.textContent),
        };
      };
      return [
        read(LevelWin({ title: "Uno", level: 1, goals: goals([true, true, true]), tally: { happy: "2", peak: "11" } })),
        read(LevelWin({ title: "Uno", level: 4, goals: goals([true, true, false]), missing: { kind: "open", text: "Sumá 5 más." } })),
        read(LevelWin({ title: "Uno", level: 1, goals: goals([true, false, true]), missing: { kind: "budget", text: "El tope era 750." } })),
      ];
    });
    assert.deepEqual(wins, [
      { title: "¡Las tres estrellas!", miss: "", actions: ["mRe:secondary:Reintentar", "mNext:primary:Siguiente nivel"], tally: ["2", "11"] },
      { title: "¡Superado!", miss: "open", actions: ["mNext:secondary:Siguiente nivel", "mKeep:primary:Seguir jugando"], tally: [] },
      { title: "¡Superado!", miss: "budget", actions: ["mRe:secondary:Reintentar", "mNext:primary:Siguiente nivel"], tally: [] },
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
          { label: "Gasta $900 o menos", done: false, progress: { budget: true, lost: true, text: "Te pasaste: llevás 1.200" } },
          { label: "60 visitantes a la vez", done: false, progress: { value: 10, max: 60, text: "10 de 60" } },
        ],
      });
      const goals = [...box.querySelectorAll(".zu-goals li")].map((li) => li.className + ":" + (li.querySelector("b")?.textContent || "") + ":" + !!li.querySelector("progress"));
      box.innerHTML = LevelFail({ title: "Uno", level: 5, out: "$3", income: "$1", tip: "Juntá animales felices." });
      const fail = [...box.querySelectorAll(".zu-fail-flow b")].map((b) => b.textContent).concat([...box.querySelectorAll(".zu-dialog-actions button")].map((b) => b.id));
      const parts = [{ sp: "carpincho", name: "Carpincho", need: 4, have: 4 }, { sp: "hipopotamo", name: "Hipopótamo", need: 2, have: 1 }];
      box.innerHTML = LevelGoals({
        title: "El gran estero",
        level: 35,
        goals: [
          { label: "4 carpinchos y 2 hipopótamos felices", parts },
          { label: "10 animales con 7/10 o más" },
        ],
      });
      const species = { text: box.innerHTML.includes("Hipopótamo: 1 de 2"), held: [...box.querySelectorAll("b")].some((b) => b.textContent === "10"), icons: [...box.querySelectorAll(".gi")].every((icon) => icon.childElementCount > 0) };
      return { goals, fail, species };
    });
    assert.deepEqual(others, {
      goals: ["done:3:false", "lost:$900:false", "open:60:true"],
      fail: ["$3", "$1", "fMap", "fRe"],
      species: { text: true, held: true, icons: true },
    });
    console.log("OK — metas con avance y derrota con lo que entraba y salía");
    await go("index.html?dev");
    await page.waitForFunction(() => window.__zoo && document.getElementById("load").style.display === "none");
    await page.waitForSelector(".zu-postcard", { timeout: 5000 });
    await page.click("#cardGo");
    await page.waitForSelector(".zu-postcard", { state: "hidden" });
    await page.evaluate(() => {
      __zoo.store.set("prog", { stars: { 0: 3, 1: 3, 2: 2, 3: 1, 4: 2, 5: 1 }, pass: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1 }, seen: true });
      __zoo.store.set("mapPainted", [0, 1, 2, 3, 4, 5]);
      __zoo.store.set("mapOpened", [0, 1, 2, 3, 4, 5]);
      __zoo.showMenu();
    });
    await page.waitForTimeout(1200);
    const map = await page.evaluate(() => {
      const pins = () => [...document.querySelectorAll(".isle-pin:not([hidden]) .zk-node")];
      const read = () => ({
        world: document.querySelector("#isleWorld .chapter-name small").textContent,
        pins: pins().map((n) => n.dataset.state + (n.closest(".isle-pin").hasAttribute("data-picked") ? ":elegido" : "")),
        play: [...document.getElementById("hubPlay").children].map((part) => part.textContent).join(" · ") + (document.getElementById("hubPlay").disabled ? ":off" : ""),
      });
      const first = read();
      const inside = pins().every((n) => {
        const r = n.querySelector("button").getBoundingClientRect();
        return r.left >= 0 && r.right <= innerWidth && r.top > 0 && r.bottom < innerHeight;
      });
      const canvas = !!document.querySelector("#isleGl canvas");
      document.querySelector('.isle-pin[data-pin="0"] button').click();
      const picked = read();
      document.getElementById("isNext").click();
      const next = read();
      return { first, inside, canvas, picked, next };
    });
    assert.deepEqual(map.first, {
      world: "Mundo 1",
      pins: ["done", "done", "current:elegido", "done", "done"],
      play: "Jugar nivel 3 · " + levelName(3),
    });
    assert.ok(map.canvas && map.inside, "las islas se dibujan y los niveles entran en pantalla");
    assert.match(map.picked.pins[0], /^done:elegido$/);
    assert.equal(map.picked.pins[2], "current");
    assert.match(map.picked.play, /^Jugar nivel 1 · .+/);
    assert.equal(map.next.world, "Mundo 2");
    assert.deepEqual(map.next.pins.slice(1), ["locked", "locked", "locked", "gate"]);
    assert.equal(map.next.play, "Jugar nivel 6 · " + levelName(6));
    await page.click("#hubPlay");
    await page.waitForFunction(() => !document.getElementById("hub").classList.contains("open"), null, { timeout: 15000 });
    assert.ok(await page.evaluate(() => !!document.querySelector("#c canvas")), "el juego vuelve a dibujarse en su lugar");
    await page.waitForFunction(() => document.getElementById("load").style.display === "none");
    await page.evaluate(() => {
      __zoo.S().spent = 120;
      __zoo.showMenu();
    });
    await page.waitForTimeout(900);
    const resume = await page.evaluate(() => ({
      back: !!document.getElementById("mBack"),
      world: document.querySelector("#isleWorld .chapter-name small").textContent,
      play: document.querySelector("#hubPlay > span").textContent,
    }));
    assert.deepEqual(resume, { back: false, world: "Mundo 2", play: "Seguir nivel 6" });
    await page.click("#hubPlay");
    await page.waitForFunction(() => !document.getElementById("hub").classList.contains("open"), null, { timeout: 5000 });
    assert.equal(await page.evaluate(() => __zoo.level().name), levelName(6));
    console.log("OK — mapa de islas: un mundo por isla, niveles en sus corrales y jugar desde el mapa");
    await page.waitForFunction(() => document.getElementById("load").style.display === "none");
    await page.waitForTimeout(800);
    const windows = await page.evaluate(async () => {
      const wait = () => new Promise((r) => setTimeout(r, 120));
      const box = () => document.querySelector("#modal .box");
      const clipped = () =>
        [...box().querySelectorAll(".zk-card-name, .zk-card-note, .zk-card-lock, .zu-dialog-tray p, .zu-staff-what small")].some(
          (n) => n.scrollWidth > n.clientWidth + 1 && !n.classList.contains("zu-1line"),
        );
      __zoo.store.set("tix", 35);
      __zoo.windows.shop();
      await wait();
      const canvas = document.querySelector("#storeView canvas");
      const shop = { title: box().querySelector("h2").textContent, tabs: box().querySelectorAll(".zk-tab").length, stage: !!canvas };
      box().querySelector('.zk-tab[data-tab="cerco"]').click();
      await wait();
      box().querySelector('[data-shop="cerco:blanco"]').click();
      await wait();
      const cost = +box().querySelector('[data-shop="cerco:blanco"] .zu-store-tag b').textContent;
      document.getElementById("shopBuy").click();
      await wait();
      const tagOf = () => box().querySelector('[data-shop="cerco:blanco"] .zu-store-tag').dataset.tag;
      const bought = { paid: 35 - __zoo.store.get("tix") === cost, own: __zoo.store.get("own"), tag: tagOf() };
      document.getElementById("shopUse").click();
      await wait();
      bought.use = __zoo.store.get("use").cerco;
      bought.inUse = tagOf();
      document.getElementById("storeOut").click();
      await wait();
      shop.back = canvas.parentElement.id;
      __zoo.windows.staff();
      await wait();
      const staff = { rows: box().querySelectorAll(".zu-staff-row .zu-staff-ic").length, sum: box().querySelectorAll(".zu-staff-sum dd").length, clip: clipped() };
      __zoo.windows.settings();
      await wait();
      const settings = { credits: !!box().querySelector("details.zu-credits:not([open])"), lab: !!document.getElementById("openLab") };
      __zoo.windows.guide();
      await wait();
      const guide = {
        title: box().querySelector("h2").textContent,
        clay: box().querySelectorAll(".zk-card[data-clay]").length,
        open: box().querySelectorAll(".zk-card[data-species]").length,
        firstClayFirst: !!box().querySelector(".zu-species-grid > .zk-card:first-child[data-clay]"),
        explore: box().textContent.includes("Explorar"),
      };
      box().querySelector('.zk-tab[data-tab="zoo"]').click();
      await wait();
      guide.zooEmpty = !!box().querySelector(".zu-species-empty");
      return { shop, bought, staff, settings, guide };
    });
    assert.deepEqual(windows.shop, { title: "Tienda", tabs: 7, stage: true, back: "c" });
    assert.deepEqual(windows.bought, { paid: true, own: ["cerco:blanco"], tag: "own", use: "blanco", inUse: "use" });
    assert.deepEqual(windows.staff, { rows: 3, sum: 2, clip: false });
    assert.deepEqual(windows.settings, { credits: true, lab: true });
    assert.equal(windows.guide.title, "Especies");
    assert.ok(windows.guide.clay > 0 && windows.guide.open > 0 && !windows.guide.firstClayFirst && !windows.guide.explore);
    assert.ok(windows.guide.zooEmpty, "En tu zoo sin animales muestra el vacío");
    console.log("OK — ventanas: tienda con tickets y compra, equipo, ajustes con créditos plegados y especies con siluetas");
    await page.evaluate(() => {
      document.querySelector("#modal .x, #modal .dx")?.click();
    });
    await page.waitForTimeout(400);
    const motion = await page.evaluate(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      __zoo.S().money += 600;
      let flew = 0;
      let counted = false;
      for (let i = 0; i < 40 && !(flew && counted); i++) {
        await wait(50);
        flew = Math.max(flew, document.querySelectorAll(".zk-fly").length);
        counted = counted || !!document.getElementById("money").dataset.counting;
      }
      await wait(1600);
      const left = document.querySelectorAll(".zk-fly").length;
      const flow = { before: document.querySelectorAll(".zk-fly").length };
      __zoo.S().money += 30;
      await wait(400);
      flow.after = document.querySelectorAll(".zk-fly").length;
      __zoo.windows.settings();
      await wait(30);
      const pop = getComputedStyle(document.querySelector("#modal .box")).animationDuration;
      return { flew, counted, left, flow, pop };
    });
    assert.ok(motion.flew > 0 && motion.counted, "al ganar de golpe vuelan monedas y la plata sube contando");
    assert.equal(motion.left, 0, "las monedas se borran al llegar");
    assert.deepEqual(motion.flow, { before: 0, after: 0 }, "una suma chica no larga monedas");
    assert.ok(["0.22s", "220ms"].includes(motion.pop), "las ventanas entran en 220 ms, salió " + motion.pop);
    console.log("OK — movimiento: monedas al ganar, plata que cuenta y ventanas que entran en 220 ms");
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
