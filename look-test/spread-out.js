const PUSH = 3.2;
const PATIENCE = 1.4;
const TURN = 0.9;
const BRUSH = 0.05;
const LEAP = 1.5;
const BLOCKED = 0.25;
const STRIDE = 0.6;
const TANGLED = 0.5;
const PACKED = 0.34;
const SQUEEZE = 5;
const SHOVE = 1.3;
const EASE = 7;
const STRETCH = 0.9;
const HEADWAY = 0.4;

function alongside(a, b, step) {
  const off = b.root.rotation.y - a.root.rotation.y;
  const bend = Math.atan2(Math.sin(2 * off), Math.cos(2 * off)) / 2;
  if (a.plan?.look && Math.abs(bend) > 0.1) a.plan.look = null;
  a.root.rotation.y += Math.sign(bend) * Math.min(Math.abs(bend), step);
}

function halt([x, z], [fx, fz], p) {
  return [(fx - x) * (x - p.x) < -1e-6 ? p.x : x, (fz - z) * (z - p.z) < -1e-6 ? p.z : z];
}

const bodyAt = ([half, r, ahead = 0], x, z, y) => {
  const s = Math.sin(y),
    c = Math.cos(y);
  return [-0.9, -0.45, 0, 0.45, 0.9].map((k) => [x + s * (ahead + half * k), z + c * (ahead + half * k), r]);
};

export const spots = (b, reach) => bodyAt(reach(b), b.root.position.x, b.root.position.z, b.root.rotation.y);

export function calmestSpot(b, mates, options, { reach }) {
  const others = mates.map((o) => spots(o, reach));
  let best = null;
  for (const [x, z, turn] of options) {
    const body = bodyAt(reach(b), x, z, turn);
    const crowd = others.reduce((sum, o) => sum + (overlap(body, o)?.deep || 0), 0);
    if (!best || crowd < best.crowd - 1e-6) best = { crowd, x, z, turn };
    if (!crowd) break;
  }
  return best;
}

export function overlap(a, b) {
  let worst = null;
  for (const [ax, az, ar] of a)
    for (const [bx, bz, br] of b) {
      const dx = ax - bx,
        dz = az - bz,
        d = Math.hypot(dx, dz),
        deep = ar + br - d;
      if (deep > 0 && (!worst || deep > worst.deep)) worst = { deep, dx: d > 1e-4 ? dx / d : 1, dz: d > 1e-4 ? dz / d : 0 };
    }
  return worst;
}

const fighting = (a, b) => a.plan?.fight === b || b.plan?.fight === a;

const passing = (a, b) => a.through > 0 || b.through > 0 || fighting(a, b);

export function packed(herd, area, reach) {
  const taken = herd.reduce((sum, b) => {
    const [half, r] = reach(b);
    return sum + 3.6 * half * r + Math.PI * r * r;
  }, 0);
  return taken > area * PACKED;
}

export const keepsCalm = (b) => b.waits > 0 || b.through > 0;

export const goesThrough = (b) => b.through > 0;

export function noWay(b) {
  if (!(b.waits > 0)) {
    waitForRoom(b);
    return false;
  }
  b.through = SQUEEZE;
  b.stuck = 0;
  return true;
}

function touching(body, bodies, skip) {
  let worst = null;
  for (let i = 0; i < bodies.length; i++) {
    if (skip(i)) continue;
    const [ax, az] = body[2],
      [bx, bz] = bodies[i][2];
    if (Math.abs(ax - bx) > 9 || Math.abs(az - bz) > 9) continue;
    const hit = overlap(body, bodies[i]);
    if (hit && (!worst || hit.deep > worst.deep)) worst = hit;
  }
  return worst;
}

const poseOf = ({ root }) => [root.position.x, root.position.z, root.rotation.y];

const stoodAt = (b) => {
  const now = poseOf(b);
  return b.stood && Math.hypot(b.stood[0] - now[0], b.stood[1] - now[1]) < LEAP ? b.stood : now;
};

function keepOut(herd, last, stones, { reach, free }) {
  const sizes = herd.map(reach);
  const bodies = [...herd.map((b, i) => bodyAt(sizes[i], ...last[i])), ...stones];
  herd.forEach((b, i) => {
    const [x0, z0, y0] = last[i],
      [x1, z1, y1] = poseOf(b);
    const skip = (j) => j === i || (j < herd.length && passing(b, herd[j]));
    const before = touching(bodies[i], bodies, skip)?.deep || 0;
    if (before > sizes[i][1] * TANGLED) {
      bodies[i] = bodyAt(sizes[i], x1, z1, y1);
      return;
    }
    const allowed = Math.max(BRUSH, before) + 1e-4;
    const hit = touching(bodyAt(sizes[i], x1, z1, y1), bodies, skip);
    let pose = [x1, z1, y1];
    if (hit && hit.deep > allowed) {
      const [mx, mz] = [x1 - x0, z1 - z0],
        into = Math.min(0, mx * hit.dx + mz * hit.dz),
        slide = [x0 + mx - hit.dx * into, z0 + mz - hit.dz * into];
      const tries = [[...slide, y1], [...slide, y0], [x1, z1, y0], [x0, z0, y1]];
      pose = tries.find((t) => free(b, t[0], t[1]) && (touching(bodyAt(sizes[i], ...t), bodies, skip)?.deep || 0) <= allowed) || [x0, z0, y0];
      b.root.position.x = pose[0];
      b.root.position.z = pose[1];
      b.root.rotation.y = pose[2];
    }
    bodies[i] = bodyAt(sizes[i], ...pose);
  });
}

export function waitForRoom(b) {
  b.waits = Math.min((b.waits || 0) + 1, 5);
  b.rest = Math.min(6.4, 1.3 * 1.6 ** (b.waits - 1)) * (0.8 + ((b.id || 0) % 5) * 0.12);
  b.stuck = 0;
  b.v = 0;
  b.plan = null;
}

export function hasRoom(b, others, [x, z], { reach }) {
  const p = b.root.position;
  const [dx, dz] = [x - p.x, z - p.z];
  const far = Math.hypot(dx, dz);
  if (far < 1e-3) return true;
  const size = reach(b);
  const step = Math.min(far, STRIDE) / far;
  const heading = Math.atan2(dx, dz);
  const bodies = others.filter((o) => o !== b && !passing(b, o)).map((o) => spots(o, reach));
  const now = touching(spots(b, reach), bodies, () => false)?.deep || 0;
  if (now > size[1] * TANGLED) return true;
  const then = touching(bodyAt(size, p.x + dx * step, p.z + dz * step, heading), bodies, () => false)?.deep || 0;
  return then <= Math.max(BRUSH, now);
}

export function goingNowhere(b, dt) {
  const { x, z } = b.root.position;
  if (!(b.v > 0)) {
    b.leg = null;
    return false;
  }
  b.leg ??= { x, z, for: 0, meant: 0 };
  b.leg.for += dt;
  b.leg.meant += b.v * dt;
  if (b.leg.for < STRETCH) return false;
  const stalled = b.leg.meant > 0.5 && Math.hypot(x - b.leg.x, z - b.leg.z) < b.leg.meant * HEADWAY;
  b.leg = null;
  return stalled;
}

function giveUp(herd, last, dt) {
  herd.forEach((b, i) => {
    if (!(b.v > 0)) {
      b.stuck = 0;
      return;
    }
    const went = Math.hypot(b.root.position.x - last[i][0], b.root.position.z - last[i][1]);
    const slow = went < b.v * dt * 0.35;
    b.stuck = Math.max(0, (b.stuck || 0) + (slow ? dt : -dt * 2));
    b.walked = slow ? b.walked || 0 : (b.walked || 0) + went;
    if (b.walked > 1.5) b.waits = b.walked = 0;
    if (b.stuck > BLOCKED) noWay(b);
    else if (!b.plan?.fight && goingNowhere(b, dt)) waitForRoom(b);
  });
}

function stepAside(b, stones, dt, { reach, free, hold }) {
  const p = b.root.position;
  const hit = touching(spots(b, reach), stones, () => false);
  if (!hit) return;
  const far = Math.min(hit.deep, PUSH * dt),
    goal = [p.x + hit.dx * far, p.z + hit.dz * far],
    [x, z] = hold ? hold(b, ...goal) : goal;
  if (free(b, x, z)) Object.assign(p, { x, z });
}

function neverBackwards(b, [x, z]) {
  if (!(b.v > 0)) return [x, z];
  const [ux, uz] = [Math.sin(b.root.rotation.y), Math.cos(b.root.rotation.y)],
    back = Math.min(0, x * ux + z * uz);
  return [x - ux * back, z - uz * back];
}

function softenShove(b, [x0, z0], dt, { free, hold }) {
  const p = b.root.position,
    want = neverBackwards(b, [(p.x - x0) / dt, (p.z - z0) / dt]),
    trim = Math.min(1, SHOVE / Math.max(1e-6, Math.hypot(...want))),
    was = b.shove || [0, 0],
    blend = Math.min(1, dt * EASE),
    pace = want.map((v, i) => was[i] + (v * trim - was[i]) * blend);
  if (Math.hypot(...pace) < 0.01) pace.fill(0);
  const goal = [x0 + pace[0] * dt, z0 + pace[1] * dt],
    [x, z] = hold ? halt(goal, hold(b, ...goal), { x: x0, z: z0 }) : goal,
    open = free(b, x, z);
  p.x = open ? x : x0;
  p.z = open ? z : z0;
  b.shove = open ? pace : [0, 0];
}

export const shoved = (b) => Math.hypot(...(b.shove || [0, 0]));

export function spreadOut(beasts, dt, { reach, free, ground, hold, stones = () => [], area = () => Infinity }) {
  const pens = new Map();
  for (const b of beasts) {
    if (!b.enc || b.esc || b.out) continue;
    if (!pens.has(b.enc)) pens.set(b.enc, []);
    pens.get(b.enc).push(b);
  }
  for (const [pen, herd] of pens) {
    const still = stones(pen);
    const full = packed(herd, area(pen), reach);
    for (const b of herd) b.through = full ? SQUEEZE : Math.max(0, (b.through || 0) - dt);
    const last = herd.map(stoodAt);
    keepOut(herd, last, still, { reach, free });
    giveUp(herd, last, dt);
    const walked = herd.map(poseOf);
    if (still.length) for (const b of herd) stepAside(b, still, dt, { reach, free, hold });
    const bodies = herd.map((b) => spots(b, reach));
    for (let i = 0; i < herd.length; i++) {
      let crowded = false;
      for (let j = 0; j < i; j++) {
        const a = herd[i],
          b = herd[j];
        if (passing(a, b)) continue;
        const hit = overlap(bodies[i], bodies[j]);
        if (!hit || (hit.deep <= BRUSH && !a.v && !b.v)) continue;
        crowded = true;
        const total = a.scale + b.scale,
          far = Math.min(hit.deep, PUSH * dt * (0.4 + hit.deep));
        const inLine = Math.abs(hit.dx * Math.sin(a.root.rotation.y) + hit.dz * Math.cos(a.root.rotation.y)) > 0.8;
        const turn = inLine && hit.deep > 0.05 ? 1.4 : a.v > 0 || b.v > 0 ? 0.55 : 0.12,
          gx = a.root.position.x - b.root.position.x,
          gz = a.root.position.z - b.root.position.z,
          gap = Math.hypot(gx, gz) || 1;
        const px = hit.dx + gx / gap,
          pz = hit.dz + gz / gap,
          nx = px - pz * turn,
          nz = pz + px * turn;
        if (hold && hit.deep > reach(a)[1] * TANGLED) {
          if (!a.v) alongside(a, b, TURN * dt);
          if (!b.v) alongside(b, a, TURN * dt);
        }
        let owed = 0;
        for (const [who, side, share] of [
          [a, 1, b.scale / total],
          [b, -1, a.scale / total],
        ]) {
          const p = who.root.position,
            pull = side * (far * share + owed),
            goal = [p.x + nx * pull, p.z + nz * pull],
            [x, z] = hold ? halt(goal, hold(who, ...goal), p) : goal;
          if (!free(who, x, z)) {
            owed = far * share;
            continue;
          }
          owed = Math.max(0, far * share - Math.hypot(x - p.x, z - p.z));
          p.x = x;
          p.z = z;
          if (!who.v) p.y += (ground(who) - p.y) * Math.min(1, dt * 6);
        }
      }
      const b = herd[i];
      b.jam = crowded && b.v > 0 ? (b.jam || 0) + dt : 0;
      if (b.jam > PATIENCE && !b.plan?.ideal) {
        b.jam = 0;
        b.plan = null;
      }
    }
    herd.forEach((b, i) => softenShove(b, walked[i], dt, { free, hold }));
    keepOut(herd, walked, still, { reach, free });
  }
  for (const b of beasts) b.stood = [b.root.position.x, b.root.position.z, b.root.rotation.y];
}
