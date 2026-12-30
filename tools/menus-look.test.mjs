import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";

const three = new URL("../look-test/lib/three.module.min.js", import.meta.url).href;
registerHooks({ resolve: (name, context, next) => (name === "three" ? { url: three, shortCircuit: true } : next(name, context)) });
const THREE = await import("three");
const { fuse } = await import("../look-test/fuse.js");
const { ZooShelf } = await import("../look-test/ui/screen/zoo-shelf.js");
const { Range } = await import("../look-test/ui/kit/range.js");
const { Settings } = await import("../look-test/ui/game.js");
const { FeedbackKinds } = await import("../look-test/ui/screen/feedback.js");

test("fusionar piezas quietas deja una malla por material y no mueve nada", () => {
  const group = new THREE.Group();
  const [red, blue] = [new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial()];
  [red, red, blue].forEach((material, i) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(), material);
    mesh.position.set(i * 3, i, 0);
    group.add(mesh);
  });
  const before = new THREE.Box3().setFromObject(group);
  const whole = fuse(group);
  assert.equal(whole.children.length, 2);
  assert.ok(new THREE.Box3().setFromObject(whole).equals(before));
});

test("el estante del zoo dice en voz alta lo que muestra y usa imágenes que existen", () => {
  const html = ZooShelf([{ id: "hapB", art: "cofre", tone: "bad", label: "Animales", hint: "2 necesitan algo", value: "4/6" }]);
  assert.match(html, /aria-label="Animales, 4\/6, 2 necesitan algo"/);
  for (const art of ["gallina", "tienda/gorro-paja", "cofre", "hortensias", "tienda/gorro-explorador", "pavoreal", "podio", "bienvenida", "regalos"])
    assert.ok(existsSync(new URL("../look-test/sprites/" + art + ".webp", import.meta.url)), art);
});

test("silenciar se lee y arranca apretado cuando el volumen es cero", () => {
  assert.match(Range({ label: "Música", id: "m", icon: "musica", hush: "Silenciar la música", value: 0 }), /aria-label="Silenciar la música" aria-pressed="true"/);
  assert.doesNotMatch(Range({ label: "Música", id: "m" }), /zk-hush/);
});

test("ajustes sólo muestra los interruptores que sirven en ese aparato", () => {
  const all = Settings({ effects: 1, music: 1, big: true, still: false, zoomButtons: false });
  const few = Settings({ effects: 1, music: 1, big: false, still: null });
  assert.equal(all.split('role="switch"').length - 1, 3);
  assert.equal(few.split('role="switch"').length - 1, 1);
  assert.match(all, /id="tBig" role="switch" aria-checked="true"/);
});

test("la ayuda está en ajustes y dice para qué sirve", () => {
  const html = Settings({ effects: 1, music: 1, big: false, still: null, tell: true });
  assert.match(html, /id="tellB".*¿Necesitas ayuda\?.*Dudas, fallas o ideas/);
  assert.doesNotMatch(Settings({ effects: 1, music: 1, big: false, still: null }), /tellB/);
});

test("en un nivel la ayuda ofrece primero ver las metas", () => {
  assert.match(FeedbackKinds({ goals: true }), /data-see="goals".*data-kind="lost"/);
  assert.doesNotMatch(FeedbackKinds(), /data-see/);
});
