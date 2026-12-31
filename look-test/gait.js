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
  gorila: { run: BOUND, hop: 0.14, pitch: 0.16, snack: true, tripod: true, sits: 0.4, sway: 0.05, roll: 0.05 },
  panda: { run: TROT, hop: 0.06, upright: true, sits: 1.0, snack: true, roll: 0.06, sway: 0.05 },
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
  hipopotamo: { run: TROT, hop: 0.04, roll: 0.03, stride: 0.6, down: -0.5 },
  rinoceronte: { run: TROT, hop: 0.05, stride: 0.6, down: -0.62 },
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
  suricata: { run: BOUND, hop: 0.3, pitch: 0.14, sits: 1.22, upright: true },
  hormiguero: { run: TROT, hop: 0.07, roll: 0.04, nod: 0.05 },
  puercoespin: { run: TROT, hop: 0.06, roll: 0.05, sits: 0.5 },
};
const PLAIN = { walk: WALK, run: GALLOP, hop: 0.16, pitch: 0.09, stride: 0.76, sway: 0.02, roll: 0.02, nod: 0.03 };

export function rig(root, beast, bone, sp, R, { head = 1, young = false } = {}) {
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
    t: R() * 20, phase: R(), amp: 0, run: 0, eat: 0, stoop: 0, munch: 0, low: 0, swim: 0, timer: R() * 6, mood: R(), look: 0, lookTo: 0, nextLook: R() * 3,
  };
  a.root = root;
  a.young = young;
  a.brisk = 1;
  a.mouth = beast.H([0.26, -0.1]).slice(0, 2).map((v, i) => v - [beast.hx, beast.hy][i]);
  if (beast.fan) a.fan = beast.fan.map((f, i) => ({ bone: bone["fan" + i], shut: new Quaternion().setFromUnitVectors(new Vector3(...f.d), new Vector3(-1, -0.2, f.side * 0.13).normalize()) }));
  a.fan?.forEach((f) => f.bone.quaternion.copy(f.shut));
  if (kind === "hop") {
    root.updateMatrixWorld(true);
    for (const l of legs) l.floor = [l.shin, l.foot, bone["toe" + l.id.slice(1)]].filter(Boolean).map((j) => [j, root.worldToLocal(j.getWorldPosition(new Vector3())).y]);
  }
  a.napeAt = bone.nape?.position.clone();
  a.headAt = bone.head.position.clone();
  if (bone.neck && kind !== "waddle" && kind !== "seal") a.graze = reach(a, beast, head);
  return a;
}
const STRETCH = 0.2;
const KNEEL = 0.36;
const PALM = { turn: 2.2, x: 0.02, y: 0.01, in: 0.6 };
function reach(a, b, size) {
  const N = b.bones[b.byName.get("neck")].at,
    P = b.bones[b.byName.get("nape")]?.at || N,
    H = [b.hx, b.hy],
    face = (b.face?.length ? b.face : [b.H([0.24, -0.05])]).map(([x, y]) => [H[0] + (x - H[0]) * size, H[1] + (y - H[1]) * size]);
  const down = a.style.down ?? (a.kind === "bird" ? -1.9 : -1.15);
  const spin = ([x, y], [cx, cy], t) => [cx + (x - cx) * Math.cos(t) - (y - cy) * Math.sin(t), cy + (x - cx) * Math.sin(t) + (y - cy) * Math.cos(t)];
  const longer = ([x, y], [cx, cy], k) => [cx + (x - cx) * k, cy + (y - cy) * k];
  const hind = a.legs.find((l) => !l.front),
    heel = hind ? [hind.hx, hind.top] : [0, 0];
  const floor = a.kind === "bird" ? 0.03 : 0.015;
  const headTurn = (bend, crouch) => clamp(down - b.pitch + bend + crouch, -1.2, 1.1);
  const low = (bend, long, crouch) => {
    const n = -bend * 0.62,
      q = -bend * 0.38,
      nape = longer(P, N, 1 + long),
      skull = [nape[0] + (H[0] - P[0]) * (1 + long), nape[1] + (H[1] - P[1]) * (1 + long)],
      h = headTurn(bend, crouch);
    let least = Infinity;
    for (const [x, y] of face) {
      let p = spin([x - H[0] + skull[0], y - H[1] + skull[1]], skull, h);
      p = spin(p, nape, q);
      p = spin(p, N, n);
      if (crouch) p = spin(p, heel, -crouch);
      least = Math.min(least, p[1]);
    }
    return least;
  };
  const solve = (f, hi) => {
    if (f(hi) > floor) return hi;
    let lo = 0;
    for (let i = 0; i < 18; i++) f((lo + hi) / 2) > floor ? (lo = (lo + hi) / 2) : (hi = (lo + hi) / 2);
    return lo;
  };
  const rise = Math.atan2(H[1] - N[1], H[0] - N[0]);
  const bend = solve((k) => low(k, 0, 0), a.kind === "bird" ? 2.5 : Math.min(1.75, rise + 1.2));
  const long = a.kind === "four" || a.kind === "bird" ? solve((k) => low(bend, k, 0), STRETCH) : 0;
  const crouch = a.kind === "four" && long >= STRETCH ? solve((k) => low(bend, long, k), KNEEL) : 0;
  return { bend, long, crouch, head: headTurn(bend, crouch) };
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
function handToMouth(l, x, y, X, Y, tilt, k) {
  const hip = l.hip.rotation.z,
    knee = l.knee.rotation.z,
    foot = l.foot.rotation.z;
  plant({ ...l, bend: -l.bend }, x, y, X, Y, tilt);
  l.hip.rotation.z = hip + Math.atan2(Math.sin(l.hip.rotation.z - hip), Math.cos(l.hip.rotation.z - hip)) * k;
  l.knee.rotation.z = knee + wave((l.knee.rotation.z - knee) / TAU) * TAU * k;
  l.foot.rotation.z = mix(foot, PALM.turn, k);
}
function pace(a, dt, dist, stride, cap) {
  const most = cap * a.brisk * dt,
    want = dist / stride,
    grow = clamp(want / Math.max(most, 1e-6), 1, 1.35);
  a.phase = wave(a.phase + Math.min(want / grow, most));
  return grow;
}
function dogSit(a) {
  const front = a.legs.find((l) => l.front),
    [rx, , ry] = a.rump,
    tall = (front.l1 + front.l2) * 0.985;
  const shoulder = (t) => (front.hx - rx) * Math.sin(t) + (front.top - ry * 0.9 - 0.02) * Math.cos(t) + 0.03;
  let t = 0;
  while (t < 0.85 && shoulder(t) < tall) t += 0.02;
  return t;
}
function mouthAt(a) {
  a.hg.updateWorldMatrix(true, false);
  a.root.worldToLocal(a.hg.localToWorld(probe.set(...a.mouth, 0)));
}
const FOLD = { hoof: { front: -1, lean: 0.12, back: 0.42 }, paw: { front: 1, lean: 0.1, back: 0.5 }, column: { front: 1, lean: 0.06, back: 0.35 } };
function foldLeg(a, l, k) {
  const way = FOLD[l.kind] || FOLD.paw,
    up = l.kneeY && a.body.position.y + l.top - (l.th || 0.06) * (l.kind === "column" ? 0.7 : 0.55);
  const sway = l.front ? (way.front < 0 ? Math.acos(clamp(up / (l.l1 * Math.cos(way.lean)), 0, 1)) : -Math.acos(clamp(up / (l.l1 * Math.cos(way.lean)), 0, 1))) : 0;
  const snug = l.front ? 1 : clamp((up * 1.5) / l.l1, 0.72, 1),
    out = l.front ? way.lean : Math.min(0.62, Math.acos(clamp(up / (l.l1 * snug * Math.cos(way.back)), 0, 1)));
  const behind = Math.acos(clamp(up / (l.l1 * snug * Math.cos(out)), 0, 1));
  const upper = -Math.PI / 2 + sway - (l.front ? 0 : behind),
    lower = l.front && way.front < 0 ? -Math.PI : 0;
  const hip = upper - l.a1,
    knee = lower - upper - (l.a2 - l.a1);
  l.hip.rotation.z = mix(l.hip.rotation.z, hip, k);
  l.knee.rotation.z = mix(l.knee.rotation.z, knee, k);
  l.foot.rotation.z = mix(l.foot.rotation.z, l.front && way.front < 0 ? 0.1 : -hip - knee, k);
  l.hip.rotation.x = -l.side * out * k;
  l.hip.scale.setScalar(mix(1, snug, k));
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
    g = a.graze || { bend: 0.4, head: -0.2, long: 0, crouch: 0 },
    e = a.eat * (st.browse ? 0 : 1) + a.stoop;
  const nod = st.nod * a.amp * Math.sin(a.phase * TAU * 2 + 0.6);
  const chew = a.eat * Math.sin(t * 7.5) * 0.035 + a.munch * Math.sin(t * 11) * 0.05;
  if (a.trunk.length) {
    const offered = 0.6 * a.munch;
    a.nb.rotation.set(0, a.look * 0.35, 0.02 * Math.sin(t * 1.2) - tilt);
    a.hg.rotation.set(0, a.look * 0.25, nod - 0.1 * e);
    a.trunk.forEach((j, i) => {
      const f = i / (a.trunk.length - 1);
      const lift = Math.max(offered, Math.max(0, Math.sin(t * 0.37 + a.timer)) ** 8 * (1 - e) * (1 - a.amp));
      j.rotation.z = 0.05 * Math.sin(t * 1.4 - i * 0.55) + 0.05 * a.amp * Math.sin(a.phase * TAU - i * 0.5) + e * (f < 0.5 ? -0.13 : 0.34 + 0.1 * Math.sin(t * 2.2)) + lift * (f < 0.35 ? 0.34 : 0.2);
      j.rotation.x = 0.045 * Math.sin(t * 0.9 - i * 0.4);
    });
    return;
  }
  const up = st.browse ? a.eat * st.browse : 0;
  const lead = -tilt * (1 - e) * 0.8;
  if (a.nape) {
    if (g.long) {
      const long = 1 + g.long * e * (st.sits && st.snack ? 0 : 1);
      a.nape.position.copy(a.napeAt).multiplyScalar(long);
      a.hg.position.copy(a.headAt).multiplyScalar(long);
    }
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
  const duty = mix(0.64, 0.4, bouncy),
    step = a.top * mix(st.stride, st.stride * 1.35, bouncy),
    hop = a.top * st.hop * bouncy * a.amp;
  const S = step * pace(a, dt, dist, step / duty, mix(1.9, 2.7, bouncy));
  const p = a.phase * TAU;
  const sit = st.sits && (a.low > 0.01 || (st.snack && a.eat > 0.01)) ? Math.max(a.low, st.snack ? a.eat : 0) : 0,
    lie = st.sits ? 0 : a.low;
  const move = a.amp * (1 - sit) * (1 - lie);
  const planted = st.tripod ? 1 : a.low / Math.max(0.001, a.low + (st.snack ? a.eat : 0)) * (st.upright ? 0 : 1);
  const grazing = a.eat * (1 - sit) * (st.browse ? 0 : 1);
  const crouch = (a.graze?.crouch || 0) * grazing;
  let tilt = -crouch + bouncy * move * st.pitch * Math.sin(p + 0.5) * 1.4,
    Y = -((S * S) / (10 * a.top)) * move * (1 - bouncy * Math.min(0.6, st.hop * 4)) + hop * Math.max(0, Math.sin(p - 0.9)) * 0.9 + 0.012 * a.top * move * Math.sin(p * 2) * (1 - bouncy),
    X = 0;
  if (crouch) {
    const heel = a.legs.find((l) => !l.front);
    X += heel.hx * (1 - Math.cos(crouch)) - heel.top * Math.sin(crouch);
    Y += heel.top * (1 - Math.cos(crouch)) + heel.hx * Math.sin(crouch);
  }
  Y -= 0.002;
  if (lie) {
    Y -= lie * Math.max(0, a.belly - 0.012);
    tilt += lie * 0.02 * Math.sin(t * 0.9);
  }
  if (sit) {
    a.squat ??= dogSit(a);
    const angle = mix(st.sits, st.tripod ? st.sits : a.squat, planted) * ease(sit),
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
  a.body.rotation.set(st.roll * Math.sin(p) * move * (1 - bouncy) + lie * (a.mood > 0.5 ? 0.07 : -0.07), st.sway * Math.cos(p) * move, tilt);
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
    x = home + x * move + (l.front ? l.side * (a.mood > 0.5 ? 1 : -1) * a.top * 0.17 * grazing : 0);
    y *= move;
    let curl = y > 0.001 ? (l.front ? -1 : -0.8) * clamp(y / (a.top * 0.2)) * 0.75 : 0;
    if (a.swim > 0.01) {
      const q = wave(t * 0.9 + from[l.id]) * TAU;
      x = mix(x, home + Math.cos(q) * a.top * 0.28, a.swim);
      y = mix(y, a.top * (0.2 + 0.14 * Math.sin(q)), a.swim);
    }
    if (sit) {
      if (l.front) {
        const hold = st.tripod ? a.eat * (l.side === (a.mood > 0.5 ? 1 : -1) ? 1 : 0) : st.snack ? a.eat * (1 - planted) : 0,
          bite = hold * (0.5 + 0.5 * Math.sin(t * 1.3 + (l.side > 0 || st.tripod ? 0 : Math.PI)) > (st.tripod ? 0.2 : 0.42) ? 1 : 0);
        l.bite = (l.bite || 0) + (bite - (l.bite || 0)) * (1 - Math.exp(-dt * 6));
        const sx = X + l.hx * Math.cos(tilt) - l.top * Math.sin(tilt),
          sy = Y + l.hx * Math.sin(tilt) + l.top * Math.cos(tilt),
          arm = l.l1 + l.l2;
        if (l.bite > 0.01) mouthAt(a);
        const [mx, my] = l.bite > 0.01 ? [probe.x, probe.y] : [0, 0];
        const restX = mix(sx + arm * 0.34, sx + arm * 0.04, planted),
          restY = mix(sy - arm * 0.72, 0, planted);
        const lift = st.tripod ? 0 : l.bite;
        l.lips = [mx + arm * PALM.x, my + arm * PALM.y];
        x = mix(x, mix(restX, mx - arm * 0.02, lift), sit);
        y = mix(y, mix(restY, my - arm * 0.12, lift), sit);
      } else {
        x = mix(x, X + a.rump[0] + a.top * 1.15, sit);
        y = mix(y, a.top * 0.12, sit);
      }
    }
    plant(l, x, y, X, Y, tilt);
    if (st.tripod && l.front && l.bite * sit > 0.01) handToMouth(l, ...l.lips, X, Y, tilt, l.bite * sit);
    l.foot.rotation.z += curl;
    l.hip.rotation.x = sit && !l.front ? -l.side * 0.42 * sit : 0;
    l.hip.rotation.y = sit && l.front ? l.side * (st.tripod ? PALM.in : 0.34) * l.bite * sit : 0;
    if (lie > 0.001) foldLeg(a, l, ease(lie));
    else l.hip.scale.setScalar(1);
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
    duty = mix(0.42, 0.3, a.run),
    leap = a.top * mix(1.6, 3.2, a.run),
    S = leap * pace(a, dt, dist, leap, 2.2);
  const u = a.phase,
    air = clamp((u - duty) / (1 - duty)),
    fly = Math.sin(air * Math.PI) ** 0.7 * a.amp,
    load = u < duty ? Math.sin((u / duty) * Math.PI) * a.amp : 0,
    sweep = (u < duty ? 1 - (2 * u) / duty : 2 * ease(air) - 1) * a.amp;
  const e = a.eat,
    low = a.low;
  const push = ramp(duty * 0.45, duty * 0.95, u) * (1 - ramp(duty, duty + 0.16, u)) * a.amp,
    tuck = ramp(duty, duty + 0.24, u) * (1 - ramp(0.9, 1, u)) * a.amp;
  const tilt = -0.32 * a.amp - 0.14 * push - e * 0.95 + 0.02 * Math.sin(t * 1.3);
  const Y = fly * a.top * mix(0.42, 0.85, a.run) - load * a.top * 0.12 - low * a.top * 0.22 - e * a.top * 0.02;
  a.body.position.set(0, Y, 0);
  a.body.rotation.set(0, 0, tilt);
  for (const l of a.legs) {
    const thigh = push * -0.35 + tuck * 0.55 + sweep * 0.42 + load * 0.3 + low * 0.35 - tilt,
      calf = push * 0.95 - tuck * 0.5 - load * 0.45 - low * 0.5;
    l.hip.rotation.z = thigh;
    l.knee.rotation.z = calf;
    l.shin.rotation.z = -thigh - calf - tilt - push * 0.75 + tuck * 0.2;
  }
  a.body.updateMatrixWorld(true);
  const clear = Math.min(1, air * 9, (1 - air) * 9) * 0.1 * a.top * a.amp;
  let dip = 0;
  for (const l of a.legs)
    for (const [j, rest] of l.floor || (l.floor = [])) {
      probe.setFromMatrixPosition(j.matrixWorld);
      a.root.worldToLocal(probe);
      dip = Math.max(dip, rest + clear - probe.y);
    }
  a.body.position.y += dip;
  if (a.legs.length) {
    const toe = a.bone["toe" + a.legs[0].id.slice(1)] || a.legs[0].foot;
    const at = a.root.worldToLocal(probe.setFromMatrixPosition(toe.matrixWorld)).x;
    if (u < duty) {
      if (a.touch == null) a.touch = at + S * u;
      a.lag = a.touch - S * u - at;
    } else a.touch = null;
    a.body.position.x = (a.lag || 0) * a.amp * (u < duty ? 1 : 1 - ease(air));
  }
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
    duty = mix(0.62, 0.42, a.run),
    step = a.top * mix(0.62, 1.3, a.run),
    S = step * pace(a, dt, dist, step / duty, mix(1.5, 2.5, a.run));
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
  const duty = 0.58,
    leg = -a.legs[0].knee.position.y - a.legs[0].foot.position.y,
    step = leg * 1.9,
    S = step * pace(a, dt, dist, step / duty, mix(2.2, 3, a.run));
  const p = a.phase * TAU,
    m = a.amp * (1 - dive),
    flap = Math.max(0, Math.sin(t * 0.5 + a.timer)) ** 16 * (1 - a.amp);
  a.body.position.set(-0.16 * dive, 0.012 * m * Math.abs(Math.sin(p)) + dive * (0.3 + 0.05 * Math.sin(t * 3)), 0);
  a.body.rotation.set(0.17 * Math.sin(p) * m, 0.14 * Math.cos(p) * m, -a.eat * 0.3 * (1 - dive) - dive * (1.32 + 0.1 * Math.sin(t * 3 + 1)) - a.run * 0.14 * m);
  for (const l of a.legs) {
    const u = wave(a.phase + (l.side > 0 ? 0 : 0.5)),
      air = clamp((u - duty) / (1 - duty)),
      x = S * (u < duty ? 0.5 - u / duty : ease(air) - 0.5),
      up = Math.sin(air * Math.PI);
    const yaw = l.hip.position.z * Math.sin(a.body.rotation.y);
    l.hip.rotation.z = Math.asin(clamp((x - yaw) / leg, -0.96, 0.96)) * m + dive * -0.5;
    l.foot.rotation.z = -l.hip.rotation.z * 0.9 - a.body.rotation.z * (1 - dive) + up * 0.3 * m - dive * 0.9;
    l.hip.position.y = l.top + (up * 0.3 * leg + leg * (1 - Math.cos(l.hip.rotation.z)) * -0.5) * m;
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
  const t = a.t,
    duty = 0.56;
  if (!a.reach) {
    for (const l of a.legs) {
      const [x, z] = [l.knee.position.x + l.foot.position.x, l.knee.position.z + l.foot.position.z];
      Object.assign(l, { arm: Math.hypot(x, z), fan: Math.atan2(z, x), ahead: x });
    }
    a.reach = Math.min(...a.legs.map((l) => l.arm)) * 1.05;
  }
  const S = a.reach * pace(a, dt, dist, a.reach / duty, mix(2.6, 3.9, a.run));
  const p = a.phase * TAU,
    m = a.amp,
    s = Math.sin(p);
  const swim = a.swim,
    turn = 0.1 * s * m * (1 - swim * 0.4);
  a.body.position.set(0, 0.012 * m * Math.abs(s) - a.low * a.belly * 0.85, 0);
  a.body.rotation.set(0.03 * s * m, turn, 0);
  for (const l of a.legs) {
    const u = wave(a.phase + (l.front === l.side > 0 ? 0 : 0.5)),
      air = clamp((u - duty) / (1 - duty)),
      lift = Math.sin(air * Math.PI),
      x = l.ahead * (1 - 0.6 * m) + S * m * (u < duty ? 0.5 - u / duty : ease(air) - 0.5);
    const back = swim * (l.front ? 1.1 : 1.0),
      shift = l.hip.position.x * (Math.cos(turn) - 1) + l.hip.position.z * Math.sin(turn),
      angle = l.fan - Math.sign(l.fan) * Math.acos(clamp((x - shift) / l.arm, -0.98, 0.98)) - turn;
    l.hip.rotation.y = angle * (1 - swim) + l.side * back * (1 + 0.1 * Math.sin(t * 2));
    l.hip.rotation.x = -l.side * (0.34 * lift * m * (1 - swim)) + l.side * Math.asin(clamp((a.low * a.belly * 0.85) / l.arm, 0, 0.9)) * -1;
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

export function bowReach(model, nibble) {
  const a = model.userData;
  const kept = [a.eat, a.stoop, a.amp, a.munch];
  const browses = !!a.style?.browse;
  Object.assign(a, { eat: browses || a.trunk.length ? 0 : nibble, stoop: browses ? nibble : 0, amp: 0, munch: 1 });
  animate(model, 1e-6, 0, 0, 1, { nibble });
  model.updateMatrixWorld(true);
  const tip = a.trunk.at(-1) || a.hg;
  const at = model.worldToLocal(tip.getWorldPosition(new Vector3()));
  [a.eat, a.stoop, a.amp, a.munch] = kept;
  return at.x;
}

function lipsOf(model, a) {
  let lips = [...a.mouth, 0];
  let front = -Infinity;
  const at = new Vector3();
  model.traverse((skin) => {
    if (!skin.isSkinnedMesh) return;
    const { position, skinIndex } = skin.geometry.attributes;
    const head = skin.skeleton.bones.indexOf(a.hg);
    for (let i = 0; i < position.count; i++) {
      if (skinIndex.getX(i) !== head) continue;
      at.fromBufferAttribute(position, i).applyMatrix4(skin.bindMatrix).applyMatrix4(skin.skeleton.boneInverses[head]);
      if (at.x <= front || at.y > 0.02 || Math.abs(at.z) > 0.06) continue;
      front = at.x;
      lips = [at.x, at.y - 0.02, 0];
    }
  });
  return lips;
}

export function mouthOf(model, out) {
  const a = model.userData;
  const trunk = a.trunk.at(-1);
  if (trunk) {
    const before = a.trunk.at(-2).getWorldPosition(probe);
    return trunk.getWorldPosition(out).multiplyScalar(2).sub(before);
  }
  a.hg.updateWorldMatrix(true, false);
  return a.hg.localToWorld(out.set(...(a.lips ??= lipsOf(model, a))));
}

export function animate(model, dt, walk = 0, eat = 0, rate = 1, { speed = null, low = 0, swim = 0, nibble = 0 } = {}) {
  const a = model.userData;
  a.t += dt;
  a.brisk = clamp(rate ** 1.5, 1, 2) * (a.young ? 1.35 : 1);
  const follow = (k) => 1 - Math.exp(-dt * k);
  a.amp += (Math.min(1, walk) - a.amp) * follow(7);
  a.run += (clamp((walk - 1) / 0.4) - a.run) * follow(5);
  a.eat += ((a.style?.browse || a.trunk.length ? eat : Math.max(eat, nibble)) - a.eat) * follow(3.2);
  a.stoop += ((a.style?.browse ? nibble : 0) - a.stoop) * follow(3.2);
  a.munch += ((nibble ? 1 : 0) - a.munch) * follow(5);
  a.low += (low * (walk ? 0 : 1) - a.low) * follow(walk ? 6 : 2.2);
  a.swim += (swim - a.swim) * follow(4);
  const cruise = a.top * (walk > 1 ? 3.1 : 1.25) * rate;
  const dist = walk ? (speed ?? cruise) * dt : a.amp * a.top * 0.4 * dt;
  life(a, dt, clamp(1 - a.amp * 1.6) * (1 - a.eat));
  a.look *= 1 - a.munch;
  GAITS[a.kind](a, dt, dist);
}
