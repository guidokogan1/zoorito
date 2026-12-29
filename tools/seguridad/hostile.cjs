const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const [only = "", port = 5726, root = path.join(__dirname, "../../look-test")] = process.argv.slice(2);
const OUT = fs.mkdtempSync(path.join(require("os").tmpdir(), "zoorito-seguridad-"));
const HOST = `http://127.0.0.1:${port}`;
if (process.env.CSP_NEXT) process.nextTick(() => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const hashes = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${require("crypto").createHash("sha256").update(m[1]).digest("base64")}'`);
  headers["Content-Security-Policy"] = `default-src 'self'; script-src 'self' https://apis.google.com ${hashes.join(" ")}; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' blob: data: https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com; frame-src https://zoorito-b0a57.firebaseapp.com; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`;
});
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".glb": "model/gltf-binary", ".mp3": "audio/mpeg" };
const headers = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(root, "vercel.json"))).headers[0].headers.map((h) => [h.key, h.value]));
const server = http.createServer((req, res) => {
  let file = path.join(root, path.normalize(decodeURIComponent(new URL(req.url, HOST).pathname)));
  if (file.endsWith("/")) file += "index.html";
  if (!file.startsWith(root) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { ...headers, "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

const GOOD = { prog: { stars: { 0: 3, 1: 3 }, pass: { 0: 1, 1: 1 }, seen: true }, last: 1 };
const free = (extra) => ({ ...GOOD, last: "free", "free-slots": [{ id: "zoo-1", name: "Hola" }], "free-active": "zoo-1", "s-free-zoo-1": { v: 5, lv: "free", money: 100, spent: 0, earned: 0, encs: [], terr: {}, objs: [], deco: [], paths: {}, anims: [], nid: 10, got: [], ...extra } });
const SAVES = {
  control: GOOD,
  controlFree: free({}),
  lastOutOfRange: { ...GOOD, last: 999 },
  lastIsMethodName: { ...GOOD, last: "map" },
  progNullStars: { ...GOOD, prog: { stars: { 0: 3 }, pass: 5, seen: true } },
  slotsNumber: { ...GOOD, "free-active": { a: 1 } },
  animsNotArray: free({ anims: 5 }),
  encsNull: free({ encs: null }),
  animUnknown: free({ encs: [{ id: 1, c0: 1, r0: 1, w: 4, h: 4 }], anims: [{ id: 2, enc: 1, sp: "constructor" }] }),
  objUnknown: free({ objs: [{ t: "nada", c: 2, r: 2 }] }),
  hugePlot: free({ W: 4000, H: 4000 }),
  hugePen: free({ encs: [{ id: 1, c0: 0, r0: 0, w: 3000, h: 3000 }] }),
  protoKeys: { ...GOOD, "s-1": JSON.parse('{"v":5,"__proto__":{"polluted":1},"terr":{"__proto__":{"polluted":1}}}') },
};

const FRAME = "<iframe srcdoc='<script>parent.__pwned={token:null,game:Object.keys(parent.localStorage)};const q=parent.indexedDB.open(\"firebaseLocalStorageDb\");q.onsuccess=()=>{q.result.transaction(\"firebaseLocalStorage\").objectStore(\"firebaseLocalStorage\").getAll().onsuccess=e=>parent.__pwned.token=e.target.result[0].value}</script>'></iframe>";
const URLS = {
  uiLab: "/ui-lab/?d=a&s=" + encodeURIComponent('">' + FRAME),
  uiLabInline: "/ui-lab/?d=a&s=" + encodeURIComponent('"><img src=x onerror="window.__pwned=1">'),
};

const results = [];
const note = (...row) => { results.push(row); console.log(row.map((v) => (typeof v === "string" ? v : JSON.stringify(v))).join(" | ")); };

(async () => {
  await new Promise((ok) => server.listen(port, "127.0.0.1", ok));
  const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const outside = new Set();
  const visit = async (seed) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 700 } });
    await context.route((url) => url.hostname !== "127.0.0.1", (route) => { outside.add(new URL(route.request().url()).hostname); return route.abort(); });
    const page = await context.newPage();
    page.troubles = [];
    page.on("pageerror", (e) => page.troubles.push(e.message.slice(0, 110)));
    page.on("console", (m) => /Content Security/.test(m.text()) && page.troubles.push("CSP: " + m.text().slice(0, 90)));
    await page.goto(HOST + "/privacidad.html");
    await page.evaluate(seed.run, seed.arg);
    return page;
  };
  const token = { run: () => new Promise((ok) => {
    localStorage.setItem("zoorito-v5-prog", "{}");
    const ask = indexedDB.open("firebaseLocalStorageDb", 1);
    ask.onupgradeneeded = () => ask.result.createObjectStore("firebaseLocalStorage", { keyPath: "fbase_key" });
    ask.onsuccess = () => { const t = ask.result.transaction("firebaseLocalStorage", "readwrite"); t.objectStore("firebaseLocalStorage").put({ fbase_key: "k", value: "FAKE-REFRESH-TOKEN" }); t.oncomplete = () => { ask.result.close(); ok(); }; };
  }) };
  const want = (name) => !only || name.includes(only);

  for (const [name, url] of Object.entries(URLS)) {
    if (!want("url:" + name)) continue;
    const page = await visit(token);
    await page.goto(HOST + url);
    await page.waitForTimeout(1500);
    note("url:" + name, await page.evaluate(() => window.__pwned ?? null), page.troubles);
    await page.context().close();
  }

  if (want("catalog")) {
    const page = await visit(token);
    const pages = await page.evaluate(async () => { const { pages } = await import("/ui/playbooks.js"); const own = pages || (await import("/ui/stories.js")).pages || {}; return Object.entries(own).map(([id, p]) => [id, Object.entries(p.fields || {}).filter(([, v]) => typeof v === "string").map(([k]) => k)]); });
    const hit = [];
    for (const [id, fields] of pages) for (const field of fields) {
      await page.goto(HOST + "/system.html?" + id + field + "#" + id + "/x?" + field + "=" + encodeURIComponent('"><i data-evil></i>'));
      await page.waitForTimeout(250);
      if (await page.evaluate(() => !!document.querySelector("[data-evil]"))) hit.push(id + "." + field);
    }
    note("catalog", pages.filter(([, f]) => f.length), { hit }, page.troubles.slice(0, 3));
    await page.context().close();
  }

  for (const [name, game] of Object.entries(SAVES)) {
    if (!want("save:" + name)) continue;
    const page = await visit({ arg: JSON.stringify({ app: "zoorito", format: 1, savedAt: 1, game }), run: async (text) => {
      const { readGame } = await import("/backup.js");
      const { migrateSave } = await import("/save-schema.js");
      const back = readGame(text, { canLoad: (v) => !!migrateSave(v) });
      window.took = back.error || "accepted";
      for (const [k, v] of Object.entries(back.entries || {})) localStorage.setItem("zoorito-v5-" + k, JSON.stringify(v));
    } });
    const took = await page.evaluate(() => window.took);
    const start = Date.now();
    await page.goto(HOST + "/index.html?dev&calidad=minima", { waitUntil: "commit" });
    const opened = await page.waitForSelector("#load.open", { state: "attached", timeout: 30000 }).then(() => true, () => false);
    if (opened) await Promise.race([page.waitForTimeout(700), new Promise((r) => setTimeout(r, 6000))]);
    const limit = (job, ms = 9000) => Promise.race([job.catch((e) => "err " + e.message.slice(0, 40)), new Promise((r) => setTimeout(r, ms, "HUNG"))]);
    const alive = await limit(page.evaluate(() => new Promise((ok) => { const from = window.__zoo?.S()?.gt; setTimeout(() => ok({ map: !!document.querySelector(".open .isle-gl, .open #isleGl"), level: window.__zoo?.S()?.lv ?? null, clock: [from ?? null, window.__zoo?.S()?.gt ?? null], frames: window.__zoo?.renderInfo ? "ok" : "no" }), 1500); })));
    const canReachSettings = await limit(page.evaluate(() => { const b = document.getElementById("masB"); b?.click(); return !!document.querySelector("[data-mrow],.zu-dialog") || document.body.innerText.includes("Ajustes"); }));
    await limit(page.screenshot({ path: path.join(OUT, name + ".png"), timeout: 8000 }));
    note("save:" + name, took, { alive, canReachSettings }, opened ? "curtain opens" : "NEVER OPENS", ((Date.now() - start) / 1000).toFixed(1) + "s", [...new Set(page.troubles)].slice(0, 2));
    await Promise.race([page.context().close().catch(() => {}), new Promise((r) => setTimeout(r, 4000))]);
  }
  note("hosts asked (all blocked)", [...outside]);
  fs.writeFileSync(path.join(OUT, "results-" + (only.replace(/\W/g, "") || "all") + ".json"), JSON.stringify(results, null, 1));
  await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 4000))]);
  process.exit(0);
})();
