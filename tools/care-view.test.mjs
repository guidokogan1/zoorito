import test from "node:test";
import assert from "node:assert/strict";
import { careAngle, dietOf } from "../look-test/care-view.js";
import { SP } from "../look-test/animal-catalog.js";

test("a turned object keeps its angle, any other uses its tile's", () => {
  assert.equal(careAngle({ c: 6, r: 6, rot: 0 }), 0);
  assert.equal(careAngle({ c: 6, r: 6 }), 0);
  assert.ok(Math.abs(careAngle({ c: 1, r: 0 }) - 2.1) < 1e-9);
});

test("every species finds its own food in the feeder", () => {
  assert.equal(dietOf("leon", SP.leon), "meat");
  assert.equal(dietOf("osopolar", SP.osopolar), "fish");
  assert.equal(dietOf("vaca", SP.vaca), "hay");
  assert.equal(dietOf("mono", SP.mono), "fruit");
  for (const [id, traits] of Object.entries(SP)) assert.ok(["meat", "fish", "hay", "fruit", "leaves", "insects", "shrimp", "grain"].includes(dietOf(id, traits)), id);
});
