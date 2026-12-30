import * as THREE from "three";
import { planFor } from "./island-layout.js";


const tone = (color) => new THREE.MeshLambertMaterial({ color, flatShading: true });

function mesh(geometry, material, x = 0, y = 0, z = 0) {
  const part = new THREE.Mesh(geometry, material);
  part.position.set(x, y, z);
  return part;
}

function dock() {
  const group = new THREE.Group();
  const plank = tone("#b8864f");
  const post = tone("#7a5232");
  for (let i = 0; i < 6; i++) group.add(mesh(new THREE.BoxGeometry(0.3, 0.07, 0.95), plank, -2.4 + i * 0.36, 0.26, 0.15));
  for (const [x, z] of [[-2.2, -0.3], [-2.2, 0.6], [-0.7, -0.3], [-0.7, 0.6]]) group.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.62, 6), post, x, 0.2, z));
  const reed = tone("#6b8f3a");
  for (const [x, z, h] of [[1.7, -1.1, 0.8], [1.9, -0.8, 0.6], [1.5, 1.4, 0.9], [-0.6, -1.7, 0.7], [-0.3, -1.85, 0.55]]) group.add(mesh(new THREE.CylinderGeometry(0.035, 0.05, h, 5), reed, x, h / 2, z));
  const boat = new THREE.Group();
  boat.add(mesh(new THREE.BoxGeometry(1.1, 0.22, 0.48), tone("#c4553d"), 0, 0.12, 0));
  boat.add(mesh(new THREE.BoxGeometry(0.9, 0.06, 0.34), tone("#8a5a36"), 0, 0.22, 0));
  boat.add(mesh(new THREE.BoxGeometry(0.12, 0.08, 0.46), tone("#efe2c4"), 0.1, 0.26, 0));
  boat.position.set(0.55, -0.24, 0.95);
  boat.rotation.y = -0.5;
  group.add(boat);
  group.userData.tick = (t) => {
    boat.position.y = -0.24 + Math.sin(t * 1.6) * 0.035;
    boat.rotation.z = Math.sin(t * 1.3) * 0.05;
  };
  return group;
}

function igloo() {
  const group = new THREE.Group();
  const snow = tone("#f4f8fa");
  const seam = tone("#d5e2ea");
  const radius = 1.35;
  group.add(mesh(new THREE.SphereGeometry(radius, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), snow));
  for (const h of [0.42, 0.84, 1.14]) {
    const ring = mesh(new THREE.TorusGeometry(Math.sqrt(radius * radius - h * h) + 0.005, 0.03, 4, 28), seam, 0, h, 0);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
  }
  const arch = (radius, length) => new THREE.CylinderGeometry(radius, radius, length, 10, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2);
  group.add(mesh(arch(0.58, 1.0), snow, 0, 0, 1.3));
  group.add(mesh(arch(0.42, 0.04), tone("#33434f"), 0, 0, 1.81));
  for (const [x, z, s] of [[1.7, 0.9, 0.38], [-1.6, 1.2, 0.3], [1.4, -1.4, 0.45]]) {
    const pile = mesh(new THREE.IcosahedronGeometry(s, 0), snow, x, s * 0.25, z);
    pile.scale.y = 0.55;
    group.add(pile);
  }
  group.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 9), tone("#4f8fb0"), -1.55, 0.03, -0.9));
  group.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 4), tone("#7a5232"), -1.3, 0.4, -0.75));
  return group;
}

function walkway() {
  const group = new THREE.Group();
  const trunk = tone("#7a5232");
  const leaves = tone("#3f8f3e");
  const deck = tone("#b8864f");
  const rope = tone("#c9a86a");
  const ends = [-1.65, 1.65];
  const floor = 1.7;
  ends.forEach((x, i) => {
    group.add(mesh(new THREE.CylinderGeometry(0.2, 0.28, 3.0, 7), trunk, x, 1.5, 0));
    group.add(mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 8), deck, x, floor, 0));
    const crown = mesh(new THREE.IcosahedronGeometry(0.95 - i * 0.12, 0), leaves, x, 3.15 - i * 0.2, 0);
    crown.rotation.y = i;
    group.add(crown);
  });
  const sag = (t) => floor - 0.32 * Math.sin(Math.PI * t);
  const span = ends[1] - ends[0] - 1.1;
  for (let k = 0; k <= 8; k++) {
    const t = k / 8;
    const board = mesh(new THREE.BoxGeometry(0.16, 0.05, 0.62), deck, ends[0] + 0.55 + span * t, sag(t), 0);
    board.rotation.z = -0.32 * Math.PI * Math.cos(Math.PI * t) / span * 0.9;
    group.add(board);
  }
  for (const z of [-0.3, 0.3]) {
    const points = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      points.push(new THREE.Vector3(ends[0] + 0.55 + span * t, sag(t) * 0.88 + 0.58, z));
    }
    group.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 16, 0.025, 4), rope));
  }
  group.add(mesh(new THREE.IcosahedronGeometry(0.45, 0), leaves, 0.2, 0.3, 1.1));
  group.add(mesh(new THREE.IcosahedronGeometry(0.35, 0), leaves, -0.5, 0.25, -1.2));
  return group;
}

function train() {
  const group = new THREE.Group();
  const loop = 1.75;
  const rail = tone("#8a8f96");
  for (const r of [loop - 0.13, loop + 0.13]) {
    const ring = mesh(new THREE.TorusGeometry(r, 0.035, 4, 40), rail, 0, 0.08, 0);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
  }
  const sleeper = tone("#7a5232");
  for (let k = 0; k < 22; k++) {
    const a = (k / 22) * Math.PI * 2;
    const tie = mesh(new THREE.BoxGeometry(0.42, 0.05, 0.1), sleeper, Math.cos(a) * loop, 0.03, Math.sin(a) * loop);
    tie.rotation.y = -a;
    group.add(tie);
  }
  group.add(mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.12, 8), tone("#e9d9a8"), 0, 0.06, 0));
  group.add(mesh(new THREE.ConeGeometry(0.42, 0.5, 8), tone("#d9463a"), 0, 0.85, 0));
  group.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 5), tone("#efe2c4"), 0, 0.35, 0));
  const pivot = new THREE.Group();
  const wheel = tone("#2f3a44");
  const car = (body, length, angle, tall) => {
    const holder = new THREE.Group();
    holder.add(mesh(new THREE.BoxGeometry(0.38, 0.24, length), body, 0, 0.27, 0));
    for (const dz of [-length / 3, length / 3])
      for (const dx of [-0.17, 0.17]) {
        const w = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 8), wheel, dx, 0.13, dz);
        w.rotation.z = Math.PI / 2;
        holder.add(w);
      }
    if (tall) tall(holder);
    holder.position.set(Math.cos(angle) * loop, 0, Math.sin(angle) * loop);
    holder.rotation.y = -angle;
    pivot.add(holder);
  };
  car(tone("#d9463a"), 0.62, 0, (h) => {
    h.add(mesh(new THREE.BoxGeometry(0.4, 0.26, 0.22), tone("#2f3a44"), 0, 0.5, 0.2));
    h.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.22, 6), tone("#2f3a44"), 0, 0.5, -0.18));
  });
  car(tone("#f2b632"), 0.5, -0.42);
  car(tone("#3f86c8"), 0.5, -0.8);
  group.add(pivot);
  group.userData.tick = (t) => {
    pivot.rotation.y = -t * 0.45;
  };
  return group;
}


function barn() {
  const group = new THREE.Group();
  const red = tone("#c8463a");
  const white = tone("#f4ede0");
  group.add(mesh(new THREE.BoxGeometry(1.6, 1.0, 1.3), red, -0.5, 0.5, 0));
  const gable = new THREE.Shape([new THREE.Vector2(-0.92, 0), new THREE.Vector2(0.92, 0), new THREE.Vector2(0, 0.72)]);
  group.add(mesh(new THREE.ExtrudeGeometry(gable, { depth: 1.45, bevelEnabled: false }).translate(0, 0, -0.725), tone("#6b4a3a"), -0.5, 1.0, 0));
  group.add(mesh(new THREE.BoxGeometry(0.72, 0.62, 0.05), white, -0.5, 0.33, 0.66));
  group.add(mesh(new THREE.BoxGeometry(0.62, 0.55, 0.05), tone("#8a2f26"), -0.5, 0.32, 0.67));
  const brace = mesh(new THREE.BoxGeometry(0.05, 0.78, 0.02), white, -0.5, 0.32, 0.7);
  brace.rotation.z = 0.84;
  group.add(brace);
  group.add(mesh(new THREE.BoxGeometry(0.3, 0.26, 0.05), white, -0.5, 1.22, 0.66));
  const tower = tone("#e2d6bf");
  group.add(mesh(new THREE.CylinderGeometry(0.22, 0.34, 2.2, 6), tower, 1.2, 1.1, -0.4));
  group.add(mesh(new THREE.ConeGeometry(0.3, 0.4, 6), red, 1.2, 2.4, -0.4));
  const rotor = new THREE.Group();
  rotor.position.set(1.2, 2.0, -0.12);
  for (let k = 0; k < 4; k++) {
    const blade = mesh(new THREE.BoxGeometry(0.2, 0.95, 0.03), tone("#e9dcc0"), 0, 0.55, 0);
    const arm = new THREE.Group();
    arm.rotation.z = (k * Math.PI) / 2;
    arm.add(blade);
    rotor.add(arm);
  }
  rotor.add(mesh(new THREE.SphereGeometry(0.07, 6, 4), tone("#2f3a44")));
  group.add(rotor);
  for (const [x, z] of [[0.9, 0.9], [-1.8, 0.8]]) group.add(mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.36, 8), tone("#e8c45a"), x, 0.18, z));
  group.userData.tick = (t) => {
    rotor.rotation.z = -t * 1.2;
  };
  return group;
}

function gate() {
  const group = new THREE.Group();
  const wood = tone("#8a5a36");
  const cream = tone("#f4ede0");
  group.add(mesh(new THREE.BoxGeometry(1.2, 0.9, 0.9), cream, 0, 0.45, 0));
  group.add(mesh(new THREE.BoxGeometry(0.6, 0.36, 0.05), tone("#33434f"), 0, 0.6, 0.46));
  for (let k = 0; k < 5; k++) {
    const stripe = mesh(new THREE.BoxGeometry(0.24, 0.05, 0.6), k % 2 ? cream : tone("#2f8f6a"), -0.48 + k * 0.24, 0.98, 0.32);
    stripe.rotation.x = 0.35;
    group.add(stripe);
  }
  group.add(mesh(new THREE.BoxGeometry(1.3, 0.08, 1.0), wood, 0, 0.94, -0.12));
  const colors = ["#e4573d", "#f2b632", "#3f86c8", "#8b5cc7"];
  const balloons = colors.map((color, k) => {
    const holder = new THREE.Group();
    holder.position.set(0.95 + (k % 2) * 0.28, 0, -0.3 + k * 0.2);
    holder.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.3, 3), tone("#efe2c4"), 0, 0.85, 0));
    const ball = mesh(new THREE.SphereGeometry(0.2, 8, 6), tone(color), 0, 1.6 + (k % 3) * 0.12, 0);
    ball.scale.y = 1.18;
    holder.add(ball);
    group.add(holder);
    return holder;
  });
  group.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 5), wood, 1.1, 0.2, 0));
  group.userData.tick = (t) => balloons.forEach((holder, k) => {
    holder.rotation.z = Math.sin(t * 1.2 + k) * 0.06;
    holder.rotation.x = Math.cos(t * 0.9 + k) * 0.05;
  });
  return group;
}

function palm(x, z, height, lean) {
  const tree = new THREE.Group();
  const bark = tone("#9a6a3f");
  const frond = tone("#4f9a44");
  const segments = 5;
  for (let k = 0; k < segments; k++) {
    const t = k / segments;
    tree.add(mesh(new THREE.CylinderGeometry(0.11, 0.14, height / segments + 0.02, 6), bark, lean * t * t, (height / segments) * (k + 0.5), 0));
  }
  for (let k = 0; k < 6; k++) {
    const leaf = new THREE.Group();
    leaf.position.set(lean, height, 0);
    leaf.rotation.y = (k / 6) * Math.PI * 2;
    const blade = mesh(new THREE.BoxGeometry(0.9, 0.03, 0.24), frond, 0.42, -0.12, 0);
    blade.rotation.z = -0.35;
    leaf.add(blade);
    tree.add(leaf);
  }
  tree.position.set(x, 0, z);
  return tree;
}

function oasis() {
  const group = new THREE.Group();
  group.add(palm(-1.0, -0.6, 2.2, 0.35));
  group.add(palm(1.3, -0.9, 1.8, -0.3));
  group.add(palm(-0.6, 1.35, 1.5, 0.25));
  const tent = mesh(new THREE.ConeGeometry(0.7, 0.9, 4), tone("#e9d2a3"), 1.6, 0.45, 1.1);
  tent.rotation.y = Math.PI / 4;
  group.add(tent);
  group.add(mesh(new THREE.BoxGeometry(0.3, 0.42, 0.04), tone("#a0522d"), 1.6, 0.21, 1.6));
  return group;
}

function baobab() {
  const group = new THREE.Group();
  const bark = tone("#a68a6d");
  group.add(mesh(new THREE.CylinderGeometry(0.42, 0.62, 2.0, 7), bark, -0.4, 1.0, 0));
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const branch = mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.8, 5), bark, -0.4 + Math.cos(a) * 0.35, 2.25, Math.sin(a) * 0.35);
    branch.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
    group.add(branch);
  }
  const crown = mesh(new THREE.CylinderGeometry(1.2, 1.0, 0.35, 8), tone("#7f9a3d"), -0.4, 2.7, 0);
  group.add(crown);
  const jeep = new THREE.Group();
  jeep.add(mesh(new THREE.BoxGeometry(0.95, 0.3, 0.55), tone("#c9a24a"), 0, 0.32, 0));
  jeep.add(mesh(new THREE.BoxGeometry(0.45, 0.3, 0.52), tone("#8a7a4a"), -0.1, 0.62, 0));
  jeep.add(mesh(new THREE.BoxGeometry(0.03, 0.22, 0.48), tone("#cfe6ef"), 0.14, 0.62, 0));
  for (const dx of [-0.3, 0.3])
    for (const dz of [-0.3, 0.3]) {
      const w = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 8), tone("#2f3a44"), dx, 0.13, dz);
      w.rotation.x = Math.PI / 2;
      jeep.add(w);
    }
  jeep.position.set(1.3, 0, 0.9);
  jeep.rotation.y = 0.6;
  group.add(jeep);
  return group;
}

function waterwheel() {
  const group = new THREE.Group();
  const wall = tone("#d9cdb4");
  group.add(mesh(new THREE.BoxGeometry(1.4, 1.2, 1.1), wall, -0.6, 0.6, -0.6));
  const roof = mesh(new THREE.ConeGeometry(1.1, 0.7, 4), tone("#8a4a32"), -0.6, 1.55, -0.6);
  roof.rotation.y = Math.PI / 4;
  roof.scale.z = 0.85;
  group.add(roof);
  group.add(mesh(new THREE.BoxGeometry(0.3, 0.5, 0.04), tone("#6b4a3a"), -0.6, 0.25, -0.04));
  const wheel = new THREE.Group();
  wheel.position.set(0.55, 0.72, 0.42);
  const wood = tone("#8a5a36");
  for (const dz of [-0.2, 0.2]) wheel.add(mesh(new THREE.TorusGeometry(0.85, 0.05, 4, 18), wood, 0, 0, dz));
  for (let k = 0; k < 8; k++) {
    const arm = new THREE.Group();
    arm.rotation.z = (k / 8) * Math.PI * 2;
    arm.add(mesh(new THREE.BoxGeometry(0.05, 0.8, 0.05), wood, 0, 0.4, 0));
    arm.add(mesh(new THREE.BoxGeometry(0.3, 0.06, 0.46), tone("#b8864f"), 0, 0.82, 0));
    wheel.add(arm);
  }
  wheel.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 8).rotateX(Math.PI / 2), tone("#5a3a26")));
  group.add(wheel);
  group.userData.tick = (t) => {
    wheel.rotation.z = t * 0.8;
  };
  return group;
}

function starStage() {
  const group = new THREE.Group();
  group.add(mesh(new THREE.CylinderGeometry(1.2, 1.3, 0.3, 8), tone("#e9dcc0"), 0, 0.15, 0));
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    group.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 5), tone("#f4ede0"), Math.cos(a) * 0.95, 0.9, Math.sin(a) * 0.95));
  }
  group.add(mesh(new THREE.ConeGeometry(1.25, 0.6, 6), tone("#6f5aa8"), 0, 1.8, 0));
  const shape = new THREE.Shape();
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 + Math.PI / 2;
    const r = k % 2 ? 0.2 : 0.46;
    if (k) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const star = mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false }).center(), tone("#f2b632"), 0, 2.6, 0);
  group.add(star);
  group.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 4), tone("#c9a24a"), 0, 2.2, 0));
  group.userData.tick = (t) => {
    star.rotation.y = t * 0.9;
  };
  return group;
}

function lighthouse() {
  const group = new THREE.Group();
  const rock = tone("#8a8478");
  for (const [x, z, r, h] of [[0, 0, 1.35, 0.42], [1.1, 0.7, 0.7, 0.3], [-1.0, 0.9, 0.55, 0.24], [0.6, -1.1, 0.6, 0.26]])
    group.add(mesh(new THREE.DodecahedronGeometry(r, 0), rock, x, h - r * 0.55, z));
  const white = tone("#f4efe4");
  const red = tone("#d0463a");
  const bands = 5;
  for (let i = 0; i < bands; i++) {
    const r0 = 0.62 - i * 0.07,
      r1 = 0.62 - (i + 1) * 0.07;
    group.add(mesh(new THREE.CylinderGeometry(r1, r0, 0.5, 10), i % 2 ? red : white, 0, 0.6 + i * 0.5, 0));
  }
  const top = 0.35 + bands * 0.5;
  group.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 10), tone("#2f3a44"), 0, top + 0.04, 0));
  const lamp = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.42, 8), new THREE.MeshLambertMaterial({ color: "#ffe9a6", emissive: "#ffcf5a", emissiveIntensity: 0.6 }), 0, top + 0.29, 0);
  group.add(lamp);
  group.add(mesh(new THREE.ConeGeometry(0.4, 0.42, 10), red, 0, top + 0.71, 0));
  group.add(mesh(new THREE.SphereGeometry(0.07, 6, 4), tone("#2f3a44"), 0, top + 0.95, 0));
  const shell = tone("#5a4a32");
  const tortoise = new THREE.Group();
  tortoise.add(mesh(new THREE.SphereGeometry(0.34, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), shell, 0, 0.06, 0));
  tortoise.add(mesh(new THREE.SphereGeometry(0.11, 8, 6), tone("#8d8574"), 0.4, 0.14, 0));
  tortoise.position.set(1.3, 0.12, 1.0);
  tortoise.rotation.y = -0.6;
  group.add(tortoise);
  return group;
}

function observatory() {
  const group = new THREE.Group();
  const wall = tone("#efe6d6");
  const dark = tone("#3b4a78");
  const brass = tone("#c9a24a");
  const glow = (color, power) => new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: power });
  group.add(mesh(new THREE.CylinderGeometry(1.5, 1.62, 0.16, 14), tone("#8d8a86"), 0, 0.08, 0));
  group.add(mesh(new THREE.CylinderGeometry(1.08, 1.16, 1.1, 14), wall, 0, 0.7, 0));
  group.add(mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.12, 14), brass, 0, 1.3, 0));
  const dome = new THREE.Group();
  dome.position.y = 1.34;
  const gap = 0.56;
  const shell = new THREE.MeshLambertMaterial({ color: "#3b4a78", flatShading: true, side: THREE.DoubleSide });
  dome.add(mesh(new THREE.SphereGeometry(1.12, 16, 8, gap / 2, Math.PI * 2 - gap, 0, Math.PI / 2), shell));
  const tube = new THREE.Group();
  tube.add(mesh(new THREE.CylinderGeometry(0.17, 0.2, 1.7, 10), wall, 0, 0.55, 0));
  tube.add(mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.14, 10), brass, 0, 1.36, 0));
  tube.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 10), glow("#9fd0ff", 0.5), 0, 1.42, 0));
  tube.position.y = 0.2;
  tube.rotation.z = 0.8;
  dome.add(tube);
  dome.rotation.y = -0.6;
  group.add(dome);
  for (const turn of [-0.9, 0.1, 1.1]) group.add(mesh(new THREE.BoxGeometry(0.3, 0.42, 0.08), glow("#ffd27a", 0.7), Math.sin(turn) * 1.12, 0.78, Math.cos(turn) * 1.12)).children.at(-1).rotation.y = turn;
  for (const [x, z] of [[1.7, 1.15], [-1.6, 1.35]]) {
    group.add(mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.15, 6), dark, x, 0.58, z));
    group.add(mesh(new THREE.SphereGeometry(0.15, 8, 6), glow("#ffd27a", 0.9), x, 1.24, z));
  }
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 0.62, 0.62, Math.PI * 2 - 0.62, false);
  shape.absarc(0.34, 0, 0.45, Math.PI * 2 - 0.93, 0.93, true);
  const moon = mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: false }).center(), glow("#ffe9a6", 0.45), -1.15, 3.35, -0.5);
  moon.rotation.y = 0.5;
  group.add(moon);
  group.userData.tick = (t) => {
    dome.rotation.y = -0.6 + Math.sin(t * 0.25) * 0.7;
    moon.position.y = 3.35 + Math.sin(t * 0.8) * 0.09;
  };
  return group;
}

function summit() {
  const group = new THREE.Group();
  const rock = tone("#8b8f98");
  const snow = tone("#f4f8fb");
  const wood = tone("#8a5a36");
  const red = tone("#c4553d");
  const steel = tone("#5b6270");
  const peak = mesh(new THREE.ConeGeometry(1.35, 2.5, 7), rock, -1.15, 1.25, -0.35);
  peak.rotation.y = 0.4;
  const cap = mesh(new THREE.ConeGeometry(0.6, 1.08, 7), snow, -1.15, 2.02, -0.35);
  cap.rotation.y = 0.4;
  group.add(peak, cap);
  const hut = new THREE.Group();
  hut.add(mesh(new THREE.BoxGeometry(1.15, 0.72, 0.9), wood, 0, 0.36, 0));
  for (const side of [-1, 1]) {
    const roof = mesh(new THREE.BoxGeometry(1.4, 0.1, 0.82), snow, 0, 0.92, side * 0.29);
    roof.rotation.x = side * 0.7;
    hut.add(roof);
  }
  hut.add(mesh(new THREE.BoxGeometry(0.26, 0.46, 0.05), red, -0.2, 0.23, 0.46));
  hut.add(mesh(new THREE.BoxGeometry(0.24, 0.24, 0.05), new THREE.MeshLambertMaterial({ color: "#ffd27a", emissive: "#ffd27a", emissiveIntensity: 0.6 }), 0.26, 0.42, 0.46));
  hut.position.set(1.35, 0, 0.75);
  hut.rotation.y = 0.25;
  group.add(hut);
  const low = new THREE.Vector3(1.75, 1.7, -0.55);
  const high = new THREE.Vector3(-1.15, 3.05, -0.35);
  group.add(mesh(new THREE.CylinderGeometry(0.06, 0.09, low.y, 6), steel, low.x, low.y / 2, low.z));
  group.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.6, 6), steel, high.x, high.y - 0.3, high.z));
  const cable = mesh(new THREE.CylinderGeometry(0.022, 0.022, low.distanceTo(high), 5), steel);
  cable.position.lerpVectors(low, high, 0.5);
  cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), high.clone().sub(low).normalize());
  group.add(cable);
  const cabin = new THREE.Group();
  cabin.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 5), steel, 0, -0.15, 0));
  cabin.add(mesh(new THREE.BoxGeometry(0.62, 0.4, 0.42), red, 0, -0.5, 0));
  cabin.add(mesh(new THREE.BoxGeometry(0.64, 0.17, 0.44), tone("#cfe8f2"), 0, -0.42, 0));
  cabin.add(mesh(new THREE.BoxGeometry(0.68, 0.06, 0.48), snow, 0, -0.28, 0));
  group.add(cabin);
  const ride = (t) => cabin.position.lerpVectors(low, high, 0.42 + Math.sin(t * 0.35) * 0.24);
  ride(0);
  group.userData.tick = ride;
  return group;
}

function shelter() {
  const group = new THREE.Group();
  const wall = tone("#f3ead6");
  const roof = tone("#3f7d63");
  const trim = tone("#8a5a36");
  const glow = new THREE.MeshLambertMaterial({ color: "#ffd27a", emissive: "#ffd27a", emissiveIntensity: 0.6 });
  group.add(mesh(new THREE.BoxGeometry(2.5, 1.05, 1.4), wall, -0.45, 0.52, -0.2));
  for (const side of [-1, 1]) {
    const slope = mesh(new THREE.BoxGeometry(2.8, 0.12, 1.08), roof, -0.45, 1.36, -0.2 + side * 0.42);
    slope.rotation.x = side * 0.62;
    group.add(slope);
  }
  group.add(mesh(new THREE.BoxGeometry(0.42, 0.72, 0.06), trim, -0.45, 0.36, 0.52));
  for (const x of [-1.3, 0.4]) group.add(mesh(new THREE.BoxGeometry(0.4, 0.36, 0.06), glow, x, 0.62, 0.52));
  const heart = new THREE.Shape();
  heart.moveTo(0, -0.3);
  heart.bezierCurveTo(-0.5, 0.05, -0.28, 0.42, 0, 0.16);
  heart.bezierCurveTo(0.28, 0.42, 0.5, 0.05, 0, -0.3);
  const sign = new THREE.Group();
  sign.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.5, 6), trim, 0, 0.75, 0));
  sign.add(mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.09, 20).rotateX(Math.PI / 2), wall, 0, 1.75, 0));
  const beat = mesh(new THREE.ExtrudeGeometry(heart, { depth: 0.08, bevelEnabled: false }), tone("#d8503f"), 0, 1.72, 0.04);
  sign.add(beat);
  sign.position.set(1.65, 0, 0.55);
  sign.rotation.y = 0.35;
  group.add(sign);
  const leaf = tone("#4f9a58");
  for (const [x, z, size] of [[-2.05, 0.55, 0.42], [-1.75, 0.8, 0.28], [1.15, -0.85, 0.5]]) group.add(mesh(new THREE.IcosahedronGeometry(size, 1), leaf, x, size * 0.75, z));
  group.userData.tick = (t) => beat.scale.setScalar(1 + Math.max(0, Math.sin(t * 2.4)) * 0.12);
  return group;
}

function windmill() {
  const group = new THREE.Group();
  const wall = tone("#f3ead6");
  const roof = tone("#d9632f");
  const trim = tone("#8a5a36");
  const cloth = tone("#fff6dc");
  group.add(mesh(new THREE.CylinderGeometry(0.62, 0.98, 2.3, 8), wall, -0.5, 1.15, -0.2));
  group.add(mesh(new THREE.CylinderGeometry(1.02, 1.06, 0.2, 8), trim, -0.5, 0.1, -0.2));
  group.add(mesh(new THREE.ConeGeometry(0.88, 0.9, 8), roof, -0.5, 2.72, -0.2));
  group.add(mesh(new THREE.BoxGeometry(0.44, 0.78, 0.12), trim, -0.5, 0.42, 0.7));
  const blades = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Group();
    blade.add(mesh(new THREE.BoxGeometry(0.08, 1.5, 0.06), trim, 0, 0.75, 0));
    blade.add(mesh(new THREE.BoxGeometry(0.4, 1.05, 0.03), cloth, 0.2, 0.92, 0));
    blade.rotation.z = (i * Math.PI) / 2;
    blades.add(blade);
  }
  blades.add(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.2, 10).rotateX(Math.PI / 2), roof, 0, 0, 0.04));
  blades.position.set(-0.5, 2.2, 0.66);
  group.add(blades);
  const carrot = tone("#f0822e");
  const leaf = tone("#4f9a48");
  group.add(mesh(new THREE.BoxGeometry(1.15, 0.44, 0.7), trim, 1.35, 0.22, 0.55));
  for (const [x, z, lean] of [[1.05, 0.42, 0.3], [1.35, 0.62, -0.2], [1.62, 0.45, 0.15], [1.2, 0.75, -0.4], [1.55, 0.78, 0.4]]) {
    const root = mesh(new THREE.ConeGeometry(0.13, 0.55, 8), carrot, x, 0.56, z);
    root.rotation.set(Math.PI + 0.3, 0, lean);
    group.add(root);
    group.add(mesh(new THREE.IcosahedronGeometry(0.13, 0), leaf, x + lean * 0.25, 0.88, z));
  }
  group.userData.tick = (t) => {
    blades.rotation.z = -t * 0.7;
  };
  return group;
}

const TURN = { jungla: 0.75, pantano: -0.4, pradera: 0.35, zoo: 0.6, rio: 0.15, sabana: -0.5 };
const SIZE = { zoo: 1.35, desierto: 1.1 };

const LANDMARKS = { pradera: barn, zoo: gate, desierto: oasis, sabana: baobab, rio: waterwheel, selva: starStage, pantano: dock, polo: igloo, jungla: walkway, granzoo: train, islas: lighthouse, noche: observatory, montana: summit, refugio: shelter, huerta: windmill };

export function landmarkFor(biome) {
  const make = LANDMARKS[biome];
  if (!make) return null;
  const [x, z] = planFor(biome).mark;
  const group = make();
  group.position.set(x, 0.55, z);
  group.rotation.y = TURN[biome] || 0;
  group.scale.setScalar(SIZE[biome] || 1);
  return group;
}

export const hasLandmark = (biome) => biome in LANDMARKS;
