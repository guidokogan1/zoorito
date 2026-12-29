const { chromium } = require("playwright");
const fs = require("node:fs/promises"),
  path = require("node:path");

const ICONS = [
  { file: "icon-32.png", size: 32, corner: 0.24 },
  { file: "icon-192.png", size: 192, corner: 0.24 },
  { file: "apple-touch-icon.png", size: 180, corner: 0 },
  { file: "icon-512.png", size: 512, corner: 0.24 },
  { file: "icon-maskable-512.png", size: 512, corner: 0, inset: 0.1 },
];

async function main() {
  const url = new URL(process.argv[2] || "http://127.0.0.1:3000/");
  if (!["127.0.0.1", "localhost"].includes(url.hostname)) throw Error("Use a local preview");
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  try {
    const page = await browser.newPage();
    page.on("pageerror", (e) => console.error(e.message));
    await page.route("**/icon.html", (r) =>
      r.fulfill({ contentType: "text/html", body: '<script type="importmap">{"imports":{"three":"./lib/three.module.min.js"}}</script>' }),
    );
    await page.goto(new URL("icon.html", url).href);
    const icons = await page.evaluate(async (wanted) => {
      const T = await import("three");
      const { buildAnimal } = await import("./menagerie.js");
      const scene = new T.Scene(),
        renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.3;
      renderer.setSize(1024, 1024);
      const key = new T.DirectionalLight("#fff1d2", 2.5),
        fill = new T.DirectionalLight("#d3e5ff", 0.8);
      key.position.set(5, 8, 7);
      fill.position.set(-8, 5, 8);
      const lion = buildAnimal("leon", 8, false, true);
      lion.rotation.y = -1.44;
      scene.add(new T.HemisphereLight("#fffcf2", "#b09a70", 1.7), key, fill, lion);
      lion.updateMatrixWorld(true);
      const box = new T.Box3(),
        at = new T.Vector3(),
        head = lion.userData.hg;
      lion.traverse((mesh) => {
        if (!mesh.isSkinnedMesh) return;
        const bone = mesh.skeleton.bones.indexOf(head),
          { skinIndex, skinWeight, position } = mesh.geometry.attributes;
        for (let i = 0; i < position.count; i++)
          for (let k = 0; k < 4; k++)
            if (skinIndex.getComponent(i, k) === bone && skinWeight.getComponent(i, k) > 0.75) box.expandByPoint(mesh.getVertexPosition(i, at).applyMatrix4(mesh.matrixWorld));
      });
      const mid = box.getCenter(new T.Vector3()),
        span = box.getSize(new T.Vector3()),
        reach = Math.max(span.x, span.y) * 0.68;
      mid.y -= span.y * 0.1;
      const eye = new T.OrthographicCamera(-reach, reach, reach, -reach, 0.01, 60);
      eye.position.copy(mid).add(new T.Vector3(0, 1.6, 12));
      eye.lookAt(mid);
      renderer.render(scene, eye);
      return wanted.map(({ file, size, corner, inset = 0 }) => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const ink = canvas.getContext("2d");
        ink.imageSmoothingQuality = "high";
        ink.beginPath();
        ink.roundRect(0, 0, size, size, size * corner);
        ink.clip();
        ink.fillStyle = "#3f9b2f";
        ink.fillRect(0, 0, size, size);
        const gap = size * inset;
        ink.drawImage(renderer.domElement, gap, gap * 2, size - gap * 2, size - gap * 2);
        return { file, data: canvas.toDataURL("image/png").split(",")[1] };
      });
    }, ICONS);
    const out = path.join(__dirname, "../look-test/m");
    for (const { file, data } of icons) await fs.writeFile(path.join(out, file), Buffer.from(data, "base64"));
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
