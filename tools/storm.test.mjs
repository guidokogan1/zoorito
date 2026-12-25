import test from "node:test";
import assert from "node:assert/strict";
import { boltPath, flashAt, planStrikes, RAIN_SECONDS, RAINBOW, rainbowAt, wetter } from "../look-test/storm-plan.js";

const seeded = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

test("los charcos se llenan lloviendo y se secan después", () => {
  let wet = 0;
  for (let i = 0; i < 300; i++) wet = wetter(wet, true, 0.1);
  assert.equal(wet, 1);
  for (let i = 0; i < 100; i++) wet = wetter(wet, false, 0.1);
  assert.ok(wet > 0.7 && wet < 0.9, String(wet));
  for (let i = 0; i < 600; i++) wet = wetter(wet, false, 0.1);
  assert.equal(wet, 0);
});

test("los relámpagos caen dentro de la lluvia y bien separados", () => {
  for (let seed = 1; seed < 60; seed++) {
    const strikes = planStrikes(seeded(seed));
    strikes.forEach(({ at }, i) => {
      assert.ok(at > 5 && at < RAIN_SECONDS - 4);
      if (i) assert.ok(at - strikes[i - 1].at > 5);
    });
  }
});

test("un relámpago titila dos veces como mucho y termina en menos de un segundo", () => {
  const values = Array.from({ length: 200 }, (_, i) => flashAt(i / 100));
  const peaks = values.filter((value, i) => value > 0.3 && value > (values[i - 1] || 0) && value >= (values[i + 1] || 0));
  assert.ok(peaks.length <= 2, String(peaks));
  assert.ok(values.every((value) => value <= 1));
  assert.equal(flashAt(1), 0);
  assert.equal(flashAt(-1), 0);
});

test("el arcoíris entra, se queda y se va", () => {
  assert.equal(rainbowAt(0), 0);
  assert.equal(rainbowAt(RAINBOW.rise + 1), 1);
  assert.equal(rainbowAt(99), 0);
});

test("el rayo baja del cielo al suelo", () => {
  const { trunk, forks } = boltPath(seeded(7));
  assert.equal(trunk[0][1], 1);
  assert.equal(trunk.at(-1)[1], 0);
  for (const branch of forks) assert.ok(branch.at(-1)[1] < branch[0][1]);
});
