import test from "node:test";
import assert from "node:assert/strict";
import * as plan from "../look-test/sound-plan.js";
import { BEDS, bedsFor, cricketLoop, seamlessNoise } from "../look-test/ambience.js";

const PHONE_FLOOR = 480;

test("cada acción de construir tiene una nota que el parlante de un teléfono puede dar", () => {
  const actions = { place: plan.place(), remove: plan.remove(), build: plan.build(20), step: plan.step(1), paint: plan.paint(), coin: plan.coin() };
  for (const [name, notes] of Object.entries(actions)) assert.ok(notes.some(([pitch, , , volume]) => pitch > PHONE_FLOOR && volume >= 0.07), name);
});

test("poner, quitar, vender y atrapar no suenan igual", () => {
  const shapes = [plan.place, plan.remove, plan.coin, plan.caught, plan.fight].map((make) => make(() => 0.5).map(([pitch]) => Math.round(pitch)).join());
  assert.equal(new Set(shapes).size, shapes.length);
});

test("los mundos se turnan los dos temas y todo un mundo usa el mismo", () => {
  const worlds = [0, 5, 10, 15].map(plan.trackFor);
  assert.deepEqual(worlds, ["principal", "alternativo", "principal", "alternativo"]);
  assert.equal(plan.trackFor(5), plan.trackFor(9));
  assert.equal(plan.trackFor("free"), "alternativo");
});

test("el descanso de la música dura entre 12 y 20 segundos", () => {
  for (const luck of [0, 0.5, 0.999]) {
    const rest = plan.restSeconds(() => luck);
    assert.ok(rest >= 12 && rest <= 20);
  }
});

test("sin música no se le corta el audio a otra aplicación", () => {
  assert.equal(plan.sessionType(false), "ambient");
  assert.equal(plan.sessionType(true), "playback");
});

test("cada momento tiene su ambiente", () => {
  assert.deepEqual(bedsFor({ raining: true, night: true }), ["rain"]);
  assert.deepEqual(bedsFor({ night: true }), ["crickets"]);
  assert.deepEqual(bedsFor({ night: true, snowy: true }), []);
  assert.deepEqual(bedsFor({ resting: true, night: true }), ["crickets", "wind"]);
  assert.equal(BEDS.wind.bus, "music");
});

test("el ruido de la lluvia no salta al volver a empezar", () => {
  const loop = seamlessNoise(8000);
  const power = (from) => loop.slice(from, from + 800).reduce((sum, one) => sum + one * one, 0) / 800;
  assert.ok(Math.abs(power(1000) - power(20000)) < 0.08);
  assert.ok(loop.every((one) => Math.abs(one) <= 1.5));
});

test("los grillos empiezan y terminan en silencio", () => {
  const loop = cricketLoop(8000, { seconds: 1, pitch: 1500, chirps: [0.2] });
  assert.equal(loop[0], 0);
  assert.equal(loop.at(-1), 0);
  assert.ok(Math.max(...loop) > 0.8);
});
