import * as THREE from "three";
import { reserve } from "./land-view.js";

const LIFT = 0.04;
const turnOf = (c, r) => ((c * 3 + r * 5) % 8) * 0.7;

const partsOf = (root) => {
  const parts = [];
  root.updateMatrixWorld(true);
  root.traverse((node) => node.isMesh && parts.push({ geometry: node.geometry, material: node.material, casts: node.castShadow, local: node.matrixWorld.clone() }));
  return parts;
};

export function createGroves({ view, build, lighter, isWide, at }) {
  const kinds = new Map();
  const spot = new THREE.Object3D();
  const placed = new THREE.Matrix4();

  function master(geometry, { material, casts }, options) {
    const mesh = new THREE.InstancedMesh(geometry, material, 64);
    mesh.count = 0;
    mesh.castShadow = casts;
    mesh.receiveShadow = true;
    return view.add(mesh, options);
  }

  function modelOf(kind) {
    if (!kinds.has(kind))
      kinds.set(kind, partsOf(build(kind)).map((part) => ({
        local: part.local,
        meshes: [master(part.geometry, part, { far: false }), master(lighter(part.geometry), part, { off: () => !isWide() })],
      })));
    return kinds.get(kind);
  }

  function stand(kind, spots) {
    for (const { local, meshes } of modelOf(kind))
      for (const mesh of meshes) {
        reserve(mesh, spots.length);
        spots.forEach(({ c, r }, i) => {
          const [x, z] = at(c, r);
          spot.position.set(x, LIFT, z);
          spot.rotation.y = turnOf(c, r);
          spot.updateMatrix();
          mesh.setMatrixAt(i, placed.multiplyMatrices(spot.matrix, local));
        });
        mesh.count = spots.length;
        mesh.instanceMatrix.needsUpdate = true;
      }
  }

  return {
    show(spots) {
      const byKind = new Map([...kinds.keys()].map((kind) => [kind, []]));
      for (const one of spots) {
        if (!byKind.has(one.t)) byKind.set(one.t, []);
        byKind.get(one.t).push(one);
      }
      for (const [kind, list] of byKind) stand(kind, list);
    },
  };
}
