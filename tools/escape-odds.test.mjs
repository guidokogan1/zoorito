import test from "node:test";
import assert from "node:assert/strict";
import { dayOf, mayEscape, oddsOf, someoneLeaves, whoLeaves } from "../look-test/escape-odds.js";
import { fineFor } from "../look-test/gate-income.js";
import { createLevels } from "../look-test/content/levels.js";

const shares = (count) => Array.from({ length: count }, (_, i) => (i + 0.5) / count);

test("nadie se escapa durante el primer día del nivel", () => {
  assert.equal(mayEscape(0), false);
  assert.equal(mayEscape(224), false);
  assert.equal(mayEscape(225), true);
  assert.equal(dayOf(225 + 360), 2);
});

test("un animal cómodo se escapa cuatro veces menos", () => {
  assert.equal(oddsOf(3) / oddsOf(7), 4);
  const out = shares(100).filter((share) => whoLeaves([{ score: 9 }, { score: 4 }], ({ score }) => score, () => share).score === 9);
  assert.equal(out.length, 20);
});

test("un zoo cómodo tiene muchas menos fugas y uno vacío ninguna", () => {
  const leaves = (scores) => shares(100).filter((share) => someoneLeaves(scores, () => share)).length;
  assert.equal(leaves([4, 5]), 100);
  assert.equal(leaves([8, 9]), 25);
  assert.equal(leaves([]), 0);
});

test("la multa de una fuga no toca la estrella de gastar poco y deja con qué seguir", () => {
  const game = new Proxy({ DECO: {} }, { get: (known, key) => known[key] ?? (() => 0) });
  const budgets = createLevels(["a:panda"], game).flatMap((level) => level.goals.filter((goal) => goal.budget && !goal.trips));
  assert.ok(budgets.length > 0);
  for (const goal of budgets) assert.equal(goal.ok({ spent: goal.budget, fined: 200, money: 0 }), true);
  for (const money of [1, 40, 200, 399, 2000]) assert.ok(money - fineFor(200, money) >= money / 2);
});
