import test from "node:test";
import assert from "node:assert/strict";
import { fitPoint, overhang, stayInside } from "../look-test/pen-room.js";

const room = [0, 0, 6, 8];
const body = { front: 1.6, rear: 1.9, side: 0.5 };

test("any heading and target keep the whole body inside the fence", () => {
  for (let turn = -3.1; turn < 3.2; turn += 0.2)
    for (const [x, z] of [[-3, -3], [0, 8], [9, 4], [3, 20]]) {
      const [px, pz] = fitPoint(room, body, turn, x, z);
      assert.ok(overhang(room, body, turn, px, pz) < 1e-9);
    }
});

test("a body that turns next to the fence slides in instead of poking out", () => {
  const b = { v: 0, root: { position: { x: 3, z: 0.7 }, rotation: { y: Math.PI / 2 } } };
  for (let i = 0; i < 120; i++) {
    b.root.rotation.y += 0.02;
    const before = b.root.position.z;
    stayInside(b, room, body, 1 / 60);
    assert.ok(Math.abs(b.root.position.z - before) < 0.2);
  }
  assert.equal(overhang(room, body, b.root.rotation.y, b.root.position.x, b.root.position.z), 0);
});

test("a body longer than the pen is wide rests along the long side", () => {
  const long = { front: 3.2, rear: 3.4, side: 0.6 };
  const b = { v: 0, root: { position: { x: 3, z: 4 }, rotation: { y: 1.4 } } };
  for (let i = 0; i < 240; i++) stayInside(b, room, long, 1 / 60);
  assert.ok(overhang(room, long, b.root.rotation.y, b.root.position.x, b.root.position.z) < 0.02);
});

test("a walk that cannot advance is dropped", () => {
  const b = { v: 1.2, plan: {}, root: { position: { x: 3, z: 4 }, rotation: { y: 0 } } };
  for (let i = 0; i < 80; i++) stayInside(b, room, body, 1 / 60);
  assert.equal(b.plan, null);
});
