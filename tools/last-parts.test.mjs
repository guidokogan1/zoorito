import test from "node:test";
import assert from "node:assert/strict";
import { betterHome } from "../look-test/content/goals.js";
import { arrive } from "../look-test/content/stages.js";
import { tooBright } from "../look-test/light-rules.js";

test("the newcomer moves in with its own kind", () => {
  const S = { money: 0, anims: [{ id: 1, sp: "koala", enc: 1 }, { id: 2, sp: "pandarojo", enc: 2 }, { id: 3, sp: "pandarojo", enc: 2 }], encs: [{ id: 1, c0: 0, r0: 0, w: 3, h: 3 }, { id: 2, c0: 5, r0: 0, w: 3, h: 3 }] };
  arrive(S, "pandarojo");
  assert.equal(S.anims.filter((a) => a.sp === "pandarojo" && a.enc === 2).length, 3);
});

test("the dream home always asks for more than the pen already has", () => {
  for (const [score, asked] of [[6, 9], [9, 10], [10, 10]]) {
    const S = {};
    const game = { S, groupsCache: [{ k: "pandarojo", cnt: 3, score, P: [], e: { id: 1 } }] };
    const goal = betterHome("pandarojo", 3)(game);
    goal.begin(S);
    assert.equal(goal.min, asked);
    assert.match(goal.t, new RegExp("nota " + asked));
  }
});

test("an animal that wants the dark accepts no lit tile", () => {
  const pen = { c0: 0, r0: 0, w: 3, h: 3 };
  const glow = new Set(["0,0", "1,0"]);
  assert.equal(tooBright(pen, glow), 0);
  assert.equal(tooBright(pen, glow, () => 0), 2);
});
