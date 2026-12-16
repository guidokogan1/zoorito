const assert = require("node:assert/strict");
const { chromium } = require("playwright");
async function run() {
  const url = new URL("system.html", process.argv[2] || "http://127.0.0.1:3000/");
  assert.ok(["127.0.0.1", "localhost"].includes(url.hostname));
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 800 },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    p.setDefaultTimeout(90000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await p.goto(url.href + "#objeto");
    await p.waitForSelector("#stage [data-url]");
    const counts = await p.evaluate(async () => {
      const { species, objects } = await import("./ui/patterns.js");
      const names = [...Object.keys(species), ...Object.keys(objects)];
      await Promise.all(
        names.map((id) => {
          const img = new Image();
          img.src = "sprites/" + id + ".webp";
          return img.decode();
        }),
      );
      return [Object.keys(species).length, Object.keys(objects).length];
    });
    console.log("OK · miniaturas", counts);
    const { species } = await import("../look-test/ui/patterns.js");
    for (const [id, key, selector] of [
      ["objeto", "agua", "figure code"],
      ["especie", "vaca", "#animal"],
      ["corrales", "oso", ".chip.on span"],
    ]) {
      await p.goto(url.href + "#" + id + "/" + key);
      const action = p.locator("#stage." + id + " [data-url]");
      await action.tap();
      const frame = p.frameLocator("#stage iframe");
      await frame.locator(selector).first().waitFor();
      assert.equal(
        (await frame.locator(selector).first().innerText()).toLowerCase(),
        (species[key] || key).toLowerCase(),
      );
      await p.locator("#stage dialog button").tap();
      await p.waitForSelector("#stage iframe", { state: "detached" });
      console.log("OK · visor", key);
    }
    assert.deepEqual(errors, []);
    assert.equal(await p.evaluate(() => localStorage.length), 0);
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
