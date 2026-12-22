import test from "node:test";
import assert from "node:assert/strict";
import { skyMix, phaseOf, clockMinute, PHASE_ICON, NIGHT_DEPTH } from "../look-test/sky.js";

const total = (mix) => Object.values(mix).reduce((a, b) => a + b, 0);

test("el zoo abre a las 9 y cada segundo de juego son 4 minutos", () => {
  assert.equal(clockMinute(0), 540);
  assert.equal(clockMinute(15), 600);
  assert.equal(clockMinute(360), 540);
});

test("las fases del día siguen el reloj", () => {
  const at = (h, m = 0) => phaseOf(h * 60 + m);
  assert.equal(at(2), "noche");
  assert.equal(at(5, 30), "madrugada");
  assert.equal(at(9), "mañana");
  assert.equal(at(12), "mediodía");
  assert.equal(at(16), "tarde");
  assert.equal(at(19), "atardecer");
  assert.equal(at(22), "noche");
  for (const phase of ["madrugada", "mañana", "mediodía", "tarde", "atardecer", "noche"]) assert.ok(PHASE_ICON[phase], phase);
});

test("la luz es una mezcla que siempre suma uno y nunca llega a la noche entera", () => {
  for (let minute = 0; minute < 1440; minute += 7) {
    const mix = skyMix(minute);
    assert.ok(Math.abs(total(mix) - 1) < 1e-9, String(minute));
    for (const weight of Object.values(mix)) assert.ok(weight >= -1e-9 && weight <= 1 + 1e-9, String(minute));
    assert.ok(mix.noche <= NIGHT_DEPTH + 1e-9, String(minute));
  }
});

test("a la mañana es de día pleno, a las 19 manda el atardecer y a medianoche la noche", () => {
  assert.equal(skyMix(600).dia, 1);
  assert.ok(skyMix(1110).tarde > 0.99);
  assert.ok(skyMix(0).noche > 0.69);
  assert.ok(skyMix(1439).noche > 0.69);
});

test("la luz cambia de a poco: dos minutos seguidos no saltan", () => {
  for (let minute = 0; minute < 1440; minute++) {
    const now = skyMix(minute);
    const next = skyMix(minute + 1);
    for (const name of Object.keys(now)) assert.ok(Math.abs(now[name] - next[name]) < 0.05, minute + " " + name);
  }
});
