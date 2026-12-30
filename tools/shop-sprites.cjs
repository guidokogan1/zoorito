const { chromium } = require("playwright");
const { mkdirSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const [base = "http://127.0.0.1:5420/", only = ""] = process.argv.slice(2);
const out = join(__dirname, "../look-test/sprites/tienda");

(async () => {
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  const page = await browser.newPage();
  await page.goto(base + "escaparate.html");
  await page.waitForSelector("body[data-ready]", { state: "attached" });
  const ids = await page.evaluate(async () => {
    const { KINDS, shelf } = await import("./wardrobe.js");
    return KINDS.filter((kind) => kind !== "estatua").flatMap((kind) => shelf(kind, { own: [], use: {}, zoo: null, day: "" }).map(({ id }) => id));
  });
  for (const id of ids.filter((name) => name.includes(only))) writeFileSync(join(out, id.replace(":", "-") + ".webp"), Buffer.from(await page.evaluate((name) => thumb(name), id), "base64"));
  await browser.close();
})();
