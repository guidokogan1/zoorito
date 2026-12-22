const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
async function run() {
  const { screens } = await import("../look-test/ui/screens.js");
  const only = process.argv
    .find((s) => s.startsWith("--screen="))
    ?.slice(9)
    .split(",");
  for (const id of only ?? []) assert.ok(Object.hasOwn(screens, id), "Pantalla desconocida " + id);
  const url = new URL("?demo&pantallas#parque", process.argv[2] || "http://127.0.0.1:3000/");
  assert.ok(["127.0.0.1", "localhost"].includes(url.hostname));
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 760 }, isMobile: true, hasTouch: true });
    p.setDefaultTimeout(90000);
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    // Avanzar un fotograma por vista evita que el juego cambie mientras se captura.
    const base = Date.UTC(2026, 0, 1);
    await p.clock.install({ time: base });
    await p.goto(url.href);
    await p.waitForSelector('[data-screen="parque"]');
    await p.clock.pauseAt(base + 3600000);
    await p.addStyleTag({ content: "*{transition:none!important;animation-duration:0s!important}" });
    for (const [id, [, , selector]] of Object.entries(screens)) {
      if (only && !only.includes(id)) continue;
      await p.evaluate((key) => (location.hash = key), id);
      await p.clock.runFor(18);
      await p.waitForSelector('[data-screen="' + id + '"]');
      await p.locator(selector).first().waitFor({ state: "visible", timeout: 20000 });
      if (id === "victoria") assert.match(await p.locator("#winStars").getAttribute("aria-label"), /^\d de 3 estrellas$/);
      if (id === "derrota") await p.clock.runFor(700);
      if (id === "derrota") assert.match(await p.locator("#money").textContent(), /[−-]/);
      assert.deepEqual(errors, []);
      if (process.argv.includes("--write")) {
        await p.screenshot({
          type: "jpeg",
          quality: 83,
          path: path.join(__dirname, "../look-test/screens/" + id + ".jpg"),
        });
      }
      if (id === "carta") {
        assert.match(await p.locator(".zu-event p").textContent(), /15 segundos/);
        await p.locator("#cGo").evaluate((b) => b.click());
        await p.clock.runFor(300);
        assert.match(await p.locator(".ev.on").textContent(), /sombrillas/);
      }
      console.log("OK", id);
    }
    assert.equal(await p.evaluate(() => localStorage.length), 0);
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
