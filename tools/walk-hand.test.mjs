import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const three = new URL("../look-test/lib/three.module.min.js", import.meta.url).href;
registerHooks({ resolve: (name, context, next) => (name === "three" ? { url: three, shortCircuit: true } : next(name, context)) });
const THREE = await import(three);
const { createHand } = await import("../look-test/walk-hand.js");

const tipOf = (scene, left) => {
  const arm = scene.children.find((one) => one.isGroup).children[0];
  scene.updateMatrixWorld(true);
  return arm.localToWorld(new THREE.Vector3(0, 0, -(0.12 + 0.44 * left)));
};

test("the carrot reaches the mouth of a low, a middle and a tall animal", () => {
  for (const [x, y, z] of [[0, 0.3, -0.7], [0.1, 1.2, -1.2], [-0.4, 2.8, -2.1]]) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera();
    camera.position.set(0, 2, 0);
    camera.lookAt(x, y, z);
    const hand = createHand(scene);
    const at = new THREE.Vector3(x, y, z);
    for (let i = 0; i < 60; i++) hand.frame(1 / 30, camera, { on: true, left: 0.6, at });
    assert.ok(tipOf(scene, 0.6).distanceTo(at) < 0.06, `${[x, y, z]}`);
  }
});

test("without carrots the hand goes away", () => {
  const scene = new THREE.Scene();
  const hand = createHand(scene);
  const camera = new THREE.PerspectiveCamera();
  for (let i = 0; i < 30; i++) hand.frame(1 / 30, camera, { on: true });
  const root = scene.children.find((one) => one.isGroup);
  assert.ok(root.visible);
  for (let i = 0; i < 60; i++) hand.frame(1 / 30, camera, { on: false });
  assert.equal(root.visible, false);
});
