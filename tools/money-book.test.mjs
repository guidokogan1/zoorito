import test from "node:test";
import assert from "node:assert/strict";
import { createMoneyBook, moneyLines, shareOut, whyNoIncome } from "../look-test/money-book.js";
import { overheard, sayable } from "../look-test/one-voice.js";
import { strings } from "../look-test/content/strings.js";

const COSTS = { food: 1.23, crew: 7.77, upkeep: 1.16, ground: 0.84 };
const BIG = { animals: 46.4, stands: 77.7, tickets: 229.3 };

function play({ seconds, parts, costs = COSTS, payEvery = 0, prize = 0, fine = 0, book = createMoneyBook(), from = 0 }) {
  let pend = 0;
  let earned = 0;
  let fined = 0;
  for (let time = from; time <= from + seconds; time++) {
    if (time === from + seconds - 10) {
      earned += prize;
      fined += fine;
    }
    if (time % 2 === 0) book.note(time, { earned, fined });
    book.add(costs);
    pend += Object.values(parts).reduce((sum, part) => sum + part, 0);
    if (!payEvery || time % payEvery) continue;
    book.add(shareOut(pend, parts));
    earned += pend;
    pend = 0;
  }
  return book;
}

const states = {
  "recién abierto": moneyLines(createMoneyBook().rates(COSTS)),
  "30 animales felices y nadie en la puerta": moneyLines(play({ seconds: 80, parts: BIG }).rates(COSTS)),
  "llegó la primera familia": moneyLines(play({ seconds: 20, parts: BIG, payEvery: 15 }).rates(COSTS)),
  "zoo lleno": moneyLines(play({ seconds: 300, parts: BIG, payEvery: 5 }).rates(COSTS)),
  "sólo la entrada mínima": moneyLines(play({ seconds: 90, parts: { animals: 0, stands: 0, tickets: 0 }, payEvery: 8 }).rates(COSTS)),
  "premio y multa": moneyLines(play({ seconds: 90, parts: BIG, payEvery: 7, prize: 1500, fine: 200 }).rates(COSTS)),
  "sin gastos": moneyLines(play({ seconds: 90, parts: BIG, costs: {}, payEvery: 7 }).rates({})),
  "todo quieto": moneyLines(createMoneyBook().rates({})),
};

const sum = (rows) => rows.reduce((total, row) => total + Math.round(row.rate * 10), 0);

test("el número grande es la suma de los renglones", () => {
  for (const [where, now] of Object.entries(states)) assert.equal(sum([...now.income, ...now.costs]), Math.round(now.rate * 10), where);
});

test("lo que nadie pagó no aparece", () => {
  assert.deepEqual(states["recién abierto"].income, []);
  assert.deepEqual(states["30 animales felices y nadie en la puerta"].income, []);
  assert.ok(states["30 animales felices y nadie en la puerta"].rate < 0);
  assert.deepEqual(states["zoo lleno"].income.map((row) => row.source), ["animals", "tickets", "stands"]);
});

test("premios y multas tienen su propio renglón", () => {
  const now = states["premio y multa"];
  assert.ok(now.income.find((row) => row.source === "other").rate >= 20);
  assert.ok(now.costs.find((row) => row.source === "fines").rate <= -3);
});

test("los renglones se acercan a lo que de verdad entra y sale", () => {
  const now = states["zoo lleno"];
  const real = Object.values(BIG).reduce((a, b) => a + b) - Object.values(COSTS).reduce((a, b) => a + b);
  assert.ok(Math.abs(now.rate - real) < real * 0.1, now.rate + " y " + real);
});

test("al volver atrás el reloj la cuenta empieza de nuevo", () => {
  const book = play({ seconds: 90, parts: BIG, payEvery: 5 });
  book.note(0, { earned: 0, fined: 0 });
  assert.deepEqual(moneyLines(book.rates(COSTS)).income, []);
});

test("si no entra nada se dice una sola causa", () => {
  const base = { income: [], animals: 30, pens: 5, reached: 0, canPave: true };
  assert.equal(whyNoIncome(base), "path");
  assert.equal(whyNoIncome({ ...base, animals: 0 }), "empty");
  assert.equal(whyNoIncome({ ...base, reached: 2 }), "soon");
  assert.equal(whyNoIncome({ ...base, canPave: false }), "soon");
  assert.equal(whyNoIncome({ ...base, income: [{ source: "tickets", rate: 3 }] }), null);
  for (const cause of ["empty", "path", "soon"]) assert.ok(strings.dialogs.noIncome[cause].length <= 32, cause);
});

test("en Visitantes, lo que impide todo va antes que las demás quejas", () => {
  const sad = { t: "Los lobos están tristes", w: 30, neg: 1, act: "enc:1" };
  const dear = { t: "La entrada es carísima", w: 40, neg: 1 };
  const shut = { t: strings.visitors.shutOut, w: 14, neg: 1, act: "tab:caminos", blocks: true };
  assert.equal(sayable([dear, sad, shut])[0], shut);
  assert.equal(overheard([dear, sad])[0], sad);
});
