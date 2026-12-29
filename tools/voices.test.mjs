import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createVoices, nearness, VOICES } from "../look-test/voices.js";
import { SP } from "../look-test/animal-catalog.js";

function zoo(random = () => 0.5) {
  let clock = 0;
  const sung = [];
  const voices = createVoices({ now: () => clock, random, sing: async (file, how) => (sung.push({ file, ...how }), 1) });
  return { voices, sung, wait: async (seconds) => { await null; clock += seconds; await null; } };
}

test("cada voz es de una especie del juego y su archivo existe", () => {
  for (const [species, { files }] of Object.entries(VOICES)) {
    assert.ok(SP[species], species);
    for (const file of files) assert.ok(existsSync(new URL("../look-test/" + file, import.meta.url)), file);
  }
});

test("una especie sin grabación queda callada", () => {
  const { voices, sung } = zoo();
  assert.equal(voices.call("leon"), false);
  assert.deepEqual(sung, []);
});

test("suena una voz a la vez y la misma especie espera cuatro segundos", async () => {
  const { voices, wait } = zoo();
  assert.equal(voices.call("oso"), true);
  assert.equal(voices.call("pavoreal"), false);
  await wait(2.5);
  assert.equal(voices.call("oso"), false);
  assert.equal(voices.call("pavoreal"), true);
  await wait(4);
  assert.equal(voices.call("oso"), true);
});

test("la cría suena más aguda", async () => {
  const { voices, sung, wait } = zoo();
  voices.call("oso");
  await wait(5);
  voices.call("oso", true);
  assert.ok(sung[1].rate > sung[0].rate * 1.2);
});

test("sin tocar nada, una voz suena cada tanto", async () => {
  const { voices, sung, wait } = zoo();
  const animals = [{ sp: "leon" }, { sp: "oso" }];
  voices.alone(animals);
  assert.equal(sung.length, 0);
  await wait(111);
  voices.alone(animals);
  voices.alone(animals);
  assert.equal(sung.length, 1);
});

test("lejos de la cámara la voz se oye menos, sin apagarse de golpe", () => {
  assert.equal(nearness(0, 10), 1);
  assert.ok(nearness(10, 10) < nearness(4, 10));
  assert.ok(nearness(0, 40) < nearness(0, 14));
  assert.ok(nearness(500, 10) > 0);
});
