import { screens } from "./screens.js";
import { pages, labels } from "./playbooks.js";
import { stories, argsFor } from "./stories.js";
import { mount } from "./preview.js";
import { svgI } from "./icons.js";

const $ = (s) => document.querySelector(s);
const sections = $("#sections"),
  collection = $("#collection"),
  controls = $("#controls");
const count = Object.values(stories).flat().length;
const nav = $("nav");
nav.lastElementChild.insertAdjacentHTML("afterbegin", svgI("cam", 19));
nav.firstElementChild.insertAdjacentHTML("afterbegin", svgI("map", 19));
sections.onchange = () => (location.hash = sections.value);
let last = "";
for (const [key, { group, title, icon }] of Object.entries(pages)) {
  if (group !== last) {
    const h = document.createElement("h2");
    h.textContent = last = group;
    nav.append(h);
    const list = document.createElement("optgroup");
    list.label = group;
    sections.append(list);
  }
  sections.lastChild.append(new Option(title, key));
  const a = document.createElement("a");
  a.href = "#" + key;
  a.innerHTML = svgI(icon, 19);
  a.append(title);
  const badge = document.createElement("span");
  badge.textContent = stories[key].length;
  a.append(badge);
  nav.append(a);
}

function card(id, story, overview, custom) {
  const page = pages[id];
  const article = document.createElement("article");
  article.dataset.group = page.group;
  article.dataset.keywords = [page.title, page.group, page.desc, ...stories[id].map((s) => s.title)].join(
    " ",
  );
  const title = document.createElement("a");
  title.href = overview ? "#" + id : "#" + id + "/" + story.key;
  title.textContent = overview ? page.title : story.title;
  if (custom) {
    article.classList.add("custom");
    title.href += "?" + custom;
    title.textContent = "Tu variante";
  }
  const suffix = document.createElement("span");
  suffix.textContent = overview ? stories[id].length + " casos" : "Editar";
  title.append(suffix);
  const stage = document.createElement("div"),
    status = document.createElement("output");
  const desc = document.createElement("p");
  desc.textContent = overview ? page.desc : story.expect;
  if (custom) desc.textContent = "Personalización de " + story.title;
  article.append(title, stage, desc, status);
  collection.append(article);
  mount({ id, story, props: argsFor(id, story, custom), stage, status });
  if (overview) {
    stage.inert = true;
    article.onclick = (e) => {
      if (!e.target.closest("a")) title.click();
    };
  }
}
// El entorno se mantiene entre casos sin modificar las props de producción.
const stage = $("#stage");
function setEnvironment() {
  stage.style.setProperty("--preview-width", $("#sizeLimit").value + "px");
  stage.toggleAttribute("data-large", $("#largeType").checked);
  stage.toggleAttribute("data-landscape", $("#landscape").checked);
}
$("#environment").onchange = setEnvironment;
setEnvironment();
const widthObserver = new ResizeObserver((entries) => {
  for (const entry of entries)
    if (entry.target.isConnected)
      $("#actualWidth").textContent = Math.round(entry.contentRect.width) + " px disponibles";
});
function trackExample() {
  widthObserver.disconnect();
  const pattern = stage.querySelector(".pattern");
  $("#environment").hidden = !pattern;
  if (pattern) widthObserver.observe(pattern);
}
function editor(id, story, query) {
  const page = pages[id];
  const props = argsFor(id, story, query);
  const update = mount({ id, story, props, stage: $("#stage"), status: $("output"), code: $("code") });
  trackExample();
  const baseline = argsFor(id, story);
  const delta = () =>
    new URLSearchParams(Object.entries(props).filter(([key, value]) => value !== baseline[key]));
  const describe = () =>
    ($("#expect").textContent = delta().size ? "Caso personalizado · " + story.title : story.expect);
  describe();
  $("#compare").onclick = () => {
    const changes = delta();
    location.hash = id + "/comparar/" + story.key + (changes.size ? "?" + changes : "");
  };
  $("#guide").textContent = page.guide;
  $("#check").textContent = page.check;
  $("#copy").textContent = "Copiar";
  $("#link").textContent = "Copiar enlace";
  $("#reset").onclick = () => {
    history.replaceState(null, "", "#" + id + "/" + story.key);
    editor(id, story);
  };
  $("#link").onclick = () => {
    const url = new URL(location.href);
    url.hash = id + "/" + story.key + "?" + new URLSearchParams(props);
    copy(url.href, $("#link"));
  };
  controls.replaceChildren();
  for (const [key, value] of Object.entries(page.fields)) {
    const label = document.createElement("label");
    label.textContent = labels[key];
    const list = typeof value === "object";
    const field = document.createElement(list ? "select" : "input");
    field.name = key;
    if (list) for (const [k, v] of Object.entries(value)) field.add(new Option(v, k));
    if (typeof value === "boolean") {
      field.type = "checkbox";
      field.checked = props[key];
    } else {
      if (typeof value === "number") {
        field.type = "number";
        field.min = 0;
      }
      field.value = props[key];
    }
    field.oninput = () => {
      props[key] =
        field.type === "checkbox"
          ? field.checked
          : field.type === "number"
            ? Math.max(0, Number(field.value))
            : field.value;
      $("#link").textContent = "Copiar enlace";
      $("#copy").textContent = "Copiar";
      describe();
      update(key);
      trackExample();
    };
    label.append(field);
    controls.append(label);
  }
}
const overviewPage = {
  group: "Playground",
  title: "Sistema de diseño",
  desc:
    Object.keys(pages).length +
    " fichas · " +
    count +
    " casos. Elegí una ficha para cambiar sus propiedades y comparar estados.",
};

function screenGallery() {
  for (const [key, [group, title]] of Object.entries(screens)) {
    const a = document.createElement("a");
    a.href = "./?demo&pantallas#" + key;
    a.target = "_blank";
    a.rel = "noopener";
    a.dataset.group = group;
    a.dataset.keywords = group + " " + title;
    const image = document.createElement("img");
    image.src = "screens/" + key + ".jpg";
    image.loading = "lazy";
    image.width = 390;
    image.height = 760;
    image.alt = "";
    const text = document.createElement("strong");
    text.textContent = title;
    const subtitle = document.createElement("small");
    subtitle.textContent = group + " · Abrir demo";
    a.append(image, text, subtitle);
    collection.append(a);
  }
}
function filterControls(screenMode) {
  const field = $("#find"),
    select = $("#category");
  field.value = "";
  field.placeholder = screenMode ? "Buscar pantallas…" : "Buscar componentes o casos…";
  const children = [...collection.children];
  const normalize = (value) =>
    value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const groups = new Set(children.map((item) => item.dataset.group));
  select.replaceChildren(new Option("Todas las categorías", ""));
  for (const group of groups) select.add(new Option(group, group));
  function filter() {
    const needle = normalize(field.value.trim());
    let found = 0;
    for (const child of children) {
      child.hidden =
        !!(select.value && child.dataset.group !== select.value) ||
        !normalize(child.dataset.keywords).includes(needle);
      if (!child.hidden) found++;
    }
    $("#matches").textContent = found ? found + " de " + children.length : "Sin resultados";
  }
  field.oninput = select.onchange = filter;
  filter();
}
function open() {
  const [path, query] = location.hash.slice(1).split("?");
  const [id, key, origin] = path.split("/");
  const overview = !Object.hasOwn(pages, id);
  const compare = !overview && key === "comparar";
  const screenMode = id === "pantallas";
  const current = screenMode ? "pantallas" : overview ? "todo" : id;
  collection.classList.toggle("screens", screenMode);
  $("#finder").hidden = !overview;
  const page = screenMode
    ? {
        title: "Pantallas del juego",
        group: "Recorridos",
        desc: "Elegí una captura para abrir la pantalla en una demo independiente. Los cambios duran hasta que recargues.",
      }
    : overview
      ? overviewPage
      : pages[id];
  sections.value = current;
  for (const a of nav.querySelectorAll("a"))
    a.setAttribute("aria-current", a.hash === "#" + current ? "page" : "false");
  document.title = page.title + " · Zoorito";
  $("#crumb").textContent = page.group;
  $("h1").textContent = page.title;
  $("#intro").textContent = page.desc;
  $("#toolbar").hidden = overview;
  $("#single").hidden = overview || compare;
  collection.hidden = !overview && !compare;
  collection.classList.toggle("overview", overview);
  collection.replaceChildren();
  $("#cases").replaceChildren();
  widthObserver.disconnect();
  $("#stage").replaceChildren();
  controls.replaceChildren();
  if (overview) {
    if (screenMode) screenGallery();
    else for (const name of Object.keys(pages)) card(name, stories[name][0], true);
    filterControls(screenMode);
    return;
  }
  const story = stories[id].find((s) => s.key === (compare ? origin : key)) ?? stories[id][0];
  // Las colecciones largas no deben desplazar la vista previa fuera del celular.
  if (stories[id].length > 6) {
    const picker = document.createElement("select");
    picker.setAttribute("aria-label", "Elegir caso");
    if (compare) picker.add(new Option("Todos los casos", ""));
    for (const s of stories[id]) picker.add(new Option(s.title, s.key));
    picker.value = compare ? "" : story.key;
    picker.onchange = () => {
      if (picker.value) location.hash = id + "/" + picker.value;
    };
    $("#cases").append(picker);
  } else
    for (const s of stories[id]) {
      const a = document.createElement("a");
      a.href = "#" + id + "/" + s.key;
      a.textContent = s.title;
      if (!compare && s === story) a.setAttribute("aria-current", "page");
      $("#cases").append(a);
    }
  const toggle = $("#compare");
  toggle.textContent = compare ? "Vista individual" : "Comparar";
  toggle.setAttribute("aria-pressed", String(compare));
  const params = new URLSearchParams(query);
  if (compare) {
    toggle.onclick = () => (location.hash = id + "/" + story.key + (params.size ? "?" + params : ""));
    if (params.size) card(id, story, false, params);
    for (const s of stories[id]) card(id, s, false);
  } else editor(id, story, params);
}
async function copy(value, button) {
  try {
    await navigator.clipboard.writeText(value);
    button.textContent = "Copiado";
  } catch {
    window.prompt("Copiá este texto", value);
  }
}
$("#copy").onclick = () => copy($("code").textContent, $("#copy"));
addEventListener("hashchange", () => {
  open();
  window.scrollTo(0, 0);
});
open();
