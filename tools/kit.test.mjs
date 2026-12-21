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
