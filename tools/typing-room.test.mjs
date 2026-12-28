import test from "node:test";
import assert from "node:assert/strict";
import { keepTypingVisible } from "../look-test/typing-room.js";

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

function scene() {
  const viewport = Object.assign(new EventTarget(), { height: 852, offsetTop: 0 });
  const input = { matches: () => true };
  const style = {};
  const modal = Object.assign(new EventTarget(), { dataset: {}, contains: (el) => el === input, style: { setProperty: (k, v) => (style[k] = v) } });
  const scrolled = [];
  const page = { activeElement: null, defaultView: { scrollTo: (...at) => scrolled.push(at) } };
  keepTypingVisible(modal, { viewport, page });
  const keyboard = (height, offsetTop = 0) => {
    Object.assign(viewport, { height, offsetTop });
    viewport.dispatchEvent(new Event("resize"));
  };
  return { modal, page, input, style, scrolled, keyboard };
}

test("con el teclado abierto la ventana ocupa sólo lo que se ve", () => {
  const { modal, page, input, style, keyboard } = scene();
  page.activeElement = input;
  keyboard(500, 40);
  assert.equal(modal.dataset.typing, "");
  assert.deepEqual(style, { "--typing-top": "40px", "--typing-height": "500px" });
});

test("al cerrar el teclado vuelve a su lugar y la página no queda corrida", async () => {
  const { modal, page, input, scrolled, keyboard } = scene();
  page.activeElement = input;
  keyboard(500);
  page.activeElement = null;
  keyboard(852);
  assert.ok("typing" in modal.dataset);
  await wait(200);
  assert.ok(!("typing" in modal.dataset));
  assert.deepEqual(scrolled, [[0, 0]]);
});

test("si no se está escribiendo no toca nada", async () => {
  const { modal, scrolled, keyboard } = scene();
  keyboard(700);
  await wait(200);
  assert.deepEqual([modal.dataset, scrolled], [{}, []]);
});
