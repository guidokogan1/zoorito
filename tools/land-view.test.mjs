import test from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

const three = new URL("../look-test/lib/three.module.min.js", import.meta.url).href;
register("data:text/javascript," + encodeURIComponent(`export const resolve = (name, context, next) => (name === "three" ? { url: ${JSON.stringify(three)}, shortCircuit: true } : next(name, context));`));
const THREE = await import("three");
const { createLandView, reserve } = await import("../look-test/land-view.js");
const { createFarView } = await import("../look-test/far-view.js");
const { createGroves } = await import("../look-test/groves.js");

function eye(half, x = 0, z = 0) {
  const camera = new THREE.OrthographicCamera(-half, half, half, -half, -400, 600);
  camera.position.set(x + 85, 98, z + 85);
  camera.lookAt(x, 0, z);
  camera.updateMatrixWorld();
  return camera;
}

function tiles(side) {
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial(), side * side);
  const open = new THREE.InstancedBufferAttribute(new Float32Array(side * side * 4), 4);
  mesh.geometry.setAttribute("open", open);
  const at = new THREE.Matrix4();
  for (let i = 0; i < side * side; i++) {
    const [x, z] = [((i % side) - side / 2) * 2, (Math.floor(i / side) - side / 2) * 2];
    mesh.setMatrixAt(i, at.makeTranslation(x, 0, z));
    mesh.setColorAt(i, new THREE.Color(i / (side * side), 0, 0));
    open.setXYZW(i, x, z, 0, 0);
  }
  return mesh;
}

const drawn = (scene) => scene.children.filter((node) => node.isInstancedMesh && node.visible);

test("el suelo dibuja sólo lo que se ve, con todos sus datos", () => {
  const scene = new THREE.Scene();
  const view = createLandView(scene);
  const ground = tiles(160);
  view.add(ground);
  view.look(eye(14));
  const [pane] = drawn(scene);
  assert.ok(pane.count > 200 && pane.count < 160 * 160 * 0.2, String(pane.count));
  for (let i = 0; i < pane.count; i += 17) {
    assert.equal(pane.instanceMatrix.array[i * 16 + 12], pane.geometry.attributes.open.array[i * 4]);
    assert.equal(pane.instanceMatrix.array[i * 16 + 14], pane.geometry.attributes.open.array[i * 4 + 1]);
  }
  const near = pane.count;
  view.look(eye(400));
  assert.equal(drawn(scene)[0].count, 160 * 160);
  view.look(eye(14, 100, 100));
  assert.ok(drawn(scene)[0].count < near * 1.5);
});

test("un cambio en el suelo se ve en el siguiente cuadro y el pasto se apaga de lejos", () => {
  const scene = new THREE.Scene();
  const view = createLandView(scene);
  const ground = view.add(tiles(20), { far: false });
  const camera = eye(60);
  view.look(camera);
  const before = drawn(scene)[0].count;
  ground.count -= 100;
  view.look(camera);
  assert.equal(drawn(scene)[0].count, before - 100);
  view.look(camera, true);
  assert.equal(drawn(scene).length, 0);
});

test("agrandar el lugar guarda lo que ya había", () => {
  const ground = tiles(10);
  const had = ground.instanceMatrix.array.slice();
  reserve(ground, 1000);
  assert.ok(ground.instanceMatrix.count >= 1000 && ground.geometry.attributes.open.count >= 1000 && ground.instanceColor.count >= 1000);
  assert.deepEqual(ground.instanceMatrix.array.slice(0, had.length), had);
  const same = ground.instanceMatrix.array;
  reserve(ground, 500);
  assert.equal(ground.instanceMatrix.array, same);
});

test("de lejos las cosas iguales se dibujan juntas y de cerca vuelven solas", () => {
  const scene = new THREE.Scene();
  const far = createFarView(scene);
  const group = new THREE.Group();
  scene.add(group);
  const [shape, paint] = [new THREE.SphereGeometry(1, 24, 24), new THREE.MeshBasicMaterial()];
  for (let i = 0; i < 50; i++) {
    const thing = new THREE.Mesh(shape, paint);
    thing.position.x = i * 3;
    group.add(thing);
  }
  const world = { beasts: [], groups: [{ group }], busy: false, sees: () => true, grand: true };
  far.frame(true, world);
  assert.equal(group.visible, false);
  assert.equal(drawn(scene).length, 1);
  assert.equal(drawn(scene)[0].count, 50);
  assert.equal(drawn(scene)[0].instanceMatrix.array[49 * 16 + 12], 147);
  group.remove(group.children[0]);
  far.touch();
  far.frame(true, world);
  assert.equal(drawn(scene)[0].count, 49);
  far.frame(false, world);
  assert.equal(group.visible, true);
  assert.equal(drawn(scene).length, 0);
});

test("las arboledas en venta se quitan al comprarlas", () => {
  const scene = new THREE.Scene();
  const view = createLandView(scene);
  const build = () => new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), new THREE.MeshBasicMaterial());
  const groves = createGroves({ view, build, lighter: (shape) => shape, isWide: () => false, at: (c, r) => [c * 2, r * 2] });
  const wild = Array.from({ length: 90 }, (_, i) => ({ t: i % 2 ? "arbol" : "pino", c: i % 10, r: Math.floor(i / 10) }));
  const count = () => drawn(scene).reduce((sum, mesh) => sum + mesh.count, 0);
  groves.show(wild);
  view.look(eye(60));
  assert.equal(count(), 90);
  groves.show(wild.slice(0, 20));
  view.look(eye(60));
  assert.equal(count(), 20);
  groves.show([]);
  view.look(eye(60));
  assert.equal(count(), 0);
});

test("de lejos la cerca usa su versión liviana y de cerca vuelve la entera", () => {
  const scene = new THREE.Scene();
  const view = createLandView(scene);
  const light = new THREE.CylinderGeometry(0.1, 0.1, 1, 4, 1, true);
  const posts = view.add(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 12), new THREE.MeshBasicMaterial(), 300), { light });
  posts.castShadow = true;
  view.look(eye(60));
  const full = drawn(scene)[0].geometry.index.count;
  view.look(eye(60), true);
  const [far] = drawn(scene);
  assert.equal(far.geometry.index.count, light.index.count);
  assert.equal(far.count, 300);
  assert.equal(far.castShadow, false);
  view.look(eye(60));
  assert.equal(drawn(scene)[0].geometry.index.count, full);
});
