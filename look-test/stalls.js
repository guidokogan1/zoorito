import * as THREE from "three";
import { stallTrim } from "./habitat.js";

export const piece = (g, m, x, y, z) => {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
};

function stripes(g, a, b) {
  for (let i = 0; i < 6; i++) {
    const m = piece(new THREE.BoxGeometry(1.7 / 6, 0.1, 1.5), i % 2 ? b : a, -0.85 + 1.7 / 12 + (i * 1.7) / 6, 1.88, 0.12);
    m.rotation.x = 0.16;
    g.add(m);
  }
}

function stall(paints, a, top, design = "clasico") {
  const { cream, wood, white: b } = paints;
  const o = new THREE.Group(),
    g = new THREE.Group();
  o.add(g);
  g.scale.setScalar(1.25);
  g.add(piece(new THREE.BoxGeometry(1.5, 1.1, 1.1), cream, 0, 0.55, -0.05), piece(new THREE.BoxGeometry(1.62, 0.1, 0.45), wood, 0, 1.12, 0.42));
  for (const sx of [-0.74, 0.74]) for (const sz of [-0.55, 0.55]) g.add(piece(new THREE.CylinderGeometry(0.04, 0.04, 1.85, 5), wood, sx, 0.92, sz));
  if (design === "mercado") {
    for (const sx of [-1, 1]) {
      const roof = piece(new THREE.BoxGeometry(0.98, 0.12, 1.65), sx < 0 ? a : b, sx * 0.43, 1.88, 0.08);
      roof.rotation.z = -sx * 0.25;
      g.add(roof);
    }
    g.add(piece(new THREE.BoxGeometry(1.9, 0.1, 0.15), wood, 0, 2.02, 0.82));
  } else if (design === "moderno") {
    g.add(piece(new THREE.BoxGeometry(2, 0.16, 1.65), a, 0, 1.86, 0.08));
    g.add(piece(new THREE.BoxGeometry(2.06, 0.06, 0.22), b, 0, 1.91, 0.83), piece(new THREE.BoxGeometry(1.35, 0.17, 0.06), a, 0, 1.45, 0.63));
  } else stripes(g, a, b);
  g.add(top, stallTrim());
  return o;
}

export function createStalls(paints, awningOf) {
  const { hay, apple, white, blueA, redA } = paints;
  const pole = (r1, r2, h, sides, paint, x, y) => piece(new THREE.CylinderGeometry(r1, r2, h, sides), paint, x, y, 0);
  return {
    puesto(design, skin) {
      const top = new THREE.Group();
      top.add(pole(0.22, 0.22, 0.12, 10, hay, 0, 2.05), pole(0.2, 0.2, 0.1, 10, apple, 0, 2.14), pole(0.22, 0.22, 0.08, 10, hay, 0, 2.22));
      return stall(paints, awningOf(skin, 0), top, design);
    },
    bebidas(design, skin) {
      const top = new THREE.Group();
      top.add(pole(0.2, 0.14, 0.42, 10, white, 0, 2.15), pole(0.21, 0.21, 0.05, 10, blueA, 0, 2.38), pole(0.02, 0.02, 0.35, 4, redA, 0.07, 2.52));
      return stall(paints, awningOf(skin, 1), top, design);
    },
  };
}
