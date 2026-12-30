import * as THREE from "three";
import { tokens } from "./tokens.js";

const SPARKS_PER_STAR = 22;
export const POP_SECONDS = 0.62;
export const FIRST_DELAY = 0.3;
export const STEP_DELAY = 0.42;
const SPARK_SECONDS = 0.9;
const SLOT_X = [-2.35, 0, 2.35];
const SLOT_Y = [-0.12, 0.28, -0.12];
const SLOT_SCALE = [0.92, 1.18, 0.92];
const FRAME_WIDTH = 7.6;
const FRAME_HEIGHT = 3.3;

const tokenColor = (name) => {
  let value = tokens.color[name];
  while (typeof value === "string" && value.startsWith("@")) value = tokens.color[value.slice(1)];
  return new THREE.Color(value);
};

function starShape(outer = 1, inner = 0.5, tipRound = 0.16) {
  const shape = new THREE.Shape();
  const corners = Array.from({ length: 10 }, (_, i) => {
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 ? inner : outer;
    return new THREE.Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius);
  });
  const toward = (from, to, amount) => from.clone().lerp(to, amount);
  corners.forEach((corner, i) => {
    const previous = corners[(i + 9) % 10];
    const next = corners[(i + 1) % 10];
    const round = i % 2 ? tipRound * 0.6 : tipRound;
    const entry = toward(corner, previous, round);
    const exit = toward(corner, next, round);
    if (i === 0) shape.moveTo(entry.x, entry.y);
    else shape.lineTo(entry.x, entry.y);
    shape.quadraticCurveTo(corner.x, corner.y, exit.x, exit.y);
  });
  shape.closePath();
  return shape;
}

function starGeometry() {
  const geometry = new THREE.ExtrudeGeometry(starShape(), {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.1,
    bevelSegments: 5,
    curveSegments: 6,
  });
  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

function studioLighting(renderer, scene) {
  const room = new THREE.Scene();
  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(20, 20, 20),
    new THREE.MeshBasicMaterial({ color: tokenColor("forest"), side: THREE.BackSide }),
  );
  room.add(walls);
  const panel = new THREE.PlaneGeometry(1, 1);
  const lightPanel = (color, x, y, z, w, h) => {
    const mesh = new THREE.Mesh(panel, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, 1);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  lightPanel(tokenColor("ivory").multiplyScalar(3), -5, 6, 7, 6, 4);
  lightPanel(tokenColor("honey").multiplyScalar(1.6), 7, 2, 4, 3, 6);
  lightPanel(tokenColor("ivory"), 0, -6, 6, 10, 2);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(room, 0.04).texture;
  pmrem.dispose();
  room.traverse((node) => {
    node.geometry?.dispose();
    node.material?.dispose();
  });
  scene.environment = environment;
  scene.add(new THREE.HemisphereLight(tokenColor("ivory"), tokenColor("forest"), 0.9));
  const key = new THREE.DirectionalLight(tokenColor("ivory"), 2.2);
  key.position.set(-3, 5, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(tokenColor("honey"), 1.1);
  rim.position.set(4, 2, -3);
  scene.add(rim);
  return environment;
}

const easeOutBack = (t) => {
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
const clamp01 = (t) => Math.min(1, Math.max(0, t));

function sparkBurst(color) {
  const geometry = new THREE.OctahedronGeometry(0.11, 0);
  const material = new THREE.MeshBasicMaterial({ color, transparent: true });
  const mesh = new THREE.InstancedMesh(geometry, material, SPARKS_PER_STAR);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.visible = false;
  const sparks = Array.from({ length: SPARKS_PER_STAR }, (_, i) => {
    const angle = (i / SPARKS_PER_STAR) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 2.2 + Math.random() * 1.8;
    return { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, vz: (Math.random() - 0.5) * 2, spin: Math.random() * 6 };
  });
  const probe = new THREE.Object3D();
  const update = (age, origin) => {
    const life = age / SPARK_SECONDS;
    mesh.visible = life > 0 && life < 1;
    if (!mesh.visible) return;
    material.opacity = 1 - life * life;
    sparks.forEach((spark, i) => {
      const drag = 1 - Math.exp(-age * 3.2);
      probe.position.set(
        origin.x + (spark.vx * drag) / 3.2,
        origin.y + (spark.vy * drag) / 3.2 - age * age * 1.4,
        origin.z + 0.4 + (spark.vz * drag) / 3.2,
      );
      probe.rotation.set(age * spark.spin, age * spark.spin * 0.7, 0);
      probe.scale.setScalar(1 - life * 0.7);
      probe.updateMatrix();
      mesh.setMatrixAt(i, probe.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  return { mesh, update, dispose: () => (geometry.dispose(), material.dispose()) };
}

export function mountWinStars(host, { earned = 0, total = 3, reduced = false, onPop } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return { dispose() {} };
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = "zu-win-canvas";
  canvas.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 2.6, 0.1, 50);
  camera.position.set(0, 0.15, 10);
  camera.lookAt(0, 0.08, 0);
  const environment = studioLighting(renderer, scene);

  const geometry = starGeometry();
  const gold = new THREE.MeshStandardMaterial({
    color: tokenColor("toy-gold"),
    metalness: 0.2,
    roughness: 0.45,
    emissive: tokenColor("toy-gold"),
    emissiveIntensity: 0.18,
  });
  const dim = new THREE.MeshStandardMaterial({ color: tokenColor("toy-cream-3"), metalness: 0, roughness: 0.9 });
  const edges = new THREE.EdgesGeometry(geometry, 28);
  const outline = new THREE.LineBasicMaterial({ color: tokenColor("toy-ink-3") });

  const stars = Array.from({ length: total }, (_, i) => {
    const on = i < earned;
    const group = new THREE.Group();
    group.add(new THREE.Mesh(geometry, on ? gold : dim));
    if (!on) group.add(new THREE.LineSegments(edges, outline));
    group.position.set(SLOT_X[i] ?? 0, SLOT_Y[i] ?? 0, 0);
    group.rotation.x = -0.12;
    scene.add(group);
    const burst = on ? sparkBurst(i % 2 ? tokenColor("ivory") : tokenColor("honey")) : null;
    if (burst) scene.add(burst.mesh);
    return { on, group, burst, start: FIRST_DELAY + i * STEP_DELAY, scale: SLOT_SCALE[i] ?? 1, popped: false };
  });

  host.replaceChildren(canvas);
  const fit = () => {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const fitHeight = Math.max(FRAME_HEIGHT, FRAME_WIDTH / camera.aspect);
    camera.fov = (2 * Math.atan(fitHeight / 2 / camera.position.z) * 180) / Math.PI;
    camera.updateProjectionMatrix();
  };
  fit();
  const resize = new ResizeObserver(() => {
    fit();
    if (reduced) renderer.render(scene, camera);
  });
  resize.observe(host);

  const pose = (star, time) => {
    const local = reduced ? Infinity : time - star.start;
    const t = clamp01(local / POP_SECONDS);
    const grow = reduced ? 1 : t <= 0 ? 0 : easeOutBack(t);
    const base = star.on ? star.scale : star.scale * 0.86;
    star.group.scale.setScalar(Math.max(0.0001, grow * base));
    star.group.visible = grow > 0;
    const settle = reduced ? 0 : (1 - t) * (star.on ? Math.PI * 1.6 : Math.PI * 0.6);
    const sway = reduced || !star.on || t < 1 ? 0 : Math.sin((local - POP_SECONDS) * 1.4 + star.start * 3) * 0.16;
    star.group.rotation.y = -settle + sway;
    if (!reduced && local >= POP_SECONDS * 0.55 && !star.popped) {
      star.popped = true;
      if (star.on) onPop?.(stars.indexOf(star));
    }
    star.burst?.update(reduced ? -1 : local - POP_SECONDS * 0.55, star.group.position);
  };

  let frame = 0;
  const startedAt = performance.now();
  const tick = () => {
    const time = (performance.now() - startedAt) / 1000;
    stars.forEach((star) => pose(star, time));
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  };
  if (reduced) {
    stars.forEach((star) => pose(star, 0));
    renderer.render(scene, camera);
  } else frame = requestAnimationFrame(tick);

  return {
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      stars.forEach((star) => star.burst?.dispose());
      [geometry, edges, gold, dim, outline, environment].forEach((resource) => resource.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
