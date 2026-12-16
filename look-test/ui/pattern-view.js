import { eventCards, eventMessage } from "../content/events.js";
import * as UI from "./game.js";
import { Button } from "./components.js";
import { AssetCard, SpeciesChip } from "./assets.js";
import { patternPages, objects, species } from "./patterns.js";

// Aislar los selectores de la escena y los ID que usan los controladores originales.
export function patternView({ id, stage, status, props, code }) {
  const host = document.createElement("div");
  host.className = "pattern";
  const root = host.attachShadow({ mode: "open" });
  const p = { ...props };
  for (const href of ["ui/game.css", "ui/components.css", "mobile.css", "ui/pattern-view.css"]) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    root.append(link);
  }
  const frame = document.createElement("div");
  frame.className = "example-game " + id;
  root.append(frame);
  stage.append(host);
  const q = (s) => frame.querySelector(s);
  const show = (message) => (status.textContent = message);
  function use(name, options) {
    code.textContent =
      "import { " +
      name +
      ' } from "./ui/game.js"\n\nconst html = ' +
      name +
      "(" +
      JSON.stringify(options, null, 2) +
      ")";
    return UI[name](options);
  }
  function draw() {
    const surface = (html) => (frame.innerHTML = html);
    const dialog = (html) => surface('<div class="modal"><div class="box">' + html + "</div></div>");
    switch (id) {
      case "recursos":
        surface(
          '<div class="bar">' +
            use("Resources", {
              money: p.moneyText,
              income: p.income,
              visitors: p.visitors,
              happy: p.happy,
              beauty: p.beauty,
            }) +
            "</div>",
        );
        break;
      case "objetivo":
        surface('<div class="bar">' + use("Objective", { ...p, progress: p.progress / 100 }) + "</div>");
        break;
      case "guia":
        surface('<div class="coach">' + UI.CoachStep(p.step, p.total) + "</div>");
        q(".coach").append(p.detail);
        code.textContent =
          'import { CoachStep } from "./ui/game.js"\n\nCoachStep(' + p.step + ", " + p.total + ")";
        break;
      case "aviso":
        surface('<div role="status" id="toast"></div>');
        q("#toast").textContent = p.detail;
        code.textContent = "say(" + JSON.stringify(p.detail) + ")";
        break;
      case "navegar":
        surface('<nav class="mnav">' + use("Navigation", p) + "</nav>");
        break;
      case "menu": {
        const summary = p.section === "summary";
        const rows = summary
          ? [
              ["zooB", "coin", "Plata", "1.400"],
              ["hapB", "feliz", "Animales felices", "84%"],
              ["visB", "gente", "Visitantes", "26"],
              ["belB", "flor", "Belleza", "36"],
            ]
          : [
              ["fotoB", "cam", "Modo foto"],
              ["rot", "rotr", "Girar la vista", "Dos dedos"],
              ["menuB", "map", "Mapa de niveles"],
              ["gearB", "gear", "Ajustes"],
            ];
        dialog(use("Menu", { title: summary ? "Resumen del zoo" : "Más", rows }));
        break;
      }
      case "confirmar":
        dialog(use("Confirm", p));
        break;
      case "ajustes":
        frame.classList.toggle("big", p.big);
        dialog(use("Settings", p));
        break;
      case "interruptor":
        surface(use("Toggle", { ...p, id: "toggle" }));
        break;
      case "pestanas":
        surface(use("Tabs", p));
        break;
      case "medidor":
        surface(use("Meter", p));
        break;
      case "necesidad": {
        const actionHtml = p.action ? Button({ label: p.action, size: "compact" }).outerHTML : "";
        surface('<ul class="probs">' + use("Need", { detail: p.detail, actionHtml }) + "</ul>");
        break;
      }
      case "animo":
        surface(UI.faceSvg(p.mood, p.badge === "none" ? undefined : p.badge));
        frame.setAttribute("role", "img");
        frame.setAttribute("aria-label", p.mood + (p.badge === "none" ? "" : " · " + p.badge));
        code.textContent =
          'import { faceSvg } from "./ui/game.js"\n\nfaceSvg(' +
          JSON.stringify(p.mood) +
          ", " +
          (p.badge === "none" ? "undefined" : JSON.stringify(p.badge)) +
          ")";
        break;
      case "entrada":
        surface(use("Stepper", { value: Math.max(1, Math.floor(p.value)) }));
        break;
      case "fama":
        surface(use("Fame", { value: Math.min(5, p.value) }));
        break;
      case "tienda":
        surface(
          '<div class="shop"><div class="item">' + use("Tickets", { key: "pack", ...p }) + "</div></div>",
        );
        break;
      case "evento":
        surface(
          '<div class="ev on ' +
            p.toneEvent +
            '">' +
            use("EventBanner", {
              title: p.title,
              detail: p.detail,
              time: p.time,
              icon: { malo: "sunh", bueno: "gente", reto: "clip" }[p.toneEvent],
            }) +
            "</div>",
        );
        break;
      case "inicio":
      case "metas":
      case "victoria":
      case "derrota": {
        const level = { title: p.title, level: p.level, hard: p.hard };
        const won = id === "victoria";
        const goals = [
          { label: p.goal, done: won || p.first, progress: p.progressText },
          { label: p.extra, done: won ? !p.restart || p.third : p.second },
          { label: p.bonus, done: won ? p.restart || p.third : p.third },
        ];
        if (id === "inicio")
          dialog(
            use(
              "LevelIntro",
              p.free
                ? { free: true }
                : {
                    ...level,
                    goals,
                    detail: p.detail,
                    tools: p.unlock ? [{ icon: "sunh", label: "Sombrilla" }] : [],
                  },
            ),
          );
        if (id === "metas") dialog(use("LevelGoals", { ...level, goals }));
        if (won) dialog(use("LevelWin", { ...level, goals, next: p.next, restart: p.restart }));
        if (id === "derrota") dialog(use("LevelFail", { ...level, detail: p.detail }));
        break;
      }
      case "carta": {
        const card = eventCards[p.eventKey];
        dialog(
          use("EventCard", {
            type: card.ty,
            heading: card.h,
            icon: card.i,
            title: p.customTitle || card.t,
            detail: eventMessage(p.customDetail || card.d, p.warning),
            action: p.action || card.go || "Ok",
            tickets: p.tickets,
          }),
        );
        q("#card3").classList.add("on");
        break;
      }
      case "nivel":
        surface(
          '<div id="hub">' +
            use("LevelNode", {
              name: p.title,
              hard: p.hard,
              index: Math.max(0, Math.floor(p.level) - 1),
              open: !p.locked,
              stars: Math.min(3, p.stars),
              current: p.current,
              x: 24,
              y: 64,
            }) +
            "</div>",
        );
        break;
      case "foto":
        surface('<div class="photo">' + use("PhotoBar", p) + "</div>");
        break;
      case "catalogo":
        surface(
          '<div class="tiles">' +
            use("Tile", {
              label: species[p.species],
              description: "Elegí un corral",
              key: "a:" + p.species,
              price: p.price,
              poor: p.poor,
              pulse: p.pulse,
              locked: p.locked ? "Fama" : null,
              previewHtml:
                '<img class="sprite" width="62" height="48" alt="" src="sprites/' + p.species + '.webp">',
            }) +
            "</div>",
        );
        break;
      case "corrales":
      case "especie":
      case "objeto": {
        const animal = id !== "objeto";
        const key = animal ? p.species : p.object;
        const name = (animal ? species : objects)[key];
        const src = "sprites/" + key + ".webp";
        const preview = new Image();
        preview.src = src;
        preview.alt = "";
        const url =
          id === "corrales"
            ? "corrales.html#" + key
            : animal
              ? "gen.html#" + key
              : "objetos.html?preview=" + key;
        const tile = animal ? SpeciesChip({ id: key, name }) : AssetCard({ id: key, name, preview });
        frame.replaceChildren(tile);
        const action = Button({ label: "Ver en 3D", tone: "primary" });
        action.dataset.url = url;
        frame.append(action);
        code.textContent =
          "import { " +
          (animal ? "SpeciesChip" : "AssetCard") +
          ' } from "./ui/assets.js"\n\n' +
          (animal
            ? "SpeciesChip(" + JSON.stringify({ id: key, name }) + ")"
            : 'const preview = new Image()\npreview.src = "' +
              src +
              '"\nAssetCard({id:"' +
              key +
              '",name:' +
              JSON.stringify(name) +
              ",preview})");
        break;
      }
      default:
        throw Error("Falta vista " + id);
    }
  }
  frame.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const label = b.getAttribute("aria-label") || b.textContent;
    if (b.dataset.url || b.classList.contains("chip")) {
      const modal = document.createElement("dialog");
      const viewer = document.createElement("iframe");
      viewer.title = patternPages[id].title;
      viewer.src = b.dataset.url || q("[data-url]").dataset.url;
      const close = Button({ label: "Cerrar visor", onClick: () => modal.close() });
      modal.append(close, viewer);
      root.append(modal);
      modal.onclose = () => modal.remove();
      modal.showModal();
      return;
    }
    if (b.dataset.mn) p.active = b.dataset.mn;
    else if (b.dataset.st2) p.active = b.dataset.st2;
    else if (b.id === "toggle") p.checked = !p.checked;
    else if (b.id === "tSnd") p.sound = !p.sound;
    else if (b.id === "tBig") p.big = !p.big;
    else if (b.id === "pMode") p.mode = p.mode === "Día" ? "Atardecer" : "Día";
    else if (b.id === "pMinus" || b.id === "pPlus")
      p.value = Math.max(1, Math.floor(p.value) + (b.id === "pPlus" ? 1 : -1));
    else {
      show("Acción · " + label);
      return;
    }
    const buttons = [...frame.querySelectorAll("button")];
    const index = buttons.indexOf(b);
    draw();
    const target = frame.querySelectorAll("button")[index];
    if (target && !target.disabled) target.focus({ preventScroll: true });
    show("Acción · " + label);
  };
  draw();
}
