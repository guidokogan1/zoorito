import * as THREE from "three";

const plain = (node) => node.isMesh && !node.isSkinnedMesh && !node.isInstancedMesh && node.visible && !Array.isArray(node.material) && !Object.keys(node.geometry.morphAttributes).length;
const shapeOf = ({ material, geometry, castShadow, receiveShadow }) => [material.uuid, castShadow, receiveShadow, ...Object.entries(geometry.attributes).map(([name, { itemSize }]) => name + itemSize).sort()].join();

function merged(meshes) {
  const parts = meshes.map((mesh) => mesh.geometry.clone().applyMatrix4(mesh.matrixWorld));
  const g = new THREE.BufferGeometry();
  for (const [name, { itemSize }] of Object.entries(parts[0].attributes)) {
    const all = new Float32Array(parts.reduce((sum, part) => sum + part.attributes[name].count, 0) * itemSize);
    let at = 0;
    for (const { attributes } of parts)
      for (let i = 0; i < attributes[name].count; i++) for (let k = 0; k < itemSize; k++) all[at++] = attributes[name].getComponent(i, k);
    g.setAttribute(name, new THREE.BufferAttribute(all, itemSize));
  }
  const index = [];
  let from = 0;
  for (const { index: own, attributes } of parts) {
    const { count } = attributes.position;
    for (let i = 0; i < (own?.count ?? count); i++) index.push(from + (own ? own.getX(i) : i));
    from += count;
  }
  return g.setIndex(index);
}

export function fuse(group) {
  group.updateMatrixWorld(true);
  const buckets = new Map();
  group.traverse((node) => {
    if (!plain(node)) return;
    const key = shapeOf(node);
    buckets.set(key, [...(buckets.get(key) || []), node]);
  });
  const whole = new THREE.Group();
  for (const meshes of buckets.values()) {
    const [{ material, castShadow, receiveShadow }] = meshes;
    const mesh = new THREE.Mesh(merged(meshes), material);
    Object.assign(mesh, { castShadow, receiveShadow });
    whole.add(mesh);
  }
  whole.userData.free = () => whole.children.forEach(({ geometry }) => geometry.dispose());
  return whole;
}
