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
      await page.fill("#find", "animo");
      assert.equal(await page.locator("#collection article:visible").count(), 1);
      await page.fill("#find", "");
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
            const root = el.querySelector(".pattern")?.shadowRoot ?? el;
            const q = (s) => root.querySelector(s);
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
              case "recursos":
                check(
                  q("#money").textContent === props.moneyText &&
                    q("#vis").textContent === String(props.visitors),
                  "recursos",
                );
                q("#zooB").click();
                check(status().includes("Plata"), "abrir caja");
                break;
              case "objetivo":
                check(
                  q("#qp").style.width === props.progress + "%" && q("#qt").textContent === props.goal,
                  "objetivo",
                );
                break;
              case "guia":
                check(
                  !!q(".coach .n") === props.total > 1 && q(".coach").textContent.includes(props.detail),
                  "guía",
                );
                break;
              case "aviso":
                check(q("#toast").textContent === props.detail, "mensaje");
                break;
              case "navegar":
                check(q("[data-mn=anim]").disabled === !props.animals, "bloqueo");
                q("[data-mn=build]").click();
                check(q("[data-mn=build]").ariaPressed === "true", "construir");
                break;
              case "menu":
                check(
                  q("h2").textContent === (props.section === "more" ? "Más" : "Resumen del zoo"),
                  "destino",
                );
                q("[data-mrow]").click();
                check(status().includes("Acción"), "navegar");
                break;
              case "confirmar":
                q(".df .dx").click();
                check(status().includes("Cancelar"), "cancelar");
                q("#confirmAction").click();
                check(status().includes(props.label), "confirmar");
                break;
              case "ajustes":
                check(!!q("[data-new]") === props.saved, "partida guardada");
                q("#tSnd").click();
                check(q("#tSnd").ariaPressed === String(!props.sound), "sonido");
                break;
              case "interruptor":
                q("button").click();
                check(q("button").ariaPressed === String(!props.checked), "cambio de estado");
                break;
              case "catalogo":
                check(
                  q("button").disabled === props.locked &&
                    q("button").classList.contains("poor") === props.poor,
                  "estado de tarjeta",
                );
                q("button").click();
                check(!!status() === !props.locked, "compra bloqueada");
                break;
              case "pestanas":
                check(!!q(".dot") === props.alert && !!q(".n") === !!props.count, "estado de la ficha");
                q("[data-st2=piso]").click();
                check(q("[aria-selected=true]").dataset.st2 === "piso", "cambio de pestaña");
                break;
              case "medidor":
                check(
                  q(".gg b").style.width === (props.have >= props.need ? "100%" : "50%") &&
                    !!q(".bad") === props.have < props.need,
                  "proporción",
                );
                break;
              case "necesidad":
                check(
                  !!q("button") === !!props.action && q("li").textContent.includes(props.detail),
                  "necesidad",
                );
                break;
              case "animo":
                check(q("[role=img]").ariaLabel.includes(props.mood) && !!q("svg"), "gesto");
                break;
              case "entrada":
                check(q("#pMinus").disabled === (props.value === 1), "límite inferior");
                q("#pPlus").click();
                check(q("output").textContent === "$" + (props.value + 1), "incremento");
                break;
              case "fama":
                check(
                  q(".fstars").children.length === 5 &&
                    q(".fstars").lastElementChild.querySelector("b").style.width ===
                      (props.value === 4.5 ? "50%" : "0%"),
                  "fracción",
                );
                break;
              case "tienda":
                check(!!q(".short") === props.balance < props.price, "tickets");
                break;
              case "evento":
                check(
                  q(".ev").classList.contains(props.toneEvent) && q(".tm").textContent === props.time,
                  "tiempo restante",
                );
                break;
              case "inicio":
                if (!props.free) {
                  check(
                    q(".rib h2").textContent === props.title &&
                      q(".lead").textContent === props.detail &&
                      q(".rib").classList.contains("tom") === props.hard,
                    "datos del nivel",
                  );
                  check(
                    [...root.querySelectorAll(".goals li span")].every(
                      (span, i) => span.firstChild.textContent === [props.goal, props.extra, props.bonus][i],
                    ) && root.querySelectorAll(".goals li").length === 3,
                    "tres metas",
                  );
                }
                check(
                  q("#mGo").textContent === (props.free ? "Empezar" : "Jugar") &&
                    !!q(".newt") === props.unlock &&
                    !!q(".goals") === !props.free,
                  "inicio",
                );
                break;
              case "metas":
                check(
                  [...root.querySelectorAll(".gl li")].map((li) => li.classList.contains("done")).join() ===
                    [props.first, props.second, props.third].join(),
                  "orden de metas",
                );
                check(q(".gl li em").textContent === (props.first ? "Hecho" : props.progressText), "avance");
                break;
              case "victoria":
                check(
                  q("#mNext").textContent === (props.next ? "Siguiente nivel" : "Ir a Mi zoo") &&
                    q("#mStay").textContent.startsWith(
                      props.third ? "Seguir" : props.restart ? "Reiniciar" : "Ir por",
                    ),
                  "acciones de victoria",
                );
                break;
              case "derrota":
                check(
                  q("#fRe") && q("#fMap") && q(".hero span").textContent === props.detail,
                  "recuperación",
                );
                break;
              case "carta":
                check(
                  !!q(".crew") === !!props.tickets &&
                    q(".cf p").textContent.includes("15 segundos") === props.warning,
                  "premio y alerta",
                );
                check(
                  q(".cf h3").textContent === (props.customTitle || story.title) || props.warning,
                  "título de carta",
                );
                check(q(".cf").scrollHeight <= q(".cf").clientHeight + 1, "texto cortado");
                q("#cGo").click();
                check(status().includes(q("#cGo").textContent), "acción de carta");
                break;
              case "nivel":
                check(q(".node").disabled === props.locked && !!q(".cur") === props.current, "progreso");
                break;
              case "foto":
                q("#pMode").click();
                check(q("#pMode").textContent !== props.mode, "iluminación");
                break;
              case "corrales":
              case "especie":
              case "objeto":
                check(
                  q("img").src.endsWith("/" + (props.species || props.object) + ".webp") &&
                    q("[data-url]").dataset.url.endsWith(props.species || props.object),
                  "modelo vinculado",
                );
                break;
              default:
                throw Error("Falta prueba para " + id);
            }
            count++;
          }
        }
        return count;
      });
      await page.goto(url.href + "#inicio/primercorral");
      await page.selectOption("#cases select", "elpanda");
      await page.waitForSelector("#stage .rib.tom");
      assert.equal(await page.locator("#stage .rib h2").textContent(), "El panda");
      await page.goto(url.href + "#carta/largo");
      await page.selectOption("#sizeLimit", "280");
      await page.check("#largeType");
      await page.check("#landscape");
      const card = page.locator("#stage .cf");
      assert.ok(
        await card.evaluate(
          (el) =>
            el.offsetWidth <= 280 &&
            el.scrollHeight <= el.clientHeight + 1 &&
            getComputedStyle(el).fontSize === "18px",
        ),
      );
      await page.fill('#controls [name="customTitle"]', "<em>Ensayo</em>");
      assert.equal(await page.locator("#stage .cf h3").textContent(), "<em>Ensayo</em>");
      assert.ok(await page.locator("#stage[data-landscape] .pattern").isVisible());
      await page.goto(url.href + "#pantallas");
      await page.waitForSelector(".screens a");
      const { screens } = await import("../look-test/ui/screens.js");
      const links = await page
        .locator(".screens a")
        .evaluateAll((items) => items.map((a) => a.getAttribute("href")));
      assert.deepEqual(
        links,
        Object.keys(screens).map((id) => "./?demo&pantallas#" + id),
      );
      await page.evaluate(async () =>
        Promise.all(
          Array.from(document.querySelectorAll(".screens img"), (image) => {
            image.loading = "eager";
            return image.decode();
          }),
        ),
      );
      await page.selectOption("#category", "Gestión");
      assert.equal(
        await page.locator(".screens a:visible").count(),
        Object.values(screens).filter(([group]) => group === "Gestión").length,
      );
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
