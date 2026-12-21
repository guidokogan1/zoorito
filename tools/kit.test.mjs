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
  assert.deepEqual(Object.keys(ICON_ONLY).sort(), ["back", "close", "more", "pause", "play", "settings", "undo"]);
  const html = IconButton({ kind: "pause" });
  assert.match(html, /aria-label="Pausa"/);
  assert.match(html, /data-tip="Pausa"/);
  assert.throws(() => IconButton({ kind: "caballo" }), /Sólo/);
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
  assert.match(ItemCard({ name: "Cebra", price: 5, icon: "cebra", state: "poor" }), /no alcanza la plata/);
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

test("Toast y Coach escapan el texto", () => {
  assert.match(Toast({ text: "<i>Hola</i>" }), /&lt;i&gt;Hola/);
  const coach = Coach({ step: 2, total: 5, text: "Traé un caballo", point: "up" });
  assert.match(coach, /2\/5/);
  assert.match(coach, /data-point="up"/);
  assert.match(coach, /Saltar guía/);
  assert.doesNotMatch(Coach({ text: "x", skip: false }), /Saltar/);
});

test("TopBar trae los ids que el juego actualiza y deja visitantes y belleza afuera", async () => {
  const { TopBar } = await import("../look-test/ui/screen/top-bar.js");
  const html = TopBar();
  for (const id of ["hudTop", "masB", "bellN", "goal", "qtab", "qh", "qs", "qt", "qp", "zooB", "money", "inc", "hapB", "hap", "hapFace", "day", "clk", "speedSeg"])
    assert.ok(html.includes('id="' + id + '"'), id);
  assert.ok(!/id="(vis|bel|visB|belB|menuB|reB|bellB)"/.test(html));
  assert.ok(!/ title=| style=/.test(html));
});

test("La cara de felicidad sigue la proporción de animales felices", async () => {
  const { moodFor } = await import("../look-test/ui/screen/top-bar.js");
  assert.equal(moodFor(0, 0), "none");
  assert.equal(moodFor(4, 4), "good");
  assert.equal(moodFor(2, 4), "ok");
  assert.equal(moodFor(1, 4), "bad");
});

test("BuildBar pone nombre a cada botón y marca la categoría abierta", async () => {
  const { BuildBar } = await import("../look-test/ui/screen/build-bar.js");
  const html = BuildBar({ tabs: [["corral", "Corrales", "recinto"], ["deco", "Decoración", "deco"]], active: "deco", pulse: "corral", canUndo: false, canErase: true });
  assert.equal((html.match(/class="zk-tool"/g) || []).length, 4);
  assert.equal((html.match(/zk-tool-label/g) || []).length, 4);
  assert.match(html, /data-t="deco" aria-pressed="true"/);
  assert.match(html, /data-t="corral" aria-pressed="false" data-pulse/);
  assert.match(html, /id="undo" disabled/);
  assert.match(html, /id="eraseB"/);
  assert.doesNotMatch(BuildBar({ tabs: [], canErase: false }), /eraseB/);
});

test("BottomNav trae Construir, Animales, Zoo y Más con texto", async () => {
  const { BottomNav } = await import("../look-test/ui/screen/build-bar.js");
  const html = BottomNav({ active: "build", animals: false });
  assert.deepEqual([...html.matchAll(/zk-nav-label">([^<]+)/g)].map((m) => m[1]), ["Construir", "Animales", "Zoo", "Más"]);
  assert.match(html, /data-mn="build" aria-pressed="true"/);
  assert.match(html, /data-mn="anim" aria-pressed="false" disabled/);
});
