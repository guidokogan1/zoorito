import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { existsSync, readFileSync, statSync } from "node:fs";

const site = new URL("../look-test/", import.meta.url);
const read = (file) => readFileSync(new URL(file, site), "utf8");
const page = read("index.html");
const head = page.slice(0, page.indexOf("</head>"));
const tag = (name) => head.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`))?.[1];
const pngSize = (file) => {
  const bytes = readFileSync(new URL(file, site));
  return bytes.readUInt32BE(16) + "x" + bytes.readUInt32BE(20);
};
const jpegSize = (file) => {
  const bytes = readFileSync(new URL(file, site));
  let at = 2;
  while (![0xc0, 0xc2].includes(bytes[at + 1])) at += 2 + bytes.readUInt16BE(at + 2);
  return bytes.readUInt16BE(at + 7) + "x" + bytes.readUInt16BE(at + 5);
};

test("el enlace compartido trae título, texto e imagen", () => {
  const title = head.match(/<title>([^<]*)/)[1];
  assert.equal(title, "Zoorito: construye y cuida tu zoo en 3D");
  assert.equal(tag("og:title"), title);
  assert.equal(tag("og:description"), tag("description"));
  assert.ok(tag("description").length <= 160);
  assert.equal(tag("twitter:card"), "summary_large_image");
  assert.equal(tag("og:image"), tag("og:url") + "m/compartir.jpg");
  assert.equal(jpegSize("m/compartir.jpg"), tag("og:image:width") + "x" + tag("og:image:height"));
  assert.ok(statSync(new URL("m/compartir.jpg", site)).size < 300_000);
  assert.ok(head.indexOf("charset") < head.indexOf("<link"));
  assert.ok(head.indexOf("importmap") < head.indexOf("modulepreload"));
});

test("el manifiesto apunta a íconos que existen y tienen ese tamaño", () => {
  assert.match(head, /<link rel="manifest" href="manifest\.webmanifest">/);
  const { icons, display, theme_color } = JSON.parse(read("manifest.webmanifest"));
  assert.equal(display, "standalone");
  assert.equal(theme_color, tag("theme-color"));
  for (const { src, sizes } of icons) assert.equal(pngSize(src), sizes, src);
  assert.ok(icons.some(({ purpose }) => purpose === "maskable"));
});

test("la página 404 funciona desde cualquier dirección y las internas siguen afuera", () => {
  const lost = read("404.html");
  const links = [...lost.matchAll(/(?:href|src)="([^"]*)"/g)].map(([, url]) => url);
  for (const url of links) {
    assert.ok(url.startsWith("/"), url);
    if (url !== "/") assert.ok(existsSync(new URL("." + url, site)), url);
  }
  assert.match(read("robots.txt"), /User-agent: \*\nAllow: \//);
  assert.deepEqual(read(".vercelignore").trim().split("\n"), ["ui-lab", "gen.html", "system.html", "corrales.html", "objetos.html", "escaparate.html"]);
});

test("las imágenes se guardan un día y el código se revisa siempre", () => {
  const [safety, images] = JSON.parse(read("vercel.json")).headers;
  assert.equal(safety.source, "/(.*)");
  assert.ok(safety.headers.every(({ key }) => key !== "Cache-Control"));
  assert.equal(images.headers[0].value, "public, max-age=86400, stale-while-revalidate=604800");
  const caught = new RegExp("^" + images.source + "$");
  assert.ok(caught.test("/sprites/vaca.webp"));
  for (const url of ["/index.html", "/mobile.css", "/menagerie.js", "/content/strings.js", "/lib/firebase.js"]) assert.ok(!caught.test(url), url);
});

test("los créditos dicen lo que el juego usa", () => {
  const credits = read("ui/game.js");
  assert.doesNotMatch(credits, /Quaternius/);
  for (const name of ["hechos con código para Zoorito", "Three.js", "Phosphor", "game-icons.net", "elevenlabs.io"]) assert.ok(credits.includes(name), name);
});

function curtain({ maps = true, draws = true, save = false, probe = () => new Promise(() => {}) } = {}) {
  const code = page.match(/<script>\n(window\.zooLoad=[\s\S]*?)<\/script>/)[1];
  const listeners = {};
  const timers = [];
  let now = 0;
  let files = 0;
  const element = () => ({
    dataset: {},
    attributes: {},
    innerHTML: "",
    style: {},
    children: [],
    classList: { list: new Set(), add(name) { this.list.add(name); }, contains(name) { return this.list.has(name); }, toggle() {} },
    setAttribute(name, value) { this.attributes[name] = value; },
    removeAttribute(name) { delete this.attributes[name]; },
  });
  const parts = { load: element(), loadTrail: element(), loadFail: element() };
  const later = (job, wait, every) => timers.push({ job, at: now + wait, every: every && wait }) - 1;
  const world = {
    document: { getElementById: (id) => parts[id], createElement: () => ({ getContext: () => (draws ? {} : null) }), documentElement: { dataset: {} } },
    localStorage: { getItem: (key) => (key === "zoorito-v5-prog" && save ? "{}" : null), setItem() {} },
    performance: { getEntriesByType: () => Array.from({ length: files }, () => ({ name: "a.js" })) },
    HTMLScriptElement: { supports: () => maps },
    addEventListener: (name, job) => (listeners[name] = job),
    matchMedia: () => ({ matches: false }),
    setInterval: (job, wait) => later(job, wait, true),
    setTimeout: (job, wait) => later(job, wait),
    clearInterval: (id) => delete timers[id],
    clearTimeout: (id) => delete timers[id],
    fetch: probe,
    Date: { now: () => now },
  };
  world.window = world;
  vm.runInNewContext(code, world);
  const pass = async (seconds, eachSecond = () => {}) => {
    for (let i = 0; i < seconds; i++) {
      eachSecond(i);
      const until = now + 1000;
      while (now < until) {
        now += 120;
        timers.forEach((timer, id) => {
          if (!timer || timer.at > now) return;
          if (timer.every) timer.at = now + timer.every;
          else delete timers[id];
          timer.job();
        });
      }
      await new Promise((done) => setImmediate(done));
    }
  };
  return {
    load: world.zooLoad,
    root: parts.load,
    words: () => parts.loadFail.innerHTML.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
    get why() { return parts.load.dataset.fail; },
    scriptLost: () => listeners.error({ target: { tagName: "SCRIPT" } }),
    fileArrives: () => files++,
    pass,
  };
}

test("si el juego no arranca, la pantalla dice por qué", () => {
  for (const [world, why, words] of [
    [{ draws: false }, "gl", /3D/],
    [{ maps: false }, "old", /muy antiguo/],
    [{}, "other", /No se pudo abrir/],
  ]) {
    const scene = curtain(world);
    scene.load.check();
    assert.equal(scene.why, why);
    assert.match(scene.words(), words);
    assert.match(scene.words(), /Recargar$/);
  }
  const cut = curtain({ save: true });
  cut.scriptLost();
  cut.load.check();
  assert.equal(cut.why, "net");
  assert.match(cut.words(), /Tu partida sigue guardada/);
});

test("un juego que arrancó no muestra el error", () => {
  const scene = curtain();
  scene.load.ready();
  scene.load.check();
  assert.equal(scene.why, undefined);
});

test("una carga lenta que avanza no muestra el error", async () => {
  const scene = curtain({ probe: () => Promise.reject(new Error("offline")) });
  await scene.pass(300, (second) => second % 25 === 0 && scene.fileArrives());
  assert.equal(scene.why, undefined);
});

test("un archivo enorme con conexión viva tampoco lo muestra", async () => {
  const scene = curtain({ probe: () => Promise.resolve({}) });
  await scene.pass(300);
  assert.equal(scene.why, undefined);
});

test("sin conexión lo muestra, y lo quita si la carga sigue", async () => {
  const scene = curtain({ probe: () => Promise.reject(new Error("offline")) });
  await scene.pass(40);
  assert.equal(scene.why, "net");
  scene.fileArrives();
  await scene.pass(2);
  assert.equal(scene.why, undefined);
  scene.load.done();
  assert.ok(scene.root.classList.contains("open"));
});
