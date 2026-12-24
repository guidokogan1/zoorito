import test from "node:test";
import assert from "node:assert/strict";
import { benchPose, turnBench } from "../look-test/bench.js";

const ground = ({ path = [], taken = [], outside = [] }) => {
  const has = (list) => (c, r) => list.some(([a, b]) => a === c && b === r);
  return { isPath: has(path), isTaken: has(taken), isOutside: has(outside) };
};
const road = [[0, 0], [1, 0], [2, 0]];
const facing = ({ angle }) => [Math.sin(angle), Math.cos(angle)].map((n) => Math.round(n) || 0);

test("a bench on a path sits on its border and looks at the path", () => {
  const pose = benchPose({ c: 1, r: 0 }, ground({ path: road }));
  assert.deepEqual(pose.shift, [0, 0.5]);
  assert.deepEqual(facing(pose), [0, -1]);
});

test("it avoids the side with a pen", () => {
  const pose = benchPose({ c: 1, r: 0 }, ground({ path: road, taken: [[1, 1]] }));
  assert.equal(pose.shift[1], -0.5);
});

test("between two pens it stays inside the path", () => {
  const pose = benchPose({ c: 1, r: 0 }, ground({ path: road, taken: [[1, 1], [1, -1]] }));
  assert.equal(Math.abs(pose.shift[1]), 0.33);
});

test("around the zoo it leans on the zoo, away from the street", () => {
  const pose = benchPose({ c: 1, r: 0 }, ground({ path: road, outside: [[1, 1]] }));
  assert.equal(pose.shift[1], -0.5);
});

test("turning moves it to the other border and back", () => {
  const spot = { c: 1, r: 0 };
  const here = ground({ path: road });
  spot.rot = turnBench(spot, here);
  assert.equal(benchPose(spot, here).shift[1], -0.5);
  spot.rot = turnBench(spot, here);
  assert.equal(benchPose(spot, here).shift[1], 0.5);
});

test("an old turn that would block the way is ignored", () => {
  const pose = benchPose({ c: 1, r: 0, rot: Math.PI / 2 }, ground({ path: road }));
  assert.equal(pose.shift[0], 0);
});
