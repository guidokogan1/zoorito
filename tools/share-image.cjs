const { chromium } = require("playwright");
const path = require("path");

const [base = "http://127.0.0.1:3000/", out = path.join(__dirname, "../look-test/m/compartir.jpg"), closer = "1", people = "16", at = "6.6,4.6", takes = "1"] = process.argv.slice(2);
const SIZE = { width: 1200, height: 630 };
const HIDE = "body>*:not(#c){visibility:hidden!important}#fx,#tags{display:none!important}";

(async () => {
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  const page = await browser.newPage({ viewport: SIZE });
  page.on("pageerror", (error) => console.log("ERR", error.message));
  await page.route("**/index.html*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replaceAll("'Mi zoo 1'", "'Zoorito'") });
  });
  await page.goto(base + "index.html?demo&especie=elefante&cria&dev&calidad=alta");
  await page.waitForFunction(() => document.getElementById("load").classList.contains("open"), null, { timeout: 90000, polling: 500 });
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: HIDE });
  await page.evaluate(({ crowd, cell }) => {
    window.__zoo.stroll(25, crowd, () => {});
    for (let i = 0; i < 420; i++) window.__zoo.graze(1 / 30);
    document.body.classList.add("photoing");
    window.__zoo.lookCell(...cell);
  }, { crowd: +people, cell: at.split(",").map(Number) });
  await page.mouse.move(SIZE.width / 2, SIZE.height / 2);
  await page.mouse.wheel(0, -120 * closer);
  for (let take = 1; take <= +takes; take++) {
    await page.waitForTimeout(2500);
    await page.screenshot({ path: take > 1 ? out.replace(/(\.\w+)$/, "-" + take + "$1") : out, type: "jpeg", quality: 86, timeout: 60000 });
    await page.evaluate(() => {
      for (let i = 0; i < 300; i++) window.__zoo.graze(1 / 30);
    });
  }
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
