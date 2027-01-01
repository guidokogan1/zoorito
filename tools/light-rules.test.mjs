import test from "node:test";
import assert from "node:assert/strict";
import { glowIn, glowMap, lampOn, lampSpot, plantSpot, screenSpot, screensNeeded, tooBright, tooDark } from "../look-test/light-rules.js";

const lamp = { t: "farol", c: 0, r: 0 };
const pen = { c0: 1, r0: -1, w: 3, h: 3 };
const all = () => true;

test("un árbol o una loma tapan la luz que queda detrás", () => {
  const open = glowMap({ deco: [lamp] });
  assert.ok(open.has("2,0") && open.has("3,0"));
  const tree = glowMap({ deco: [lamp, { t: "arbol", c: 1, r: 0 }] });
  assert.ok(tree.has("1,0") && !tree.has("2,0") && !tree.has("3,0"));
  assert.ok(!glowMap({ deco: [lamp], hgt: { "1,0": 2 } }).has("2,0"));
  assert.ok(glowMap({ deco: [lamp], hgt: { "1,0": 1 } }).has("2,0"));
  assert.ok(glowMap({ deco: [lamp, { t: "arbusto", c: 1, r: 0 }] }).has("2,0"));
});

test("unos animales piden medio corral a oscuras y otros medio corral con luz", () => {
  const glow = glowMap({ deco: [lamp] });
  assert.ok(glowIn(pen, glow) >= 8 && tooBright(pen, glow) > 0 && tooDark(pen, glow) === 0);
  assert.equal(tooDark(pen, new Set()), 5);
  assert.equal(tooBright(pen, new Set()), 0);
});

test("la gente con linterna alumbra un paso alrededor del camino", () => {
  const glow = glowMap({ torches: [[0, 0]] });
  assert.ok(glow.has("1,1") && !glow.has("2,0"));
});

test("la ayuda encuentra el farol que molesta, dónde taparlo y dónde poner otro", () => {
  const deco = [lamp, { t: "farol", c: 20, r: 20 }];
  assert.equal(lampOn(pen, { deco, hgt: {} }), lamp);
  const spot = screenSpot(pen, { deco, hgt: {}, free: (c, r) => c !== 0 || r !== 0 });
  const after = glowMap({ deco: [...deco, { t: "arbol", c: spot[0], r: spot[1] }] });
  assert.ok(glowIn(pen, after) < glowIn(pen, glowMap({ deco })));
  const road = (c, r) => r === 5;
  const next = lampSpot({ goal: road, deco, hgt: {}, free: all, area: { c0: -4, r0: 0, w: 12, h: 10 }, keepDark: [{ c0: 0, r0: 2, w: 4, h: 3 }] });
  assert.ok(next);
  assert.equal(tooBright({ c0: 0, r0: 2, w: 4, h: 3 }, glowMap({ deco: [{ t: "farol", c: next[0], r: next[1] }] })), 0);
});

test("si harían falta muchos árboles se saca el farol, y un árbol dentro no apaga el corral", () => {
  const room = { c0: 2, r0: -1, w: 2, h: 3 };
  assert.ok(screensNeeded(room, { deco: [lamp], hgt: {}, free: all }) <= 2);
  const ring = [[1, -3], [4, 2], [1, 2], [4, -3], [5, 0]].map(([c, r]) => ({ t: "farol", c, r }));
  assert.equal(screensNeeded(room, { deco: ring, hgt: {}, free: all }), Infinity);
  const spot = plantSpot(pen, { deco: [lamp], hgt: {}, free: all, bright: true });
  assert.equal(tooDark(pen, glowMap({ deco: [lamp, { t: "arbol", c: spot[0], r: spot[1] }] })), 0);
});
