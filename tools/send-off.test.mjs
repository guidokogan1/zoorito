import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createSendOff } from "../look-test/send-off.js";
import { strings } from "../look-test/content/strings.js";

const index = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");

test("el que se va espera su turno, camina por la ruta y termina en la salida", () => {
  const trip = createSendOff({ points: [[0, 0], [4, 0], [4, 2]], speed: 2, wait: 0.5 });
  assert.equal(trip.advance(0.5).moving, false);
  const half = trip.advance(1);
  assert.deepEqual([half.x, half.z, half.moving, half.done], [2, 0, true, false]);
  assert.ok(Math.abs(half.heading - Math.PI / 2) < 1e-9);
  const end = trip.advance(10);
  assert.deepEqual([end.x, end.z, end.done], [4, 2, true]);
});

test("a velocidad alta no se saltea la salida ni se cuelga con puntos repetidos", () => {
  const trip = createSendOff({ points: [[1, 1], [1, 1], [1, 5]], speed: 3 });
  assert.equal(trip.advance(60).done, true);
  assert.equal(createSendOff({ points: [[1, 1]], speed: 3 }).advance(1).done, true);
});

test("la despedida pasa sola, una vez por parte, y dice cuánto devuelve", () => {
  assert.match(index, /if\(!part\?\.out\|\|S\.gone===S\.stage\)return;S\.gone=S\.stage;/);
  assert.equal(strings.stages.gone("ovejas", true, "110"), "Se fueron las ovejas. Te devuelven $110 y te queda el corral.");
  assert.equal(strings.stages.goodbye("jaguares", false), "Se van los jaguares");
});
