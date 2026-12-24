import test from "node:test";
import assert from "node:assert/strict";
import { createGrace, GRACE_MS } from "../look-test/grace.js";

const at = () => {
  const clock = { t: 0 };
  return { clock, grace: createGrace({ now: () => clock.t }) };
};

test("removing something just placed gives back all the money", () => {
  const { clock, grace } = at();
  grace.mark("deco", 30);
  clock.t = GRACE_MS - 1;
  assert.equal(grace.back("deco", 15), 30);
});

test("after five seconds it gives back the usual half", () => {
  const { clock, grace } = at();
  grace.mark("deco", 30);
  clock.t = GRACE_MS;
  assert.equal(grace.back("deco", 15), 15);
});

test("the amount shown on a button is the amount given back", () => {
  const { clock, grace } = at();
  grace.mark("deco", 30);
  clock.t = GRACE_MS - 1;
  assert.equal(grace.promise("deco", 15), 30);
  clock.t = GRACE_MS + 3000;
  assert.equal(grace.back("deco", 15), 30);
  clock.t = GRACE_MS + 60000;
  assert.equal(grace.back("deco", 15), 15);
});

test("looking at the button again does not extend it forever", () => {
  const { clock, grace } = at();
  grace.mark("deco", 30);
  for (clock.t = 0; clock.t < 60000; clock.t += 1000) grace.promise("deco", 15);
  assert.equal(grace.back("deco", 15), 15);
});

test("a new level starts with nothing to give back", () => {
  const { grace } = at();
  grace.mark("deco", 30);
  grace.clear();
  assert.equal(grace.back("deco", 15), 15);
});
