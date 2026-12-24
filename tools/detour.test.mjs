import test from "node:test";
import assert from "node:assert/strict";
import { detour } from "../look-test/detour.js";

function walk(from, goal, blocks, fits) {
  const m = { x: from[0], z: from[1] };
  let near = Infinity;
  let wide = 0;
  for (let i = 0; i < 1200; i++) {
    const way = detour(m, goal, 0.5, blocks, fits);
    if (way.arrived || way.blocked) return { ...way, near, wide, m };
    m.side = way.side;
    m.around = way.around;
    const [dx, dz] = [way.to[0] - m.x, way.to[1] - m.z];
    const far = Math.hypot(dx, dz);
    if (Math.hypot(goal[0] - m.x, goal[1] - m.z) < 0.1) return { done: true, near, wide, m };
    m.x += (dx / far) * 0.02;
    m.z += (dz / far) * 0.02;
    wide = Math.max(wide, Math.abs(m.x));
    for (const b of blocks) near = Math.min(near, Math.hypot(b.x - m.x, b.z - m.z) - b.r - 0.5);
  }
  return { near, wide, m };
}

const rock = [{ id: 1, x: 0.1, z: 4, r: 0.8 }];
const cow = [-1, 0, 1].map((k) => ({ id: 2, x: k, z: 4, r: 0.7 }));

test("an open way is walked straight", () => assert.deepEqual(detour({ x: 0, z: 0 }, [0, 3], 0.5, []), { to: [0, 3] }));

test("someone standing in the middle is passed around without touching", () => {
  for (const blocks of [rock, cow]) {
    const seen = walk([0, 0], [0, 8], blocks);
    assert.ok(seen.done);
    assert.ok(seen.near > -0.06, `too close ${seen.near}`);
    assert.ok(seen.wide > 0.9);
  }
});

test("the fence decides the side", () => {
  const seen = walk([0, 0], [0, 8], rock, (x) => x < 0.8);
  assert.ok(seen.done);
  assert.ok(seen.m.x < 0.3);
});

test("a goal under another body ends beside it", () => assert.ok(walk([0, 0], [0.1, 4], rock).arrived));

test("with both sides closed it waits", () => assert.ok(walk([0, 0], [0, 8], rock, () => false).blocked));
