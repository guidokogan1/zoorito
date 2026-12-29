// Reproduce los gestos de Primer corral con el encuadre inicial en un celular.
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
      isMobile: true,
      hasTouch: true,
      viewport: { width: 392, height: 674 },
    });
    page.setDefaultTimeout(Number(process.env.MOBILE_TIMEOUT) || 60000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const tap = async (s) => page.locator(s).tap();
    const visible = async (s) => page.locator(s).waitFor({ state: "visible" });
    const size = async (s) => page.locator(s).boundingBox();
    const checkDock = async (max) => {
      const rect = await size(".dock");
      assert.ok(rect.height <= max, "Altura de los controles: " + rect.height);
      assert.ok((await page.locator('[aria-label="Deshacer"]:visible').count()) <= 1);
      assert.equal(await page.locator(".zk-nav:visible,.row:visible,.zk-pen.open:visible,.zk-cat.open:visible").count(), 1);
    };
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, x, y) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: x ? [{ x, y }] : [],
      });
    await page.goto(url.href);
    await tap("#mNext1");
    await tap("#mGo");
    await tap("[data-mn=set]");
    await visible("#tSnd");
    await tap("#modal .dx");
    await tap("[data-mn=set]");
    await tap("#setAgain");
    await tap("#modal .zu-dialog-actions .dx");
    await tap("[data-mn=build]");
    await tap("[data-t=piso]");
    await checkDock(230);
    await tap('[data-k="p:pasto"]');
    await touch("touchStart", 141, 298);
    await touch("touchMove", 324, 321);
    await page.waitForFunction(() => document.querySelector("#toast").textContent.includes("9 casillas"));
    // Mantener quieto el dedo no debería ocultar la cotización.
    await page.waitForTimeout(1800);
    assert.equal(await page.locator("#toast").evaluate((el) => getComputedStyle(el).opacity), "1");
    const price = await size("#toast");
    assert.ok(price.height <= 56 && price.y >= (await size("#hudTop")).height);
    await touch("touchEnd");
    await visible("#guideAction");
    await tap("[data-mn=anim]");
    await checkDock(230);
    await tap('[data-k="a:caballo"]');
    await checkDock(230);
    assert.equal(await page.locator('.zk-cat [data-k="a:caballo"][data-state="selected"]').count(), 1);
    await page.touchscreen.tap(214, 298);
    await visible("#guideUndo");
    await checkDock(150);
    assert.equal(await page.locator("#guideAction").textContent(), "Bebedero");
    console.log("OK — precio, catálogo y avance al bebedero");
    await tap("#guideUndo");
    assert.equal(await page.locator("#guideAction").textContent(), "Caballo");
    for (const [name, x, y] of [
      ["Caballo", 214, 298],
      ["Bebedero", 178, 275],
      ["Comida", 251, 321],
      ["Caballo", 214, 298],
    ]) {
      assert.equal(await page.locator("#guideAction").textContent(), name);
      await tap("#guideAction");
      if (name === "Comida") {
        // El bebedero ocupa esa baldosa. La comida sólo se puede poner en otra.
        await page.touchscreen.tap(178, 275);
        await visible("#cfOk");
        assert.ok(await page.locator("#cfOk").isDisabled());
        await tap("#cfX");
      }
      if (name === "Bebedero") {
        const money = await page.locator("#money").textContent();
        await page.touchscreen.tap(x, y);
        const confirmation = await size("#cfm");
        assert.ok(confirmation.y > y && confirmation.y + confirmation.height <= 674);
        await tap("#cfX");
        assert.ok(Number(await page.locator("#money").textContent()) >= Number(money));
      }
      await page.touchscreen.tap(x, y);
      if (name !== "Caballo") await tap("#cfOk");
    }
    await page.waitForFunction(() => document.querySelector("#hapShort").textContent === "2/2");
    console.log("OK — deshacer y completar los cinco pasos con los dos caballos felices");
    for (const [width, height] of [
      [320, 568],
      [430, 810],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height });
      for (const [tab, list] of [["zoo", ".zk-list"], ["set", ".zu-set"]]) {
        await tap("[data-mn=" + tab + "]");
        const rect = await size(list);
        assert.ok(rect.x >= 0 && rect.x + rect.width <= width);
        if (tab === "zoo") await tap("#modal .dx");
      }
      await tap("#modal .dx");
      for (const selector of [".zk-nav", "#hudTop", "#goal", "#speedSeg"]) {
        const rect = await size(selector);
        assert.ok(
          rect.x >= 0 && rect.x + rect.width <= width && rect.y + rect.height <= height,
          selector + " fuera de pantalla",
        );
      }
    }
    assert.deepEqual(errors, []);
    console.log("OK — navegación, ajustes, cancelar reinicio y rotación");
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
