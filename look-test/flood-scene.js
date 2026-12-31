import * as THREE from "three";
import { waterMaterial } from "./fixed-scene.js";
import { rng } from "./rng.js";

const GRAIN = 6;
const LOW_Y = 0.075;
export const FLOOD_Y = 0.44;
const HINT_Y = 0.47;
const FAR_DELAY = 0.22;
const FILL_S = 0.9;
export const RISE_MS = 3000;
const PETALS = ["#f7e27a", "#f39ab8", "#ffffff", "#c79bea"];

const blurred = (from, to, spare, w, h) => {
  const pass = (source, out, step, size, stride, lines) => {
    for (let line = 0; line < lines; line++) {
      const start = line * stride;
      let sum = 0;
      for (let i = -3; i <= 3; i++) sum += source[start + Math.max(0, i) * step];
      for (let i = 0; i < size; i++) {
        out[start + i * step] = sum / 7;
        sum += source[start + Math.min(size - 1, i + 4) * step] - source[start + Math.max(0, i - 3) * step];
      }
    }
  };
  pass(from, spare, 1, w, w, h);
  pass(spare, to, w, h, 1, w);
};

export const sheet = ({ c0, r0, c1, r1 }, { at, tile }) => {
  const [cols, rows] = [c1 - c0, r1 - r0];
  const [w, h] = [cols * GRAIN, rows * GRAIN];
  const pixels = new Uint8Array(w * h);
  const [raw, spare, soft] = [0, 0, 0].map(() => new Float32Array(w * h));
  const texture = new THREE.DataTexture(pixels, w, h, THREE.RedFormat);
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.unpackAlignment = 1;
  const geometry = new THREE.PlaneGeometry(cols * tile, rows * tile).rotateX(-Math.PI / 2);
  const { uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  const mesh = new THREE.Mesh(geometry);
  const [x0, z0] = at(c0 - 0.5, r0 - 0.5);
  mesh.position.set(x0 + (cols * tile) / 2, LOW_Y, z0 + (rows * tile) / 2);
  const paint = (depthOf) => {
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const value = depthOf(c + c0, r + r0);
        for (let y = r * GRAIN; y < (r + 1) * GRAIN; y++) raw.fill(value, y * w + c * GRAIN, y * w + (c + 1) * GRAIN);
      }
    blurred(raw, soft, spare, w, h);
    for (let i = 0; i < soft.length; i++) pixels[i] = soft[i] * 255;
    texture.needsUpdate = true;
  };
  return { mesh, texture, paint };
};

const hintMaterial = (texture) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { shape: { value: texture }, beat: { value: 0 } },
    vertexShader: "varying vec2 vShape;void main(){vShape=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform sampler2D shape;uniform float beat;varying vec2 vShape;
      void main(){float wet=texture2D(shape,vShape).r;float inside=smoothstep(.46,.52,wet);
      float line=1.-smoothstep(.03,.07,abs(wet-.53));
      float a=inside*(.34+.05*sin(beat*2.))+line*.45;if(a<.01)discard;
      gl_FragColor=vec4(mix(vec3(.36,.8,.98),vec3(.86,.97,1.),line),min(a,.9));}`,
  });

export function createFlood(scene) {
  let water = null;
  let hint = null;
  let river = new Set();
  let wet = new Map();
  let depth = new Map();
  let clock = 0;
  let seen = 0;
  let moving = false;
  let high = 0;
  let up = false;
  let standing = false;
  let bloom = null;

  const drop = (part) => {
    if (!part) return;
    scene.remove(part.mesh);
    part.mesh.geometry.dispose();
    part.mesh.material.dispose();
    part.texture.dispose();
  };
  const clearBloom = () => {
    if (!bloom) return;
    scene.remove(bloom);
    bloom.geometry.dispose();
    bloom.material.dispose();
    bloom.dispose();
    bloom = null;
  };
  const draw = () => water.paint((c, r) => (river.has(c + "," + r) ? 1 : depth.get(c + "," + r) || 0));

  return {
    build(cells, size, world, stands = false) {
      drop(water);
      drop(hint);
      clearBloom();
      water = hint = null;
      depth = new Map();
      wet = new Map();
      standing = stands;
      high = +stands;
      up = false;
      if (!cells) return;
      river = new Set(cells.map(([c, r]) => c + "," + r));
      const [cs, rs] = [cells.map(([c]) => c), cells.map(([, r]) => r)];
      const box = { c0: Math.min(...cs, 0) - 1, r0: Math.min(...rs, 0) - 1, c1: Math.max(...cs, size[0]) + 2, r1: Math.max(...rs, size[1]) + 2 };
      water = sheet(box, world);
      water.mesh.material = waterMaterial(water.texture, "#8a6a42", null, true);
      water.mesh.visible = stands;
      if (stands) water.mesh.position.y = FLOOD_Y;
      moving = stands;
      hint = sheet({ c0: -1, r0: -1, c1: size[0] + 1, r1: size[1] + 1 }, world);
      hint.mesh.material = hintMaterial(hint.texture);
      hint.mesh.position.y = HINT_Y;
      hint.mesh.renderOrder = 2;
      scene.add(water.mesh, hint.mesh);
    },
    sync(cells, plan, { up: isUp, still = false }) {
      if (!water) return;
      const changed = isUp !== up || cells.size !== wet.size || [...cells.keys()].some((k) => !wet.has(k));
      if (changed) clock = 0;
      up = isUp;
      wet = cells;
      hint.mesh.visible = !up && plan !== cells;
      if (hint.mesh.visible) hint.paint((c, r) => (plan.has(c + "," + r) || river.has(c + "," + r) ? 1 : 0));
      if (!changed) return;
      moving = true;
      if (still) {
        depth = new Map([...cells.keys()].map((k) => [k, 1]));
        high = +(up || standing);
      }
    },
    flowers(spots, still) {
      clearBloom();
      if (!spots.length) return;
      const petal = new THREE.CircleGeometry(0.15, 6).rotateX(-Math.PI / 2);
      bloom = new THREE.InstancedMesh(petal, new THREE.MeshLambertMaterial({ color: "#ffffff", side: THREE.DoubleSide }), spots.length * 9);
      bloom.userData = { spots, age: still ? 9 : 0 };
      bloom.frustumCulled = false;
      bloom.renderOrder = 3;
      scene.add(bloom);
      const tint = new THREE.Color();
      spots.forEach((spot, i) => {
        for (let k = 0; k < 9; k++) bloom.setColorAt(i * 9 + k, tint.set(PETALS[(i + (k % 3)) % PETALS.length]));
      });
    },
    tick(tile) {
      const time = performance.now();
      const dt = Math.min(0.5, (time - seen) / 1000);
      seen = time;
      if (hint?.mesh.visible) hint.mesh.material.uniforms.beat.value += dt;
      if (bloom && bloom.userData.age < 10) {
        const { spots } = bloom.userData;
        bloom.userData.age += dt;
        const at = new THREE.Object3D();
        spots.forEach(([x, z], i) => {
          const random = rng(Math.round(x * 71 + z * 131) + 977);
          for (let k = 0; k < 9; k++) {
            const [px, pz, big] = [(random() - 0.5) * tile * 0.86, (random() - 0.5) * tile * 0.86, 0.8 + random() * 0.8];
            const grown = Math.min(1, Math.max(0, bloom.userData.age * 1.4 - random() * 1.6));
            at.position.set(x + px, HINT_Y + 0.03, z + pz);
            at.scale.setScalar(Math.max(0.001, big * grown));
            at.rotation.y = k;
            at.updateMatrix();
            bloom.setMatrixAt(i * 9 + k, at.matrix);
          }
        });
        bloom.instanceMatrix.needsUpdate = true;
        if (bloom.userData.age > 4) bloom.userData.age = 10;
      }
      if (!water || !moving) return;
      clock += dt;
      high = Math.min(1, Math.max(0, high + (up || standing ? dt : -dt) / 1.2));
      let busy = high !== +(up || standing);
      for (const [k, far] of wet) {
        const now = depth.get(k) || 0;
        if (now >= 1) continue;
        busy = true;
        if (clock > Math.min(2, far * FAR_DELAY)) depth.set(k, Math.min(1, now + dt / FILL_S));
      }
      for (const [k, now] of depth) {
        if (wet.has(k)) continue;
        busy = true;
        if (now <= dt / FILL_S) depth.delete(k);
        else depth.set(k, now - dt / FILL_S);
      }
      water.mesh.visible = high > 0;
      water.mesh.position.y = LOW_Y + (FLOOD_Y - LOW_Y) * high * high * (3 - 2 * high);
      draw();
      moving = busy;
    },
  };
}
