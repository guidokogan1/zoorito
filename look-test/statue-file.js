import * as THREE from "three";

const FIELDS = [["position", 3], ["normal", 3], ["color", 3], ["shine", 1]];
const FULL = 65535;

export function packStatue(geometry) {
  const vertices = geometry.attributes.position.count;
  const faces = geometry.index.count;
  const head = [vertices, faces];
  const body = [];
  for (const [name, size] of FIELDS) {
    const { array } = geometry.attributes[name];
    const low = array.reduce((least, v) => Math.min(least, v), Infinity);
    const span = array.reduce((most, v) => Math.max(most, v), -Infinity) - low || 1;
    head.push(low, span);
    for (let i = 0; i < vertices * size; i++) body.push(Math.round(((array[i] - low) / span) * FULL));
  }
  const top = new Uint8Array(Float32Array.from(head).buffer);
  const rest = new Uint8Array(Uint16Array.from([...body, ...geometry.index.array]).buffer);
  const file = new Uint8Array(top.length + rest.length);
  file.set(top);
  file.set(rest, top.length);
  return file;
}

export function openStatue(buffer) {
  const [vertices, faces, ...ranges] = new Float32Array(buffer, 0, 2 + FIELDS.length * 2);
  let at = (2 + FIELDS.length * 2) * 4;
  const next = (count) => {
    const values = new Uint16Array(buffer, at, count);
    at += count * 2;
    return values;
  };
  const g = new THREE.BufferGeometry();
  FIELDS.forEach(([name, size], i) => {
    const [low, span] = ranges.slice(i * 2, i * 2 + 2);
    g.setAttribute(name, new THREE.BufferAttribute(Float32Array.from(next(vertices * size), (v) => low + (v / FULL) * span), size));
  });
  g.setIndex(new THREE.BufferAttribute(next(faces).slice(), 1));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}
