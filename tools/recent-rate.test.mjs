import test from "node:test";
import assert from "node:assert/strict";
import { createRecentRate } from "../look-test/recent-rate.js";

const run = (rate, seconds, perSecond, from = 0, start = 0) => {
  let flow = start;
  for (let time = from; time <= from + seconds; time += 2) {
    rate.note(time, flow);
    flow += perSecond * 2;
  }
  return flow - perSecond * 2;
};

test("sin historia no inventa un ritmo", () => {
  const rate = createRecentRate();
  assert.equal(rate.perSecond(0, 0), null);
  rate.note(0, 0);
  assert.equal(rate.perSecond(3, 40), null);
});

test("dice lo mismo que hizo el saldo", () => {
  const rate = createRecentRate();
  const flow = run(rate, 40, -4.5);
  assert.equal(rate.perSecond(40, flow), -4.5);
});

test("olvida lo que pasó hace más de un minuto", () => {
  const rate = createRecentRate();
  const flow = run(rate, 60, -4);
  const later = run(rate, 70, 10, 62, flow);
  assert.equal(Math.round(rate.perSecond(132, later)), 10);
});

test("los pagos a saltos dan un promedio y no un pico", () => {
  const rate = createRecentRate();
  let flow = 0;
  for (let time = 0; time <= 60; time += 2) {
    if (time % 10 === 0 && time) flow += 50;
    rate.note(time, flow);
  }
  assert.equal(rate.perSecond(60, flow), 5);
});

test("al empezar otro nivel el reloj vuelve atrás y la cuenta también", () => {
  const rate = createRecentRate();
  run(rate, 60, 9);
  rate.note(0, 0);
  assert.equal(rate.perSecond(2, 0), null);
});
