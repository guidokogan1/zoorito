import test from "node:test";
import assert from "node:assert/strict";
import { LAMP_REACH, isLit, lampsOf, litShare, nightCrowd, nightMinute, nightNumber } from "../look-test/night-rules.js";
import { phaseOf } from "../look-test/sky.js";

const road = Object.fromEntries(Array.from({ length: 16 }, (_, c) => [c + ",5", "arena"]));

test("la hora de la noche nunca sale de la noche y cada noche suma una", () => {
  for (let s = 0; s < 1000; s += 7) assert.equal(phaseOf(nightMinute(s)), "noche", String(s));
  assert.equal(nightNumber(0), 1);
  assert.equal(nightNumber(105), 2);
});

test("un farol ilumina 3 cuadraditos para cada lado del camino", () => {
  const lamps = lampsOf([{ t: "farol", c: 5, r: 6 }, { t: "banco", c: 12, r: 6 }]);
  assert.equal(lamps.length, 1);
  assert.ok(LAMP_REACH > 3 && LAMP_REACH < 4);
  assert.ok(isLit(2, 5, lamps) && isLit(8, 5, lamps) && !isLit(9, 5, lamps));
});

test("la luz se cuenta sobre el camino y sin camino no hay luz", () => {
  assert.equal(litShare({}, [{ t: "farol", c: 1, r: 1 }]), 0);
  assert.equal(litShare(road, []), 0);
  assert.equal(litShare(road, [2, 8, 13].map((c) => ({ t: "farol", c, r: 6 }))), 1);
});

test("a oscuras viene menos de la mitad de la gente y todo iluminado viene más que de día", () => {
  assert.equal(nightCrowd(0), 0.4);
  assert.ok(nightCrowd(1) > 1 && nightCrowd(1) < 1.2);
});
