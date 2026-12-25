import test from "node:test";
import assert from "node:assert/strict";
import { LIFE, planShow, RISE, SHOW_SECONDS } from "../look-test/fireworks-plan.js";

test("el show entra en la pantalla y termina antes del cartel", () => {
  for (const pick of [() => 0, () => 0.5, () => 0.999]) {
    const shells = planShow(pick);
    assert.ok(shells.length >= 8);
    for (const { at, x, y, size } of shells) {
      assert.ok(at >= 0 && at + RISE + LIFE <= SHOW_SECONDS + 0.2, "tarde: " + at);
      assert.ok(Math.abs(x) <= 1 && y >= 0 && y <= 0.75 && size > 0.2 && size < 0.9);
    }
  }
});
