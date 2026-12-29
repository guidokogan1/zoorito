const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const [host, port, device = "phone", out = "critics-out", quality = "minima"] = process.argv.slice(2);
const DEVICES = {
  phone: { viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true },
  side: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true },
  desk: { viewport: { width: 1280, height: 760 } },
};
const touch = !!DEVICES[device].hasTouch;
const SETTLE_MS = 450;
const errors = [];
let shots = 0;
let page;

function takeClock() {
  let queue = [];
  let id = 0;
  let live = true;
  const frame = window.requestAnimationFrame.bind(window);
  const proto = WebGL2RenderingContext.prototype;
  let blind = false;
  for (const name of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) {
    const draw = proto[name];
    proto[name] = function (...args) {
      return blind ? undefined : draw.apply(this, args);
    };
  }
  window.requestAnimationFrame = (call) => {
    queue.push({ id: ++id, call });
    return id;
  };
  window.cancelAnimationFrame = (gone) => {
    queue = queue.filter((one) => one.id !== gone);
  };
  const step = () => new Promise((done) => frame((now) => {
    const due = queue;
    queue = [];
    for (const one of due) one.call(now);
    done();
  }));
  const pump = async (ms, hidden) => {
    blind = hidden;
    const start = performance.now();
    do await step();
    while (performance.now() - start < ms);
    blind = false;
  };
  window.playFor = async (ms) => {
    if (ms > 600) await pump(ms - 300, true);
    await pump(Math.min(ms, 300), false);
  };
  window.holdGame = () => {
    live = false;
  };
  (async () => {
    while (live) await step();
  })();
}

function readScreen() {
  const seen = [];
  const at = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 3 || r.height < 3) return null;
    const x = Math.round(r.left + r.width / 2);
    const y = Math.round(r.top + r.height / 2);
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return null;
    const top = document.elementFromPoint(x, y);
    return top && (el === top || el.contains(top) || top.contains(el)) ? [x, y] : null;
  };
  for (const el of document.querySelectorAll("button, [role=button], [role=tab], input, a[href]")) {
    const spot = at(el);
    const name = (el.ariaLabel || el.innerText || el.placeholder || el.id).replace(/\s+/g, " ").trim();
    if (spot) seen.push(`[${spot}] ${name.slice(0, 60)}${el.disabled ? " (apagado)" : ""}`);
  }
  return "BOTONES\n" + seen.join("\n") + "\nTEXTO\n" + document.body.innerText.replace(/\n+/g, " · ").slice(0, 1800);
}

const play = (ms) => page.evaluate((t) => window.playFor(t), ms);
const cells = (args) => args.map(Number);

const COMMANDS = {
  async tap(args) {
    const [x, y] = cells(args);
    await (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
  },
  async drag(args) {
    const [x0, y0, x1, y1] = cells(args);
    const steps = 8;
    const between = (i) => ({ x: x0 + ((x1 - x0) * i) / steps, y: y0 + ((y1 - y0) * i) / steps });
    if (!touch) {
      await page.mouse.move(x0, y0);
      await page.mouse.down();
      for (let i = 1; i <= steps; i++) {
        await page.mouse.move(between(i).x, between(i).y);
        await play(30);
      }
      await page.mouse.up();
      return;
    }
    const cdp = await page.context().newCDPSession(page);
    const send = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    await send("touchStart", [between(0)]);
    for (let i = 1; i <= steps; i++) {
      await send("touchMove", [between(i)]);
      await play(30);
    }
    await send("touchEnd", []);
  },
  hover: ([x, y]) => page.mouse.move(+x, +y),
  wheel: ([dy]) => page.mouse.wheel(0, +dy),
  key: ([name]) => page.keyboard.press(name),
  type: (words) => page.keyboard.type(words.join(" ")),
  wait: ([seconds]) => play(Math.min(45, +seconds) * 1000),
  size: ([width, height]) => page.setViewportSize({ width: +width, height: +height }),
  level: ([n]) => page.evaluate((lv) => window.__zoo.goLevel(lv === "free" ? lv : +lv - 1, true), n),
  back: () => page.goBack().then(() => {}, () => {}),
  reload: () => open(),
  look: () => page.evaluate(readScreen),
  async shot() {
    const file = path.join(out, `${String(++shots).padStart(3, "0")}.png`);
    await page.screenshot({ path: file });
    return file;
  },
  async film([frames = 6]) {
    const files = [];
    for (let i = 0; i < Math.min(10, +frames); i++) {
      files.push(await COMMANDS.shot());
      await play(100);
    }
    return files.join("\n");
  },
};
const STILL = ["look", "shot", "film", "wait", "hover"];

async function open() {
  await page.goto(`${host}/index.html?dev&calidad=${quality}`);
  await page.waitForFunction(() => window.__zoo && getComputedStyle(document.getElementById("load")).display === "none", null, { timeout: 90000, polling: 200 });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.holdGame());
}

async function run(line) {
  const [name, ...args] = line.trim().split(/\s+/);
  if (!COMMANDS[name]) return `no existe "${name}". Hay: ${Object.keys(COMMANDS).join(" ")}`;
  const said = await COMMANDS[name](args);
  if (!STILL.includes(name)) await play(SETTLE_MS);
  return typeof said === "string" ? said : "";
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  page = await (await browser.newContext(DEVICES[device])).newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => r.status() === 404 && errors.push("404 " + r.url()));
  await page.addInitScript(takeClock);
  if (!process.env.FRESH)
    await page.addInitScript(() => {
      if (localStorage["zoorito-v5-prog"]) return;
      const stars = Object.fromEntries(Array.from({ length: 69 }, (_, i) => [i, 3]));
      localStorage["zoorito-v5-prog"] = JSON.stringify({ seen: true, stars });
      localStorage["zoorito-v5-news"] = '"2812r"';
    });
  await open();
  let turn = Promise.resolve();
  http
    .createServer((req, res) => {
      let body = "";
      req.on("data", (part) => (body += part));
      req.on("end", () => {
        turn = turn.then(async () => {
          const said = [];
          for (const line of body.split("\n").filter((one) => one.trim())) said.push(await run(line).catch((e) => "FALLÓ " + e.message.slice(0, 200)));
          if (errors.length) said.push("ERRORES DEL JUEGO: " + errors.splice(0).join(" | "));
          res.end(said.filter(Boolean).join("\n") + "\n");
        });
      });
    })
    .listen(+port, "127.0.0.1", () => console.log("listo"));
})().catch((e) => {
  console.log(e.message);
  process.exit(1);
});
