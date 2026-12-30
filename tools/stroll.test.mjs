import test from "node:test";
import assert from "node:assert/strict";
import { PER_HERD, canStroll, createStroll, mostOut, nextSpot, whoGoesNext } from "../look-test/stroll.js";
import { findRoute } from "../look-test/locomotion.js";

const T = 2;
const pen = { c0: 2, r0: 2, w: 3, h: 3, id: 1 };
const inPen = (c, r) => c >= 2 && c < 5 && r >= 2 && r < 5;
const seeded = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const cellAt = (x, z) => [Math.round(x / T), Math.round(z / T)];
const GATE = { inside: [3, 4], outside: [3, 5] };
const MOVE = { fence: "walk", swim: true, entersPens: true };

function outing({ shut = () => false, ...more } = {}) {
  const random = seeded(41);
  const isOpen = (c, r) => c >= 0 && r >= 0 && c < 14 && r < 14 && !shut(c, r);
  const lawn = [];
  for (let c = 0; c < 14; c++) for (let r = 0; r < 14; r++) if (!inPen(c, r)) lawn.push([c, r]);
  return createStroll({
    x: 3 * T, z: 3 * T, heading: 0, pace: 0.8, tile: T, cellAt, random, isOpen,
    toWorld: (c, r) => [c * T, r * T],
    route: (start, goals) => findRoute({ start, goals, bounds: { c0: 0, r0: 0, c1: 14, r1: 14 }, pens: [pen], gateOf: () => GATE, fenceHeightOf: () => Infinity, isPath: () => false, isWater: () => false, isBlocked: (c, r) => !isOpen(c, r), move: MOVE }),
    goals: (from) => nextSpot(lawn.filter(([c, r]) => isOpen(c, r)), { from, random }),
    homeCells: () => [[3, 3], [2, 2]],
    ...more,
  });
}

function run(walk, seconds, each = () => {}) {
  const dt = 1 / 30;
  for (let t = 0; t < seconds && !walk.state.done && !walk.state.lost; t += dt) {
    const was = { ...walk.state };
    walk.advance(dt);
    each(was, walk.state, dt, t);
  }
  return walk.state;
}

test("only small calm animals stroll", () => {
  assert.ok(canStroll("gallina") && canStroll("pavoreal"));
  for (const sp of ["leon", "lobo", "elefante", "cocodrilo"]) assert.equal(canStroll(sp), false);
});

test("a small zoo keeps a few out and a huge one stops at twelve", () => {
  assert.equal(mostOut(100), 4);
  assert.equal(mostOut(960), 8);
  assert.equal(mostOut(40000), 12);
});

test("the next one out comes from the herd with fewest outside", () => {
  assert.equal(whoGoesNext([{ out: [1, 2], home: [3] }, { out: [], home: [4] }], true, 1000), 4);
  assert.equal(whoGoesNext([{ out: Array(PER_HERD).fill(0), home: [3] }], true, 1000), null);
  assert.equal(whoGoesNext([{ out: [1, 2], home: [3] }, { out: [5, 6], home: [4] }], true, 100), null);
  assert.equal(whoGoesNext([{ out: [], home: [4] }], false, 1000), null);
});

test("it leaves by the gate, strolls, comes back and never jumps or crosses the fence", () => {
  let fastest = 0;
  let stood = 0;
  let outside = 0;
  const end = run(outing(), 400, (was, now, dt) => {
    const step = Math.hypot(now.x - was.x, now.z - was.z);
    fastest = Math.max(fastest, step / dt);
    const [a, b] = [cellAt(was.x, was.z), cellAt(now.x, now.z)];
    if (inPen(...a) !== inPen(...b)) assert.ok((a[0] === 3 && b[0] === 3 && [a[1], b[1]].sort().join() === "4,5"), `${a} to ${b}`);
    if (!inPen(...b)) outside += dt;
    if (!step && !inPen(...b)) stood += dt;
  });
  assert.equal(end.done, true);
  assert.ok(inPen(...cellAt(end.x, end.z)));
  assert.ok(fastest < 1, `fastest ${fastest}`);
  assert.ok(outside > 40 && stood > 10, `${outside} outside, ${stood} standing`);
});

test("the gate is held only while it goes through", () => {
  let held = 0;
  let total = 0;
  const cells = new Set();
  run(outing(), 400, (was, now, dt) => {
    total += dt;
    if (!now.door) return;
    held += dt;
    cells.add(now.door.join());
  });
  assert.deepEqual([...cells], ["3,5"]);
  assert.ok(held > 2 && held < total / 2, `${held} of ${total}`);
});

test("called back, it goes home at once", () => {
  const walk = outing();
  run(walk, 30);
  assert.equal(walk.state.phase, "about");
  walk.recall();
  assert.equal(run(walk, 60).done, true);
});

test("something built in its way makes it choose again, and shut in it says it is lost", () => {
  const walls = new Set();
  const walk = outing({ shut: (c, r) => walls.has(c + "," + r) });
  run(walk, 25);
  for (let c = 0; c < 14; c++) walls.add(c + ",7");
  const [c, r] = cellAt(walk.state.x, walk.state.z);
  walls.delete(c + "," + r);
  run(walk, 20, (was, now) => assert.ok(!walls.has(cellAt(now.x, now.z).join()) || cellAt(was.x, was.z).join() === cellAt(now.x, now.z).join()));
  for (const [a, b] of [[3, 5], [2, 5], [4, 5]]) walls.add(a + "," + b);
  walk.recall();
  const end = run(walk, 60);
  assert.ok(end.lost || end.done);
});

test("a crowd holds it still once in a while, not forever", () => {
  const walk = outing();
  run(walk, 30);
  let moved = 0;
  run(walk, 20, (was, now) => {
    walk.pose(6);
    moved += Math.hypot(now.x - was.x, now.z - was.z);
  });
  assert.ok(moved > 1.5, `moved ${moved}`);
});

test("offered a carrot, it walks up to the hand and nibbles facing it", () => {
  const walk = outing({ showsOff: true });
  run(walk, 30);
  const hand = [walk.state.x + 2, walk.state.z];
  assert.equal(walk.treat(6, hand, 0.8), true);
  run(walk, 5);
  assert.equal(walk.tasting, true);
  assert.ok(Math.abs(Math.hypot(walk.state.x - hand[0], walk.state.z - hand[1]) - 0.8) < 0.15);
  assert.ok(Math.sin(walk.state.heading) > 0.98);
  walk.letGo();
  run(walk, 1);
  assert.equal(walk.tasting, false);
});

test("pasean las especies tranquilas y ninguna que cace o salte cercos", () => {
  for (const calm of ["oveja", "cabra", "pony", "reno", "pinguino"]) assert.ok(canStroll(calm), calm);
  for (const wild of ["leon", "tigre", "lobo", "oso", "mono", "cocodrilo"]) assert.ok(!canStroll(wild), wild);
});
