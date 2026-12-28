import { Quaternion, Vector3 } from "three";
const probe = new Vector3();
const UPRIGHT = new Quaternion();
const TAU = Math.PI * 2;
const mix = (a, b, k) => a + (b - a) * k;
const ease = (x) => x * x * (3 - 2 * x);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (a, b, x) => ease(clamp((x - a) / (b - a)));
const wave = (x) => x - Math.floor(x);

const WALK = { "B+": 0, "F+": 0.25, "B-": 0.5, "F-": 0.75 };
const AMBLE = { "B+": 0, "F+": 0.12, "B-": 0.5, "F-": 0.62 };
const TROT = { "B+": 0, "F-": 0.04, "B-": 0.5, "F+": 0.54 };
const GALLOP = { "B+": 0, "B-": 0.1, "F+": 0.42, "F-": 0.54 };
const BOUND = { "B+": 0, "B-": 0.03, "F+": 0.5, "F-": 0.55 };

const STYLE = {
  mono: { run: BOUND, hop: 0.34, pitch: 0.2, skip: 0.45, sits: 0.95, sway: 0.03 },
  lemur: { run: BOUND, hop: 0.5, pitch: 0.26, skip: 0.7, sits: 1.05, stride: 1.05 },
  gorila: { run: BOUND, hop: 0.14, pitch: 0.16, snack: true, sits: 0.9, sway: 0.05, roll: 0.05 },
  panda: { run: TROT, hop: 0.06, sits: 1.0, snack: true, roll: 0.06, sway: 0.05 },
  oso: { run: GALLOP, hop: 0.12, roll: 0.05, sits: 0.95 },
  osopolar: { run: GALLOP, hop: 0.1, roll: 0.05, sway: 0.05 },
  mapache: { run: BOUND, hop: 0.24, pitch: 0.14, sits: 0.95, snack: true },
  pandarojo: { run: BOUND, hop: 0.26, pitch: 0.14, sits: 0.95, snack: true, sway: 0.03 },
  koala: { run: BOUND, hop: 0.16, pitch: 0.12, sits: 1.05, snack: true, roll: 0.04 },
  gacela: { run: BOUND, hop: 0.5, pitch: 0.1 },
  ciervo: { run: BOUND, hop: 0.38, pitch: 0.12 },
  real: { run: GALLOP, hop: 0.22 },
  ciervopantano: { run: BOUND, hop: 0.3, pitch: 0.1 },
  reno: { run: TROT, hop: 0.1 },
  cabra: { run: BOUND, hop: 0.34, pitch: 0.14, skip: 0.25 },
  oveja: { run: BOUND, hop: 0.24, pitch: 0.12 },
  pony: { run: GALLOP, hop: 0.18 },
  guepardo: { run: GALLOP, hop: 0.2, pitch: 0.16, stride: 1.25 },
  zorro: { run: GALLOP, hop: 0.24, pitch: 0.12, skip: 0.2 },
  camello: { walk: AMBLE, run: AMBLE, hop: 0.04, roll: 0.04, nod: 0.06 },
  jirafa: { walk: AMBLE, run: GALLOP, hop: 0.05, nod: 0.05, browse: 0.55 },
  llama: { walk: AMBLE, run: GALLOP, hop: 0.12, nod: 0.05 },
  alpaca: { walk: AMBLE, run: GALLOP, hop: 0.14, nod: 0.05 },
  elefante: { walk: AMBLE, run: AMBLE, hop: 0, roll: 0.035, stride: 0.62 },
  hipopotamo: { run: TROT, hop: 0.05, roll: 0.03 },
  rinoceronte: { run: TROT, hop: 0.08 },
  tortuga: { run: WALK, hop: 0, stride: 0.6, roll: 0.03 },
  cerdo: { run: TROT, hop: 0.1, roll: 0.03 },
  carpincho: { run: BOUND, hop: 0.16, pitch: 0.1, sits: 0.6 },
  ibice: { run: BOUND, hop: 0.36, pitch: 0.14, skip: 0.2 },
  irbis: { run: GALLOP, hop: 0.26, pitch: 0.14 },
  okapi: { walk: AMBLE, run: GALLOP, hop: 0.12, nod: 0.05, browse: 0.4 },
  pangolin: { run: TROT, hop: 0.05, roll: 0.06, nod: 0.05 },
  lince: { run: BOUND, hop: 0.3, pitch: 0.14, sits: 0.95 },
  puma: { run: GALLOP, hop: 0.22, pitch: 0.13 },
  conejo: { walk: BOUND, run: BOUND, hop: 0.62, pitch: 0.16, skip: 1.3, sits: 0.42 },
  suricata: { run: BOUND, hop: 0.3, pitch: 0.14, sits: 1.22 },
  hormiguero: { run: TROT, hop: 0.07, roll: 0.04, nod: 0.05 },
  puercoespin: { run: TROT, hop: 0.06, roll: 0.05, sits: 0.5 },
};
const PLAIN = { walk: WALK, run: GALLOP, hop: 0.16, pitch: 0.09, stride: 0.76, sway: 0.02, roll: 0.02, nod: 0.03 };

export function rig(root, beast, bone, sp, R) {
  const legs = [];
  for (const l of beast.legs)
    for (const side of [1, -1]) {
      const s = side > 0 ? "+" : "-";
      const hip = bone["hip" + l.n + s];
      legs.push({ ...l, side, id: l.n + s, hip, knee: bone["knee" + l.n + s], shin: bone["shin" + l.n + s], foot: bone["foot" + l.n + s], hx: hip.position.x, l1: Math.hypot(l.kneeX, l.kneeY), l2: Math.hypot(l.dx, l.len), a1: Math.atan2(l.kneeY, l.kneeX), a2: Math.atan2(-l.len, l.dx), bend: l.kneeX * -(l.top) - l.kneeY * (l.kneeX + l.dx) > 0 ? 1 : -1 });
    }
  const list = (name) => ["+", "-"].map((s) => bone[name + s]).filter(Boolean);
  const chain = (name) => Array.from({ length: 12 }, (_, i) => bone[name + i]).filter(Boolean);
  const S = beast.sections || [[0, 1, 0.3, 0.2]];
  const kind = legs.some((l) => l.seal) ? "seal" : legs.some((l) => l.hop) ? "hop" : legs.some((l) => l.waddle) ? "waddle" : legs.some((l) => l.fin) ? "fin" : legs.some((l) => l.bird) ? "bird" : legs.some((l) => l.splay) ? "splay" : "four";
  const a = {
    sp, kind, bone, body: bone.body, legs, nb: bone.neck || bone.head, nape: bone.nape, hg: bone.head, jaw: bone.jaw, tongue: bone.tongue,
    tail: bone.tail0, tails: chain("tail"), trunk: chain("trunk"), ears: list("ear"), eyes: list("eye"), wings: list("wing"), arms: kind === "hop" ? ["+", "-"].map((s) => bone["hipF" + s]) : [],
    style: { ...PLAIN, ...(STYLE[sp] || {}) }, top: Math.max(...beast.legs.map((l) => l.top), 0.1),
    belly: Math.min(...S.map((s) => s[2])), rump: S[0], pitch: beast.pitch || 0,
    t: R() * 20, phase: R(), amp: 0, run: 0, eat: 0, low: 0, swim: 0, timer: R() * 6, mood: R(), look: 0, lookTo: 0, nextLook: R() * 3,
  };
  a.root = root;
  if (beast.fan) a.fan = beast.fan.map((f, i) => ({ bone: bone["fan" + i], shut: new Quaternion().setFromUnitVectors(new Vector3(...f.d), new Vector3(-1, -0.2, f.side * 0.13).normalize()) }));
  a.fan?.forEach((f) => f.bone.quaternion.copy(f.shut));
  if (kind === "hop") {
    root.updateMatrixWorld(true);
    for (const l of legs) l.floor = [l.shin, l.foot, bone["toe" + l.id.slice(1)]].filter(Boolean).map((j) => [j, root.worldToLocal(j.getWorldPosition(new Vector3())).y]);
  }
  if (bone.neck && kind !== "waddle" && kind !== "seal") a.graze = reach(a, beast);
  return a;
}
function reach(a, b) {
  const N = b.bones[b.byName.get("neck")].at,
    P = b.bones[b.byName.get("nape")]?.at || N,
    H = [b.hx, b.hy],
    m = b.H([0.24, -0.05]);
  const down = a.kind === "bird" ? -1.9 : -1.15;
  const spin = ([x, y], [cx, cy], t) => [cx + (x - cx) * Math.cos(t) - (y - cy) * Math.sin(t), cy + (x - cx) * Math.sin(t) + (y - cy) * Math.cos(t)];
  const low = (k) => {
    const n = -k * 0.62,
      q = -k * 0.38,
      h = down - b.pitch - n - q;
    let p = spin(m, H, clamp(h, -1.2, 1.1));
    p = spin(p, P, q);
    return spin(p, N, n)[1];
  };
  let lo = 0,
    hi = a.kind === "bird" ? 2.5 : 1.75;
  if (low(hi) > 0.03) lo = hi;
  else for (let i = 0; i < 18; i++) low((lo + hi) / 2) > 0.03 ? (lo = (lo + hi) / 2) : (hi = (lo + hi) / 2);
  return { bend: lo, head: clamp(down - b.pitch + lo, -1.2, 1.1), short: Math.max(0, low(lo) - 0.03) };
}
function plant(l, x, y, X, Y, tilt) {
  const c = Math.cos(tilt),
    s = Math.sin(tilt);
  const wx = x,
    wy = y - Y;
  const bx = (wx - X) * c + wy * s - l.hx,
    by = -(wx - X) * s + wy * c - l.top;
  const far = l.l1 + l.l2 - 0.0005,
    near = Math.abs(l.l1 - l.l2) + 0.02,
    d = clamp(Math.hypot(bx, by), near, far);
  const aim = Math.atan2(by, bx),
    open = Math.acos(clamp((l.l1 * l.l1 + d * d - l.l2 * l.l2) / (2 * l.l1 * d), -1, 1));
  const upper = aim + (l.bend > 0 ? -open : open),
    kx = Math.cos(upper) * l.l1,
    ky = Math.sin(upper) * l.l1;
  const lower = Math.atan2(Math.sin(aim) * d - ky, Math.cos(aim) * d - kx);
  l.hip.rotation.z = upper - l.a1;
  l.knee.rotation.z = lower - upper - (l.a2 - l.a1);
  l.foot.rotation.z = -tilt - l.hip.rotation.z - l.knee.rotation.z;
}
function life(a, dt, still) {
  const t = a.t;
  const k = t % 4.7,
    blink = Math.min(1, Math.abs(k - 2.1) / 0.09) * (a.mood > 0.5 ? Math.min(1, Math.abs(k - 2.42) / 0.08) : 1);
  const lids = mix(1, 0.12, a.low * (Math.sin(t * 0.13 + a.timer) > 0.1 ? 1 : 0));
  for (const e of a.eyes) e.scale.y = Math.max(0.07, blink * lids);
  a.ears.forEach((e, i) => {
    const flick = Math.max(0, Math.sin(t * 1.9 + i * 2.1 + a.timer)) ** 26;
    if (a.trunk.length) e.rotation.y = (i ? -1 : 1) * (0.1 + 0.22 * Math.sin(t * 1.1 + a.timer) + 0.1 * a.amp);
    else {
      e.rotation.z = 0.05 * Math.sin(t * 1.3 + i) + 0.35 * flick + 0.3 * a.run;
      e.rotation.x = (i ? -1 : 1) * 0.25 * flick;
    }
  });
  a.nextLook -= dt;
  if (a.nextLook < 0) {
    a.nextLook = 1.6 + ((t * 7.3) % 1) * 4;
    a.lookTo = Math.sin(t * 91.7) * 0.75;
  }
  a.look += (a.lookTo * still - a.look) * (1 - Math.exp(-dt * 3.2));
  a.body.scale.y = 1 + 0.007 * Math.sin(t * (1.7 + a.run * 3));
  a.tails.forEach((s, i) => {
    const n = a.tails.length,
      f = (i + 1) / n;
    s.rotation.y = Math.sin(t * 1.5 - i * 0.65 + a.timer) * 0.15 * f * (1 + a.amp * 0.5);
    s.rotation.z = Math.sin(t * 1.05 - i * 0.5) * 0.05 - a.run * 0.24 * (i < 2 ? 1 : 0.2);
    s.rotation.x = (n <= 5 && n > 1 ? 1 : 0) * Math.max(0, Math.sin(t * 0.9 + a.timer)) ** 6 * Math.sin(t * 6 - i * 0.7) * 0.28;
  });
  if (a.jaw) a.jaw.rotation.z = -0.06 - 0.34 * ramp(0.86, 0.97, Math.sin(t * 0.33 + a.timer)) * still - a.eat * 0.12 * (1 + Math.sin(t * 9));
  if (a.tongue) a.tongue.scale.setScalar(0.001 + Math.max(0, Math.sin(t * 2.3 + a.timer)) ** 24 * (1 - a.eat));
}
function neck(a, tilt) {
  const t = a.t,
    st = a.style,
    g = a.graze || { bend: 0.4, head: -0.2, short: 0 },
    e = a.eat * (st.browse ? 0 : 1);
  const nod = st.nod * a.amp * Math.sin(a.phase * TAU * 2 + 0.6);
  const chew = a.eat * Math.sin(t * 7.5) * 0.035;
  if (a.trunk.length) {
    a.nb.rotation.set(0, a.look * 0.35, 0.02 * Math.sin(t * 1.2) - tilt);
    a.hg.rotation.set(0, a.look * 0.25, nod - 0.1 * e);
    a.trunk.forEach((j, i) => {
      const f = i / (a.trunk.length - 1);
      const lift = Math.max(0, Math.sin(t * 0.37 + a.timer)) ** 8 * (1 - e) * (1 - a.amp);
      j.rotation.z = 0.05 * Math.sin(t * 1.4 - i * 0.55) + 0.05 * a.amp * Math.sin(a.phase * TAU - i * 0.5) + e * (f < 0.5 ? -0.13 : 0.34 + 0.1 * Math.sin(t * 2.2)) + lift * (f < 0.35 ? 0.34 : 0.2);
      j.rotation.x = 0.045 * Math.sin(t * 0.9 - i * 0.4);
    });
    return;
  }
  const up = st.browse ? a.eat * st.browse : 0;
  const lead = -tilt * (1 - e) * 0.8;
  if (a.nape) {
    a.nb.rotation.set(0, a.look * 0.3 * (1 - e), -g.bend * 0.62 * e + 0.022 * Math.sin(t * 1.6) + nod + lead * 0.5 - a.run * 0.16 + up * 0.25);
    a.nape.rotation.set(0, a.look * 0.35 * (1 - e), -g.bend * 0.38 * e + 0.018 * Math.sin(t * 1.6 - 0.7) + lead * 0.3 + up * 0.15 - a.low * 0.08);
    a.hg.rotation.set(0.07 * a.look, a.look * 0.5 * (1 - e) + e * 0.09 * Math.sin(t * 1.1), g.head * e + chew - nod * 0.8 + lead * 0.2 + a.run * 0.1 - up * 0.1 + 0.03 * Math.sin(t * 0.9) - a.low * 0.12);
  } else a.hg.rotation.set(0, a.look * 0.7, -0.4 * e + chew + lead);
}
function four(a, dt, dist) {
  const st = a.style,
    t = a.t,
    run = a.run,
    skipping = st.skip ? ramp(0.1, 0.4, Math.sin(t * 0.8 + a.timer) - 1 + st.skip * 1.6) * (1 - run) : 0,
    bouncy = Math.max(run, skipping);
  const S = a.top * mix(st.stride, st.stride * 1.35, bouncy),
    duty = mix(0.64, 0.4, bouncy),
    hop = a.top * st.hop * bouncy * a.amp;
  const cadence = dist / (S / duty);
  a.phase = wave(a.phase + Math.min(cadence, dt * mix(1.9, 2.7, bouncy)));
  const p = a.phase * TAU;
  const sit = st.sits && (a.low > 0.01 || (st.snack && a.eat > 0.01)) ? Math.max(a.low, st.snack ? a.eat : 0) : 0,
    lie = st.sits ? 0 : a.low;
  const move = a.amp * (1 - sit) * (1 - lie);
  const crouch = Math.min(0.32, (a.graze?.short || 0) * 0.5) * a.eat * (1 - sit) * (st.browse ? 0 : 1);
  let tilt = -crouch + bouncy * move * st.pitch * Math.sin(p + 0.5) * 1.4,
    Y = -((S * S) / (10 * a.top)) * move * (1 - bouncy * 0.6) + hop * Math.max(0, Math.sin(p - 0.9)) * 0.9 + 0.012 * a.top * move * Math.sin(p * 2) * (1 - bouncy),
    X = 0;
  Y += crouch * a.legs[0].hx * 0.6 - 0.002;
  if (lie) {
    Y -= lie * Math.max(0, a.belly - 0.012);
    tilt += lie * 0.02 * Math.sin(t * 0.9);
  }
  if (sit) {
    const angle = st.sits * ease(sit),
      [rx, , ry] = a.rump;
    tilt += angle;
    Y += -(rx * Math.sin(angle) + (ry * 0.9 + 0.02) * Math.cos(angle)) * ease(sit) + 0.03;
    X = (rx - (rx * Math.cos(angle) - ry * Math.sin(angle))) * ease(sit);
  }
  if (a.swim > 0.01) {
    Y += a.swim * 0.03 * a.top * Math.sin(t * 1.9);
    tilt += a.swim * 0.07;
  }
  a.body.position.set(X, Y, 0);
  a.body.rotation.set(st.roll * Math.sin(p) * move * (1 - bouncy), st.sway * Math.cos(p) * move, tilt);
  const from = st.walk || WALK;
  for (const l of a.legs) {
    let gap = st.run[l.id] - from[l.id];
    gap -= Math.round(gap);
    const u = wave(a.phase + from[l.id] + gap * bouncy),
      home = l.hx + l.kneeX + l.dx;
    let x, y;
    if (u < duty) {
      x = S * (0.5 - u / duty);
      y = 0;
    } else {
      const w = (u - duty) / (1 - duty);
      x = S * (ease(w) - 0.5);
      y = Math.sin(w * Math.PI) ** 0.9 * a.top * mix(0.17, 0.26, bouncy);
    }
    y += hop * Math.max(0, Math.sin(p - 0.9)) * 0.72;
    x = home + x * move;
    y *= move;
    let curl = y > 0.001 ? (l.front ? -1 : -0.8) * clamp(y / (a.top * 0.2)) * 0.75 : 0;
    if (lie) {
      const paw = l.front ? 0.3 : 0.24;
      x = mix(x, home + a.top * paw, lie);
    }
    if (a.swim > 0.01) {
      const q = wave(t * 0.9 + from[l.id]) * TAU;
      x = mix(x, home + Math.cos(q) * a.top * 0.28, a.swim);
      y = mix(y, a.top * (0.2 + 0.14 * Math.sin(q)), a.swim);
    }
    if (sit) {
      if (l.front) {
        const hold = st.snack ? a.eat : 0,
          chew = Math.sin(t * 2.6 + (l.side > 0 ? 0 : 0.5)) * 0.05;
        const sx = X + l.hx * Math.cos(tilt) - l.top * Math.sin(tilt),
          sy = Y + l.hx * Math.sin(tilt) + l.top * Math.cos(tilt),
          arm = l.l1 + l.l2;
        x = mix(x, sx + arm * mix(0.46, 0.4, hold), sit);
        y = mix(y, sy + arm * mix(-0.62, 0.04 + chew, hold), sit);
      } else {
        x = mix(x, X + a.rump[0] + a.top * 1.15, sit);
        y = mix(y, a.top * 0.12, sit);
      }
    }
    plant(l, x, y, X, Y, tilt);
    l.foot.rotation.z += curl;
    l.hip.rotation.x = sit && !l.front ? -l.side * 0.42 * sit : lie && !l.front ? -l.side * 0.16 * lie : 0;
  }
  neck(a, tilt);
  if (sit) {
    a.hg.rotation.z += sit * 0.05 - (st.snack ? a.eat * 0.62 : 0);
    if (a.nape && a.eat) {
      const g = a.graze;
      a.nb.rotation.z += g.bend * 0.62 * a.eat * sit;
      a.nape.rotation.z += g.bend * 0.38 * a.eat * sit;
      a.hg.rotation.z -= g.head * a.eat * sit;
    }
  }
  if (sit && a.tails.length > 1) a.tails[0].rotation.z -= sit * 0.75;
}
function hop(a, dt, dist) {
  const t = a.t,
    S = a.top * mix(1.6, 3.6, a.run);
  a.phase = wave(a.phase + Math.min(dist / S, dt * 1.9));
  const u = a.phase,
    air = clamp((u - 0.38) / 0.62),
    fly = Math.sin(air * Math.PI) * a.amp,
    load = u < 0.38 ? Math.sin((u / 0.38) * Math.PI) * a.amp : 0;
  const e = a.eat,
    low = a.low;
  const push = ramp(0.2, 0.42, u) * (1 - ramp(0.42, 0.75, u)) * a.amp,
    tuck = ramp(0.55, 0.85, u) * (1 - ramp(0.9, 1, u)) * a.amp;
  const tilt = -0.32 * a.amp - 0.14 * push - e * 0.55 + 0.02 * Math.sin(t * 1.3);
  const Y = fly * a.top * mix(0.42, 0.85, a.run) - load * a.top * 0.12 - low * a.top * 0.22 - e * a.top * 0.02;
  a.body.position.set(0, Y, 0);
  a.body.rotation.set(0, 0, tilt);
  for (const l of a.legs) {
    const thigh = push * -0.75 + tuck * 0.55 + load * 0.3 + low * 0.35 - tilt,
      calf = push * 0.95 - tuck * 0.5 - load * 0.45 - low * 0.5;
    l.hip.rotation.z = thigh;
    l.knee.rotation.z = calf;
    l.shin.rotation.z = -thigh - calf - tilt - push * 0.75 + tuck * 0.2;
  }
  a.body.updateMatrixWorld(true);
  let dip = 0;
  for (const l of a.legs)
    for (const [j, rest] of l.floor || (l.floor = [])) {
      probe.setFromMatrixPosition(j.matrixWorld);
      a.root.worldToLocal(probe);
      dip = Math.max(dip, rest - probe.y);
    }
  a.body.position.y += dip;
  a.arms.forEach((h, i) => (h.rotation.z = 0.12 * Math.sin(t * 1.7 + i) - tilt * 0.7 + fly * 0.2 + (e ? 0.4 * e : 0)));
  neck(a, 0);
  a.nb.rotation.z = -tilt * 0.55 - e * 0.75;
  a.nape.rotation.z = -tilt * 0.3 - e * 0.4;
  a.hg.rotation.z += -e * (a.graze.head + 0.1) - tilt * 0.15;
  a.tails.forEach((s, i) => {
    s.rotation.x = 0;
    s.rotation.y *= 0.5;
    s.rotation.z = (i === 0 ? -tilt * 0.6 : 0) + (fly * 0.16 - load * 0.12) * (i < 3 ? 1 : 0.4) + (i === 0 ? e * 0.1 : 0);
  });
}
function bird(a, dt, dist) {
  const t = a.t,
    S = a.top * mix(0.62, 1.3, a.run),
    duty = mix(0.62, 0.42, a.run);
  a.phase = wave(a.phase + Math.min(dist / (S / duty), dt * mix(1.5, 2.5, a.run)));
  const p = a.phase * TAU,
    still = 1 - clamp(a.amp * 3),
    onOne = a.sp === "flamenco" ? still * (1 - a.eat) * (1 - a.swim) * ramp(0, 0.35, Math.sin(t * 0.19 + a.timer)) : 0;
  const Y = -0.02 * a.top * a.amp + 0.035 * a.top * Math.abs(Math.sin(p)) * a.amp * (1 + a.run) - 0.004,
    tilt = 0.03 * Math.sin(p * 2) * a.amp - a.eat * 0.12;
  a.body.position.set(0, Y, 0);
  a.body.rotation.set(0.035 * Math.sin(p) * a.amp + onOne * 0.035, 0, tilt);
  for (const l of a.legs) {
    const u = wave(a.phase + (l.side > 0 ? 0 : 0.5));
    let x = u < duty ? S * (0.5 - u / duty) : S * (ease((u - duty) / (1 - duty)) - 0.5),
      y = u < duty ? 0 : Math.sin(((u - duty) / (1 - duty)) * Math.PI) * a.top * 0.32;
    x *= a.amp;
    y *= a.amp;
    const lift = l.side > 0 ? onOne : 0;
    x = mix(x, a.top * 0.02, lift);
    y = mix(y, a.top * 0.6, lift);
    plant(l, l.hx + l.kneeX + l.dx + x, y, 0, Y, tilt);
    l.foot.rotation.z -= clamp(y / (a.top * 0.3)) * 0.9;
  }
  const bob = a.amp * Math.sin(p * 2) * 0.07;
  neck(a, tilt);
  a.nb.rotation.z += bob;
  a.hg.rotation.z -= bob;
  const flap = Math.max(0, Math.sin(t * 0.43 + a.timer * 2)) ** 18 * still;
  if (a.fan) {
    const open = ramp(-0.1, 0.45, Math.sin(t * 0.24 + a.timer)) * still * (1 - a.eat) * (1 - a.low);
    a.spread = (a.spread || 0) + (open - (a.spread || 0)) * (1 - Math.exp(-dt * 1.6));
    a.fan.forEach((f, i) => {
      f.bone.quaternion.copy(f.shut).slerp(UPRIGHT, a.spread);
      f.bone.rotateX(0.02 * Math.sin(t * 13 + i * 1.3) * ramp(0.6, 1, a.spread));
    });
  }
  a.wings.forEach((w, i) => {
    w.rotation.x = (i ? -1 : 1) * -(0.03 + a.run * 0.5 + flap * (0.75 + 0.35 * Math.sin(t * 11)));
    w.rotation.y = (i ? 1 : -1) * (a.run * 0.18 + flap * 0.2);
  });
}
function waddle(a, dt, dist) {
  const t = a.t,
    dive = a.swim;
  a.phase = wave(a.phase + Math.min(dist / 0.22, dt * mix(1.7, 2.6, a.run)));
  const p = a.phase * TAU,
    m = a.amp * (1 - dive),
    flap = Math.max(0, Math.sin(t * 0.5 + a.timer)) ** 16 * (1 - a.amp);
  a.body.position.set(-0.16 * dive, 0.012 * m * Math.abs(Math.sin(p)) + dive * (0.3 + 0.05 * Math.sin(t * 3)), 0);
  a.body.rotation.set(0.17 * Math.sin(p) * m, 0.14 * Math.cos(p) * m, -a.eat * 0.3 * (1 - dive) - dive * (1.32 + 0.1 * Math.sin(t * 3 + 1)) - a.run * 0.14 * m);
  for (const l of a.legs) {
    const u = Math.sin(p + (l.side > 0 ? 0 : Math.PI));
    l.hip.rotation.z = 0.36 * Math.cos(p + (l.side > 0 ? 0 : Math.PI)) * m + dive * -0.5;
    l.foot.rotation.z = -l.hip.rotation.z * 0.8 + Math.max(0, u) * 0.3 * m - dive * 0.9;
    l.hip.position.y = l.top + Math.max(0, u) * 0.035 * m;
  }
  a.wings.forEach((w, i) => {
    const s = i ? -1 : 1;
    w.rotation.x = -s * (0.05 + 0.3 * m + 0.1 * Math.sin(p) * s * m + flap * (0.55 + 0.35 * Math.sin(t * 15)) + dive * (0.55 + 0.5 * Math.sin(t * 6)));
    w.rotation.z = m * 0.1 - dive * 0.2;
  });
  const bray = Math.max(0, Math.sin(t * 0.31 + a.timer * 3)) ** 20 * (1 - a.amp) * (1 - a.eat);
  a.nb.rotation.set(0, a.look * 0.4, dive * 0.55 + bray * 0.35 - a.eat * 0.35);
  a.hg.rotation.set(0.18 * Math.sin(t * 0.7) * (1 - a.amp), a.look * 0.75, dive * 0.65 + bray * 0.5 - a.eat * 0.35 + 0.03 * Math.sin(t * 1.4));
}
function splay(a, dt, dist) {
  const t = a.t;
  a.phase = wave(a.phase + Math.min(dist / (a.top * 1.9), dt * 1.8));
  const p = a.phase * TAU,
    m = a.amp,
    s = Math.sin(p);
  const swim = a.swim;
  a.body.position.set(0, 0.012 * m * Math.abs(s) - a.low * a.belly * 0.85, 0);
  a.body.rotation.set(0.03 * s * m, 0.13 * s * m * (1 - swim * 0.4), 0);
  for (const l of a.legs) {
    const q = p + (l.front === l.side > 0 ? 0 : Math.PI),
      lift = Math.max(0, Math.cos(q));
    const back = swim * (l.front ? 1.1 : 1.0);
    l.hip.rotation.y = l.side * (0.42 * Math.sin(q) * m * (1 - swim) + back * (1 + 0.1 * Math.sin(t * 2)));
    l.hip.rotation.x = -l.side * (0.3 * lift * m * (1 - swim)) + l.side * a.low * -0.18;
    l.foot.rotation.y = -l.hip.rotation.y * 0.6;
    l.foot.rotation.x = -l.hip.rotation.x;
  }
  a.tails.forEach((b, i) => {
    b.rotation.set(0, Math.sin(p - (i + 1) * 0.62) * 0.17 * m * (1 + swim * 0.6) + Math.sin(t * 0.7 - i * 0.55 + a.timer) * 0.07 * (1 - m), 0);
  });
  a.nb.rotation.set(0, -0.1 * s * m + a.look * 0.22, 0.02 * Math.sin(t * 1.2) - a.eat * 0.12);
  if (a.nape) a.nape.rotation.set(0, a.look * 0.18 - 0.05 * s * m, -a.eat * (a.sp === "komodo" ? 0.45 : 0.05));
  a.hg.rotation.set(0, a.look * 0.15 + a.eat * 0.16 * Math.sin(t * 5), -a.eat * (a.sp === "komodo" ? 0.5 : 0.03) + 0.015 * Math.sin(t));
}
function fin(a) {
  const t = a.t,
    m = a.amp;
  a.body.position.set(0, 0.05 * Math.sin(t * 1.1), 0);
  a.body.rotation.set(0.05 * Math.sin(t * 0.9), 0.05 * Math.sin(t * 0.8) * (1 + m), 0.05 * Math.sin(t * 1.1 + 0.8));
  for (const l of a.legs) {
    const q = t * mix(1.3, 3.0, m) + (l.front ? 0 : 1.6);
    l.hip.rotation.x = -l.side * (0.38 * Math.sin(q) * (0.5 + 0.5 * m));
    l.hip.rotation.y = l.side * (0.3 * Math.cos(q) * (0.4 + 0.6 * m));
    l.hip.rotation.z = 0.22 * Math.cos(q);
  }
  a.tails.forEach((b, i) => b.rotation.set(0, Math.sin(t * mix(1, 2.4, m) - i * 0.7) * mix(0.1, 0.2, m), 0.06 * Math.sin(t * 0.9 - i * 0.6)));
  const peek = ramp(0.6, 0.95, Math.sin(t * 0.23 + a.timer)) * (1 - m);
  a.nb.rotation.set(0, a.look * 0.4, 0.05 * Math.sin(t * 0.9) - 0.16 * m - a.eat * 0.5 + 0.06 * peek);
  a.nape.rotation.set(0.05 * Math.sin(t * 0.7), a.look * 0.4, 0.05 * Math.sin(t * 0.9 - 0.8) - a.eat * 0.6);
  a.hg.rotation.set(0.12 * Math.sin(t * 0.6), a.look * 0.5, 0.05 * Math.sin(t * 0.9 - 1.5) + 0.14 * m + a.eat * 0.25);
}
function seal(a, dt, dist) {
  const t = a.t,
    dive = a.swim,
    m = a.amp * (1 - dive);
  a.phase = wave(a.phase + Math.min(dist / 0.42, dt * mix(1.5, 2.3, a.run)));
  const p = a.phase * TAU,
    heave = Math.max(0, Math.sin(p)),
    lie = a.low * (1 - dive);
  const tilt = 0.13 * Math.sin(p - 0.5) * m - lie * 0.13 - dive * 0.5 - a.eat * 0.12 * (1 - dive);
  a.body.position.set(0.07 * heave * m, 0.09 * heave * m - lie * 0.035 + dive * (0.1 + 0.035 * Math.sin(t * 2.4)) + 0.2 * Math.abs(Math.min(0, tilt)) * (1 - lie * 0.55), 0);
  a.body.rotation.set((0.05 * Math.sin(p * 0.5) * m + dive * 0.2 * Math.sin(t * 0.8)), 0.05 * Math.sin(p * 0.5) * m, tilt);
  for (const l of a.legs) {
    const row = Math.sin(t * 2.2);
    l.hip.rotation.z = -tilt * (1 - dive) - 0.42 * Math.cos(p) * m - dive * (0.5 + 0.35 * row);
    l.hip.rotation.x = -l.side * (0.1 * heave * m + lie * 0.22 + dive * (0.35 + 0.3 * row));
  }
  const kick = Math.sin(t * 3.1);
  a.tails.forEach((b, i) => b.rotation.set(0, 0.06 * Math.sin(t * 0.9 - i), -tilt * 0.55 + 0.16 * Math.sin(p - 1.3 - i * 0.7) * m + dive * (0.16 * kick + 0.08)));
  const bark = Math.max(0, Math.sin(t * 0.37 + a.timer * 3)) ** 14 * (1 - a.amp) * (1 - a.eat);
  a.nb.rotation.set(0, a.look * 0.45, -tilt * 0.45 + 0.03 * Math.sin(t * 1.3) + bark * 0.14 - a.eat * 0.75 - lie * 0.75);
  a.nape.rotation.set(0, a.look * 0.4, -tilt * 0.3 + bark * (0.16 + 0.07 * Math.sin(t * 14)) - a.eat * 0.5 + lie * 0.12);
  a.hg.rotation.set(0.08 * Math.sin(t * 0.7), a.look * 0.4, -tilt * 0.2 + bark * (0.2 + 0.09 * Math.sin(t * 14)) + a.eat * 0.3 + lie * 0.2);
}
const GAITS = { four, hop, bird, waddle, splay, fin, seal };

export function animate(model, dt, walk = 0, eat = 0, rate = 1, { speed = null, low = 0, swim = 0 } = {}) {
  const a = model.userData;
  a.t += dt;
  const follow = (k) => 1 - Math.exp(-dt * k);
  a.amp += (Math.min(1, walk) - a.amp) * follow(7);
  a.run += (clamp((walk - 1) / 0.4) - a.run) * follow(5);
  a.eat += (eat - a.eat) * follow(3.2);
  a.low += (low * (walk ? 0 : 1) - a.low) * follow(walk ? 6 : 2.2);
  a.swim += (swim - a.swim) * follow(4);
  const cruise = a.top * (walk > 1 ? 3.1 : 1.25) * rate;
  const dist = walk ? (speed ?? cruise) * dt : a.amp * a.top * 0.4 * dt;
  life(a, dt, clamp(1 - a.amp * 1.6) * (1 - a.eat));
  GAITS[a.kind](a, dt, dist);
}
