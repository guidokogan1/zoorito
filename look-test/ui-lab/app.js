import { PH } from "./ph.js";

const FENCE = {
  fill: '<path d="M44 72l20-28 20 28v144H44zM108 72l20-28 20 28v144h-40zM172 72l20-28 20 28v144h-40z"/><path d="M28 96h200v28H28zM28 160h200v28H28z" opacity=".85"/>',
  bold: '<path d="M52 216V64l20-20 20 20v152M128 216V64l20-20 20 20v152M204 216V64l-20-20" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 100h176M40 164h176" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"/>',
  duotone: '<path d="M40 100h176v64H40z" opacity=".2"/><path d="M60 216V64l16-20 16 20v152M120 216V64l16-20 16 20v152M180 216V64l16-20 16 20v152M40 100h176M40 164h176" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>',
};

const q = new URLSearchParams(location.search);
const oneOf = (value, known) => (known.includes(value) ? value : known[0]);
const dir = oneOf(q.get("d"), ["a", "b", "c"]);
const state = oneOf(q.get("s"), ["play", "intro1", "intro2", "win"]);
const weight = { a: "fill", b: "bold", c: "duotone" }[dir];

const icon = (name, cls = "") =>
  `<svg class="ic ${cls}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${name === "fence" ? FENCE[weight] : PH[weight][name]}</svg>`;

const LV = {
  n: 10,
  name: "La gran apertura",
  world: "Pradera",
  story: "Se abre el zoo grande. Tres especies nuevas y la gente esperando en la puerta.",
  cast: ["burro", "caballo", "alpaca"],
  goals: [
    { ic: "paw-print", big: "8", txt: "animales felices", tone: "g1" },
    { ic: "clock", big: "5 h", txt: "todos felices seguidas", tone: "g2" },
    { ic: "coins", big: "4.000", txt: "de recaudación", tone: "g3" },
  ],
};

const TOOLS = [
  { k: "corrales", label: "Corrales", ic: "fence", sprite: "puerta", tone: "t1" },
  { k: "animales", label: "Animales", ic: "paw-print", sprite: "caballo", tone: "t2" },
  { k: "cuidado", label: "Cuidado", ic: "hand-heart", sprite: "comida", tone: "t3" },
  { k: "caminos", label: "Caminos", ic: "footprints", sprite: "banco", tone: "t4" },
  { k: "servicios", label: "Servicios", ic: "storefront", sprite: "cafe", tone: "t5" },
  { k: "deco", label: "Decoración", ic: "flower", sprite: "flores", tone: "t6" },
];

const sprite = (n, cls = "") => `<img class="spr ${cls}" src="../sprites/${n}.webp" alt="">`;

const hud = () => `
  <header class="hud">
    <button class="goal" aria-label="Objetivo: 3 de 8 animales felices">
      <span class="goal-ring" style="--p:.375">${icon("star")}</span>
      <span class="goal-num"><b>3</b>/8</span>
    </button>
    <div class="res">
      <span class="chip money">${icon("coins")}<b>3.514</b></span>
      <span class="chip happy">${icon("heart")}<b>92%</b></span>
    </div>
    <div class="time">
      <button class="sq" aria-label="Pausa">${icon("pause")}</button>
      <button class="sq on" aria-label="Rápido">${icon("fast-forward")}</button>
      <button class="sq" aria-label="Más">${icon("dots-three")}</button>
    </div>
  </header>`;

const toolBtn = (t, i) =>
  dir === "c"
    ? `<button class="tool ${t.tone}${i === 1 ? " sel" : ""}" aria-label="${t.label}">${sprite(t.sprite)}<span class="tip">${t.label}</span></button>`
    : `<button class="tool ${t.tone}${i === 1 ? " sel" : ""}" aria-label="${t.label}">${icon(t.ic)}<span class="tip">${t.label}</span></button>`;

const dock = () => `
  <nav class="dock">
    <button class="tool undo" aria-label="Deshacer">${icon("arrow-counter-clockwise")}</button>
    ${TOOLS.map(toolBtn).join("")}
    <button class="tool more" aria-label="Más herramientas">${icon("dots-three")}</button>
  </nav>`;

const starOn = () => `<svg class="ic" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${PH.fill.star}</svg>`;

const pips = (i) => `<div class="pips"><i class="${i === 0 ? "on" : ""}"></i><i class="${i === 1 ? "on" : ""}"></i></div>`;

const intro1 = () => `
  <section class="modal intro1" role="dialog" aria-label="${LV.name}">
    <div class="stage"><i class="cloud k1"></i><i class="cloud k2"></i>
      <div class="cast">${LV.cast.map((c, i) => sprite(c, "c" + i)).join("")}</div>
      <span class="badge">${icon("crown")}<span>Nivel ${LV.n}</span></span>
    </div>
    <div class="body">
      <p class="world">${LV.world} · Complejo</p>
      <h1>${LV.name}</h1>
      <p class="story">${LV.story}</p>
      <div class="foot">${pips(0)}<button class="cta">Siguiente ${icon("arrow-right")}</button></div>
    </div>
  </section>`;

const intro2 = () => `
  <section class="modal intro2" role="dialog" aria-label="Objetivos">
    <div class="body">
      <h2>Para ganar</h2>
      <ul class="goals">
        ${LV.goals
          .map(
            (g, i) => `<li class="${g.tone}${i === 0 ? " main" : ""}">
              <span class="gi">${icon(g.ic)}</span>
              <span class="gt"><b>${g.big}</b><small>${g.txt}</small></span>
              <span class="gs">${i === 0 || dir !== "a" ? icon("star") : icon("star-line")}</span>
            </li>`,
          )
          .join("")}
      </ul>
      <div class="foot">${pips(1)}<button class="back" aria-label="Volver">${icon("arrow-left")}</button><button class="cta">${icon("play")} Jugar</button></div>
    </div>
  </section>`;

const win = () => `
  <section class="modal win" role="dialog" aria-label="Nivel superado">
    <div class="stars"><span class="rays"></span>
      <span class="s s1">${starOn()}</span><span class="s s2">${starOn()}</span><span class="s s3 off">${icon("star")}</span>
    </div>
    <div class="body">
      <p class="world">Nivel ${LV.n}</p>
      <h1>¡Abriste el zoo!</h1>
      <ul class="tally">
        <li class="ok">${icon("paw-print")}<b>8/8</b></li>
        <li class="ok">${icon("clock")}<b>5 h</b></li>
        <li class="no">${icon("coins")}<b>3.120</b></li>
      </ul>
      <div class="foot">
        <button class="round" aria-label="Repetir">${icon("arrow-counter-clockwise")}</button>
        <button class="round" aria-label="Mapa">${icon("map-trifold")}</button>
        <button class="cta">Nivel 11 ${icon("arrow-right")}</button>
      </div>
    </div>
  </section>`;

const overlay = { play: "", intro1: intro1(), intro2: intro2(), win: win() }[state];

document.body.className = `d-${dir} s-${state}${q.has("shot") ? " shot" : ""}`;
document.getElementById("app").innerHTML = `
  <div class="world-bg"></div>
  ${hud()}
  ${dock()}
  ${overlay ? `<div class="scrim">${overlay}</div>` : ""}
  ${
    q.has("shot")
      ? ""
      : `<aside class="switch">${["a", "b", "c"]
          .map((d) => `<a class="${d === dir ? "on" : ""}" href="?d=${d}&s=${state}">${d.toUpperCase()}</a>`)
          .join("")}<span></span>${["play", "intro1", "intro2", "win"]
          .map((s) => `<a class="${s === state ? "on" : ""}" href="?d=${dir}&s=${s}">${{ play: "Jugando", intro1: "Intro 1", intro2: "Intro 2", win: "Victoria" }[s]}</a>`)
          .join("")}</aside>`
  }`;
