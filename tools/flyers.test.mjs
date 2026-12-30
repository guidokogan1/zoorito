import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const three = new URL("../look-test/lib/three.module.min.js", import.meta.url).href;
registerHooks({ resolve: (name, context, next) => (name === "three" ? { url: three, shortCircuit: true } : next(name, context)) });
const THREE = await import(three);
const { FLYERS } = await import("../look-test/content/flyers.js");
const { createFlyer, flyers, pathAt } = await import("../look-test/flyers.js");
const ids = Object.keys(FLYERS);
const craftOf = (flyer) => flyer.root.children[0];
const run = (flyer, seconds, options) => {
  for (let i = 0; i < seconds * 20; i++) flyer.frame(0.05, options);
};

test("six flyers, each with a short text and a price in tickets", () => {
  assert.equal(ids.length, 6);
  assert.deepEqual(Object.keys(flyers), ids);
  for (const { n, p, description } of Object.values(FLYERS)) assert.ok(n.length <= 21 && p >= 40 && p <= 90 && description.length <= 48, n);
});

test("every flyer moves its parts and stays light", () => {
  for (const id of ids) {
    const model = flyers[id]({ name: "Mi zoo" });
    let faces = 0;
    model.traverse((part) => part.isMesh && (faces += (part.geometry.index?.count ?? part.geometry.attributes.position.count) / 3));
    assert.ok(faces < 10000, `${id} ${faces}`);
    for (let i = 0; i < 40; i++) model.userData.tick(0.05);
    model.traverse((part) => assert.ok(part.matrix.elements.every(Number.isFinite) && Number.isFinite(part.position.y)));
  }
});

test("a flyer never takes a tap", () => {
  const scene = new THREE.Scene();
  const flyer = createFlyer(scene);
  for (const id of ids) {
    flyer.set(id, { name: "Mi zoo" });
    flyer.frame(0.05, { half: [14, 10] });
    scene.updateMatrixWorld(true);
    const from = craftOf(flyer).position.clone();
    assert.equal(new THREE.Raycaster(from.clone().setY(60), new THREE.Vector3(0, -1, 0)).intersectObject(scene, true).length, 0, id);
  }
});

test("on screen it follows the edge of the zoo, never its middle", () => {
  for (let i = 0; i < 80; i++) {
    const [x, z] = pathAt((i / 80) * Math.PI * 2, [14, 10]);
    assert.ok(Math.abs(x) / 14 > 0.86 || Math.abs(z) / 10 > 0.86);
    assert.ok(Math.abs(x) <= 14.01 && Math.abs(z) <= 10.01);
  }
});

test("it holds still, hides, changes and leaves nothing behind", () => {
  const scene = new THREE.Scene();
  const flyer = createFlyer(scene);
  flyer.frame(0.05, { half: 12 });
  assert.equal(flyer.root.visible, false);
  flyer.set("avioneta", { name: "Mi zoo" });
  run(flyer, 1, { half: 12, still: true });
  const rest = craftOf(flyer).position.clone();
  run(flyer, 2, { half: 12, still: true });
  assert.ok(rest.distanceTo(craftOf(flyer).position) < 1e-9);
  run(flyer, 2, { half: 12 });
  assert.ok(rest.distanceTo(craftOf(flyer).position) > 1);
  flyer.frame(0.05, { half: 12, hidden: true });
  assert.equal(flyer.root.visible, false);
  const before = craftOf(flyer).children[0];
  flyer.set("avioneta", { name: "Mi zoo" });
  assert.equal(craftOf(flyer).children[0], before);
  flyer.set("avioneta", { name: "Otro zoo" });
  assert.notEqual(craftOf(flyer).children[0], before);
  flyer.set(null);
  assert.equal(craftOf(flyer).children.length, 0);
  flyer.dispose();
  assert.equal(scene.children.length, 0);
});
