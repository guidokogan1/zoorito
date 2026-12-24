const PUSH = 3.2;
const PATIENCE = 1.4;
const TURN = 0.9;

function alongside(a, b, step) {
  const off = b.root.rotation.y - a.root.rotation.y;
  const bend = Math.atan2(Math.sin(2 * off), Math.cos(2 * off)) / 2;
  if (a.plan?.look && Math.abs(bend) > 0.1) a.plan.look = null;
  a.root.rotation.y += Math.sign(bend) * Math.min(Math.abs(bend), step);
}

function halt([x, z], [fx, fz], p) {
  return [(fx - x) * (x - p.x) < -1e-6 ? p.x : x, (fz - z) * (z - p.z) < -1e-6 ? p.z : z];
}

export const spots = (b, reach) => {
  const [half, r, ahead = 0] = reach(b),
    p = b.root.position,
    y = b.root.rotation.y,
    s = Math.sin(y),
    c = Math.cos(y);
  return [-0.9, -0.45, 0, 0.45, 0.9].map((k) => [p.x + s * (ahead + half * k), p.z + c * (ahead + half * k), r]);
};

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

export function spreadOut(beasts, dt, { reach, free, ground, hold }) {
  const pens = new Map();
  for (const b of beasts) {
    if (!b.enc || b.esc) continue;
    if (!pens.has(b.enc)) pens.set(b.enc, []);
    pens.get(b.enc).push(b);
  }
  for (const herd of pens.values()) {
    const bodies = herd.map((b) => spots(b, reach));
    for (let i = 0; i < herd.length; i++) {
      let crowded = false;
      for (let j = 0; j < i; j++) {
        const a = herd[i],
          b = herd[j];
        if (a.plan?.fight === b || b.plan?.fight === a) continue;
        const hit = overlap(bodies[i], bodies[j]);
        if (!hit) continue;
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
        if (hold && hit.deep > 0.01) {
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
  }
}
