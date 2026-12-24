const { chromium } = require("playwright");
const fs = require("node:fs"),
  path = require("node:path");
(async () => {
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  const page = await browser.newPage();
  await page.route("**/measure.html", (r) =>
    r.fulfill({ contentType: "text/html", body: '<script type="importmap">{"imports":{"three":"./lib/three.module.min.js"}}</script>' }),
  );
  await page.goto(new URL("measure.html", process.argv[2] || "http://127.0.0.1:5420/").href);
  const body = await page.evaluate(async () => {
    const T = await import("three"),
      { ORDER, buildAnimal } = await import("./menagerie.js");
    const out = {},
      round = (n) => +n.toFixed(3);
    for (const id of ORDER) {
      const model = buildAnimal(id, 1);
      model.scale.setScalar(1);
      model.updateMatrixWorld(true);
      const pts = [];
      model.traverse((m) => {
        if (!m.isMesh) return;
        for (let i = 0; i < m.geometry.attributes.position.count; i += 2) pts.push(m.getVertexPosition(i, new T.Vector3()).clone());
      });
      const box = new T.Box3().setFromPoints(pts),
        size = box.getSize(new T.Vector3());
      const feet = new T.Box3().setFromPoints(pts.filter((p) => p.y < box.min.y + size.y * 0.1));
      const mid = (feet.min.x + feet.max.x) / 2,
        half = Math.max((feet.max.x - feet.min.x) * 0.1, 0.05),
        side = Math.max((feet.max.z - feet.min.z) * 0.3, 0.06);
      let top = 0;
      for (const p of pts) if (Math.abs(p.x - mid) < half && Math.abs(p.z) < side) top = Math.max(top, p.y);
      out[id] = { back: round(top - box.min.y), length: round(Math.max(size.x, size.y, size.z)), wide: round(size.z), front: round(box.max.x), rear: round(-box.min.x) };
    }
    return out;
  });
  const lines = Object.entries(body).map(([id, b]) => `  ${id}: { back: ${b.back}, length: ${b.length}, wide: ${b.wide}, front: ${b.front}, rear: ${b.rear} },`);
  fs.writeFileSync(path.join(__dirname, "../look-test/body-measures.js"), `export const BODY = {\n${lines.join("\n")}\n};\n`);
  console.log(lines.join("\n"));
  await browser.close();
})();
