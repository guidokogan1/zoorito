import test from "node:test";
import assert from "node:assert/strict";
import { fitPoint, overhang, stayInside, cramped, reachable, canFace } from "../look-test/pen-room.js";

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

test("un corral donde el cuerpo no puede girar ni caminar cuenta como apretado", () => {
  const elephant = { front: 3.9, rear: 2.5, side: 1.5 };
  const horse = { front: 2.6, rear: 1.9, side: 0.6 };
  const pen = (w, h) => [0, 0, w * 2, h * 2];
  assert.equal(cramped(pen(3, 1), elephant), true);
  assert.equal(cramped(pen(3, 3), elephant), true);
  assert.equal(cramped(pen(5, 2), elephant), true);
  assert.equal(cramped(pen(4, 4), elephant), false);
  assert.equal(cramped(pen(4, 3), elephant), false);
  assert.equal(cramped(pen(3, 2), horse), false);
});

test("el destino de un animal grande no cambia de lado al caminar hacia él", () => {
  const elephant = { front: 3.9, rear: 2.5, side: 1.5 };
  const yard = [0, 0, 8, 8];
  for (let x = 2; x <= 6; x += 0.5)
    for (let z = 0; z <= 8; z += 0.5) {
      const from = { x, z: 4 };
      const to = reachable(yard, elephant, from, [4, z]);
      if (!to) continue;
      const turn = Math.atan2(to[0] - from.x, to[1] - from.z);
      assert.ok(overhang(yard, elephant, turn, ...to) < 0.6);
    }
  assert.deepEqual(reachable(yard, { front: 0.5, rear: 0.5, side: 0.2 }, { x: 1, z: 4 }, [6, 4]), [6, 4]);
});

test("sólo gira si el cuerpo entra en todo el recorrido del giro", () => {
  const elephant = { front: 3.9, rear: 2.5, side: 1.5 };
  assert.equal(canFace([0, 0, 8, 8], elephant, 0, 3), true);
  assert.equal(canFace([0, 0, 8, 6], elephant, Math.PI / 2, 0), false);
});
