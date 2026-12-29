import test from "node:test";
import assert from "node:assert/strict";
import { createBackButton } from "../look-test/back-button.js";

function phone({ windows, inLevel }) {
  const heard = {};
  const steps = [];
  const state = { windows, inLevel };
  createBackButton({
    history: { state: null, pushState: () => steps.push("guard") },
    listen: (name, then) => (heard[name] = then),
    closeTop: () => state.windows > 0 && !!state.windows--,
    leaveLevel: () => state.inLevel && !(state.inLevel = false),
  });
  return { state, steps, touch: () => heard.pointerup(), back: () => heard.popstate() };
}

test("Atrás cierra primero la ventana, después sale al mapa y recién ahí deja el juego", () => {
  const game = phone({ windows: 1, inLevel: true });
  game.touch();
  game.touch();
  assert.equal(game.steps.length, 1);
  game.back();
  assert.deepEqual([game.state.windows, game.state.inLevel, game.steps.length], [0, true, 2]);
  game.back();
  assert.deepEqual([game.state.inLevel, game.steps.length], [false, 3]);
  game.back();
  assert.equal(game.steps.length, 3);
});
