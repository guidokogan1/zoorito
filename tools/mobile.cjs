// Reproduce los gestos del zoo en un celular, sobre un corral propio del modo libre.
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
    await page.addInitScript(() => {
      for (const draw of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) WebGL2RenderingContext.prototype[draw] = () => {};
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const tap = async (s) => {
      await page.locator(s).tap();
      await page.waitForTimeout(450);
    };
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
    url.searchParams.set("dev", "");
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
    for (const group of ["piso", "cuidado"]) {
      await tap("[data-t=" + group + "]");
      await checkDock(230);
      await tap("#catBack");
    }
    await tap("#buildX");
    await tap("[data-mn=anim]");
    await checkDock(230);
    await tap("#catX");
    const drag = async (from, to) => {
      await touch("touchStart", ...from);
      for (let step = 1; step <= 8; step++) {
        await page.waitForTimeout(16);
        await touch("touchMove", ...from.map((start, axis) => start + ((to[axis] - start) * step) / 8));
      }
      await touch("touchEnd");
    };
    const lesson = () =>
      page.evaluate(() => {
        const S = __zoo.S();
        const things = (kind) => S.objs.filter((thing) => thing.t === kind).length;
        return { trough: things("agua"), food: things("comida"), grass: Object.values(S.terr).filter((floor) => floor === "pasto").length, horses: S.anims.length };
      });
    const taught = (now) => now.trough >= 1 && now.food >= 1 && now.grass >= 6 && now.horses >= 2;
    const built = (now) => now.trough + now.food + now.grass + now.horses;
    let undone = false;
    for (let turn = 0; turn < 60 && !taught(await lesson()); turn++) {
      const seen = await page.waitForFunction((done) => (!done && document.querySelector('#toast[data-open="true"] button') ? { canUndo: true } : __zoo.guide.aim()), undone);
      const aim = await seen.jsonValue();
      if (aim.canUndo) {
        const before = built(await lesson());
        await tap("#toast button");
        assert.ok(built(await lesson()) < before, "deshacer sin herramienta en la mano");
        undone = true;
        continue;
      }
      if (aim.to) {
        await drag(aim.from, aim.to);
      } else await page.touchscreen.tap(...aim.from);
      await page.waitForTimeout(400);
    }
    const learned = await lesson();
    assert.ok(taught(learned), "el tutorial del nivel 1 no se completó: " + JSON.stringify(learned));
    assert.ok(undone, "nunca se pudo deshacer en el nivel 1");
    await page.getByRole("button", { name: "Siguiente nivel" }).waitFor({ state: "visible" });
    console.log("OK — nivel 1 siguiendo la mano, y deshacer la última compra sin herramienta");
    await page.evaluate(() => __zoo.goLevel("free", false, true));
    await page.waitForFunction(() => document.body.classList.contains("free") && !document.body.classList.contains("loading"));
    await page.evaluate(() => {
      document.getElementById("mGo")?.click();
      __zoo.play.pen(4, 4, 5, 5);
      __zoo.lookCell(6, 8);
    });
    await page.waitForTimeout(1000);
    const cell = (c, r) => page.evaluate(([x, y]) => __zoo.screenOf(x, y).slice(0, 2), [c, r]);
    const place = async (c, r) => {
      await page.waitForTimeout(1000);
      await page.touchscreen.tap(...(await cell(c, r)));
    };
    const state = () => page.evaluate(() => ({ animals: __zoo.S().anims.length, things: __zoo.S().objs.length, money: __zoo.S().money }));
    await tap("[data-mn=build]");
    await tap("[data-t=piso]");
    await checkDock(230);
    await tap('[data-k="p:pasto"]');
    await touch("touchStart", ...(await cell(5, 5)));
    await touch("touchMove", ...(await cell(7, 7)));
    await page.waitForFunction(() => document.querySelector("#toast").textContent.includes("9 casillas"));
    // Mantener quieto el dedo no debería ocultar la cotización.
    await page.waitForTimeout(1800);
    assert.equal(await page.locator("#toast").evaluate((el) => getComputedStyle(el).opacity), "1");
    const price = await size("#toast");
    assert.ok(price.height <= 56 && price.y >= (await size("#hudTop")).height);
    await touch("touchEnd");
    assert.equal(await page.evaluate(() => Object.values(__zoo.S().terr).filter((floor) => floor === "pasto").length), 9);
    await page.evaluate(() => document.getElementById("catX")?.click());
    await page.evaluate(() => __zoo.setTool(null));
    await tap("[data-mn=anim]");
    await checkDock(230);
    await tap('[data-k="a:caballo"]');
    assert.equal(await page.locator('.zk-cat [data-k="a:caballo"][data-state="selected"]').count(), 1);
    await place(6, 6);
    await page.waitForFunction(() => __zoo.S().anims.length === 1);
    console.log("OK — precio, catálogo y primer animal");
    await tap("#catX");
    await page.evaluate(() => __zoo.setTool("a:caballo"));
    await tap("#undoP");
    assert.equal((await state()).animals, 0);
    await place(6, 6);
    await page.waitForFunction(() => __zoo.S().anims.length === 1);
    await page.evaluate(() => __zoo.setTool("o:agua"));
    const before = await state();
    await place(5, 5);
    const confirmation = await size("#cfm");
    assert.ok(confirmation.y > 0 && confirmation.y + confirmation.height <= 674);
    await tap("#cfX");
    assert.equal((await state()).things, before.things);
    await place(5, 5);
    await tap("#cfOk");
    assert.equal((await state()).things, before.things + 1);
    await page.evaluate(() => __zoo.setTool("o:comida"));
    await place(5, 5);
    await visible("#cfOk");
    assert.ok(await page.locator("#cfOk").isDisabled());
    await tap("#cfX");
    await page.evaluate(() => (__zoo.setTool(null), document.getElementById("catX")?.click()));
    console.log("OK — deshacer, descartar sin gastar y no poner una cosa sobre otra");
    for (const [width, height] of [
      [320, 568],
      [430, 810],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height });
      for (const [tab, list] of [["zoo", ".zu-wares"], ["set", ".zu-set"]]) {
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
