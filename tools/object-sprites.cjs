const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const path = require("node:path");
const fs = require("node:fs/promises");
async function run() {
  const url = new URL("objetos.html?recorte", process.argv[2] || "http://127.0.0.1:3000/");
  assert.ok(["localhost", "127.0.0.1"].includes(url.hostname));
  const { groups } = await import("../look-test/content/objects.js");
  const ids = new Set(groups.flatMap(([, list]) => list.map(([id]) => id)));
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage();
    p.on("pageerror", (e) => console.error(e));
    await p.goto(url.href, { timeout: 120000 });
    await p.waitForSelector("body[data-ready]", { timeout: 90000 });
    const shots = await p.evaluate(() =>
      Array.from(document.querySelectorAll("figure"), (f) => [
        f.querySelector("code").textContent,
        f.querySelector("canvas").toDataURL("image/webp", 0.9).split(",")[1],
      ]),
    );
    assert.equal(shots.length, ids.size);
    for (const [id, data] of shots) {
      assert.ok(ids.delete(id) && /^[a-zA-Z]+$/.test(id));
      const image = Buffer.from(data, "base64");
      assert.equal(image.toString("ascii", 8, 12), "WEBP");
      await fs.writeFile(path.join(__dirname, "../look-test/sprites/" + id + ".webp"), image);
    }
    console.log("OK", shots.length, "objetos");
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
