import * as THREE from "three";

export function createStolenHat() {
  const hat = new THREE.Group();
  const add = (radiusTop, radiusBottom, height, y, color) => {
    const part = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 18), new THREE.MeshLambertMaterial({ color }));
    part.position.y = y;
    part.castShadow = true;
    hat.add(part);
  };
  add(0.27, 0.29, 0.03, 0, "#e8c878");
  add(0.13, 0.17, 0.15, 0.08, "#efd38c");
  add(0.172, 0.176, 0.045, 0.035, "#c8442f");
  return hat;
}
