import test from "node:test";
import assert from "node:assert/strict";
import { arrivalGap, visitorCount } from "../look-test/visitors.js";
import { helpFor } from "../look-test/goal-help.js";

test("mientras entran todos en pantalla, los visitantes son las personas que están adentro", () => {
  assert.equal(visitorCount(17, 38, 38), 17);
});

test("en los zoos enormes cada persona dibujada representa a varias", () => {
  assert.equal(visitorCount(66, 66, 132), 132);
  assert.equal(visitorCount(33, 66, 132), 66);
});

test("cuanto más vacío está el zoo, más seguido llega gente", () => {
  assert.ok(arrivalGap(6, 0, 40) < arrivalGap(6, 25, 40));
  assert.equal(arrivalGap(6, 40, 40), 6);
});

test("si ya alcanza y falta que lleguen, lo dice en vez de pedir más cosas", () => {
  const world = { groups: [], total: 4, crowd: 40, inside: 22, canUse: () => true, hasTab: () => true };
  assert.match(helpFor({ asks: "crowd", n: 38 }, world).text, /22 de 38/);
});
