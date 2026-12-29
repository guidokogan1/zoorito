import test from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

const three = new URL("../look-test/lib/three.module.min.js", import.meta.url).href;
register("data:text/javascript," + encodeURIComponent(`export const resolve = (name, context, next) => (name === "three" ? { url: ${JSON.stringify(three)}, shortCircuit: true } : next(name, context));`));

test("chicos y grandes pueden abrir el paraguas cuando llueve", async () => {
  const THREE = await import("three");
  const { createPeople } = await import("../look-test/people.js");
  const count = 40;
  for (const kid of [false, true]) {
    const crowd = createPeople(new THREE.Scene(), count);
    for (let i = 0; i < count; i++) crowd.walk(i, i, 0, 0, kid, null, 0.1);
    crowd.flush();
    for (let step = 0; step < 40; step++) crowd.rain(true, 0.1);
    for (let i = 0; i < count; i++) crowd.walk(i, i, 0, 0, kid, null, 0.1);
    assert.equal(crowd.meshes.canopy.isInstancedMesh, true);
    crowd.flush();
    assert.ok(crowd.meshes.canopy.count > 0, kid ? "chicos" : "grandes");
  }
});
