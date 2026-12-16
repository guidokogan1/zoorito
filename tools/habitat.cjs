// Probar la decoración en un documento aislado sin cargar el parque 3D.
const { chromium } = require("playwright");
async function main() {
  const url = new URL(process.argv[2] || "http://127.0.0.1:3000/");
  if (!["localhost", "127.0.0.1"].includes(url.hostname)) throw Error("Usá un servidor local");
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    await page.route(url.href, (r) =>
      r.fulfill({
        contentType: "text/html",
        body: '<script type="importmap">{"imports":{"three":"./lib/three.module.min.js"}}</script>',
      }),
    );
    await page.goto(url.href);
    await page.evaluate(async () => {
      const check = (ok, message) => {
        if (!ok) throw Error(message);
      };
      const { Group } = await import("three");
      const { props, dress, landmarkAt, revealAnimals } = await import("./habitat.js");
      const group = new Group();
      const world = {
        at: (c, r) => [2 * c, 2 * r],
        ground: () => "pasto",
        height: () => 0.24,
        busy: () => false,
      };
      const { createCareView } = await import("./care-view.js");
      const { care } = await import("./content/care.js");
      const view = createCareView({ ...world, factories: props });
      for (const t of Object.keys(care)) {
        const preview = view({ c: 2, r: 1, t });
        const placed = view({ c: 2, r: 1, t });
        check(
          preview !== placed && preview.isMesh && preview.geometry === placed.geometry,
          t + " necesita dos instancias",
        );
        check(
          preview.position.equals(placed.position) && preview.rotation.equals(placed.rotation),
          t + " cambió al confirmar",
        );
        check(placed.position.y === world.height(), t + " no respeta el terreno");
      }
      const draw = (biome, w, h, busy = world.busy) => {
        const e = { id: 1, c0: 0, r0: 0, w, h };
        dress(group, [{ e, biome }], { ...world, busy });
        return group.children.filter((m) => m.userData.obstacle);
      };
      const biomes = ["farm", "forest", "mountain", "desert", "jungle", "arctic", "savanna", "swamp"];
      for (const biome of biomes) {
        check(draw(biome, 4, 3).length === 0, biome);
        for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) check(!landmarkAt(c, r), biome);
        const marks = draw(biome, 8, 8);
        check(marks.length, biome);
        const positions = marks.map((m) => m.position.toArray());
        const [first] = marks;
        const animal = { root: { position: first.position.clone() } };
        animal.root.position.z -= 0.5;
        revealAnimals(group, [animal], 0, false);
        check(first.material.transparent, biome);
        revealAnimals(group, [animal], Math.PI, false);
        check(!first.material.transparent, biome);
        check(JSON.stringify(marks.map((m) => m.position.toArray())) === JSON.stringify(positions), biome);
        const busy = (c, r) =>
          c === Math.round(first.position.x / 2) && r === Math.round(first.position.z / 2);
        const remaining = draw(biome, 8, 8, busy);
        check(
          JSON.stringify(remaining.map((m) => m.position.toArray())) === JSON.stringify(positions.slice(1)),
          biome,
        );
      }
      const [barn] = draw("farm", 5, 5);
      check(barn.position.x < 1 && barn.position.z < 1, "Establo fuera de la esquina");
      check(!draw("farm", 5, 5, (c, r) => c === 1 && r === 1).length, "Establo superpuesto");
    });
  } finally {
    await browser.close();
  }
  console.log("OK — 8 biomas, corrales chicos, visibilidad y prioridad de los objetos");
}
main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
