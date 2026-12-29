import { eventCards, eventMessage } from "../content/events.js";
import { CAST } from "../content/story.js";
import * as UI from "./game.js";
import { Button } from "./components.js";
import { LevelNode } from "./kit/index.js";
import { MenuRows } from "./screen/zoo-menu.js";
import { AssetCard, SpeciesChip } from "./assets.js";
import { patternPages, objects, species } from "./patterns.js";

// Aislar los selectores de la escena y los ID que usan los controladores originales.
const goalProgress = (label) => {
  const [value, max] = /^(\d+)\/(\d+)$/.exec(label ?? "")?.slice(1).map(Number) ?? [0, 1];
  return { value, max, text: label };
};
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
      case "menu": {
        const rows = [
          { id: "hapB", icon: "feliz", tone: p.trouble ? "bad" : "good", label: "Animales", hint: p.trouble ? "2 necesitan algo" : "", value: p.trouble ? "4/6" : "6/6" },
          { id: "visB", icon: "gente", label: "Visitantes", value: "26" },
          { id: "zooB", icon: "coin", tone: "reward", label: "Dinero", value: "$1.400" },
          { id: "belB", icon: "flor", tone: "beauty", label: "Belleza", value: "36" },
          { id: "staff", icon: "cuidar", tone: p.trouble ? "bad" : "good", label: "Equipo", hint: p.trouble ? "Falta alguien" : "", value: p.trouble ? "0" : "2" },
          { id: "guide", icon: "note", label: "Especies", value: "12/75" },
        ];
        const free = [
          { id: "fameB", icon: "fama", tone: "reward", label: "Fama", value: "3/12" },
          { id: "zoosB", icon: "map", label: "Otros zoos", value: "0" },
          { id: "deckB", icon: "star", tone: "reward", label: "Sacar una carta", value: "Lista" },
        ];
        dialog(UI.Dialog({ title: "Tu zoo", size: "s", sections: [{ body: MenuRows(rows) }, p.free && { body: MenuRows(free) }] }));
        break;
      }
      case "confirmar":
        dialog(use("Confirm", p));
        break;
      case "ajustes":
        frame.classList.toggle("big", p.big);
        dialog(use("Settings", { ...p, quick: p.level ? [{ id: "setMap", icon: "map", label: "Mapa" }, { id: "setAgain", icon: "reini", label: "Reiniciar" }] : [], game: true, tell: true }));
        break;
      case "interruptor":
        surface(use("Toggle", { ...p, id: "toggle" }));
        break;
      case "medidor":
        surface(use("Meter", { label: p.label, value: p.need ? p.have : 1, max: p.need || 1, detail: p.have + " de " + p.need, status: p.have >= p.need ? "good" : "bad" }));
        UI.paintMeters(frame);
        break;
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
          { label: p.goal, done: won || p.first, progress: goalProgress(p.progressText) },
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
                    who: { ...CAST.rosa, id: "rosa", text: "Me encargaron tres cabras y todavía no tienen dónde dormir." },
                    cast: ["cabra"],
                    tools: p.unlock ? [{ icon: "sunh", label: "Sombrilla" }] : [],
                  },
            ),
          );
        if (id === "metas") dialog(use("LevelGoals", { ...level, goals }));
        if (won) dialog(use("LevelWin", { ...level, goals, next: p.next }));
        if (id === "derrota") dialog(use("LevelFail", { ...level, out: p.out, income: p.income, tip: p.tip }));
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
        break;
      }
      case "nivel": {
        const options = {
          level: Math.max(1, Math.floor(p.level)),
          state: p.locked ? "locked" : p.current ? "current" : p.hard ? "boss" : "done",
          stars: Math.min(3, p.stars),
          name: p.title,
        };
        code.textContent = 'import { LevelNode } from "./ui/kit/index.js"\n\nconst html = LevelNode(' + JSON.stringify(options, null, 2) + ")";
        surface('<div class="zu-node-demo">' + LevelNode(options) + "</div>");
        break;
      }
      case "foto":
        surface('<div class="photo">' + use("PhotoBar", p) + "</div>");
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
    else if (b.id === "tStill") p.still = !p.still;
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
