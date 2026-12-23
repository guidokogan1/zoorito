// Run against a local server with look-test/ as its web root.
// npm install --no-save playwright && npx playwright install chromium
const { chromium } = require("playwright");
const fs = require("node:fs/promises"),
  path = require("node:path");
async function main() {
  const url = new URL(process.argv[2] || "http://127.0.0.1:3000/");
  if (!["127.0.0.1", "localhost"].includes(url.hostname)) throw Error("Use a local preview");
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage();
    await p.route("**/sprites.html", (r) =>
      r.fulfill({
        contentType: "text/html",
        body: '<script type="importmap">{"imports":{"three":"./lib/three.module.min.js"}}</script>',
      }),
    );
    await p.goto(new URL("sprites.html", url).href);
    p.on("console", (m) => {
      if (m.type() === "error") console.error(m.text());
    });
    const files = await p.evaluate(async () => {
      const T = await import("three"),
        { props } = await import("./habitat.js");
      const { ORDER, buildAnimal, animate } = await import("./animals.js"),
        { rigs, preload, rigged } = await import("./imported.js");
      const scene = new T.Scene(),
        cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
      const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setSize(164, 164);
      scene.add(new T.HemisphereLight("#fffcf5", "#ffd6ad", 1.45));
      for (const [x, y, z, k] of [
        [5, 7, 4, 2.24],
        [-3, 4, -4, 1.92],
        [-4, 2, 5, 0.75],
      ]) {
        const sun = new T.DirectionalLight("#fff4e2", k);
        sun.position.set(x, y, z);
        scene.add(sun);
      }
      const out = {};
      const { variants, makeTex } = await import("./coats.js");
      const { SPEC } = await import("./species.js");
      for (const [id, seed] of variants) {
        const texture = makeTex(id, SPEC[id], seed).map;
        out["coats/" + id + seed + ".png"] = texture.image.toDataURL().split(",")[1];
      }
      for (const id of new Set([...ORDER, ...Object.keys(rigs), ...Object.keys(props)])) {
        const o = props[id]
          ? props[id]()
          : rigs[id]
            ? rigged(await preload(id), 1, false, undefined, id)
            : buildAnimal(id, 1, false, true);
        if (ORDER.includes(id) && !rigs[id]) animate(o, 0.016);
        o.rotation.y = props[id] ? -0.53 : -0.628;
        scene.add(o);
        const box = new T.Box3().setFromObject(o, true),
          mid = box.getCenter(new T.Vector3()),
          size = box.getSize(new T.Vector3());
        const r = Math.max(size.x, size.y + size.z * 0.16) * 0.53;
        Object.assign(cam, { left: -r, right: r, top: r, bottom: -r });
        cam.position.copy(mid).add(new T.Vector3(0, props[id] ? 4.5 : 1.65, 10));
        cam.lookAt(mid);
        cam.updateProjectionMatrix();
        renderer.render(scene, cam);
        out["sprites/" + id + ".webp"] = renderer.domElement.toDataURL("image/webp", 0.94).split(",")[1];
        scene.remove(o);
      }
      return out;
    });
    const folder = path.join(__dirname, "../look-test");
    for (const dir of ["sprites", "coats"]) await fs.mkdir(path.join(folder, dir), { recursive: true });

    for (const [id, b] of Object.entries(files)) {
      if (!/^(sprites\/[a-zA-Z]+\.webp|coats\/[a-z]+[0-2]\.png)$/.test(id)) throw Error("Invalid sprite name");
      await fs.writeFile(path.join(folder, id), Buffer.from(b, "base64"));
    }
    console.log(Object.keys(files).length, "sprites y pelajes");
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
