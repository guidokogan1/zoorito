// Comprueba el resultado dentro del juego con un perfil aislado de Chrome.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");

const base = process.argv[2] || "http://127.0.0.1:3000/";
const free = (level) => level === "free";
const state = (objects, level = "free") => ({
  lv: level,
  ...(free(level) ? {} : { key: "primercorral" }),
  W: free(level) ? 20 : 10,
  H: free(level) ? 14 : 8,
  money: 10000,
  spent: 0,
  earned: 0,
  wx: "sol",
  encs: [{ id: 1, c0: 1, r0: 1, w: free(level) ? 14 : 4, h: free(level) ? 4 : 3 }],
  terr: Object.fromEntries(
    Array.from({ length: free(level) ? 56 : 0 }, (_, i) => [1 + (i % 14) + "," + (1 + Math.floor(i / 14)), "pasto"]),
  ),
  objs: objects,
  deco: [],
  paths: {},
  anims: [
    { id: 11, sp: "caballo", enc: 1 },
    { id: 12, sp: "caballo", enc: 1 },
  ],
  nid: 12,
  got: [false, false, false],
  won: false,
});

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ["--enable-unsafe-swiftshader"] });
  try {
    const open = async (save, level = "free") => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.addInitScript(
        ({ save, level }) => {
          localStorage.setItem("zoorito-v5-levels-v", "16");
          localStorage.setItem("zoorito-v5-" + (level === "free" ? "s-free-zoo-1" : "s-0"), JSON.stringify(save));
          if (level === "free") {
            localStorage.setItem("zoorito-v5-free-slots", JSON.stringify([{ id: "zoo-1", name: "Prueba" }]));
            localStorage.setItem("zoorito-v5-free-active", JSON.stringify("zoo-1"));
          }
        },
        { save, level },
      );
      await page.goto(new URL(free(level) ? "?free-test" : "", base).href);
      if (!free(level)) {
        await page.locator("#mNext1").click();
        await page.locator("#mGo").click();
      }
      await page.waitForSelector("#tags .tag");
      assert.deepEqual(errors, []);
      return { page, context };
    };
    const tag = (page) => page.locator("#tags .tag").first();
    const food = [
      { t: "comida", c: 1, r: 1 },
      { t: "agua", c: 2, r: 1 },
    ];
    {
      const { page, context } = await open(state(food));
      assert.match(await tag(page).getAttribute("aria-label"), /^2 caballos: están bien/);
      assert.equal(await page.locator("#hap").textContent(), "2 de 2");
      await tag(page).evaluate((el) => el.click());
      await page.waitForSelector("#sheet.open");
      assert.match(await page.locator("#sheet").innerText(), /Están felices/);
      await context.close();
    }
    {
      const { page, context } = await open(state([{ t: "comida", c: 1, r: 1 }], 0), 0);
      assert.match(await tag(page).getAttribute("aria-label"), /necesitan atención\. Tienen sed/);
      assert.equal(await tag(page).evaluate((el) => el.classList.contains("bad")), true);
      await context.close();
    }
    {
      const { page, context } = await open(state(food, 0), 0);
      assert.match(await tag(page).getAttribute("aria-label"), /^2 caballos: están bien/);
      assert.equal(await page.locator("#hap").textContent(), "2 de 2");
      await page.locator("#goal").evaluate((el) => el.click());
      assert.ok(await page.locator(".zu-goals li").first().evaluate((el) => el.classList.contains("done")));
      await context.close();
    }
    console.log("OK — comida y agua alcanzan para que estén bien; sin agua piden agua; objetivo cumplido en el juego");
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
