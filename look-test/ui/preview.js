import { patternPages } from "./patterns.js";
import { pages } from "./playbooks.js";
import { kitPages, kitView } from "./kit-pages.js";
import { patternView } from "./pattern-view.js";
import { tokens as tokenGroups } from "./tokens.js";
import { care, placeCare, careIssue, careTools } from "../content/care.js";
import { SpeedControl } from "./kit/index.js";
import {
  Button,
  ButtonGroup,
  Price,
  IconButton,
  PlacementBar,
  Sparkline,
  BarChart,
} from "./components.js";
import { iconNames, svgI } from "./icons.js";

// Cada tarjeta tiene su propio estado. Solo las props de la ficha se editan desde afuera.
export function mount({ id, story, props, stage, status, code = document.createElement("code") }) {
  let state = null,
    selected = story.cell ?? null;
  function snippet(fn, data, callback, from = "./ui/components.js") {
    const args = JSON.stringify(data, null, 2);
    const options = callback ? "{\n  " + callback + ": console.log," + args.slice(1) : args;
    code.textContent =
      "import { " + fn + ' } from "' + from + '"\n\nconst element = ' + fn + "(" + options + ")";
  }
  function render() {
    stage.className = "stage " + id;
    stage.replaceChildren();
    if (Object.hasOwn(patternPages, id)) {
      status.textContent = "";
      return patternView({ id, stage, status, props, code });
    }
    status.textContent = "";

    if (id === "corral") return sandbox();
    if (id === "iconos" || id === "tokens") return gallery();
    if (id === "material") return material();
    if (Object.hasOwn(kitPages, id)) return kitView({ id, stage, props, status, code });
    if (id === "velocidad") {
      const data = { speed: Number(props.speed), resumeSpeed: Number(props.resumeSpeed) };
      stage.append(
        SpeedControl({
          ...data,
          onChange: (speed, resume) =>
            (status.textContent = speed
              ? "Velocidad " + speed + "×"
              : "En pausa · Reanudar a " + resume + "×"),
        }),
      );
      snippet("SpeedControl", data, "onChange", "./ui/kit/index.js");
      return;
    }
    if (id === "precio") {
      stage.append(Price(props));
      snippet("Price", props);
      return;
    }
    if (id === "grupo") {
      const data = {
        label: props.label.trim() || "Edición",
        size: props.size,
        items: [
          {
            id: "undo",
            label: props.undo.trim() || "Deshacer",
            icon: props.withIcons ? "undo" : undefined,
            disabled: props.disabled,
          },
          { id: "move", label: props.move.trim() || "Mover", icon: props.withIcons ? "move" : undefined },
          {
            id: "remove",
            label: props.removeLabel.trim() || "Quitar",
            icon: props.withIcons ? "borrar" : undefined,
            tone: "danger",
          },
        ],
      };
      stage.append(ButtonGroup({ ...data, onSelect: (key) => (status.textContent = "Acción · " + key) }));
      snippet("ButtonGroup", data, "onSelect");
      return;
    }
    if (id === "barra") {
      const bar = PlacementBar({
        onConfirm: () => (status.textContent = "Confirmado"),
        onCancel: () => (status.textContent = "Cancelado"),
      });
      bar.update(props);
      stage.append(bar.element);
      code.textContent =
        'import { PlacementBar } from "./ui/components.js"\n\nconst bar = PlacementBar({\n  onConfirm: () => console.log("Confirmado"),\n  onCancel: () => console.log("Cancelado")\n})\nbar.update(' +
        JSON.stringify(props, null, 2) +
        ")";
      return;
    }
    if (id === "boton" || id === "icono") {
      const make = id === "boton" ? Button : IconButton;
      const data = { ...props, label: props.label.trim() || "Acción" };
      stage.append(
        make({ ...data, onClick: () => (status.textContent = "Acción ejecutada · " + data.label) }),
      );
      snippet(make.name, data, "onClick");
      return;
    }
    const make = id === "linea" ? Sparkline : BarChart;
    const raw = props.values
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const values = raw.map(Number).filter(Number.isFinite);
    if (raw.length !== values.length) status.textContent = "Se omitieron valores no numéricos.";
    const data = { ...props, values };
    const panel = document.createElement("div");
    panel.className = "chart";
    const title = document.createElement("strong");
    title.textContent = props.label;
    panel.append(title, make(data), values.join("  ·  "));
    stage.append(panel);
    snippet(make.name, data);
  }
  function material() {
    const node = (tag, className, text) => {
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (text !== undefined) element.textContent = text;
      return element;
    };
    const section = (title) => {
      const block = node("section", "found-block");
      block.append(node("h3", "found-label", title));
      stage.append(block);
      return block;
    };
    const control = (role, label, state) => {
      const button = node("button", "zu-mat");
      button.type = "button";
      button.dataset.role = role;
      const text = node("span", "zu-1line", label);
      button.append(text);
      if (state === "pressed") button.dataset.state = "pressed";
      if (state === "disabled") button.disabled = true;
      return button;
    };
    const states = section("Estados del rol elegido");
    const row = node("div", "found-row");
    for (const [state, name] of [["", "Normal"], ["pressed", "Apretado"], ["disabled", "Deshabilitado"]]) {
      const cell = node("figure", "found-cell");
      cell.append(control(props.role, props.label, state), node("figcaption", "found-caption", name));
      row.append(cell);
    }
    states.append(row);
    const roles = section("Los seis roles");
    const roleRow = node("div", "found-row");
    for (const [role, name] of Object.entries(pages.material.fields.role)) roleRow.append(control(role, name));
    roles.append(roleRow);
    const type = section("Escala tipográfica");
    for (const [token, sample] of [
      ["title-xl", "¡Nivel superado!"],
      ["title-l", "Sabana del León"],
      ["title-m", "Metas del nivel"],
      ["title-s", "Construir"],
      ["body-l", "Los visitantes quieren ver jirafas."],
      ["body-m", "Un recinto más grande hace felices a los animales."],
      ["body-s", "Desbloqueás el estanque en el nivel 4."],
    ]) {
      const line = node("div", "found-type");
      const size = getComputedStyle(document.documentElement).getPropertyValue("--" + token).trim();
      line.append(node("code", "found-token", token + " · " + size), node("span", "zu-" + token + " zu-1line", sample));
      type.append(line);
    }
    const numbers = section("Cifras de ancho fijo");
    const column = node("div", "found-numbers zu-card");
    for (const amount of [1250, 980, 12400, 75]) column.append(node("span", "zu-num zu-title-m", amount.toLocaleString("es-AR")));
    numbers.append(column);
    const radii = section("Radios");
    const radiusRow = node("div", "found-row");
    for (const [token, name] of [["r-chip", "Chip"], ["r-button", "Botón"], ["r-card", "Tarjeta"], ["r-window", "Ventana"]]) {
      const cell = node("figure", "found-cell");
      const swatch = node("div", "found-radius zu-card");
      swatch.dataset.radius = token;
      cell.append(swatch, node("figcaption", "found-caption", name + " · " + token));
      radiusRow.append(cell);
    }
    radii.append(radiusRow);
    status.textContent = pages.material.fields.role[props.role];
    code.textContent =
      'class="zu-mat" data-role="' + props.role + '"\n\nEtiqueta: ' + props.label + '\nTexto: class="zu-1line"';
  }
  function gallery() {
    const tokens = id === "tokens";
    const style = getComputedStyle(document.documentElement);
    const keys = tokens
      ? Object.values(tokenGroups).flatMap((group) => Object.keys(group).map((key) => "--" + key))
      : iconNames;
    code.textContent = "Sin coincidencias";
    const grid = document.createElement("div");
    grid.className = "grid";
    for (const k of Array.from(keys).filter((k) => k.includes(props.search.toLowerCase().trim()))) {
      const b = document.createElement("button");
      if (tokens) {
        const v = style.getPropertyValue(k).trim();
        const swatch = document.createElement("span");
        if (CSS.supports("color", v)) swatch.style.backgroundColor = v;
        else if (CSS.supports("width", v)) {
          swatch.style.width = v;
          swatch.style.backgroundColor = "var(--honey)";
        } else if (CSS.supports("box-shadow", v)) {
          swatch.style.boxShadow = v;
          swatch.style.backgroundColor = "var(--bg2)";
        } else {
          swatch.style.fontFamily = v;
          swatch.textContent = "Aa 123";
        }
        swatch.setAttribute("aria-hidden", "true");
        b.append(swatch, k, document.createElement("small"));
        b.lastChild.textContent = v;
      } else {
        b.innerHTML = svgI(k, props.pixels);
        b.append(k);
      }
      b.onclick = () => {
        grid.querySelector("[aria-pressed=true]")?.setAttribute("aria-pressed", "false");
        b.setAttribute("aria-pressed", "true");
        code.textContent = tokens
          ? "var(" + k + ")"
          : 'import { svgI } from "./ui/icons.js"\n\nsvgI("' + k + '", ' + props.pixels + ")";
        status.textContent = k;
      };
      grid.append(b);
    }
    if (grid.firstChild) grid.firstChild.click();
    else grid.append("Sin coincidencias");
    stage.append(grid);
  }
  function sandbox() {
    state ??= {
      money: props.money,
      spent: 0,
      encs: [{ c0: 0, r0: 0, w: 4, h: 3 }],
      terr: { "0,2": "agua" },
      deco: [{ c: 3, r: 0 }],
      objs: [],
    };
    const { item } = props;
    const board = document.createElement("div");
    board.className = "board";
    const wallet = document.createElement("strong");
    wallet.innerHTML = svgI("coin", 20);
    wallet.append(state.money);
    function finish(message) {
      const [c, r] = selected;
      selected = null;
      render();
      stage.querySelector(".board").children[r * 4 + c].focus({ preventScroll: true });
      status.textContent = message;
      stage.querySelector(".hint").textContent = message;
    }
    const bar = PlacementBar({
      onCancel: () => finish("Cancelado · Elegí otra baldosa"),
      onConfirm: () => {
        if (!selected) return;
        const issue = placeCare(state, ...selected, item);
        finish(issue || "Compra realizada · −" + care[item].price);
      },
    });
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 4; c++) {
        const b = document.createElement("button");
        const active = selected?.[0] === c && selected[1] === r;
        const issue = careIssue(state, c, r);
        const fixed = state.objs.find((o) => o.c === c && o.r === r)?.t;
        const sprite =
          fixed ||
          (state.deco.some((d) => d.c === c && d.r === r) ? "arbol" : active && !issue ? item : null);
        if (state.terr[c + "," + r]) b.className = "water";
        if (sprite) b.innerHTML = '<img alt="" src="sprites/' + sprite + '.webp">';
        b.setAttribute("aria-label", "Casilla " + (c + 1) + ", " + (r + 1) + " · " + (issue || "libre"));
        b.setAttribute("aria-pressed", String(active));
        b.onclick = () => {
          selected = [c, r];
          render();
          stage.querySelector("[aria-pressed=true]").focus({ preventScroll: true });
        };
        board.append(b);
      }
    const error = selected ? careIssue(state, ...selected) : "";
    const tool = careTools["o:" + item];
    const summary = tool.n + " ·\u00a0" + tool.cost;
    status.textContent = error || tool.d;
    bar.update({ label: summary, valid: !error });
    stage.append(wallet, board);
    if (error) bar.summary.textContent = error;
    if (selected) stage.append(bar.element);
    else {
      const tip = document.createElement("div");
      tip.className = "hint";
      tip.innerHTML = svgI(tool.i);
      tip.append(summary);
      stage.append(tip);
    }
    code.textContent =
      'import { placeCare } from "./content/care.js"\n\nconst state = ' +
      JSON.stringify(state, null, 2) +
      "\nconst error = placeCare(state, " +
      (selected || [1, 1]).join(", ") +
      ', "' +
      item +
      '")';
  }

  render();
  return (key) => {
    if (key === "money") state = null;
    render();
  };
}
