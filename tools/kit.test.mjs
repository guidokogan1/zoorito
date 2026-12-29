import test from "node:test";
import assert from "node:assert/strict";
import { Button, IconButton, CloseButton, ResourcePill, Stars, Progress, Tabs, ICON_ONLY } from "../look-test/ui/kit/index.js";

test("Button escapa la etiqueta y no usa carteles nativos", () => {
  const html = Button({ label: '<b>"Comprar"</b>', role: "reward", size: "l", icon: "coin" });
  assert.match(html, /&lt;b&gt;&quot;Comprar&quot;&lt;\/b&gt;/);
  assert.match(html, /data-role="reward"/);
  assert.match(html, /data-size="l"/);
  assert.doesNotMatch(html, /title=/);
});

test("Button cae en valores seguros y exige etiqueta", () => {
  const html = Button({ label: "Ok", role: "violeta", size: "xxl" });
  assert.match(html, /data-role="primary"/);
  assert.match(html, /data-size="m"/);
  assert.throws(() => Button({ label: "" }), /etiqueta/);
});

test("Button pasa los data y el deshabilitado", () => {
  const html = Button({ label: "Vender", role: "danger", disabled: true, data: { act: "sell" } });
  assert.match(html, / disabled/);
  assert.match(html, /data-act="sell"/);
});

test("IconButton sólo acepta los íconos permitidos sin texto", () => {
  assert.deepEqual(Object.keys(ICON_ONLY).sort(), ["back", "close", "discard", "done", "erase", "fewer", "gate", "lower", "move", "next", "oneMore", "pause", "play", "prev", "raise", "rename", "settings", "swap", "undo"]);
  const html = IconButton({ kind: "pause" });
  assert.match(html, /aria-label="Pausa"/);
  assert.match(html, /data-tip="Pausa"/);
  assert.throws(() => IconButton({ kind: "caballo" }), /Solo/);
});

test("CloseButton es rojo y único en su forma", () => {
  const html = CloseButton();
  assert.match(html, /data-role="danger"/);
  assert.match(html, /aria-label="Cerrar"/);
  assert.match(html, /data-close/);
});

test("ResourcePill reserva ancho para que el número no salte", () => {
  assert.match(ResourcePill({ icon: "coin", label: "Plata", value: "75" }), /data-digits="4"/);
  assert.match(ResourcePill({ icon: "coin", label: "Plata", value: "12.400" }), /data-digits="6"/);
  assert.match(ResourcePill({ icon: "coin", label: "Plata", value: "1", minDigits: 1 }), /data-digits="3"/);
  assert.match(ResourcePill({ icon: "coin", label: "Plata", value: "123456789012" }), /data-digits="8"/);
  assert.match(ResourcePill({ icon: "coin", label: "Plata", value: 5, plus: true }), /zk-pill-plus/);
  assert.match(ResourcePill({ icon: "coin", label: "Plata", value: 5 }), /aria-label="Plata: 5"/);
});

test("Stars recorta la cuenta y la anuncia", () => {
  const html = Stars({ count: 7, of: 3 });
  assert.equal(html.match(/data-on="true"/g).length, 3);
  assert.match(html, /aria-label="3 de 3 estrellas"/);
  assert.equal(Stars({ count: -2 }).match(/data-on="false"/g).length, 3);
});

test("Progress usa una barra nativa accesible y recorta el valor", () => {
  const html = Progress({ value: 9, max: 4, label: "Metas", text: "4 de 4" });
  assert.match(html, /<progress value="4" max="4" aria-label="Metas">/);
  assert.match(html, /zk-progress-text/);
  assert.throws(() => Progress({ value: 1 }), /etiqueta/);
});

test("Tabs marca una sola pestaña elegida", () => {
  const items = [{ id: "a", label: "Animales", icon: "pata" }, { id: "b", label: "Zoo" }];
  const html = Tabs({ label: "Secciones", items, active: "b" });
  assert.equal(html.match(/aria-selected="true"/g).length, 1);
  assert.match(html, /data-tab="b" aria-selected="true"/);
  assert.match(Tabs({ label: "x", items, active: "nada" }), /data-tab="a" aria-selected="true"/);
});

import { Window, ItemCard, GoalRow, LevelNode, Toast, Coach } from "../look-test/ui/kit/index.js";

test("Window lleva cinta, cerrar rojo y como mucho dos botones", () => {
  const html = Window({ title: "Tienda <3", ribbon: "reward", body: "<p>x</p>", actions: [{ label: "Comprar" }, { label: "Ahora no", role: "ghost" }] });
  assert.match(html, /role="dialog"/);
  assert.match(html, /Tienda &lt;3/);
  assert.match(html, /zk-ribbon" data-role="reward"/);
  assert.match(html, /zk-close/);
  assert.match(html, /data-count="2"/);
  const titleId = html.match(/aria-labelledby="([^"]+)"/)[1];
  assert.match(html, new RegExp('id="' + titleId + '"'));
  assert.throws(() => Window({ title: "x", actions: [{ label: "a" }, { label: "b" }, { label: "c" }] }), /dos/);
  assert.doesNotMatch(Window({ title: "x", closable: false }), /zk-close/);
});

test("ItemCard cubre los cinco estados", () => {
  assert.match(ItemCard({ name: "Caballo", price: 1200, icon: "caballo" }), /1\.200/);
  assert.match(ItemCard({ name: "Caballo", price: 1200, icon: "caballo", state: "selected" }), /aria-pressed="true"/);
  const locked = ItemCard({ name: "León", price: 900, icon: "leon", state: "locked", unlock: "Nivel 6" });
  assert.match(locked, /aria-disabled="true"/);
  assert.match(locked, /Nivel 6/);
  assert.doesNotMatch(locked, /zu-num/);
  assert.match(ItemCard({ name: "Cebra", price: 5, icon: "cebra", state: "poor" }), /no alcanza el dinero/);
  assert.match(ItemCard({ name: "Cebra", price: 5, icon: "cebra", state: "new" }), /zk-card-new">Nuevo/);
});

test("GoalRow marca la meta cumplida y no pasa del objetivo", () => {
  assert.match(GoalRow({ icon: "caballo", value: 7, target: 5, text: "Caballos" }), /data-done="true".*5\/5.*Cumplida/s);
  assert.match(GoalRow({ icon: "caballo", value: 2, target: 5, text: "Caballos" }), /data-done="false".*2\/5.*Pendiente/s);
});

test("LevelNode muestra el nombre sólo en el actual y número en los bloqueados", () => {
  const current = LevelNode({ level: 4, state: "current", name: "Sabana" });
  assert.match(current, /zk-node-name/);
  assert.match(current, /zk-node-pin/);
  const locked = LevelNode({ level: 9, state: "locked", name: "Selva" });
  assert.doesNotMatch(locked, /Selva/);
  assert.match(locked, /zk-node-number zu-num">9/);
  assert.equal(LevelNode({ level: 2, state: "done", stars: 2 }).match(/data-on="true"/g).length, 2);
  assert.match(LevelNode({ level: 10, state: "gate", gateStars: 24 }), /se abre con 24 estrellas/);
  assert.match(LevelNode({ level: 15, state: "boss" }), /zk-node-crown/);
});

test("LevelNode en el mapa: el nombre va en el nivel elegido, nunca en dos a la vez", () => {
  assert.match(LevelNode({ level: 2, state: "done", stars: 3, name: "Granja", showName: true }), /zk-node-name zu-1line">Granja/);
  assert.doesNotMatch(LevelNode({ level: 4, state: "current", name: "Sabana", showName: false }), /zk-node-name/);
  assert.match(LevelNode({ level: 4, state: "current", name: "Sabana", showName: false }), /zk-node-pin/);
});

test("Toast y Coach escapan el texto", () => {
  assert.match(Toast({ text: "<i>Hola</i>" }), /&lt;i&gt;Hola/);
  const coach = Coach({ step: 2, total: 5, text: "Traé un caballo", point: "up" });
  assert.match(coach, /2\/5/);
  assert.match(coach, /data-point="up"/);
  assert.match(coach, /Saltar guía/);
  assert.doesNotMatch(Coach({ text: "x", skip: false }), /Saltar/);
});

test("TopBar trae los ids que el juego actualiza, con belleza a la vista y visitantes afuera", async () => {
  const { TopBar } = await import("../look-test/ui/screen/top-bar.js");
  const html = TopBar();
  for (const id of ["hudTop", "setB", "goal", "qtab", "qh", "qs", "zooB", "money", "inc", "belB", "bel", "hapB", "hap", "hapFace", "day", "clk", "speedSeg"])
    assert.ok(html.includes('id="' + id + '"'), id);
  assert.ok(!/id="(vis|visB|menuB|reB|bellB|qt|qp)"/.test(html));
  assert.ok(!/ title=| style=/.test(html));
});

test("La cara de felicidad sigue la proporción de animales felices", async () => {
  const { moodFor } = await import("../look-test/ui/screen/top-bar.js");
  assert.equal(moodFor(0, 0), "none");
  assert.equal(moodFor(4, 4), "good");
  assert.equal(moodFor(2, 4), "bad");
  assert.equal(moodFor(1, 4), "bad");
});

test("BuildBar pone nombre a cada botón y marca la categoría abierta", async () => {
  const { BuildBar } = await import("../look-test/ui/screen/build-bar.js");
  const html = BuildBar({ tabs: [["corral", "Corrales", "recinto"], ["deco", "Decoración", "deco"]], active: "deco", pulse: "corral", canErase: true });
  assert.equal((html.match(/class="zk-tool"/g) || []).length, 3);
  assert.equal((html.match(/zk-tool-label/g) || []).length, 3);
  assert.match(html, /data-t="deco" aria-pressed="true"/);
  assert.match(html, /data-t="corral" aria-pressed="false" data-pulse/);
  assert.doesNotMatch(html, /id="undo"/);
  assert.match(html, /id="eraseB"/);
  assert.doesNotMatch(BuildBar({ tabs: [], canErase: false }), /eraseB/);
  assert.doesNotMatch(html, /zooT/);
  assert.match(BuildBar({ tabs: [], zoo: true, alert: true }), /id="zooT" data-alert/);
});

test("BottomNav trae Construir, Animales, Zoo y Ajustes con texto", async () => {
  const { BottomNav } = await import("../look-test/ui/screen/build-bar.js");
  const html = BottomNav({ active: "build", animals: false });
  assert.deepEqual([...html.matchAll(/zk-nav-label">([^<]+)/g)].map((m) => m[1]), ["Construir", "Animales", "Zoo", "Ajustes"]);
  assert.match(html, /data-mn="build" aria-pressed="true"/);
  assert.match(html, /data-mn="anim" aria-pressed="false" disabled/);
});

test("ItemCard separa variante, unidad, cuenta y pista", () => {
  const html = ItemCard({ name: "Bebidas", variant: "Moderno", price: 120, prefix: "desde", suffix: "c/u", count: 2, countLabel: "2 puestos", tip: "Tocá acá", attention: true, data: { k: "drink" } });
  assert.match(html, /zk-card-variant[^>]*>Moderno/);
  assert.match(html, /zk-card-unit">desde<\/small><span class="zu-num">120<\/span><small class="zk-card-unit">c\/u/);
  assert.match(html, /zk-card-count zu-num" aria-hidden="true">2/);
  assert.match(html, /data-k="drink"/);
  assert.match(html, /data-attention/);
  assert.match(html, /aria-label="Bebidas, Moderno, desde \$120 c\/u, 2 puestos\. Tocá acá"/);
  assert.doesNotMatch(ItemCard({ name: "Roca", price: 5 }), /data-attention|zk-card-count|zk-card-variant/);
});

test("Chip marca el elegido en dorado y exige texto", async () => {
  const { Chip } = await import("../look-test/ui/kit/index.js");
  assert.match(Chip({ label: "Todos", pressed: true, data: { f: "all" } }), /data-role="reward" aria-pressed="true" data-f="all"/);
  assert.match(Chip({ label: "<b>" }), /data-role="surface" aria-pressed="false"[\s\S]*&lt;b&gt;/);
  assert.throws(() => Chip({}));
});

test("BuildCatalog arma cinta, filtros, cerrar y la tira o el vacío", async () => {
  const { BuildCatalog } = await import("../look-test/ui/screen/build-catalog.js");
  const html = BuildCatalog({ title: "Animales", hint: "Elegí uno", chips: "<i>c</i>", cards: "<i>card</i>" });
  assert.match(html, /zk-panel-tab">Animales/);
  assert.match(html, /role="group" aria-label="Filtrar"><i>c<\/i>/);
  assert.doesNotMatch(html, /id="catU"/);
  assert.match(html, /id="catX"/);
  assert.match(html, /zk-cat-strip" data-edge="none"><i>card<\/i>/);
  const empty = BuildCatalog({ title: "Deco", empty: "No te alcanza" });
  assert.match(empty, /zk-cat-empty">No te alcanza/);
  assert.doesNotMatch(empty, /catU|zk-cat-hint|zk-cat-chips/);
});

test("Menu separa grupos, marca el peligro y sólo pone moneda a lo que se paga", async () => {
  const { Menu } = await import("../look-test/ui/kit/index.js");
  const html = Menu({ label: "Acciones", items: [{ icon: "recinto", label: "Ver corral", group: "pen" }, { icon: "comida", label: "Poner comida", price: "60", group: "put" }, { icon: "back", label: "Vender", price: "+325", danger: true, group: "put" }] });
  assert.match(html, /role="menu" aria-label="Acciones"/);
  assert.equal((html.match(/zk-menu-sep/g) || []).length, 1);
  assert.match(html, /data-ci="2" data-tone="danger"/);
  assert.match(html, /pi-coin[\s\S]*>60</);
  assert.doesNotMatch(html.split('data-ci="2"')[1], /pi-coin/);
  assert.throws(() => Menu({}));
});

test("PenSheet arma la ficha corta: ánimo, plata y herramientas a la vista", async () => {
  const { PenSheet, PenAnimals, PenIssue, PenFooter } = await import("../look-test/ui/screen/pen-sheet.js");
  const html = PenSheet({ title: "Corral mixto", mood: "enojado", status: "Están enojados", income: "+5,2/s", body: "<i>b</i>" });
  assert.match(html, /zk-panel-tab zu-1line">Corral mixto/);
  assert.match(html, /zk-pen-status zu-1line" data-mood="enojado">Están enojados/);
  assert.doesNotMatch(html, /zk-pen-foot/);
  assert.throws(() => PenSheet({}));
  const animals = PenAnimals([{ id: "cebra", src: "sprites/cebra.webp", name: "Cebras", count: 3, mood: "raro", label: "3 cebras" }, { id: "jirafa", src: "sprites/jirafa.webp", name: "Jirafa", count: 1, mood: "enojado", label: "1 jirafa" }]);
  assert.match(animals, /data-guide="cebra" data-mood="regular" aria-label="3 cebras"/);
  assert.equal((animals.match(/zk-pen-count/g) || []).length, 1);
  assert.equal(PenAnimals([]), "");
  assert.match(PenIssue({ text: "<b>sed</b>", action: "<i>a</i>", mood: "enojado" }), /data-mood="enojado"><p>&lt;b&gt;sed&lt;\/b&gt;<\/p><i>a<\/i>/);
  assert.equal(PenIssue({ text: "" }), "");
  const foot = PenFooter({ tools: [{ label: "Animales", icon: "pata", data: { pentab: "animales" } }, { label: "Eliminar", icon: "borrar", danger: true, data: { pentool: "remove" } }] });
  assert.match(foot, /data-pentab="animales"[\s\S]*zk-tool-label">Animales</);
  assert.match(foot, /data-tone="danger"[^>]*data-pentool="remove"/);
});

test("ItemCard cobra en tickets, cambia el precio por una nota y arma la silueta de arcilla", () => {
  const ticket = ItemCard({ name: "Blanco", price: 20, currency: "ticket" });
  assert.match(ticket, /aria-label="Blanco, 20 tickets"/);
  const owned = ItemCard({ name: "Madera", price: 0, note: "En uso" });
  assert.match(owned, /zk-card-note[^>]*>En uso</);
  assert.doesNotMatch(owned, /zk-card-price/);
  const bare = ItemCard({ name: "Cerdo", art: "<img alt=\"\">" });
  assert.doesNotMatch(bare, /zk-card-price|zk-card-note/);
  assert.match(bare, /aria-label="Cerdo"/);
  const clay = ItemCard({ name: "¿Quién será?", art: "<img alt=\"\">", clay: true, state: "locked", unlock: "Nivel 6" });
  assert.match(clay, / data-clay[ >]/);
  assert.doesNotMatch(clay, /zk-card-veil/);
  assert.match(ItemCard({ name: "Navidad", price: 60, wide: true }), / data-wide[ >]/);
});

import { countValue, arcPoint, coinsFor, createCounter, soundKindOf, SOUNDS, SOUND_KINDS } from "../look-test/ui/kit/index.js";

test("countValue llega exacto al final y sube sin pasarse", () => {
  assert.equal(countValue(100, 400, 0), 100);
  assert.equal(countValue(100, 400, 600), 400);
  assert.equal(countValue(100, 400, 9999), 400);
  const mid = countValue(100, 400, 300);
  assert.ok(mid > 250 && mid < 400);
  assert.ok(countValue(500, 200, 300) < 500);
});

test("arcPoint sale del origen, llega al destino y sube en el medio", () => {
  const from = { x: 0, y: 300 };
  const to = { x: 200, y: 0 };
  assert.deepEqual(arcPoint(from, to, 0), from);
  assert.deepEqual(arcPoint(from, to, 1), to);
  const mid = arcPoint(from, to, 0.5, 80);
  assert.ok(mid.y < 300 - 300 * 0.875 + 1);
});

test("coinsFor manda más monedas cuanto más ganás, entre 1 y 6", () => {
  assert.equal(coinsFor(1), 1);
  assert.ok(coinsFor(50) < coinsFor(5000));
  assert.equal(coinsFor(1e9), 6);
});

test("createCounter pinta directo los cambios chicos y cuenta los grandes", () => {
  const attrs = {};
  const el = { textContent: "", setAttribute: (k, v) => (attrs[k] = v), removeAttribute: (k) => delete attrs[k] };
  let queued = null;
  let now = 0;
  const win = { requestAnimationFrame: (fn) => ((queued = fn), 1), cancelAnimationFrame: () => {}, performance: { now: () => now }, matchMedia: () => ({ matches: false }) };
  const counter = createCounter(el, { format: (v) => "$" + v, win });
  counter.reset(100);
  assert.equal(el.textContent, "$100");
  counter.set(105);
  assert.equal(el.textContent, "$105");
  assert.equal(queued, null);
  counter.set(405);
  assert.equal(attrs["data-counting"], "up");
  now = 300;
  queued(now);
  assert.ok(+el.textContent.slice(1) > 105 && +el.textContent.slice(1) < 405);
  counter.set(410);
  now = 600;
  queued(now);
  assert.equal(el.textContent, "$410");
  assert.equal(attrs["data-counting"], undefined);
});

test("createCounter no cuenta con menos movimiento", () => {
  const el = { textContent: "", setAttribute() {}, removeAttribute() {} };
  const win = { requestAnimationFrame: () => assert.fail("no debería animar"), performance: { now: () => 0 }, matchMedia: () => ({ matches: true }) };
  const counter = createCounter(el, { win });
  counter.reset(0);
  counter.set(5000);
  assert.equal(el.textContent, "5000");
});

test("soundKindOf elige el sonido por el tipo de botón", () => {
  const fake = ({ classes = [], role, data = {}, disabled = false, aria } = {}) => ({
    disabled,
    classList: { contains: (c) => classes.includes(c) },
    dataset: data,
    getAttribute: (k) => (k === "role" ? role ?? null : k === "aria-disabled" ? aria ?? null : null),
  });
  assert.equal(soundKindOf(fake({ data: { role: "primary" } })), "go");
  assert.equal(soundKindOf(fake({ data: { tone: "danger" } })), "danger");
  assert.equal(soundKindOf(fake({ classes: ["zk-close"], data: { close: "", role: "danger" } })), "close");
  assert.equal(soundKindOf(fake({ classes: ["dx"] })), "close");
  assert.equal(soundKindOf(fake({ classes: ["zk-tab"], role: "tab" })), "tab");
  assert.equal(soundKindOf(fake({ role: "switch" })), "toggle");
  assert.equal(soundKindOf(fake({ classes: ["zk-card"] })), "card");
  assert.equal(soundKindOf(fake({})), "tap");
  assert.equal(soundKindOf(fake({ disabled: true })), null);
  assert.equal(soundKindOf(fake({ aria: "true" })), null);
  assert.equal(soundKindOf(null), null);
  assert.deepEqual(Object.keys(SOUNDS).sort(), [...SOUND_KINDS].sort());
});

test("createCounter respeta la duración que se le pide", () => {
  const el = { textContent: "", setAttribute() {}, removeAttribute() {} };
  let queued = null;
  const win = { requestAnimationFrame: (fn) => ((queued = fn), 1), cancelAnimationFrame: () => {}, performance: { now: () => 0 }, matchMedia: () => ({ matches: false }) };
  const counter = createCounter(el, { minStep: 1, duration: 1100, win });
  counter.reset(0);
  counter.set(300);
  queued(600);
  assert.ok(+el.textContent < 300, "a los 600 ms todavía cuenta");
  queued(1100);
  assert.equal(el.textContent, "300");
});
