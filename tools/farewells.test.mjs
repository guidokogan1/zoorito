import assert from "node:assert/strict";
import test from "node:test";
import { createFarewells } from "../look-test/farewells.js";

const ROOM = 6;

function floorOf(keys, room = ROOM) {
  const attribute = (itemSize) => ({ itemSize, count: room, array: new Float32Array(room * itemSize), isInstancedBufferAttribute: true });
  const mesh = { count: keys.length, instanceMatrix: attribute(16), instanceColor: attribute(3), geometry: { attributes: { shore: attribute(4), position: {} } } };
  keys.forEach((key, i) => {
    mesh.instanceMatrix.array.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, key * 2, 0.1, 0, 1], i * 16);
    mesh.instanceColor.array.set([key, key, key], i * 3);
    mesh.geometry.attributes.shore.array.set([key, 0, 0, 1], i * 4);
  });
  return mesh;
}

const rewrite = (mesh, keys) => {
  const next = floorOf(keys);
  mesh.instanceMatrix.array.set(next.instanceMatrix.array.subarray(0, keys.length * 16));
  mesh.instanceColor.array.set(next.instanceColor.array.subarray(0, keys.length * 3));
  mesh.count = keys.length;
};

const erase = (mesh, farewells, keys, kept) => {
  farewells.welcome((key) => kept.includes(key));
  farewells.take(mesh, keys, (key) => !kept.includes(key), { half: 0.2 });
  farewells.depart([0, 0]);
  rewrite(mesh, kept);
  farewells.place([mesh]);
};

const height = (mesh, i) => mesh.instanceMatrix.array[i * 16 + 13];
const run = (farewells, seconds) => {
  for (let t = 0; t < seconds; t += 1 / 60) farewells.step(1 / 60);
};

test("an erased tile keeps its colour and edges, sinks, and leaves no trace", () => {
  const farewells = createFarewells();
  const mesh = floorOf([1, 2, 3]);
  erase(mesh, farewells, [1, 2, 3], [1, 3]);
  assert.equal(mesh.count, 3);
  assert.equal(mesh.instanceColor.array[2 * 3], 2);
  assert.equal(mesh.geometry.attributes.shore.array[2 * 4], 2);
  const start = height(mesh, 2);
  run(farewells, 0.15);
  assert.ok(height(mesh, 2) < start);
  assert.ok(Math.abs(height(mesh, 0) - 0.1) < 1e-6);
  run(farewells, 0.6);
  assert.equal(mesh.count, 2);
  assert.equal(farewells.busy, false);
});

test("rebuilding the floor while a tile leaves neither restarts nor repeats it", () => {
  const farewells = createFarewells();
  const mesh = floorOf([1, 2, 3]);
  erase(mesh, farewells, [1, 2, 3], [1, 3]);
  run(farewells, 0.12);
  const halfway = height(mesh, 2);
  erase(mesh, farewells, [1, 3], [1, 3]);
  assert.equal(mesh.count, 3);
  assert.ok(Math.abs(height(mesh, 2) - halfway) < 1e-6);
});

test("a tile put back at once drops its farewell", () => {
  const farewells = createFarewells();
  const mesh = floorOf([1, 2]);
  erase(mesh, farewells, [1, 2], [1]);
  erase(mesh, farewells, [1], [1, 2]);
  assert.equal(mesh.count, 2);
  assert.equal(farewells.busy, false);
});

test("a raised tile sinks all the way below the lawn", () => {
  const farewells = createFarewells({ fall: 1, spread: 0 });
  const mesh = floorOf([1]);
  mesh.instanceMatrix.array[13] = 2;
  erase(mesh, farewells, [1], []);
  run(farewells, 0.98);
  assert.ok(height(mesh, 0) + 0.2 < 0.1);
});

test("a full floor never writes past its room, and clearing removes every farewell", () => {
  const farewells = createFarewells();
  const mesh = floorOf([1, 2, 3, 4, 5, 6]);
  farewells.take(mesh, [1, 2, 3, 4, 5, 6], (key) => key > 3);
  farewells.depart([0, 0]);
  farewells.place([mesh]);
  assert.equal(mesh.count, ROOM);
  farewells.clear();
  assert.equal(farewells.busy, false);
});
