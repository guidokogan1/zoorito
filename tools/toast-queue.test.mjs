import test from "node:test";
import assert from "node:assert/strict";
import { clashFirst } from "../look-test/goal-help.js";

const node = () => ({
  dataset: {},
  classList: { add() {} },
  kids: [],
  setAttribute() {},
  append(...kids) {
    this.kids.push(...kids);
  },
  replaceChildren(...kids) {
    this.kids = kids;
  },
  get textContent() {
    return this.own ?? this.kids.map((kid) => kid.textContent).join("");
  },
  set textContent(value) {
    this.own = value;
  },
});

const setup = async (t, covered = () => false) => {
  const listeners = {};
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const before = [globalThis.document, globalThis.addEventListener];
  globalThis.document = { createElement: node };
  globalThis.addEventListener = (kind, run) => (listeners[kind] = run);
  t.after(() => ([globalThis.document, globalThis.addEventListener] = before));
  const { createToast } = await import("../look-test/ui/primitives.js");
  let clock = 0;
  const element = node();
  const toast = createToast(element, { covered, now: () => clock });
  const wait = (ms) => {
    for (let past = 0; past < ms; past += 100) {
      clock += 100;
      t.mock.timers.tick(100);
    }
  };
  wait(2000);
  return { toast, wait, touch: () => listeners.pointerdown({}), text: () => (element.dataset.open === "true" ? element.textContent : "") };
};

test("un aviso no pisa a otro antes de que se lea", async (t) => {
  const { toast, wait, text } = await setup(t);
  toast.show("Primero");
  toast.show("Segundo");
  assert.equal(text(), "Primero");
  wait(2000);
  assert.equal(text(), "Primero");
  wait(1000);
  assert.equal(text(), "Segundo");
});

test("la respuesta a un toque sale en el momento", async (t) => {
  const { toast, touch, text } = await setup(t);
  toast.show("Primero");
  touch();
  toast.show("Respuesta");
  assert.equal(text(), "Respuesta");
});

test("detrás de una ventana, el aviso espera", async (t) => {
  let open = true;
  const { toast, wait, text } = await setup(t, () => open);
  toast.show("Multa");
  wait(4000);
  assert.equal(text(), "");
  open = false;
  wait(400);
  assert.equal(text(), "Multa");
});

test("al cambiar de nivel no queda ningún aviso viejo", async (t) => {
  const { toast, wait, text } = await setup(t);
  toast.show("Primero");
  toast.show("Segundo");
  toast.clear();
  wait(4000);
  assert.equal(text(), "");
});

test("la burbuja, el corral y la guía nombran el mismo problema", () => {
  const order = (...kinds) => clashFirst(kinds.map((k) => ({ k }))).map(({ k }) => k);
  assert.deepEqual(order("space", "bebedero"), ["bebedero", "space"]);
  assert.deepEqual(order("bebedero", "enfermo", "miedo"), ["miedo", "enfermo", "bebedero"]);
  assert.deepEqual(clashFirst([{ k: "space" }, { k: "comida", brief: true }]).map(({ k }) => k), ["space", "comida"]);
});
