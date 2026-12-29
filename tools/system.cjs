const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
async function test() {
  const { care, careTools, careFixes, waterCount, placeCare, careIssue } = await import(
    "../look-test/content/care.js"
  );
  const { iconNames, svgI } = await import("../look-test/ui/icons.js");
  const { pages, labels } = await import("../look-test/ui/playbooks.js");
  for (const page of Object.values(pages)) {
    assert.ok(page.title && page.guide && page.check && page.desc);
    assert.ok(iconNames.includes(page.icon), page.icon);
    for (const k of Object.keys(page.fields)) assert.ok(labels[k], k);
    for (const [k, value] of Object.entries(page.defaults || {}))
      assert.ok(Object.hasOwn(page.fields[k], value));
  }
  assert.equal(svgI("__proto__"), "");
  assert.deepEqual([0, 1, 3, 4, 6, 7].map(waterCount), [0, 1, 1, 2, 2, 3]);
  for (const [id, item] of Object.entries(care)) {
    assert.equal(careTools[careFixes[item.icon]].cost, item.price);
    assert.ok(iconNames.includes(item.icon) || fs.existsSync(path.join(__dirname, "../look-test/sprites", item.icon + ".webp")), item.icon);
    const s = {
      money: item.price,
      spent: 10,
      encs: [{ c0: 2, r0: 4, w: 3, h: 2 }],
      terr: { "2,5": "agua" },
      deco: [{ c: 3, r: 4 }],
      objs: [],
    };
    const before = structuredClone(s);
    for (const [c, r] of [
      [2, 5],
      [3, 4],
      [5, 4],
      [1, 4],
      [2, 6],
      [2.1, 4],
    ]) {
      assert.ok(careIssue(s, c, r));
      assert.ok(placeCare(s, c, r, id));
    }
    assert.ok(placeCare(s, 2, 4, "invalid"));
    assert.deepEqual(s, before);
    assert.equal(placeCare(s, 2, 4, id), "");
    assert.equal(s.money, 0);
    assert.equal(s.spent, 10 + item.price);
    assert.deepEqual(s.objs, [{ t: id, c: 2, r: 4 }]);
    const after = structuredClone(s);
    assert.match(placeCare(s, 2, 4, id), /ocupado/);
    assert.match(placeCare(s, 4, 5, id), /dinero/);
    assert.deepEqual(s, after);
  }
  const url = new URL("system.html", process.argv[2] || "http://127.0.0.1:3000/");
  assert.ok(["127.0.0.1", "localhost"].includes(url.hostname));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const width of [320, 390, 1280]) {
      const p = await browser.newPage({
        viewport: { width, height: 800 },
        hasTouch: width < 500,
        isMobile: width < 500,
      });
      p.setDefaultTimeout(10000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      await p.goto(url.href + "#corral");
      const click = (s) => p.locator(s).click();
      const layout = async () =>
        assert.ok(
          await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          "overflow " + width + " " + p.url(),
        );
      const tile = (i) => p.locator(".board button").nth(i);
      const confirm = p.locator("[data-label]");
      await tile(8).click();
      assert.ok(await confirm.isDisabled());
      await tile(3).click();
      assert.ok(await confirm.isDisabled());
      await tile(0).click();
      await layout();
      await click('[aria-label="Cancelar"]');
      assert.equal(await p.innerText(".corral strong"), "180");
      await tile(0).click();
      await confirm.click();
      assert.equal(await p.innerText(".corral strong"), String(180 - care.agua.price));
      await tile(0).click();
      assert.ok(await confirm.isDisabled());
      await p.fill("[name=money]", "1");
      await tile(1).click();
      await confirm.click();
      assert.match(await p.innerText("output"), /dinero/);
      await click("#reset");
      for (const id of Object.keys(pages)) {
        if (id === "corral") continue;
        if (width <= 1050) await p.selectOption("#sections", id);
        else await click('nav [href="#' + id + '"]');
        await p.waitForSelector("#stage." + id);
        assert.equal(await p.innerText("h1"), pages[id].title);
        assert.equal(await p.inputValue("#sections"), id);
        await layout();
        if (id === "barra") {
          await click("[name=valid]");
          assert.ok(await confirm.isDisabled());
        }
        if (id === "boton" || id === "icono") {
          await p.selectOption("[name=size]", "compact");
          const b = p.locator(".zu-button");
          if (width < 500) assert.ok((await b.boundingBox()).height >= 44);
          await p.selectOption("[name=tone]", "secondary");
          assert.ok(
            await b.evaluate((el) => {
              const style = getComputedStyle(el);
              return (
                style.color !== style.backgroundColor && style.color !== getComputedStyle(document.body).color
              );
            }),
            "El catálogo sobreescribió el texto del botón",
          );
          await b.click();
          assert.match(await p.innerText("output"), /ejecutada/);
          await click("[name=disabled]");
          assert.ok(await b.isDisabled());
          await p.fill("[name=label]", "<img onerror=alert(1)>");
          assert.equal(await b.locator("img").count(), 0);
        }
        if (id === "grupo") {
          await click(".zu-group button:first-child");
          assert.match(await p.innerText("output"), /undo/);
        }
        if (id === "precio") {
          await p.fill("[name=amount]", "12500");
          await click("[name=perUnit]");
          assert.match(await p.innerText(".zu-price"), /12.500.*c\/u/s);
        }
        if (id === "barras" || id === "linea") {
          for (const value of ["0,0", "-4,5", "1", "", "bad"]) {
            await p.fill("[name=values]", value);
            assert.doesNotMatch(await p.locator(".zu-chart").evaluate((e) => e.outerHTML), /NaN|Infinity/);
          }
        }
        if (id === "iconos") {
          assert.equal(await p.locator(".grid svg").count(), iconNames.length);
          await p.fill("[name=search]", "bebedero");
          assert.equal(await p.locator(".grid button").count(), 1);
        }
        if (id === "tokens") {
          const invalid = await p.evaluate(async () => {
            const { tokens } = await import("./ui/tokens.js");
            const styles = getComputedStyle(document.documentElement);
            const invalid = [];
            const property = { "font-relative": "-webkit-text-stroke-width", space: "margin", radius: "border-radius", duration: "transition-duration", easing: "transition-timing-function" };
            for (const [type, group] of Object.entries(tokens)) {
              for (const name of Object.keys(group)) {
                if (!CSS.supports(property[type] ?? type, styles.getPropertyValue("--" + name).trim())) invalid.push(name);
              }
            }
            return invalid;
          });
          assert.deepEqual(invalid, []);
          assert.ok((await p.locator(".grid button").count()) > 20);
          assert.ok(
            await p.locator(".grid small").evaluateAll((nodes) => nodes.every((n) => n.textContent.trim())),
          );
        }
      }
      assert.equal(await p.evaluate(() => localStorage.length), 0);
      assert.deepEqual(errors, []);
      await p.close();
      console.log("OK catálogo", width);
    }
  } finally {
    await browser.close();
  }
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
