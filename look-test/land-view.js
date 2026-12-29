import * as THREE from "three";

const CHUNK = 16;
const AROUND = CHUNK * 0.71 + 9;
const SPARE = 1.25;

const instancedOf = (geometry) => Object.entries(geometry.attributes).filter(([, attribute]) => attribute.isInstancedBufferAttribute);
const partsOf = (mesh) => [
  ["matrix", mesh.instanceMatrix],
  ...(mesh.instanceColor ? [["color", mesh.instanceColor]] : []),
  ...instancedOf(mesh.geometry),
];

function stretch(attribute, room, blank = 0) {
  const bigger = new Float32Array(room * attribute.itemSize).fill(blank);
  bigger.set(attribute.array);
  attribute.array = bigger;
  attribute.count = room;
}

export function reserve(mesh, wanted) {
  if (wanted <= mesh.instanceMatrix.count) return;
  const room = Math.ceil(wanted * SPARE);
  stretch(mesh.instanceMatrix, room);
  if (mesh.instanceColor) stretch(mesh.instanceColor, room, 1);
  for (const [, attribute] of instancedOf(mesh.geometry)) stretch(attribute, room);
}

export function chunksOf(matrices, count) {
  const byChunk = new Map();
  for (let i = 0; i < count; i++) {
    const c = Math.floor(matrices[i * 16 + 12] / CHUNK);
    const r = Math.floor(matrices[i * 16 + 14] / CHUNK);
    const id = c * 65536 + r;
    let chunk = byChunk.get(id);
    if (!chunk) byChunk.set(id, (chunk = { x: (c + 0.5) * CHUNK, z: (r + 0.5) * CHUNK, items: [] }));
    chunk.items.push(i);
  }
  return [...byChunk.values()];
}

function windowGeometry(source, room) {
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(source.index);
  for (const [name, attribute] of Object.entries(source.attributes))
    geometry.setAttribute(name, attribute.isInstancedBufferAttribute ? new THREE.InstancedBufferAttribute(new Float32Array(room * attribute.itemSize), attribute.itemSize) : attribute);
  return geometry;
}

function openWindow(master, room, light) {
  const pane = new THREE.InstancedMesh(windowGeometry(light || master.geometry, room), master.material, room);
  if (master.instanceColor) pane.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(room * 3), 3);
  Object.assign(pane, { frustumCulled: false, castShadow: master.castShadow && !light, receiveShadow: master.receiveShadow, renderOrder: master.renderOrder, count: 0 });
  return pane;
}

function closeWindow(pane) {
  for (const [name, attribute] of Object.entries(pane.geometry.attributes)) if (!attribute.isInstancedBufferAttribute) pane.geometry.deleteAttribute(name);
  pane.geometry.setIndex(null);
  pane.geometry.dispose();
  pane.dispose();
}

export function createLandView(scene) {
  const views = [];
  const frustum = new THREE.Frustum();
  const seen = new THREE.Matrix4();
  const ball = new THREE.Sphere(new THREE.Vector3(), AROUND);

  const hang = (view, room) => {
    if (view.pane) {
      scene.remove(view.pane);
      closeWindow(view.pane);
    }
    view.pane = openWindow(view.master, room, view.lit);
    view.mark = null;
    scene.add(view.pane);
  };

  const stampOf = ({ master }) => master.count + "|" + partsOf(master).map(([, part]) => part.version).join();

  function fill(view, chunks, total) {
    const { master } = view;
    if (total > view.pane.instanceMatrix.count || !!master.instanceColor !== !!view.pane.instanceColor) hang(view, Math.max(64, Math.ceil(total * SPARE)));
    const [from, to] = [partsOf(master), new Map(partsOf(view.pane))];
    for (const [name, { array, itemSize }] of from) {
      const part = to.get(name);
      let at = 0;
      for (const { items } of chunks)
        for (const i of items) {
          for (let k = 0; k < itemSize; k++) part.array[at + k] = array[i * itemSize + k];
          at += itemSize;
        }
      part.clearUpdateRanges?.();
      part.needsUpdate = true;
    }
    view.pane.count = total;
  }

  function sync(view, wide) {
    const { master, far } = view;
    const hidden = !master.count || view.off() || (wide && !far);
    view.pane.visible = !hidden;
    if (hidden) return;
    const lit = wide ? view.light : null;
    if (lit !== view.lit) {
      view.lit = lit;
      hang(view, view.pane.instanceMatrix.count);
      view.pane.visible = true;
    }
    view.pane.material = master.material;
    const stamp = stampOf(view);
    if (stamp !== view.stamp) view.chunks = chunksOf(master.instanceMatrix.array, master.count);
    let mark = "";
    let total = 0;
    const open = view.chunks.filter(({ x, z, items }, i) => {
      ball.center.set(x, 0, z);
      if (!frustum.intersectsSphere(ball)) return false;
      mark += i + ",";
      total += items.length;
      return true;
    });
    if (stamp !== view.stamp || mark !== view.mark) fill(view, open, total);
    view.stamp = stamp;
    view.mark = mark;
  }

  return {
    add(master, { far = true, off = () => false, light = null } = {}) {
      scene.remove(master);
      const view = { master, far, off, light, lit: null, chunks: [], stamp: "", mark: "", pane: null };
      hang(view, 64);
      views.push(view);
      return master;
    },
    look(camera, wide = false) {
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      for (const view of views) sync(view, wide);
    },
    sees({ x, z }, around = 0) {
      ball.center.set(x, 0, z);
      ball.radius = 6 + around;
      const inside = frustum.intersectsSphere(ball);
      ball.radius = AROUND;
      return inside;
    },
  };
}
