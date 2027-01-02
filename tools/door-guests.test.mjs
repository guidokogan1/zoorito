import test from "node:test";
import assert from "node:assert/strict";
import { guestsGoal, waitingPen } from "../look-test/content/goals.js";
import { byBoat, helpFor } from "../look-test/goal-help.js";

const guests = { alpaca: 2, bisonte: 2 };
const herd = (sp, enc) => [{ sp, enc }, { sp, enc }];
const game = { happy: () => 2 };

test("each guest waits in its own door pen", () => {
  assert.equal(waitingPen(guests, [5, 6], "alpaca"), 5);
  assert.equal(waitingPen(guests, [5, 6], "bisonte"), 6);
  assert.equal(waitingPen(guests, [5, 6], "oveja"), undefined);
});

test("a guest settled in the other door pen counts, in its own it does not", () => {
  const goal = guestsGoal(game, [5, 6]);
  assert.equal(goal.prog({ guests, anims: [...herd("alpaca", 5), ...herd("bisonte", 6)] }), "0/4");
  assert.equal(goal.prog({ guests, anims: [...herd("alpaca", 9), ...herd("bisonte", 6)] }), "2/4");
  assert.equal(goal.ok({ guests, anims: [...herd("alpaca", 9), ...herd("bisonte", 5)] }), true);
});

test("the help does not call a guest homeless once it lives in the other door pen", () => {
  const pen = { id: 5, c0: 0, r0: 0, w: 4, h: 4 };
  const world = { guests, groups: [{ k: "bisonte", e: pen, cnt: 2, P: [], score: 7 }], canUse: () => true, count: () => 2, welcome: () => false };
  const help = helpFor(guestsGoal(game, [5, 6]), world);
  assert.doesNotMatch(help?.text || "", /sin casa/);
});

test("with an empty boat, a box purchase asks for another trip", () => {
  const food = { text: "Flamencos con hambre", move: { kind: "care", item: "comida" } };
  assert.equal(byBoat(food, { boat: { free: 0, canSail: true } }).move.kind, "boat");
  assert.equal(byBoat(food, { boat: { free: 2, canSail: true } }), food);
  assert.equal(byBoat(food, {}), food);
});
