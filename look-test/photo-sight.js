import * as THREE from "three";

const FLOOR_DETAIL = 20000;
const POINTS = [[0, 0.82, 0.32], [0, 0.55, 0], [0, 0.5, -0.3], [0.3, 0.55, 0], [-0.3, 0.55, 0]];

export function createPhotoSight(scene) {
  const ray = new THREE.Raycaster();
  const box = new THREE.Box3();
  const size = new THREE.Vector3();
  const spot = new THREE.Vector3();
  const flat = new THREE.Vector3();

  const blockersOf = (own) => {
    const found = [];
    scene.traverseVisible((node) => {
      if (!node.isMesh || node.material?.fog === false || node.material?.transparent || node.geometry.attributes.position.count > FLOOR_DETAIL) return;
      for (let up = node; up; up = up.parent) if (up === own) return;
      if (node.isInstancedMesh) node.boundingSphere = null;
      found.push(node);
    });
    return found;
  };

  return (beast, camera) => {
    camera.updateMatrixWorld();
    const { position, rotation } = beast.root;
    box.setFromObject(beast.root).getSize(size);
    const eye = camera.position;
    const things = blockersOf(beast.root);
    const [sin, cos] = [Math.sin(rotation.y), Math.cos(rotation.y)];
    const long = Math.max(size.x, size.z);
    const shown = POINTS.filter(([side, up, front]) => {
      spot.set(position.x + (sin * front + cos * side) * long * 0.7, position.y + size.y * up, position.z + (cos * front - sin * side) * long * 0.7);
      flat.copy(spot).project(camera);
      if (flat.z > 1 || Math.abs(flat.x) > 1 || Math.abs(flat.y) > 1) return false;
      const far = spot.distanceTo(eye);
      ray.set(eye, spot.sub(eye).normalize());
      ray.near = 0.05;
      ray.far = Math.max(0.1, far - long * 0.5);
      return !ray.intersectObjects(things, false).length;
    });
    const edge = (up) => flat.set(position.x, position.y + up, position.z).project(camera).y;
    const tall = Math.abs(edge(size.y) - edge(0)) / 2;
    const away = (eye.x - position.x) * sin + (eye.z - position.z) * cos < -0.6 * Math.hypot(eye.x - position.x, eye.z - position.z);
    return { seen: shown.length / POINTS.length, face: shown.includes(POINTS[0]), tall, away };
  };
}
