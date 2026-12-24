import test from "node:test";
import assert from "node:assert/strict";
import { careAngle } from "../look-test/care-view.js";

test("a turned object keeps its angle, any other uses its tile's", () => {
  assert.equal(careAngle({ c: 6, r: 6, rot: 0 }), 0);
  assert.equal(careAngle({ c: 6, r: 6 }), 0);
  assert.ok(Math.abs(careAngle({ c: 1, r: 0 }) - 2.1) < 1e-9);
});
