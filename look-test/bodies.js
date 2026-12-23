import * as THREE from "three";
import { Sculpt } from "./sculpt.js";
import { rng } from "./coats.js";

const sides = [-1, 1];
const ink = "#211419";
const mix = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex();
const joint = (parent, x = 0, y = 0, z = 0) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
};
const smooth = THREE.MathUtils.smoothstep;

function eye(parent, x, y, z, s, rad, detail, iris = "#704123") {
  const socket = joint(parent, x, y, z);
  socket.rotation.y = s * 1.1;
  const e = new Sculpt(socket, detail);
  e.oval(0, 0, 0, rad * 1.1, rad, rad * 0.7, ink);
  e.oval(0, 0, s * rad * 0.32, rad * 0.9, rad * 0.84, rad * 0.5, iris);
  e.oval(rad * 0.08, rad * 0.06, s * rad * 0.52, rad * 0.62, rad * 0.7, rad * 0.4, "#17141a");
  e.oval(rad * 0.3, rad * 0.4, s * rad * 0.85, rad * 0.24, rad * 0.24, rad * 0.13, "#fffdf3");
  e.finish();
  return socket;
}

function scaled(P, R) {
  return (u, v, x, y, z) => {
    const c = P.col;
    const under = Math.max(0, -Math.sin(v));
    const speck = P.speckle && Math.sin(x * 91 + Math.abs(z) * 57) * Math.sin(y * 77 + x * 13) > 0.72;
    const band = P.bands && Math.sin(x * 9 + 1.3) > 0.55 && under < 0.3;
    const base = band || speck ? c.dark : c.base;
    return mix(base, c.belly, smooth(under, 0.25, 0.7));
  };
}

function sprawlLeg(body, P, side, front, detail, baby) {
  const L = P.legs;
  const x = front ? L.fx : L.hx;
  const hip = joint(body, x, L.y, side * L.z);
  const arm = joint(hip);
  const tilt = L.splay;
  arm.rotation.x = -side * tilt;
  const th = L.th;
  const upper = new Sculpt(arm, detail);
  upper.sweep(
    [
      [0, th * 0.6, th * 1.1, th * 1.15],
      [0, 0, th * 1.15, th * 1.1],
      [0, -L.l1 * 0.6, th * 0.95, th * 0.9],
      [0, -L.l1, th * 0.85, th * 0.82],
    ],
    P.col.base,
    10,
    "down",
  );
  upper.finish();
  const knee = joint(arm, 0, -L.l1, 0);
  knee.rotation.x = side * tilt;
  const drop = L.y - L.l1 * Math.cos(tilt);
  const lower = new Sculpt(knee, detail);
  lower.sweep(
    [
      [0, th * 0.3, th * 0.85, th * 0.82],
      [0, -drop * 0.5, th * 0.78, th * 0.74],
      [front ? 0.01 : -0.01, -drop + th * 0.4, th * 0.82, th * 0.8],
      [0, -drop + 0.004, 0.001, 0.001],
    ],
    P.col.base,
    10,
    "down",
  );
  const foot = L.column ? th * 1.25 : th * 1.05;
  lower.oval(th * 0.35, -drop + th * 0.28, 0, foot, th * 0.32, foot * 0.92, L.column ? P.col.base : P.col.dark);
  for (let j = -1; j <= 1; j++) {
    const a = j * 0.5;
    const toeX = th * 0.35 + Math.cos(a) * foot * (L.column ? 0.9 : 1.25);
    const toeZ = Math.sin(a) * foot * (L.column ? 0.9 : 1.25) + side * th * 0.15;
    lower.oval(toeX, -drop + th * 0.16, toeZ, th * (L.column ? 0.22 : 0.42), th * 0.16, th * 0.2, L.column ? P.col.nail : P.col.dark, 0, -a);
    if (!L.column) lower.oval(toeX + th * 0.36, -drop + th * 0.1, toeZ, th * 0.14, th * 0.07, th * 0.08, P.col.nail);
  }
  lower.finish();
  return { hip, arm, knee, side, front, tilt, phase: (side < 0 ? Math.PI : 0) + (front ? 0 : Math.PI) };
}

export function buildReptile(sp, P, seed, baby, detail) {
  const R = rng(seed);
  const c = P.col;
  const root = new THREE.Group();
  const body = joint(root);
  const skin = scaled(P, R);
  const shell = P.shell;
  const torso = new Sculpt(body, detail);
  const profile = P.torso.map(([x, t, b, w]) => [x, (t + b) / 2, (t - b) / 2, w]);
  const first = profile[0],
    last = profile.at(-1);
  torso.sweep(
    [[first[0] - 0.02, first[1], 0.001, 0.001], ...profile, [last[0] + 0.02, last[1], 0.001, 0.001]],
    skin,
    16,
    "x",
  );
  if (P.scutes)
    for (let x = first[0] + 0.05; x < last[0] - 0.02; x += 0.085)
      for (const s of [-1, 0, 1]) {
        const k = (x - first[0]) / (last[0] - first[0]);
        const i = Math.min(profile.length - 2, Math.floor(k * (profile.length - 1)));
        const top = profile[i][1] + profile[i][2];
        torso.oval(x, top - 0.012, s * 0.07, 0.03, 0.026, 0.026, c.dark);
      }
  torso.finish();
  if (shell) {
    const sh = new Sculpt(body, detail);
    const [cx, cy, rx, ry, rz] = shell.dome;
    const rows = [0.34, 0.86, 1.32];
    sh.surface(
      detail ? 60 : 40,
      detail ? 72 : 48,
      (u, v) => {
        const lat = (u - 0.5) * 3.14,
          w = Math.cos(lat),
          bulge = 1 + 0.03 * Math.cos(lat * 9) * Math.cos(v * 9);
        return [cx + rx * Math.sin(lat), cy + ry * w * Math.sin(v) * bulge, rz * w * Math.cos(v) * bulge];
      },
      (u, v) => {
        const lat = (u - 0.5) * 3.14;
        const off = Math.abs(v - Math.PI / 2 + (v > 1.5 * Math.PI ? -2 * Math.PI : 0));
        if (Math.sin(v) < -0.05) return c.seam;
        const row = rows.findIndex((r) => off < r);
        if (row < 0) return c.shell;
        const lo = row ? rows[row - 1] : -rows[0];
        const width = row === 1 ? 0.44 : 0.38,
          shift = row === 1 ? width / 2 : 0;
        const cell = (lat + shift) / width,
          across = Math.abs(cell - Math.round(cell)) * 2,
          down = Math.min(off - lo, rows[row] - off) / ((rows[row] - lo) / 2);
        const edge = Math.min(1 - across, down);
        if (edge < 0.14) return c.seam;
        const rings = Math.sin(edge * 22) > 0.6 ? 0.18 : 0;
        return mix(c.shell, c.plate, Math.min(1, edge * 1.4) - rings);
      },
    );
    sh.oval(cx, cy - ry * 0.04, 0, rx * 1.05, ry * 0.12, rz * 1.05, c.seam, 0, 0, 20);
    sh.finish();
  }
  const legs = [];
  for (const s of sides) for (const front of [true, false]) legs.push(sprawlLeg(body, P, s, front, detail, baby));
  const T = P.tail;
  const tail = [];
  let link = joint(body, first[0] + 0.02, T.y, 0);
  const n = T.segments || 6;
  for (let i = 0; i < n; i++) {
    const seg = T.len / n,
      r0 = T.r * (1 - i / n) ** 0.9,
      r1 = T.r * (1 - (i + 1) / n) ** 0.9 + 0.004;
    const m = new Sculpt(link, detail);
    m.sweep(
      [
        [0.02, 0, r0 * T.flat, r0],
        [-seg * 0.5, -T.drop / n / 2, (r0 + r1) * 0.5 * T.flat, (r0 + r1) * 0.5],
        [-seg - 0.02, -T.drop / n, r1 * T.flat, r1],
      ],
      skin,
      10,
      "x",
    );
    if (P.scutes && i < n - 1)
      for (let k = 0; k < 2; k++)
        for (const z of i < n / 2 ? [-1, 1] : [0])
          m.oval(-seg * (0.3 + k * 0.45), r0 * T.flat * 0.9, z * r0 * 0.4, 0.026, 0.03, 0.014, c.dark);
    m.finish();
    tail.push(link);
    link = joint(link, -seg, -T.drop / n, 0);
  }
  const N = P.neck;
  const nb = joint(body, N.at[0], N.at[1], 0);
  if (N.len) {
    const m = new Sculpt(nb, detail);
    m.sweep(
      [
        [-0.06, -0.01, N.r * 1.1, N.r * 1.15],
        [N.len * 0.5, N.rise * 0.5, N.r, N.r],
        [N.len, N.rise, N.r * 0.92, N.r * 0.92],
      ],
      skin,
      12,
      "curve",
    );
    m.finish();
  }
  const hg = joint(nb, N.len || 0, N.rise || 0, 0);
  hg.scale.setScalar(baby ? 1.3 : 1);
  const H = P.head;
  const head = new Sculpt(hg, detail);
  const h0 = H[0],
    hl = H.at(-1);
  head.sweep(
    [[h0[0] - 0.03, h0[1], 0.001, 0.001], ...H, [hl[0] + 0.012, hl[1], 0.001, 0.001]],
    (u, v, x, y, z) => mix(c.base, c.belly, smooth(-Math.sin(v), 0.3, 0.8)),
    14,
    "x",
  );
  for (const s of sides) head.oval(hl[0] - 0.01, hl[1] + hl[2] * 0.5, s * hl[3] * 0.45, 0.008, 0.006, 0.008, ink);
  if (P.teeth)
    for (const s of sides)
      for (let i = 0; i < 7; i++) {
        const k = 0.25 + i * 0.1;
        const j = Math.min(H.length - 2, Math.floor(k * (H.length - 1)));
        const a = H[j],
          b = H[j + 1];
        const f = k * (H.length - 1) - j;
        const x = THREE.MathUtils.lerp(a[0], b[0], f),
          y = THREE.MathUtils.lerp(a[1], b[1], f),
          w = THREE.MathUtils.lerp(a[3], b[3], f);
        head.oval(x, y - 0.012, s * w * 0.93, 0.01, 0.018, 0.008, "#f4ecd4");
      }
  head.oval(h0[0] + 0.02, h0[1] - h0[2] * 0.55, 0, (hl[0] - h0[0]) * 0.55, 0.008, h0[3] * 0.7, mix(c.dark, ink, 0.4));
  head.finish();
  const eyes = [];
  const [ex, ey, ez, er] = P.eye;
  for (const s of sides) {
    if (P.eyebump) {
      const bump = new Sculpt(hg, detail);
      bump.oval(ex, ey - er * 0.3, s * ez, er * 1.7, er * 1.3, er * 1.5, c.base);
      bump.finish();
    }
    eyes.push(eye(hg, ex, ey, s * ez, s, er, detail, c.iris));
  }
  let tongue = null;
  if (P.tongue) {
    tongue = joint(hg, hl[0] - 0.02, hl[1] - 0.01, 0);
    const tg = new Sculpt(tongue, detail);
    tg.sweep(
      [
        [0, 0, 0.006, 0.008],
        [0.07, -0.005, 0.005, 0.007],
      ],
      c.tongue,
      6,
      "x",
    );
    for (const s of sides) tg.oval(0.09, -0.006, s * 0.01, 0.022, 0.004, 0.004, c.tongue, 0, -s * 0.4);
    tg.finish();
    tongue.scale.setScalar(0.001);
  }
  root.scale.setScalar(baby ? 0.5 : 0.96 + R() * 0.08);
  root.userData = {
    kind: "reptile",
    sp,
    body,
    legs,
    nb,
    flex: null,
    hg,
    tail: tail[0],
    tailChain: tail,
    tongue,
    trunk: [],
    ears: [],
    eyes,
    t: R() * 6,
    phase: 0,
    amp: 0,
    eat: 0,
    graze: P.graze,
    speed: (0.61 + R() * 0.13) * P.walk,
    timer: R() * 3,
    state: "idle",
  };
  return root;
}

function birdLeg(body, P, side, detail) {
  const L = P.legs;
  const hip = joint(body, L.x, L.y, side * L.z);
  const th = L.th;
  const c = P.col;
  const thigh = new Sculpt(hip, detail);
  if (L.thigh) thigh.oval(-0.01, -L.thigh * 0.35, 0, L.thigh * 0.55, L.thigh, L.thigh * 0.5, c.thigh || c.leg);
  thigh.sweep(
    [
      [0, 0, th * 1.6, th * 1.6],
      [0.02, -L.l1 * 0.5, th * 1.2, th * 1.2],
      [0.03, -L.l1, th * 1.15, th * 1.15],
    ],
    c.leg,
    8,
    "curve",
  );
  thigh.finish();
  const ankle = joint(hip, 0.03, -L.l1, 0);
  const shank = new Sculpt(ankle, detail);
  shank.oval(0, 0, 0, th * 1.35, th * 1.35, th * 1.3, c.leg);
  shank.sweep(
    [
      [0, 0, th, th],
      [-0.02, -L.l2 * 0.5, th * 0.9, th * 0.9],
      [-0.03, -L.l2, th * 0.95, th * 0.95],
    ],
    c.leg,
    8,
    "curve",
  );
  shank.finish();
  const foot = joint(ankle, -0.03, -L.l2, 0);
  const toes = new Sculpt(foot, detail);
  const F = P.feet;
  if (F.web) toes.oval(F.len * 0.45, 0.008, 0, F.len * 0.55, 0.008, F.len * 0.42, F.color);
  for (const a of F.toes) {
    const len = F.len * (a === 0 ? 1 : 0.8);
    toes.sweep(
      [
        [0, 0.012, th * 0.9, th * 0.9],
        [Math.cos(a) * len * 0.6, 0.01, th * 0.75, th * 0.8, Math.sin(a) * len * 0.6],
        [Math.cos(a) * len, 0.006, th * 0.5, th * 0.55, Math.sin(a) * len],
      ],
      F.color,
      6,
      "curve",
    );
    toes.oval(Math.cos(a) * len, 0.006, Math.sin(a) * len, th * 0.5, th * 0.35, th * 0.4, F.claw || ink);
  }
  toes.finish();
  return { hip, ankle, foot, side, phase: side < 0 ? Math.PI : 0 };
}

export function buildBird(sp, P, seed, baby, detail) {
  const R = rng(seed);
  const c = P.col;
  const root = new THREE.Group();
  const body = joint(root);
  const B = P.body;
  const torso = new Sculpt(body, detail);
  torso.oval(
    B.at[0],
    B.at[1],
    0,
    B.r[0],
    B.r[1],
    B.r[2],
    (u, v, x, y, z) => {
      if (P.penguin) {
        const fx = (x - B.at[0]) / B.r[0],
          fz = Math.abs(z) / B.r[2],
          fy = (y - B.at[1]) / B.r[1];
        const band = Math.abs(fy - 0.45 + fz * 0.25) < 0.07 && fx > -0.2;
        const front = fx > 0.15 + fz * fz * 0.9 && fy < 0.72;
        return band ? c.dark : front ? c.belly : c.dark;
      }
      const under = smooth(B.at[1] - y, 0, B.r[1] * 0.9);
      return mix(c.base, c.belly || c.base, under * 0.6);
    },
    B.pitch || 0,
    0,
    18,
  );
  if (P.plumes)
    for (let i = 0; i < 9; i++) {
      const a = (i - 4) * 0.2;
      torso.oval(B.at[0] - B.r[0] * 0.85, B.at[1] + 0.04 + Math.cos(a) * 0.06, Math.sin(a) * B.r[2] * 0.7, 0.16, 0.07, 0.05, c.wing, 0.5 + Math.abs(a) * 0.3, a);
    }
  else
    torso.oval(B.at[0] - B.r[0] * 0.92, B.at[1] + (P.penguin ? -B.r[1] * 0.8 : 0.02), 0, P.penguin ? 0.06 : 0.1, 0.03, P.penguin ? 0.06 : 0.07, P.penguin ? c.dark : c.tail || c.base, P.penguin ? -1.2 : 0.25);
  torso.finish();
  const wings = [];
  for (const s of sides) {
    const W = P.wing;
    const w = joint(body, W.at[0], W.at[1], s * W.at[2]);
    const m = new Sculpt(w, detail);
    if (P.penguin) {
      m.oval(0, -W.len * 0.5, 0, W.len * 0.2, W.len * 0.5, 0.012, c.dark, 0.12);
    } else {
      m.oval(-W.len * 0.45, 0, 0, W.len * 0.55, W.h, 0.04, c.wing, -0.08, 0, 12);
      if (c.tip) m.oval(-W.len * 0.88, -W.h * 0.25, s * 0.006, W.len * 0.3, W.h * 0.55, 0.035, c.tip, -0.15);
    }
    m.finish();
    wings.push(w);
  }
  const legs = sides.map((s) => birdLeg(body, P, s, detail));
  const N = P.neck;
  const nb = joint(body, N.pts[0][0], N.pts[0][1], 0);
  const neck = new Sculpt(nb, detail);
  const pts = N.pts.map(([x, y, r]) => [x - N.pts[0][0], y - N.pts[0][1], r, r]);
  if (pts.length > 1) {
    const [lx, ly] = pts.at(-1);
    neck.sweep([...pts, [lx + 0.01, ly + 0.01, 0.001, 0.001]], (u) => (N.color ? N.color : u < 0.15 ? c.base : c.neck || c.base), 12, "curve");
  }
  neck.finish();
  const [hx, hy] = pts.at(-1);
  const hg = joint(nb, hx, hy, 0);
  hg.scale.setScalar(baby ? 1.4 : 1);
  const H = P.head;
  const head = new Sculpt(hg, detail);
  head.oval(0, 0, 0, H.r * 1.15, H.r, H.r * 0.9, (u, v, x, y, z) => {
    return c.head || c.neck || c.base;
  }, 0, 0, 14);
  if (P.penguin)
    for (const s of sides) {
      const arc = [];
      for (let i = 0; i <= 8; i++) {
        const a = 1.1 - i * 0.33;
        const x = Math.cos(a) * H.r * 0.55 - 0.03,
          y = Math.sin(a) * H.r * 0.55;
        const z = Math.sqrt(Math.max(0, H.r * H.r * 0.81 * (1 - (x * x) / (H.r * H.r * 1.32) - (y * y) / (H.r * H.r))));
        arc.push([x, y, 0.014, 0.008, s * (z + 0.003)]);
      }
      head.sweep(arc, c.belly, 6, "curve");
    }
  const K = P.beak;
  head.sweep(
    K.path.map(([x, y, h, w]) => [x, y, h, w]),
    (u) => (u > (K.tipAt ?? 2) ? K.tip : K.color),
    10,
    "curve",
  );
  head.finish();
  const eyes = sides.map((s) => eye(hg, H.eye[0], H.eye[1], s * H.eye[2], s, H.eye[3], detail, c.iris));
  root.scale.setScalar(baby ? 0.5 : 0.96 + R() * 0.08);
  root.userData = {
    kind: "bird",
    sp,
    body,
    legs,
    wings,
    nb,
    flex: null,
    hg,
    tail: joint(body),
    trunk: [],
    ears: [],
    eyes,
    t: R() * 6,
    phase: 0,
    amp: 0,
    eat: 0,
    graze: P.graze,
    speed: (0.61 + R() * 0.13) * P.walk,
    timer: R() * 3,
    state: "idle",
  };
  return root;
}

const blinkAt = (t) => 1 - 0.967 * Math.max(0, 1 - Math.abs((t % 4.7) - 2.1) / 0.105);

export function animateReptile(a, P, t, dt) {
  a.phase += dt * (a.amp > 1 ? 7 : 4.6) * (P.gait || 1);
  const sway = Math.sin(a.phase) * 0.09 * a.amp;
  a.body.rotation.y = sway;
  a.body.position.y = (P.shell ? 0.008 : 0.004) * Math.abs(Math.sin(a.phase)) * a.amp;
  for (const l of a.legs) {
    const q = a.phase + l.phase;
    const lift = Math.max(0, Math.cos(q));
    l.hip.rotation.y = Math.sin(q) * 0.42 * a.amp * l.side;
    l.arm.rotation.x = -l.side * (l.tilt + lift * a.amp * 0.32);
  }
  const idle = 0.25 + 0.75 * a.amp;
  a.tailChain.forEach((s, i) => {
    s.rotation.y = Math.sin(a.phase - i * 0.7) * 0.11 * a.amp + Math.sin(t * 0.7 - i * 0.5) * 0.05 * (1 - a.amp) * idle;
  });
  a.nb.rotation.y = -sway * 0.8;
  a.nb.rotation.z = 0.02 * Math.sin(t * 1.3) - a.eat * (P.dip || 0.25);
  if (a.tongue) {
    const flick = Math.max(0, Math.sin(t * 2.3) ** 30) * (1 - a.eat);
    a.tongue.scale.setScalar(0.001 + flick);
  }
  a.eyes.forEach((o) => (o.scale.y = blinkAt(t)));
}

export function animateBird(a, P, t, dt) {
  a.phase += dt * (a.amp > 1 ? 9 : 6.2) * (P.gait || 1);
  const stride = P.stride || 0.45;
  const bob = 0.02 * a.amp * Math.abs(Math.sin(a.phase));
  a.body.position.y = bob * (P.penguin ? 0.5 : 1);
  a.body.rotation.x = P.penguin ? Math.sin(a.phase) * 0.13 * a.amp : 0;
  a.body.rotation.z = P.penguin ? 0 : 0.03 * Math.sin(a.phase * 2) * a.amp;
  const rest = 1 - Math.min(1, a.amp * 3);
  const oneLeg = P.oneLeg ? rest * smooth(Math.sin(t * 0.21 + a.timer), 0.2, 0.5) : 0;
  for (const l of a.legs) {
    const q = a.phase + l.phase;
    const swing = Math.max(0, Math.cos(q));
    const tuck = l.side > 0 ? oneLeg : 0;
    l.hip.rotation.z = Math.sin(q) * stride * a.amp + tuck * 0.5;
    l.ankle.rotation.z = -swing * a.amp * stride * 2 - tuck * 2.6;
    l.foot.rotation.z = -l.hip.rotation.z - l.ankle.rotation.z;
    if (P.penguin) l.hip.rotation.x = l.side * Math.sin(q) * 0.06 * a.amp;
  }
  a.wings.forEach((w, i) => {
    const flap = P.penguin ? 0.25 + 0.2 * a.amp : 0.06 * Math.max(0, Math.sin(t * 0.9 + i)) ** 12;
    w.rotation.x = (i ? -1 : 1) * flap;
  });
  const nod = P.penguin ? 0 : Math.sin(a.phase * 2) * 0.06 * a.amp;
  a.nb.rotation.z = 0.025 * Math.sin(t * 1.7) + nod - a.eat * (P.dip || 0.9);
  a.hg.rotation.z = -nod * 0.8 + a.eat * (P.dip || 0.9) * 0.4;
  a.hg.rotation.y = Math.sin(t * 0.6) * 0.25 * rest;
  a.eyes.forEach((o) => (o.scale.y = blinkAt(t)));
}
