import * as THREE from "three";
import { finish } from "./finish.js";
import { TR } from "./coats.js";

const clay = finish(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.79 }));
const TAU = Math.PI * 2;
const rgb = new THREE.Color();
const mix = (a, b, c, d, t) =>
  b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));

// Build one indexed mesh per articulated part and material. Shared ring
// vertices give a continuous normal across the silhouette and the UV seam.
export class Sculpt {
  position = [];
  color = [];
  uv = [];
  indices = [];
  constructor(parent, detail, material = clay, offset = [0, 0, 0]) {
    this.parent = parent;
    this.detail = detail;
    this.material = material.map ? finish(material) : material;
    this.offset = offset;
  }
  surface(rows, sides, point, paint) {
    const first = this.position.length / 3;
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j < sides; j++) {
        const u = i / rows,
          v = (TAU * j) / sides;
        const [x, y, z] = point(u, v);
        this.position.push(x, y, z);
        rgb.set(typeof paint === "function" ? paint(u, v, x, y, z) : paint);
        this.color.push(rgb.r, rgb.g, rgb.b);
        this.uv.push(
          (x + this.offset[0] - TR.x0) / (TR.x1 - TR.x0),
          (y + this.offset[1] - TR.y0) / (TR.y1 - TR.y0),
        );
        if (i < rows) {
          const a = first + i * sides + j,
            b = first + i * sides + ((j + 1) % sides);
          this.indices.push(a, a + sides, b, b, a + sides, b + sides);
        }
      }
  }
  // Along the local x/y spine, each section specifies x, y, two radii and optional lateral displacement.
  sweep(path, paint, n = 10, axis = "curve", relief) {
    const end = path.length - 1;
    const sample = (u, j) => {
      const f = u * end,
        i = Math.min(end - 1, Math.floor(f));
      const at = (k) => path[Math.min(end, Math.max(0, k))][j] ?? 0;
      return mix(at(i - 1), at(i), at(i + 1), at(i + 2), f - i);
    };
    const density = relief ? (this.detail ? 9 : 4) : this.detail ? 3 : 2;
    this.surface(
      end * density,
      this.detail ? n * 2 : n,
      (u, a) => {
        let angle = 0;
        if (axis === "curve") {
          const l = Math.max(0, u - 0.012),
            r = Math.min(1, u + 0.012);
          angle = Math.atan2(sample(r, 1) - sample(l, 1), sample(r, 0) - sample(l, 0));
        } else if (axis === "down") angle = -Math.PI / 2;
        const scale = relief ? relief(u, a) : 1;
        const h = scale * Math.max(0.0001, sample(u, 2)) * Math.sin(a);
        return [
          sample(u, 0) - Math.sin(angle) * h,
          sample(u, 1) + Math.cos(angle) * h,
          sample(u, 4) + scale * Math.max(0.0001, sample(u, 3)) * Math.cos(a),
        ];
      },
      paint,
    );
  }
  oval(x, y, z, a, b, c, paint, roll = 0, yaw = 0, n = 8) {
    const cs = Math.cos(roll),
      sn = Math.sin(roll),
      cy = Math.cos(yaw),
      sy = Math.sin(yaw);
    this.surface(
      this.detail ? 10 : 6,
      this.detail ? 2 * n : n,
      (u, v) => {
        const lat = (u - 0.5) * 3.14,
          w = Math.cos(lat);
        const X = a * Math.sin(lat),
          Y = b * w * Math.sin(v),
          Z = c * w * Math.cos(v);
        const dx = X * cs - Y * sn;
        return [x + dx * cy + Z * sy, y + X * sn + Y * cs, z + Z * cy - dx * sy];
      },
      paint,
    );
  }
  finish() {
    if (!this.position.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.position, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.color, 3));
    if (this.material.map) g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, this.material);
    mesh.castShadow = true;
    mesh.receiveShadow = this.detail;
    this.parent.add(mesh);
    return mesh;
  }
}
