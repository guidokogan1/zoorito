import test from "node:test";
import assert from "node:assert/strict";
import { arrivalGap, drawnFor, easeDrawn, roomFor, visitorCount } from "../look-test/visitors.js";
import { helpFor } from "../look-test/goal-help.js";

test("mientras entran todos en pantalla, los visitantes son las personas que están adentro", () => {
  assert.equal(visitorCount(17, 38, 38), 17);
});

test("en los zoos enormes cada persona dibujada representa a varias", () => {
  assert.equal(visitorCount(66, 66, 132), 132);
  assert.equal(visitorCount(33, 66, 132), 66);
});

test("cuanto más vacío está el zoo, más seguido llega gente", () => {
  assert.ok(arrivalGap(6, 0, 40) < arrivalGap(6, 33, 40));
  assert.equal(arrivalGap(6, 40, 40), 6);
});

test("si ya alcanza y falta que lleguen, lo dice en vez de pedir más cosas", () => {
  const world = { groups: [], total: 4, crowd: 40, inside: 22, canUse: () => true, hasTab: () => true };
  assert.match(helpFor({ asks: "crowd", n: 38 }, world).text, /22 de 38/);
});

test("un zoo que atrae a 134 llega a tener 130 adentro aunque la gente se vaya yendo", () => {
  const drawn = 66;
  const families = [];
  let next = 0;
  let peak = 0;
  for (let second = 0; second < 600; second++) {
    const inside = families.filter((f) => f.enters <= second).length * 3;
    const coming = families.length * 3 - inside;
    if (second >= next && roomFor(inside, coming, drawn)) {
      families.push({ enters: second + 8, leaves: second + 148 });
      next = second + arrivalGap(6, inside, drawn);
    }
    for (let i = families.length - 1; i >= 0; i--) if (families[i].leaves <= second) families.splice(i, 1);
    peak = Math.max(peak, visitorCount(inside, drawn, 134));
  }
  assert.ok(peak >= 130, "llegó a " + peak);
});

test("en un camino corto se dibuja menos gente y en uno largo entran todos", () => {
  assert.equal(drawnFor(16, 66), 20);
  assert.equal(drawnFor(2, 66), 14);
  assert.equal(drawnFor(80, 66), 66);
});

test("alargar el camino no hace bajar de golpe la cuenta de visitantes", () => {
  const before = visitorCount(18, 18, 40);
  const after = visitorCount(18, easeDrawn(18, 60, 18, 1), 40);
  assert.ok(before - after <= 1, before + " → " + after);
  assert.equal(easeDrawn(14, 60, 0, 1), 60);
});

test("con poca gente dibujada la cuenta no pasa de lo que llegaba con todos dibujados", () => {
  assert.equal(visitorCount(30, 20, 60), 68);
});
