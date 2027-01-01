import * as THREE from "three";

const paint = (color, extra = {}) => new THREE.MeshPhongMaterial({ color, shininess: 18, ...extra });
const PAINTS = {
  hull: paint("#b5603a"),
  rail: paint("#f3e6c8"),
  deck: paint("#c99a62"),
  mast: paint("#7a5232"),
  sail: paint("#fbf4e2", { side: THREE.DoubleSide }),
  crate: paint("#d9a860"),
  strap: paint("#8a5f3a"),
  stone: paint("#8f8b7d", { flatShading: true }),
  tower: paint("#fbf4e2"),
  band: paint("#d8503c"),
  roof: paint("#8e3427"),
};
const SEA_Y = 0.12;
const AWAY = 30;
const PER_ROW = 4;
const TURN_BACK = 0.5;
const ease = (t) => t * t * (3 - 2 * t);

const part = (group, geometry, material, [x, y, z], turn = 0) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.rotation.y = turn;
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
};

function hullShape(long, wide, bow) {
  const shape = new THREE.Shape();
  shape.moveTo(-long / 2, -wide * 0.42);
  shape.quadraticCurveTo(-long / 2 - 0.3, 0, -long / 2, wide * 0.42);
  shape.quadraticCurveTo(0, wide * 0.62, long / 2 - bow, wide * 0.42);
  shape.quadraticCurveTo(long / 2 - bow * 0.2, wide * 0.18, long / 2, 0);
  shape.quadraticCurveTo(long / 2 - bow * 0.2, -wide * 0.18, long / 2 - bow, -wide * 0.42);
  shape.quadraticCurveTo(0, -wide * 0.62, -long / 2, -wide * 0.42);
  return shape;
}
const plank = (shape, depth) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 14 }).rotateX(-Math.PI / 2);

function vessel() {
  const group = new THREE.Group();
  part(group, plank(hullShape(6.4, 2.5, 1.9), 0.75), PAINTS.hull, [0, -0.2, 0]);
  part(group, plank(hullShape(6.7, 2.7, 1.9), 0.16), PAINTS.rail, [0, 0.55, 0]);
  part(group, plank(hullShape(6, 2.2, 1.8), 0.04), PAINTS.deck, [0, 0.7, 0]);
  part(group, new THREE.CylinderGeometry(0.08, 0.11, 5, 12), PAINTS.mast, [1, 3.1, 0]);
  const cloth = new THREE.Shape();
  cloth.moveTo(0, 0);
  cloth.quadraticCurveTo(0.5, 1.9, 0, 3.7);
  cloth.quadraticCurveTo(-1.1, 1.5, -2.4, 0.1);
  cloth.lineTo(0, 0);
  part(group, new THREE.ShapeGeometry(cloth, 14), PAINTS.sail, [0.88, 1.7, 0]);
  const flag = new THREE.Shape();
  flag.moveTo(0, 0);
  flag.lineTo(0.8, -0.2);
  flag.lineTo(0, -0.4);
  part(group, new THREE.ShapeGeometry(flag), PAINTS.band, [1, 5.6, 0]);
  return group;
}

function lighthouse() {
  const group = new THREE.Group();
  for (const [x, z, size] of [[0, 0, 2.6], [1.9, 0.7, 1.3], [-1.7, 0.9, 1.5], [-0.6, -1.8, 1.4]]) part(group, new THREE.IcosahedronGeometry(size, 1).scale(1, 0.45, 1), PAINTS.stone, [x, 0, z], x);
  for (let i = 0; i < 5; i++) part(group, new THREE.CylinderGeometry(1 - (i + 1) * 0.1, 1 - i * 0.1, 1.3, 28), i % 2 ? PAINTS.band : PAINTS.tower, [0, 1.5 + i * 1.3, 0]);
  part(group, new THREE.CylinderGeometry(0.85, 0.7, 0.22, 28), PAINTS.rail, [0, 7.45, 0]);
  const lamp = part(group, new THREE.CylinderGeometry(0.42, 0.42, 0.8, 20), new THREE.MeshBasicMaterial({ color: "#5d6a6e" }), [0, 7.95, 0]);
  lamp.castShadow = false;
  part(group, new THREE.ConeGeometry(0.72, 0.8, 28), PAINTS.roof, [0, 8.75, 0]);
  const beam = new THREE.Group();
  beam.position.y = 7.95;
  const ray = new THREE.MeshBasicMaterial({ color: "#ffe9a8", vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  for (const way of [1, -1]) {
    const shape = new THREE.ConeGeometry(2.2, 26, 32, 20, true).rotateZ((way * Math.PI) / 2);
    const fade = Array.from({ length: shape.attributes.position.count }, (_, i) => Math.max(0, 1 - Math.abs(shape.attributes.position.getX(i) + way * 13) / 26) ** 2);
    shape.setAttribute("color", new THREE.Float32BufferAttribute(fade.flatMap((lit) => [lit, lit, lit]), 3));
    const cone = new THREE.Mesh(shape, ray);
    cone.position.x = way * 13;
    beam.add(cone);
  }
  group.add(beam);
  return { group, lamp, beam, ray };
}

export function createBoat(scene) {
  const boat = vessel();
  const light = lighthouse();
  const crates = Array.from({ length: PER_ROW * 4 }, (_, i) => {
    const crate = new THREE.Group();
    part(crate, new THREE.BoxGeometry(0.52, 0.46, 0.52), PAINTS.crate, [0, 0.23, 0]);
    part(crate, new THREE.BoxGeometry(0.55, 0.08, 0.55), PAINTS.strap, [0, 0.3, 0]);
    const spot = i % (PER_ROW * 2);
    crate.position.set(-2.3 + (spot % PER_ROW) * 0.6, 0.74 + Math.floor(i / (PER_ROW * 2)) * 0.47, spot < PER_ROW ? -0.32 : 0.32);
    boat.add(crate);
    return crate;
  });
  const home = new THREE.Vector3();
  let clock = 0;
  let gone = 1;
  let leaves = false;
  let shining = false;
  let shown = 0;
  scene.add(boat, light.group);
  boat.visible = light.group.visible = false;
  return {
    home,
    place(on, dock, rock) {
      boat.visible = light.group.visible = on;
      gone = 1;
      if (!on) return;
      home.set(dock[0], SEA_Y, dock[1]);
      light.group.position.set(rock[0], 0, rock[1]);
      shown = 0;
    },
    show({ free, last, still }) {
      crates.forEach((crate, i) => (crate.visible = i < free));
      if (last !== leaves && still) gone = 1;
      leaves = last;
      shining = last;
    },
    sail: () => (gone = 0),
    get away() {
      return gone < 1;
    },
    tick(dt, seconds) {
      if (!light.group.visible) return;
      clock += dt;
      gone = Math.min(1, gone + dt / seconds);
      const half = gone < TURN_BACK ? gone / TURN_BACK : (1 - gone) / (1 - TURN_BACK);
      const far = ease(Math.min(1, half)) * AWAY;
      boat.position.set(home.x - far, home.y + Math.sin(clock * 1.3) * 0.07, home.z + far * 0.35);
      boat.rotation.set(Math.sin(clock * 0.9) * 0.03, gone < TURN_BACK ? Math.PI + 0.35 : gone < 1 ? 0.35 : 0, Math.sin(clock * 1.1) * 0.03);
      boat.visible = true;
      shown += ((shining ? 1 : 0) - shown) * Math.min(1, dt * 0.8);
      light.lamp.material.color.set(shown > 0.5 ? "#fff3b8" : "#5d6a6e");
      light.ray.opacity = shown * 0.09;
      light.beam.visible = shown > 0.02;
      light.beam.rotation.y = clock * 0.5;
    },
  };
}
