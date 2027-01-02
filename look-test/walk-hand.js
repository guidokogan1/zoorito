import * as THREE from "three";

const SHOULDER = new THREE.Vector3(0.44, -0.72, 0.12);
const REST = new THREE.Vector3(0.4, -1.1, -0.7);
const OFFER = new THREE.Vector3(0.1, -0.2, -1.05);
const REACH = 3;
const GRIP = 0.1;
const UNDER = 0.075;
const PELLETS = 22;
const PELLET = "#a9703a";
const BITES = 4;
const CUFF = "#fff1d8";
const CRUMBS = 7;
const FLIGHT = 0.36;
const HANDFUL = 5;
const AHEAD = new THREE.Vector3(0, 0, -1);

export const keptOf = (left) => Math.max(1, Math.ceil(left * BITES)) / BITES;

const bytesOf = (text) => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0)).buffer;

function handForm({ SPAN, SPOTS, SLOPES, TINTS, FACES }) {
  const form = new THREE.BufferGeometry();
  form.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(new Int16Array(bytesOf(SPOTS)), (n) => (n / 32767) * SPAN), 3));
  form.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(bytesOf(SLOPES)), 3, true));
  form.setAttribute("color", new THREE.BufferAttribute(new Uint8Array(bytesOf(TINTS)), 3, true));
  form.setIndex(new THREE.BufferAttribute(new Uint16Array(bytesOf(FACES)), 1));
  return form;
}

const ARM = [[0, -0.005, 0.085], [0, -0.006, 0.28], [0, -0.03, 0.48], [0, -0.16, 0.72], [0, -0.5, 0.98], [0, -1.15, 1.42]];
const ROUND = 20;
const RINGS = 44;
function sleeveForm() {
  const spine = new THREE.CatmullRomCurve3(ARM.map((at) => new THREE.Vector3(...at)));
  const form = new THREE.TubeGeometry(spine, RINGS, 1, ROUND, false);
  const spot = form.attributes.position;
  const at = new THREE.Vector3();
  const mid = new THREE.Vector3();
  for (let ring = 0; ring <= RINGS; ring++) {
    const along = ring / RINGS;
    spine.getPointAt(along, mid);
    for (let n = 0; n <= ROUND; n++) {
      const i = ring * (ROUND + 1) + n;
      const turn = (n / ROUND) * Math.PI * 2;
      const fold = Math.sin(along * 52 + Math.sin(turn + 0.6) * 1.5) * 0.0035 * Math.exp(-(((along - 0.06) / 0.09) ** 2)) + Math.sin(along * 60 + Math.cos(turn) * 2.2) * 0.005 * Math.exp(-(((along - 0.36) / 0.1) ** 2));
      const wide = 0.064 + 0.05 * Math.min(1, along * 1.7) + fold;
      at.fromBufferAttribute(spot, i).sub(mid).setLength(wide).add(mid);
      spot.setXYZ(i, at.x, at.y, at.z);
    }
  }
  form.computeVertexNormals();
  return form;
}

const cuffForm = () =>
  new THREE.LatheGeometry([[0.05, -0.006], [0.062, -0.01], [0.0695, -0.004], [0.072, 0.01], [0.073, 0.034], [0.0705, 0.046], [0.062, 0.048]].map(([wide, along]) => new THREE.Vector2(wide, along)), 28)
    .rotateX(Math.PI / 2)
    .translate(0, -0.005, 0.066);

export function createHand(scene, { sleeve = "#e2574c", skin = "#d9a27a" } = {}) {
  const root = new THREE.Group();
  const arm = new THREE.Group();
  const add = (form, color, parent = arm) => {
    const mesh = new THREE.Mesh(form, new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
    parent.add(mesh);
    return mesh;
  };
  add(sleeveForm(), sleeve);
  add(cuffForm(), CUFF);
  const palm = add(new THREE.BufferGeometry(), skin);
  palm.visible = false;
  palm.material.vertexColors = true;
  palm.material.roughness = 0.62;
  import("./hand-shape.js").then((shape) => {
    palm.geometry = handForm(shape);
    palm.visible = true;
  });
  const heap = new THREE.Group();
  heap.position.set(0.002, 0.014, -0.092);
  arm.add(heap);
  const pieces = Array.from({ length: PELLETS }, (_, i) => {
    const wide = 0.05 * Math.sqrt(1 - i / PELLETS);
    const mesh = add(new THREE.CapsuleGeometry(0.0125, 0.012, 3, 8), i % 3 ? PELLET : "#8f5a2c", heap);
    mesh.position.set(Math.cos(i * 2.4) * wide, (i / PELLETS) * 0.04, Math.sin(i * 2.4) * wide * 1.15);
    mesh.rotation.set(i * 1.3, i * 2.1, i * 0.7);
    return mesh;
  });
  root.add(arm);
  const crumbs = Array.from({ length: CRUMBS }, () => {
    const mesh = add(new THREE.IcosahedronGeometry(0.017, 0), PELLET, scene);
    mesh.visible = false;
    return { mesh, push: new THREE.Vector3(), life: 0 };
  });
  root.visible = false;
  scene.add(root);
  const pellet = new THREE.CapsuleGeometry(0.017, 0.016, 3, 8);
  const flying = [];
  const spare = [];
  const launch = () => {
    const bunch = spare.pop() ?? new THREE.Group();
    while (bunch.children.length < HANDFUL) {
      const i = bunch.children.length;
      add(pellet, i % 2 ? PELLET : "#8f5a2c", bunch).position.set(Math.cos(i * 2.4) * 0.07, Math.sin(i * 1.7) * 0.06, Math.sin(i * 2.4) * 0.07);
    }
    scene.add(bunch);
    return bunch;
  };
  const land = (one) => {
    flying.splice(flying.indexOf(one), 1);
    scene.remove(one.bunch);
    spare.push(one.bunch);
    one.done();
  };
  const fly = (dt) => {
    for (const one of [...flying]) {
      one.t += dt / FLIGHT;
      if (one.t >= 1) {
        land(one);
        continue;
      }
      one.bunch.position.lerpVectors(one.from, one.to(), one.t);
      one.bunch.position.y += Math.sin(one.t * Math.PI) * 0.45;
      one.bunch.rotation.set(one.t * 5, one.t * 3, 0);
    }
  };
  const tip = new THREE.Vector3();
  const mouth = new THREE.Vector3();
  const way = new THREE.Vector3();
  let out = 0;
  let close = 0;
  let poke = 0;

  const fall = (dt) => {
    for (const one of crumbs) {
      if (one.life <= 0) continue;
      one.life -= dt;
      one.push.y -= dt * 6;
      one.mesh.position.addScaledVector(one.push, dt);
      one.mesh.visible = one.life > 0;
    }
  };

  return {
    frame(dt, camera, { on, left = 1, at = null }) {
      fall(dt);
      fly(dt);
      const follow = (k) => 1 - Math.exp(-dt * k);
      out += ((on ? 1 : 0) - out) * follow(on ? 14 : 7);
      close += ((at ? 1 : 0) - close) * follow(11);
      poke = Math.max(0, poke - dt * 6);
      root.visible = out > 0.02;
      if (!root.visible) return;
      root.position.copy(camera.position);
      root.quaternion.copy(camera.quaternion);
      if (at) {
        root.updateMatrixWorld(true);
        root.worldToLocal(mouth.copy(at));
        mouth.y -= UNDER;
      }
      tip.copy(OFFER).lerp(mouth, close);
      tip.lerpVectors(REST, tip, out);
      way.copy(tip).sub(SHOULDER);
      const far = Math.min(REACH, way.length());
      way.normalize();
      arm.quaternion.setFromUnitVectors(AHEAD, way);
      arm.position.copy(SHOULDER).addScaledVector(way, far - GRIP - (1 - close) * Math.sin(poke * Math.PI) * 0.12);
      heap.visible = on && left > 0;
      pieces.forEach((piece, i) => (piece.visible = i < PELLETS * keptOf(left)));
    },
    poke() {
      poke = 1;
    },
    toss(camera, to, done) {
      poke = 1;
      const from = camera.localToWorld(OFFER.clone());
      flying.push({ bunch: launch(), from, to, done, t: 0 });
    },
    crumble(at) {
      crumbs.forEach((one, i) => {
        const turn = (i / CRUMBS) * Math.PI * 2;
        one.mesh.position.copy(at);
        one.push.set(Math.cos(turn) * 0.5, 0.7 + (i % 3) * 0.35, Math.sin(turn) * 0.5);
        one.life = 0.5 + (i % 3) * 0.08;
        one.mesh.visible = true;
      });
    },
    hide() {
      for (const one of [...flying]) land(one);
      out = 0;
      close = 0;
      root.visible = false;
      for (const one of crumbs) {
        one.life = 0;
        one.mesh.visible = false;
      }
    },
  };
}
