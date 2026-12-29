import test from "node:test";
import assert from "node:assert/strict";
import { createModalFocus } from "../look-test/modal-focus.js";

const page = () => {
  const doc = { activeElement: null };
  const node = (id) => ({ id, inert: false, isConnected: true, contains: () => false, focus: () => (doc.activeElement = doc.body.children.find((one) => one.id === id) || box) });
  const box = { id: "mbox", focus: () => (doc.activeElement = box) };
  doc.body = { children: ["game", "modal", "toast"].map(node) };
  const [game, modal, toast] = doc.body.children;
  doc.activeElement = game;
  return { doc, box, game, modal, toast, focus: createModalFocus({ modal, box, doc, stays: ["toast"] }) };
};

test("con una ventana abierta, el teclado no llega a lo de atrás", () => {
  const { doc, box, game, modal, toast, focus } = page();
  focus.enter();
  assert.deepEqual([game.inert, modal.inert, toast.inert], [true, false, false]);
  assert.equal(doc.activeElement, box);
});

test("al cerrar, el foco vuelve a donde estaba, aunque una ventana lleve a otra", () => {
  const { doc, game, focus } = page();
  focus.enter();
  focus.enter();
  focus.leave();
  assert.equal(game.inert, false);
  assert.equal(doc.activeElement, game);
  focus.leave();
});
