const MOST = 80;
const CLEAR = "#e0452c";

export function createGuideCells({ THREE, size, spotOf, ink, light }) {
  const flat = new THREE.PlaneGeometry(1, 1);
  flat.rotateX(-Math.PI / 2);
  const sheet = (color, opacity, order) => {
    const mesh = new THREE.InstancedMesh(flat, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), MOST);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    return mesh;
  };
  const rim = sheet(ink, 0.5, 4);
  const fill = sheet(light, 0.62, 5);
  const group = new THREE.Group();
  group.add(rim, fill);
  const dummy = new THREE.Object3D();
  let drawn = "";

  const hide = () => {
    rim.count = fill.count = 0;
    drawn = "";
  };

  const show = (cells, clearing = false) => {
    const grow = clearing ? 1.3 : 1;
    const list = cells.slice(0, MOST);
    const spots = list.map(([c, r]) => spotOf(c, r));
    const next = spots.map((spot) => spot.map((n) => n.toFixed(2)).join()).join("|") + (clearing ? "!" : "");
    if (next === drawn) return;
    drawn = next;
    fill.material.color.set(clearing ? CLEAR : light);
    fill.material.opacity = clearing ? 0.85 : 0.62;
    spots.forEach(([x, y, z], i) => {
      dummy.position.set(x, y + 0.05, z);
      dummy.scale.set(size * 0.96 * grow, 1, size * 0.96 * grow);
      dummy.updateMatrix();
      rim.setMatrixAt(i, dummy.matrix);
      dummy.position.y += 0.02;
      dummy.scale.set(size * 0.86 * grow, 1, size * 0.86 * grow);
      dummy.updateMatrix();
      fill.setMatrixAt(i, dummy.matrix);
    });
    rim.count = fill.count = spots.length;
    rim.instanceMatrix.needsUpdate = fill.instanceMatrix.needsUpdate = true;
  };

  return { group, show, hide };
}
