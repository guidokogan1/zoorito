import { pages, labels } from "./playbooks.js";
import { tokens as tokenGroups } from "./tokens.js";
import { care, placeCare, careIssue, careTools } from "../content/care.js";
import { Button, ButtonGroup, Price, IconButton, PlacementBar, Sparkline, BarChart } from "./components.js";
import { iconNames, svgI } from "./icons.js";
const $ = (s) => document.querySelector(s);
const stage = $("#stage"),
  controls = $("#controls"),
  status = $("output"),
  code = $("code");
let id, props, state, selected;
const sections = $("#sections");
sections.onchange = () => {
  location.hash = sections.value;
};
let last = "";
for (const [key, { group, title, icon }] of Object.entries(pages)) {
  if (group !== last) {
    const h = document.createElement("h2");
    h.textContent = last = group;
    $("nav").append(h);
    const list = document.createElement("optgroup");
    list.label = group;
    sections.append(list);
  }
  sections.lastChild.append(new Option(title, key));
  const a = document.createElement("a");
  a.href = "#" + key;
  a.innerHTML = svgI(icon, 19);
  a.append(title);
  $("nav").append(a);
}
function open() {
  const hash = location.hash.slice(1);
  id = Object.hasOwn(pages, hash) ? hash : "corral";
  sections.value = id;
  const { group, title, desc, fields, defaults, guide, check } = pages[id];
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.setAttribute("aria-current", a.hash === "#" + id ? "page" : "false"));
  document.title = title + " · Sistema de diseño de Zoorito";
  $("#crumb").textContent = group;
  $("h1").textContent = title;
  $("#intro").textContent = desc;
  $("#guide").textContent = guide;
  $("#check").textContent = check;
  controls.replaceChildren();
  props = {};
  state = null;
  selected = null;
  for (const [key, value] of Object.entries(fields)) {
    const label = document.createElement("label");
    label.textContent = labels[key];
    const list = typeof value === "object";
    const field = document.createElement(list ? "select" : "input");
    field.name = key;
    if (list) {
      for (const [k, v] of Object.entries(value)) field.add(new Option(v, k));
      field.value = defaults?.[key] ?? Object.keys(value)[0];
    } else if (typeof value === "boolean") {
      field.type = "checkbox";
      field.checked = value;
    } else {
      if (typeof value === "number") {
        field.type = "number";
        field.min = 0;
      }
      field.value = value;
    }
    function read() {
      props[key] =
        field.type === "checkbox"
          ? field.checked
          : field.type === "number"
            ? Math.max(0, Number(field.value))
            : field.value;
    }
    read();
    field.oninput = () => {
      read();
      if (key === "money") state = null;
      render();
    };
    label.append(field);
    controls.append(label);
  }
  render();
}
function snippet(fn, data) {
  code.textContent =
    "import { " + fn + ' } from "./ui/components.js"\n\n' + fn + "(" + JSON.stringify(data, null, 2) + ")";
}
function render() {
  stage.className = id;
  stage.replaceChildren();
  status.textContent = "";
  $("#copy").textContent = "Copiar";
  if (id === "corral") return sandbox();
  if (id === "iconos" || id === "tokens") return gallery();
  if (id === "precio") {
    stage.append(Price(props));
    snippet("Price", props);
    return;
  }
  if (id === "grupo") {
    const data = {
      label: "Edición",
      size: props.size,
      items: [
        { id: "undo", label: "Deshacer", icon: "undo", disabled: props.disabled },
        { id: "move", label: "Mover", icon: "move" },
        { id: "remove", label: "Quitar", icon: "borrar", tone: "danger" },
      ],
    };
    stage.append(ButtonGroup({ ...data, onSelect: (key) => (status.textContent = "Acción · " + key) }));
    snippet("ButtonGroup", data);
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
      'import { PlacementBar } from "./ui/components.js"\n\nconst bar = PlacementBar({onConfirm, onCancel})\nbar.update(' +
      JSON.stringify(props, null, 2) +
      ")";
    return;
  }
  if (id === "boton" || id === "icono") {
    const make = id === "boton" ? Button : IconButton;
    const data = { ...props, label: props.label.trim() || "Acción" };
    stage.append(make({ ...data, onClick: () => (status.textContent = "Acción ejecutada · " + data.label) }));
    snippet(make.name, data);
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
      swatch.style.backgroundColor = v;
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
    $(".hint").textContent = message;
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
        fixed || (state.deco.some((d) => d.c === c && d.r === r) ? "arbol" : active && !issue ? item : null);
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
    'import { placeCare } from "./content/care.js"\n\nconst error = placeCare(state, ' +
    (selected || [1, 1]).join(", ") +
    ', "' +
    item +
    '")';
}
$("#reset").onclick = open;
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(code.textContent);
    $("#copy").textContent = "Copiado";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $("#copy").textContent = "Texto seleccionado";
  }
};
addEventListener("hashchange", open);
open();
