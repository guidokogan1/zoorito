import test from "node:test";
import assert from "node:assert/strict";
import { arrowStep, createKeyCursor } from "../look-test/key-cursor.js";

const ISO = Math.PI / 4;

function cursorWith(over = {}) {
  const said = [];
  const note = (name) => (...args) => said.push([name, ...args.map((one) => (one ? [...one] : one))]);
  const cursor = createKeyCursor({
    home: () => [5, 5],
    bounds: () => ({ minC: 0, maxC: 11, minR: 0, maxR: 11 }),
    angle: () => ISO,
    canMark: () => true,
    act: note("act"),
    menu: note("menu"),
    stretch: note("stretch"),
    finish: note("finish"),
    drop: note("drop"),
    show: () => {},
    hide: () => {},
    ...over,
  });
  cursor.enter();
  return { cursor, said, press: (key, shiftKey = false) => cursor.press({ key, shiftKey }) };
}

test("cada flecha camina por una casilla distinta en las cuatro vistas", () => {
  for (let turn = 0; turn < 4; turn++) {
    const steps = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].map((key) => arrowStep(key, ISO + (turn * Math.PI) / 2).join());
    assert.equal(new Set(steps).size, 4);
  }
});

test("derecha e izquierda se deshacen, y girar la vista gira las flechas", () => {
  const opposite = (key, angle) => arrowStep(key, angle).map((n) => -n + 0).join();
  assert.equal(arrowStep("ArrowRight", ISO).map((n) => n + 0).join(), opposite("ArrowLeft", ISO));
  assert.notEqual(arrowStep("ArrowRight", ISO).join(), arrowStep("ArrowRight", ISO + Math.PI / 2).join());
});

test("espacio marca una esquina e intro termina el dibujo", () => {
  const { said, press } = cursorWith();
  press(" ");
  press("ArrowRight");
  press("ArrowDown");
  press("Enter");
  const [name, from, to] = said.at(-1);
  assert.equal(name, "finish");
  assert.deepEqual(from, [5, 5]);
  assert.equal(Math.abs(to[0] - 5) + Math.abs(to[1] - 5), 2);
});

test("intro sin marca es un toque, y escape suelta la marca sin cerrar nada más", () => {
  const { said, press } = cursorWith();
  press("Enter");
  assert.deepEqual(said.at(-1), ["act", [5, 5]]);
  press(" ");
  assert.equal(press("Escape"), true);
  assert.equal(said.at(-1)[0], "drop");
  assert.equal(press("Escape"), false);
});

test("el cursor no sale del mapa", () => {
  const { cursor, press } = cursorWith();
  for (let i = 0; i < 20; i++) press("ArrowRight", true);
  assert.ok(cursor.cell.every((n) => n >= 0 && n <= 11));
});

test("donde no se puede dibujar, espacio también toca", () => {
  const { said, press } = cursorWith({ canMark: () => false });
  press(" ");
  assert.equal(said.at(-1)[0], "act");
});
