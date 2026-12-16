// Todas las variantes se ejecutan con los mismos datos que muestra el playground.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
async function verify() {
  const { stories, argsFor } = await import("../look-test/ui/stories.js");
  const { pages } = await import("../look-test/ui/playbooks.js");
  assert.deepEqual(Object.keys(stories).sort(), Object.keys(pages).sort());
  for (const [id, cases] of Object.entries(stories)) {
    assert.ok(cases.length);
    assert.equal(new Set(cases.map((c) => c.key)).size, cases.length);
    for (const story of cases) {
      assert.ok(/^[a-z]+$/.test(story.key) && story.key !== "comparar" && story.title && story.expect);
      for (const [name, value] of Object.entries(story.props)) {
        const field = pages[id].fields[name];
        assert.ok(
          typeof field === "object" ? Object.hasOwn(field, value) : typeof field === typeof value,
          id + "/" + story.key + "/" + name,
        );
      }
    }
  }
  const url = new URL("system.html", process.argv[2] || "http://127.0.0.1:3000/");
  assert.ok(["localhost", "127.0.0.1"].includes(url.hostname));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const width of [320, 390, 1280]) {
      const page = await browser.newPage({
        viewport: { width, height: 800 },
        hasTouch: width < 500,
        isMobile: width < 500,
        permissions: ["clipboard-read", "clipboard-write"],
      });
      page.setDefaultTimeout(10000);
      const issues = [];
      page.on("pageerror", (e) => issues.push(e.message));
      page.on("response", (r) => {
        if (r.status() >= 400) issues.push(r.url());
      });
      await page.goto(url.href);
      assert.equal(await page.locator(".overview article").count(), Object.keys(pages).length);
      const count = await page.evaluate(async () => {
        const { stories, argsFor } = await import("./ui/stories.js");
        const { care } = await import("./content/care.js");
        let count = 0,
          route = "";
        function check(ok, message) {
          if (!ok) throw Error(route + " · " + message);
        }
        async function go(path) {
          route = path;
          await new Promise((done) => {
            addEventListener("hashchange", done, { once: true });
            location.hash = path;
          });
          check(document.documentElement.scrollWidth <= innerWidth, "desborde horizontal");
        }
        for (const [id, cases] of Object.entries(stories)) {
          await go(id + "/comparar");
          const cards = document.querySelectorAll("article");
          check(cards.length === cases.length, "cantidad de variantes");
          for (const [index, story] of cases.entries()) {
            const card = cards[index];
            const path = id + "/" + story.key;
            check(card.querySelector("a").hash === "#" + path, "enlace");
            check(card.querySelector(".stage").childElementCount, "vista vacía");
            check(card.scrollWidth <= card.clientWidth + 1, "tarjeta recortada " + path);
          }
          if (id === "corral") {
            const before = cards[0].querySelector("strong").textContent;
            cards[1].querySelector("[data-label]").click();
            check(
              cards[1].querySelector("strong").textContent === "0" &&
                cards[0].querySelector("strong").textContent === before,
              "aislamiento de saldos",
            );
          }
          for (const story of cases) {
            await go(id + "/" + story.key);
            const el = document.querySelector("#stage");
            const q = (s) => el.querySelector(s);
            const status = () => document.querySelector("#single output").textContent;
            const props = argsFor(id, story);
            check(document.querySelector("#expect").textContent === story.expect, "guía del caso");
            check(el.scrollWidth <= el.clientWidth + 1, "componente recortado");
            for (const [name, value] of Object.entries(props)) {
              const field = document.querySelector('#controls [name="' + name + '"]');
              check(
                typeof value === "boolean" ? field.checked === value : field.value === String(value),
                name,
              );
            }
            switch (id) {
              case "corral": {
                if (!story.cell) q(".board button").click();
                const invalid = ["agua", "ocupado"].includes(story.key);
                const confirm = q("[data-label]");
                check(confirm.disabled === invalid, "validación de casilla");
                confirm.click();
                const success = !invalid && props.money >= care[props.item].price;
                check(
                  Number(q("strong").textContent) === props.money - (success ? care[props.item].price : 0),
                  "saldo",
                );
                if (success) check(q('.board img[src$="/' + props.item + '.webp"]'), "objeto");
                if (story.key === "insuficiente") check(status().includes("plata"), "rechazo");
                break;
              }
              case "velocidad": {
                const active = () => q("[aria-pressed=true]").dataset.sp;
                check(active() === props.speed, "velocidad inicial");
                if (props.speed !== "0") q('[data-sp="0"]').click();
                const resume = props.speed === "0" ? props.resumeSpeed : props.speed;
                check(q('[data-sp="0"]').ariaLabel.includes(resume + "×"), "velocidad anunciada");
                q('[data-sp="0"]').click();
                check(active() === resume && status().includes(resume + "×"), "reanudar");
                break;
              }
              case "boton":
              case "icono": {
                const b = q("button");
                check(
                  b.dataset.size === props.size &&
                    b.dataset.tone === props.tone &&
                    b.disabled === props.disabled,
                  "estilo",
                );
                check(
                  (b.ariaLabel || b.textContent) === props.label && !!q("svg") === !!props.icon,
                  "nombre e ícono",
                );
                b.click();
                check(!!status() !== props.disabled, "acción");
                break;
              }
              case "barra": {
                const b = q("[data-label]");
                check(
                  b.disabled === !props.valid && b.ariaLabel === (props.remove ? "Quitar" : "Confirmar"),
                  "estado",
                );
                b.click();
                check((status() === "Confirmado") === props.valid, "confirmación");
                q("button").click();
                check(status() === "Cancelado", "cancelación");
                break;
              }
              case "grupo":
                check(q("button").disabled === props.disabled, "deshacer");
                q("button:nth-child(2)").click();
                check(status().includes("move"), "mover");
                break;
              case "precio":
                check(
                  el.textContent.includes(props.amount.toLocaleString("es-AR")) &&
                    el.textContent.includes("desde") === props.from &&
                    el.textContent.includes("c/u") === props.perUnit,
                  "importe",
                );
                break;
              case "linea":
              case "barras": {
                const n = props.values
                  .split(",")
                  .filter((s) => s.trim() && Number.isFinite(Number(s))).length;
                check(!/NaN|Infinity/.test(el.innerHTML), "valores inválidos");
                if (!n) check(q("text")?.textContent === "Sin datos", "vacío");
                else if (id === "barras")
                  check(el.querySelectorAll("rect").length === n, "cantidad de barras");
                else
                  check(
                    n === 1 ? q("circle") : q("polyline").getAttribute("points").split(" ").length === n,
                    "serie",
                  );
                if (story.key === "mixto") check(status().includes("omitieron"), "aviso");
                break;
              }
              case "iconos":
              case "tokens":
                if (story.key === "vacio")
                  check(!q("button") && el.textContent.includes("Sin coincidencias"), "vacío");
                else {
                  check(q("button").textContent.includes(props.search), "filtro");
                  if (id === "iconos") check(q("svg").getAttribute("width") === props.pixels, "tamaño");
                }
                break;
              default:
                throw Error("Falta prueba para " + id);
            }
            count++;
          }
        }
        return count;
      });
      await page.goto(url.href + "#velocidad/reanudar");
      const pause = page.locator('#stage [data-sp="0"]');
      await pause.focus();
      await page.keyboard.press("Enter");
      assert.equal(await page.locator("#stage [aria-pressed=true]").getAttribute("data-sp"), "3");
      await page.keyboard.press("Space");
      assert.equal(await pause.getAttribute("aria-label"), "Reanudar a 3×");
      await page.goto(url.href + "#boton/compacto");
      await page.fill("[name=label]", "Árbol & <flor> #1");
      await page.click("#link");
      const link = await page.evaluate(() => navigator.clipboard.readText());
      assert.ok(link.startsWith(url.href + "#boton/compacto?"));
      await page.goto(link);
      await page.reload();
      assert.equal(await page.locator("#stage button").textContent(), "Árbol & <flor> #1");
      await page.click("#compare");
      await page.waitForSelector(".custom");
      assert.equal(await page.locator(".custom button").textContent(), "Árbol & <flor> #1");
      await page.click("#compare");
      await page.waitForSelector("#controls [name=label]");
      assert.equal(await page.inputValue("[name=label]"), "Árbol & <flor> #1");
      await page.click("#reset");
      assert.equal(
        await page.inputValue("[name=label]"),
        argsFor(
          "boton",
          stories.boton.find((s) => s.key === "compacto"),
        ).label,
      );
      assert.deepEqual(issues, []);
      assert.equal(await page.evaluate(() => localStorage.length), 0);
      await page.close();
      console.log("OK ·", count, "casos a", width, "px");
    }
  } finally {
    await browser.close();
  }
}
verify().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
