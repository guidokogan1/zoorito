const { chromium } = require("playwright");
const fs = require("node:fs/promises"),
  path = require("node:path");

const SIZE = 192;

async function main() {
  const url = new URL(process.argv[2] || "http://127.0.0.1:3000/");
  if (!["127.0.0.1", "localhost"].includes(url.hostname)) throw Error("Use a local preview");
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  try {
    const page = await browser.newPage();
    page.on("pageerror", (e) => console.error(e.message));
    await page.route("**/avatars.html", (r) =>
      r.fulfill({ contentType: "text/html", body: '<script type="importmap">{"imports":{"three":"./lib/three.module.min.js"}}</script>' }),
    );
    await page.goto(new URL("avatars.html", url).href);
    const heads = await page.evaluate(async (size) => {
      const T = await import("three");
      const { ORDER, buildAnimal } = await import("./menagerie.js");
      const scene = new T.Scene(),
        renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;
      renderer.setSize(size * 2, size * 2);
      const key = new T.DirectionalLight("#fff1d2", 2.3),
        fill = new T.DirectionalLight("#d3e5ff", 0.7);
      key.position.set(5, 8, 5);
      fill.position.set(-8, 5, 8);
      scene.add(new T.HemisphereLight("#fffcf2", "#b09a70", 1.6), key, fill);
      const small = document.createElement("canvas");
      small.width = small.height = size;
      const ink = small.getContext("2d");
      ink.imageSmoothingQuality = "high";
      const out = {};
      for (const id of ORDER) {
        const animal = buildAnimal(id, ["leon", "ibice", "okapi"].includes(id) ? 8 : 1, false, true);
        animal.rotation.y = -0.75;
        scene.add(animal);
        animal.updateMatrixWorld(true);
        const box = new T.Box3(),
          at = new T.Vector3(),
          head = animal.userData.hg;
        animal.traverse((mesh) => {
          if (!mesh.isSkinnedMesh) return;
          const bone = mesh.skeleton.bones.indexOf(head),
            { skinIndex, skinWeight, position } = mesh.geometry.attributes;
          for (let i = 0; i < position.count; i++) {
            let share = 0;
            for (let k = 0; k < 4; k++) if (skinIndex.getComponent(i, k) === bone) share += skinWeight.getComponent(i, k);
            if (share > 0.75) box.expandByPoint(mesh.getVertexPosition(i, at).applyMatrix4(mesh.matrixWorld));
          }
        });
        const mid = box.getCenter(new T.Vector3()),
          span = box.getSize(new T.Vector3()),
          reach = Math.max(Math.hypot(span.x, span.z) * 0.5, span.y * 0.5) * 1.24;
        mid.y += reach * 0.1;
        const eye = new T.OrthographicCamera(-reach, reach, reach, -reach, 0.01, 60);
        eye.position.copy(mid).add(new T.Vector3(0, 3, 12));
        eye.lookAt(mid);
        renderer.render(scene, eye);
        ink.clearRect(0, 0, size, size);
        ink.drawImage(renderer.domElement, 0, 0, size, size);
        out[id] = small.toDataURL("image/webp", 0.86).split(",")[1];
        scene.remove(animal);
      }
      return out;
    }, SIZE);
    const folder = path.join(__dirname, "..", "look-test", "avatars");
    for (const [id, data] of Object.entries(heads)) await fs.writeFile(path.join(folder, id + ".webp"), Buffer.from(data, "base64"));
    console.log(Object.keys(heads).length + " retratos");
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
