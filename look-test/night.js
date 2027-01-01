import * as THREE from "three";
import { LAMP_REACH, lampsOf } from "./night-rules.js";

function glowTexture() {
  const size = 128;
  const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
  const brush = canvas.getContext("2d");
  const fade = brush.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  fade.addColorStop(0, "rgba(255,255,255,1)");
  fade.addColorStop(0.35, "rgba(255,255,255,.62)");
  fade.addColorStop(0.75, "rgba(255,255,255,.2)");
  fade.addColorStop(1, "rgba(255,255,255,0)");
  brush.fillStyle = fade;
  brush.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

const FLIES = 46;
const TORCHES = 4;
const TORCH_POWER = 28;

export function createNight({ scene, tile, toWorld }) {
  const map = glowTexture();
  const additive = { map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false };
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ ...additive, color: "#d67a22", opacity: 0.5 }), 64);
  const halos = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ ...additive, color: "#ffc766", size: 46, sizeAttenuation: false, opacity: 0.75 }));
  const flies = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ ...additive, color: "#dcff7a", size: 11, sizeAttenuation: false, opacity: 0.95 }));
  const homes = Array.from({ length: FLIES }, (_, i) => [((i * 0.618) % 1) * 2 - 1, ((i * 0.381 + 0.13) % 1) * 2 - 1, i * 1.7]);
  flies.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(FLIES * 3), 3));
  flies.geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(FLIES * 3), 3));
  flies.material.vertexColors = true;
  for (const part of [pools, halos, flies]) {
    part.frustumCulled = false;
    part.visible = false;
    part.renderOrder = 3;
    scene.add(part);
  }
  pools.count = 0;
  const place = new THREE.Matrix4();
  let key = "";
  let spots = [];
  const torches = [];
  const lightUp = (on) => {
    if (on && !torches.length)
      for (let i = 0; i < TORCHES; i++) {
        const light = new THREE.PointLight("#ffb765", 0, 15, 1.6);
        scene.add(light);
        torches.push({ light, spot: null });
      }
    if (!on) for (const { light } of torches.splice(0)) scene.remove(light);
  };
  return {
    light(on, deco, drawn = false) {
      const lamps = on ? lampsOf(deco).slice(0, 64) : [];
      const now = (drawn ? "drawn|" : "") + lamps.map((l) => l.c + "," + l.r).join("|");
      halos.visible = lamps.length > 0;
      pools.visible = halos.visible && !drawn;
      if (now === key) return;
      key = now;
      lightUp(lamps.length > 0 && !drawn);
      spots = lamps.map((l) => toWorld(l.c, l.r));
      const wide = LAMP_REACH * tile * 2.1;
      const heads = [];
      lamps.forEach((_, i) => {
        const [x, z] = spots[i];
        pools.setMatrixAt(i, place.makeScale(wide, 1, wide).setPosition(x, 0.16, z));
        heads.push(x, 3.7, z);
      });
      pools.count = lamps.length;
      pools.instanceMatrix.needsUpdate = true;
      halos.geometry.setAttribute("position", new THREE.Float32BufferAttribute(heads, 3));
    },
    frame(dt, [x, z], scale) {
      halos.material.size = 40 * scale;
      flies.material.size = 9 * scale;
      if (!torches.length) return;
      const near = spots.slice().sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z)).slice(0, TORCHES);
      const free = near.filter((spot) => !torches.some((torch) => torch.spot === spot));
      for (const torch of torches) {
        const wanted = near.includes(torch.spot);
        const goal = wanted ? TORCH_POWER : 0;
        torch.light.intensity += (goal - torch.light.intensity) * Math.min(1, dt * 6);
        if (wanted || torch.light.intensity > 0.4 || !free.length) continue;
        torch.spot = free.shift();
        torch.light.position.set(torch.spot[0], 4.4, torch.spot[1]);
      }
    },
    swarm(on, clock, [wide, deep]) {
      flies.visible = on;
      if (!on) return;
      const { position, color } = flies.geometry.attributes;
      homes.forEach(([hx, hz, seed], i) => {
        const x = hx * wide + Math.sin(clock * 0.31 + seed) * 2.2 + Math.sin(clock * 0.83 + seed * 2) * 0.6;
        const z = hz * deep + Math.cos(clock * 0.27 + seed * 1.3) * 2.2;
        position.setXYZ(i, x, 1.1 + Math.sin(clock * 0.6 + seed) * 0.6, z);
        const glow = Math.max(0, Math.sin(clock * 1.5 + seed * 3)) ** 2;
        color.setXYZ(i, glow, glow, glow);
      });
      position.needsUpdate = color.needsUpdate = true;
    },
  };
}
