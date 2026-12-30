import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";

const three = new URL("../look-test/lib/three.module.min.js", import.meta.url).href;
registerHooks({ resolve: (name, context, next) => (name === "three" ? { url: three, shortCircuit: true } : next(name, context)) });
const { STATUES } = await import("../look-test/content/statues.js");
const { carve, statues } = await import("../look-test/statues.js");
const { openStatue } = await import("../look-test/statue-file.js");
const { BODY } = await import("../look-test/body-measures.js");
const ids = Object.keys(STATUES);

test("ten statues, each with its text, price and picture", () => {
  assert.equal(ids.length, 10);
  assert.deepEqual(Object.keys(statues), ids);
  for (const id of ids) {
    const it = STATUES[id];
    assert.match(id, /^estatua[A-Z][a-z]+$/);
    assert.ok(it.n.length <= 21 && it.n === it.name, id);
    assert.ok(it.description.length <= 48, id);
    assert.ok(it.p >= 40 && it.p <= 90 && it.price > 0 && it.b > 0, id);
    assert.equal(it.where, "out");
    assert.ok(it.plural && BODY[it.sp], id);
    assert.ok(existsSync(new URL("../look-test/sprites/" + id + ".webp", import.meta.url)), id);
  }
});

test("a statue is one still mesh that fits its tile", () => {
  for (const id of ids) {
    const mesh = statues[id]();
    assert.ok(mesh.isMesh && !mesh.isSkinnedMesh && !mesh.children.length, id);
    const { boundingBox: box, index, attributes } = mesh.geometry;
    assert.ok(index.count / 3 < 9000, id);
    assert.equal(attributes.skinIndex, undefined);
    assert.ok(attributes.position.array.every(Number.isFinite) && attributes.normal.array.every(Number.isFinite), id);
    assert.ok(Math.abs(box.min.y) < 1e-6, id);
    assert.ok(box.max.y > 1.3 && box.max.y < 3.6, id);
    assert.ok(box.max.x - box.min.x <= 2 && box.max.z - box.min.z <= 2.1, `${id} ${box.min.z} ${box.max.z}`);
  }
});

test("copies share their geometry and one material", () => {
  const [one, two] = [statues.estatuaLeon(), statues.estatuaLeon()];
  assert.notEqual(one, two);
  assert.equal(one.geometry, two.geometry);
  assert.equal(new Set(ids.map((id) => statues[id]().material)).size, 1);
});

test("las estatuas ya esculpidas son iguales a las que esculpe el código", () => {
  for (const id of ids) {
    const file = readFileSync(new URL("../look-test/m/estatuas/" + id + ".bin", import.meta.url));
    const ready = openStatue(file.buffer.slice(file.byteOffset, file.byteOffset + file.length));
    const fresh = carve(id);
    assert.equal(ready.index.count, fresh.index.count, id + ": correr node tools/statue-files.mjs");
    for (const name of ["position", "color", "shine"]) {
      const [a, b] = [ready.attributes[name].array, fresh.attributes[name].array];
      assert.ok(b.every((v, i) => Math.abs(v - a[i]) < 0.001), id + " " + name);
    }
  }
});
