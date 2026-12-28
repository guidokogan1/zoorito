const { chromium } = require("playwright");
const fs = require("node:fs/promises");
const path = require("node:path");

const SIZE = 384;

async function main() {
  const url = new URL(process.argv[2] || "http://127.0.0.1:3000/");
  if (!["127.0.0.1", "localhost"].includes(url.hostname)) throw Error("Use a local preview");
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  try {
    const page = await browser.newPage();
    page.on("pageerror", (error) => console.error(error.message));
    const body = '<script type="importmap">{"imports":{"three":"./lib/three.module.min.js"}}</script>';
    await page.route("**/cast.html", (route) => route.fulfill({ contentType: "text/html", body }));
    await page.goto(new URL("cast.html", url).href);
    const faces = await page.evaluate(async (size) => {
      const T = await import("three");
      const { CHARACTERS, buildCharacter } = await import("./characters.js");
      const scene = new T.Scene();
      const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;
      renderer.setSize(size * 2, size * 2);
      const sun = new T.DirectionalLight("#fff1d2", 2.4);
      const fill = new T.DirectionalLight("#d3e5ff", 0.7);
      sun.position.set(4, 6, 7);
      fill.position.set(-8, 3, 5);
      scene.add(new T.HemisphereLight("#fffcf2", "#b09a70", 1.6), sun, fill);
      const camera = new T.PerspectiveCamera(18.5, 1, 0.1, 20);
      camera.position.set(0, 1.32, 3.35);
      camera.lookAt(0, 1.2, 0);
      const small = document.createElement("canvas");
      small.width = small.height = size;
      const ink = small.getContext("2d");
      ink.imageSmoothingQuality = "high";
      const out = {};
      for (const id of CHARACTERS) {
        const person = buildCharacter(id);
        scene.add(person);
        renderer.render(scene, camera);
        ink.clearRect(0, 0, size, size);
        ink.drawImage(renderer.domElement, 0, 0, size, size);
        out[id] = small.toDataURL("image/webp", 0.9).split(",")[1];
        scene.remove(person);
      }
      return out;
    }, SIZE);
    const dir = path.join(__dirname, "../look-test/cast");
    await fs.mkdir(dir, { recursive: true });
    for (const [id, data] of Object.entries(faces)) await fs.writeFile(path.join(dir, id + ".webp"), Buffer.from(data, "base64"));
    console.log(Object.keys(faces).length + " personajes");
  } finally {
    await browser.close();
  }
}
main();
