const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const LANE = 0.42;
const ABREAST = 0.3;
const ROW = 0.8;
const BEND = 0.46;
const SHOULDER = 0.62;
const MIXES = [["adult"], ["adult", "adult"], ["adult", "kid"], ["adult", "kid", "adult"], ["adult", "kid", "adult", "kid"]];
const ODDS = [0.24, 0.24, 0.22, 0.2, 0.1];
const ELBOW = 0.66;
const SIDESTEP = 0.6;
const COMPANY = 2.2;
const MEET = 3.4;
const WATCHERS = 2;
const TEMPTED = 0.45;
const SIGHTS_TILL_TIRED = 2;
const SITS_DOWN = 0.8;
const ON_A_BENCH = [12, 22];
const AT_RAIL = 0.52;
const BODY = 0.28;
const KID_BODY = 0.22;
const YIELD = 3;
const BRISK = 4.6;
const PASSES = 3;
const PATIENCE = 45;
const PLANTED = 0.12;
const LEFT_BEHIND = 0.5;
const REST = [3, 6];
const ACTS = ["look", "point", "photo", "wave", "look", "chat"];
const cellKey = (c, r) => c + "," + r;

export function reachable(net, [c0, r0]) {
  const from = new Map([[cellKey(c0, r0), null]]);
  const queue = [[c0, r0]];
  for (let i = 0; i < queue.length; i++) {
    const [c, r] = queue[i];
    for (const [a, b] of SIDES) {
      const k = cellKey(c + a, r + b);
      if (from.has(k) || !net.has(c + a, r + b)) continue;
      from.set(k, [c, r]);
      queue.push([c + a, r + b]);
    }
  }
  return { from, cells: queue };
}

export function wayBack(from, [c, r]) {
  if (!from.has(cellKey(c, r))) return null;
  const way = [];
  for (let at = [c, r]; at; at = from.get(cellKey(...at))) way.unshift(at);
  return way;
}

export function createFamilies(people, random = Math.random, alike = () => false) {
  const between = (a, b) => a + random() * (b - a);
  const families = [];
  let net = null;

  const mixFor = (room) => {
    let roll = random();
    let i = 0;
    while (i < ODDS.length - 1 && (roll -= ODDS[i]) > 0) i++;
    while (MIXES[i].length > room) i--;
    return MIXES[i];
  };

  function nearestCell(x, z) {
    let best = null;
    let least = Infinity;
    for (const [c, r] of net.cells) {
      const [px, pz] = net.at(c, r);
      const d = Math.hypot(px - x, pz - z);
      if (d < least) [least, best] = [d, [c, r]];
    }
    return best;
  }

  function follow(family, cells) {
    const legs = cells.map((cell) => ({ cell, to: net.at(...cell) }));
    family.route = legs.flatMap((leg, i) => {
      const [before, after] = [legs[i - 1], legs[i + 1]];
      if (!before || !after) return [leg];
      const [ax, az] = [before.to[0] - leg.to[0], before.to[1] - leg.to[1]];
      const [bx, bz] = [after.to[0] - leg.to[0], after.to[1] - leg.to[1]];
      if (Math.abs(ax * bz - az * bx) < 1e-6) return [leg];
      const [px, pz] = leg.to;
      return [0.12, 0.31, 0.5, 0.69, 0.88].map((t) => {
        const [u, w] = [(1 - t) ** 2 * BEND, t * t * BEND];
        return { cell: leg.cell, to: [px + ax * u + bx * w, pz + az * u + bz * w] };
      });
    });
  }

  function standing(family) {
    const ahead = family.route[0]?.cell;
    if (ahead && net.has(...ahead)) return ahead;
    if (family.cell && net.has(...family.cell)) return family.cell;
    return nearestCell(family.x, family.z);
  }

  const steps = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);

  function turnsBack(family, way) {
    if (way.length < 2) return true;
    const [before, last] = family.trail.slice(-2);
    const [a, b] = [net.at(...way[0]), net.at(...way[1])];
    return (last.x - before.x) * (b[0] - a[0]) + (last.z - before.z) * (b[1] - a[1]) < 0;
  }

  function wander(family, from, cells, here) {
    const others = families.filter((f) => f !== family && f.goal).map((f) => f.goal);
    const score = (cell) => {
      const crowded = others.some((goal) => steps(goal, cell) < 2);
      return Math.min(steps(cell, here), 7) - (turnsBack(family, wayBack(from, cell)) ? 5 : 0) - (crowded ? 3 : 0);
    };
    return Array.from({ length: 8 }, () => cells[Math.floor(random() * cells.length)])
      .map((cell) => ({ cell, score: score(cell) }))
      .reduce((a, b) => (b.score > a.score ? b : a)).cell;
  }

  function errand(family, stops) {
    if (family.treats > 0) {
      const eaters = stops.filter((s) => s.rail && net.feeds?.(s));
      const meant = net.meant?.(family);
      if (meant) return eaters.filter((s) => s.pen === meant);
      const craving = eaters.filter((s) => net.craves?.(s));
      return craving.length ? craving : eaters.filter((s) => !family.seen.includes(s.about));
    }
    const benches = family.sights >= SIGHTS_TILL_TIRED ? stops.filter((s) => s.seats) : [];
    if (benches.length && random() < SITS_DOWN) return benches;
    const stands = family.bought ? [] : stops.filter((s) => s.sells);
    return stands.length && random() < TEMPTED ? stands : [];
  }

  function choose(family) {
    const here = standing(family);
    family.stop = null;
    if (!here) return;
    const { from, cells } = reachable(net, here);
    const taken = new Set(families.map((f) => f.stop?.id));
    const near = (s) => Math.abs(s.c - here[0]) + Math.abs(s.r - here[1]);
    const open = net.stops().filter((s) => from.has(cellKey(s.c, s.r)) && !taken.has(s.id) && !family.seen.includes(s.about));
    if (!open.length) family.seen = [];
    const others = families.filter((f) => f !== family && f.stop);
    const apart = (s) => others.every((f) => Math.abs(f.stop.c - s.c) + Math.abs(f.stop.r - s.r) > 1);
    const quiet = open.filter(apart);
    const wanted = errand(family, net.stops().filter((s) => from.has(cellKey(s.c, s.r)) && !taken.has(s.id)));
    const close = (wanted.length ? wanted : quiet.length ? quiet : open).sort((a, b) => near(a) - near(b)).slice(0, random() < 0.7 ? 6 : open.length);
    const stop = close.length ? close[Math.floor(random() * close.length)] : null;
    const goal = stop ? [stop.c, stop.r] : wander(family, from, cells, here);
    family.goal = goal;
    family.roaming = !stop;
    follow(family, wayBack(from, goal));
    if (!stop) return;
    family.stop = stop;
    family.sights = stop.seats ? 0 : (family.sights || 0) + 1;
    family.seen = [...family.seen, stop.about].slice(-4);
  }

  const seenEnough = (family) => family.looked ? !(family.wait > 0) : !family.stop || family.stay < -PATIENCE;

  function goHome(family) {
    if (family.state === "leave" || family.state === "exit") return;
    family.state = "leave";
    family.stop = null;
    family.goal = null;
    family.glance = null;
    family.wait = 0;
    const here = standing(family);
    const way = here && net.door ? wayBack(reachable(net, here).from, net.door) : null;
    follow(family, way || []);
    family.route.push({ to: net.gate, exit: true });
  }

  function spawn(room, stay, reach) {
    const free = people.map((p, i) => i).filter((i) => !people[i].family);
    if (!free.length) return null;
    const mix = mixFor(Math.min(room, free.length));
    const [gx, gz] = net.gate;
    const family = {
      state: "in", members: [], stay, reach, x: gx, z: gz + reach, turn: Math.PI, wait: 0, stop: null, seen: [], cell: null, glance: null, speed: 0, stroll: between(5, 12),
      pace: between(1.3, 1.65) * (mix.includes("kid") ? 0.94 : 1), hurry: Math.max(1, Math.min(1.7, reach / 14)), route: [{ to: [gx, gz], enter: true }],
    };
    family.trail = [{ x: gx, z: gz + reach + 4, d: 0 }, { x: gx, z: gz + reach, d: 4 }];
    family.gone = 4;
    mix.forEach((kind, slot) => {
      const first = Math.floor(random() * free.length);
      const own = free.findIndex((_, i) => !family.members.some((other) => alike(other, free[(first + i) % free.length])));
      const index = free.splice((first + Math.max(0, own)) % free.length, 1)[0];
      const person = people[index];
      const [x, z, turn] = place(family, slot, mix.length);
      Object.assign(person, { family, kid: kind === "kid", st: "in", lx: x, lz: z, lag: 0, turn, sitting: false, ox: 0, oz: 0, act: null });
      family.members.push(index);
    });
    families.push(family);
    return family;
  }

  function place(family, slot, size) {
    const back = Math.max(0, family.gone - Math.floor(slot / 2) * ROW);
    const { trail } = family;
    let i = trail.length - 1;
    while (i > 1 && trail[i - 1].d > back) i--;
    const [a, b] = [trail[i - 1], trail[i]];
    const span = Math.max(1e-6, b.d - a.d);
    const t = Math.min(1, (back - a.d) / span);
    const [hx, hz] = [(b.x - a.x) / span, (b.z - a.z) / span];
    const aside = LANE + (size > 1 ? (slot % 2 ? -ABREAST : ABREAST) : 0);
    return [a.x + (b.x - a.x) * t - hz * aside, a.z + (b.z - a.z) * t + hx * aside, Math.atan2(hx, hz)];
  }

  function gather(family, slot, size) {
    const { stop } = family;
    if (stop.seats?.[slot]) return [...stop.seats[slot], true];
    const feeding = family.feeder !== undefined && stop.rail;
    const front = feeding ? stop.rail : stop.face;
    const near = feeding ? AT_RAIL : 0.45;
    const [fx, fz] = [front[0] - family.x, front[1] - family.z];
    const far = Math.hypot(fx, fz) || 1;
    const across = (slot - (size - 1) / 2) * SHOULDER;
    return [family.x + (fx / far) * near - (fz / far) * across, family.z + (fz / far) * near + (fx / far) * across, Math.atan2(fx, fz)];
  }

  function waitsForStragglers(family) {
    const furthest = Math.max(...family.members.map((index) => people[index].lag || 0));
    return furthest > LEFT_BEHIND ? Math.max(0.2, 1 - (furthest - LEFT_BEHIND) * 1.2) : 1;
  }

  function slowedBy(family) {
    const next = family.route[0];
    if (!next || family.state === "in") return 1;
    const [dx, dz] = [next.to[0] - family.x, next.to[1] - family.z];
    const far = Math.hypot(dx, dz);
    if (far < 1e-3) return 1;
    const [ux, uz] = [dx / far, dz / far];
    const [x, z] = [family.x - uz * LANE, family.z + ux * LANE];
    let free = 1;
    for (const p of people) {
      if (!p.family || p.family === family || p.family.wait > 0) continue;
      const [ox, oz] = [p.lx - x, p.lz - z];
      const along = ox * ux + oz * uz;
      if (along < 0.1 || along > 1.7 || Math.abs(ox * uz - oz * ux) > 0.55) continue;
      if (Math.sin(p.turn) * ux + Math.cos(p.turn) * uz < 0.3) continue;
      if (p.family.behind === family) continue;
      family.behind = p.family;
      free = Math.min(free, Math.max(0.25, (along - 0.5) / 1.2));
    }
    if (free === 1) family.behind = null;
    return free;
  }

  function nearestSight(family) {
    const sights = net.stops().map((s) => s.face).map((face) => ({ face, d: Math.hypot(face[0] - family.x, face[1] - family.z) }));
    const best = sights.reduce((a, b) => (!a || b.d < a.d ? b : a), null);
    return best && best.d < 8 ? best.face : null;
  }

  function lookAround(family) {
    if (families.some((f) => f !== family && f.wait > 0 && Math.hypot(f.x - family.x, f.z - family.z) < COMPANY)) {
      family.stroll = 1.5;
      return;
    }
    let best = null;
    let least = 6;
    for (const { face, about } of net.stops()) {
      const d = Math.hypot(face[0] - family.x, face[1] - family.z);
      if (d < least && about !== family.glanced) [least, best] = [d, { face, about }];
    }
    family.stroll = between(6, 13);
    if (!best) return;
    family.glanced = best.about;
    family.glance = best.face;
    family.wait = between(2, 4);
  }

  function meet(family) {
    if (families.filter((f) => f !== family && f.wait > 0 && Math.hypot(f.x - family.x, f.z - family.z) < COMPANY).length > 1) return false;
    for (const { about, at, seen } of net.sights?.() || []) {
      if (family.met?.has(about) || Math.hypot(at[0] - family.x, at[1] - family.z) > MEET) continue;
      if (families.filter((f) => f.glance === at).length >= WATCHERS) continue;
      family.met = new Set(family.met).add(about);
      family.glance = at;
      family.wait = between(4, 7);
      seen?.(family.wait, family);
      return true;
    }
    return false;
  }

  function lead(family, dt, rush, { onEnter, onStop, reach }) {
    if (family.wait > 0) {
      family.wait -= dt * rush;
      family.speed = 0;
      if (family.wait <= 0) family.glance = null;
      return;
    }
    if (family.state === "zoo" && rush === 1 && family.route.length > 1 && meet(family)) return;
    if (family.state === "zoo" && rush === 1 && family.route.length > 3 && (family.stroll -= dt) <= 0) {
      lookAround(family);
      if (family.wait > 0) return;
    }
    const wish = Math.min(slowedBy(family), waitsForStragglers(family)) * (family.route.length === 1 && family.state === "zoo" ? 0.7 : 1);
    family.speed += (wish - family.speed) * Math.min(1, dt * 3);
    let left = family.speed * family.pace * dt * rush * (family.state === "in" ? family.hurry : 1);
    while (left > 0 && family.route.length) {
      const next = family.route[0];
      const [dx, dz] = [next.to[0] - family.x, next.to[1] - family.z];
      const far = Math.hypot(dx, dz);
      const step = Math.min(left, far);
      if (far > 1e-6) {
        family.x += (dx / far) * step;
        family.z += (dz / far) * step;
        family.gone += step;
        const last = family.trail.at(-1);
        const before = family.trail.at(-2);
        const straight = Math.abs((last.x - before.x) * dz - (last.z - before.z) * dx) < 1e-6 && (last.x - before.x) * dx + (last.z - before.z) * dz > 0;
        if (straight) Object.assign(last, { x: family.x, z: family.z, d: family.gone });
        else family.trail.push({ x: family.x, z: family.z, d: family.gone });
        while (family.trail.length > 3 && family.trail[1].d < family.gone - 4) family.trail.shift();
      }
      left -= step;
      if (far > step + 1e-6) break;
      family.route.shift();
      if (next.cell) family.cell = next.cell;
      if (next.enter) {
        family.state = "zoo";
        onEnter?.(...net.gate);
        if (net.door) follow(family, [net.door]);
      }
      if (next.exit) {
        family.state = "exit";
        family.reach = reach?.() ?? family.reach;
        family.route = [{ to: [net.gate[0], net.gate[1] + family.reach], away: true }];
      }
      if (next.away) family.state = "off";
    }
    if (family.state === "zoo" && !family.route.length) {
      if (family.stop && !family.stop.done) {
        family.stop = { ...family.stop, done: true };
        family.looked = true;
        onStop?.(family);
        family.wait = between(...(family.stop.seats ? ON_A_BENCH : [5.5, 11]));
      } else if (family.roaming) {
        family.roaming = false;
        family.glance = nearestSight(family);
        family.wait = between(...REST);
      } else choose(family);
    }
  }

  function sidestep(p, family, x, z, still) {
    let [px, pz] = [0, 0];
    if (family.state === "zoo" || family.state === "leave")
      for (const q of people) {
        if (!q.family || q.family === family) continue;
        const [dx, dz] = [x + p.ox * 0.5 - q.lx, z + p.oz * 0.5 - q.lz];
        const d = Math.hypot(dx, dz);
        if (d > ELBOW) continue;
        const push = (ELBOW - d) * (q.sitting ? 1.6 : 1.1);
        const [nx, nz] = d > 0.02 ? [dx / d, dz / d] : [Math.cos(p.turn), -Math.sin(p.turn)];
        const slide = still ? 0 : (nx * Math.cos(p.turn) - nz * Math.sin(p.turn) >= 0 ? 1 : -1) * 0.7;
        px += push * (nx + slide * Math.cos(p.turn));
        pz += push * (nz - slide * Math.sin(p.turn));
      }
    const size = Math.hypot(px, pz);
    const cap = size > SIDESTEP ? SIDESTEP / size : 1;
    return [px * cap, pz * cap];
  }

  function nudge(p, nx, nz, far) {
    const [rx, rz] = [-Math.cos(p.turn), Math.sin(p.turn)];
    const ahead = p.family.wait > 0 ? 0 : Math.max(0, -(nx * Math.sin(p.turn) + nz * Math.cos(p.turn)));
    p.lx += (nx + rx * ahead * 0.8) * far;
    p.lz += (nz + rz * ahead * 0.8) * far;
  }

  function keepApart(dt, passers) {
    const out = people.filter((p) => p.family);
    const wide = (p) => (p.kid ? KID_BODY : BODY);
    const most = (YIELD * dt) / PASSES;
    const yields = (p, other) => (p.sitting ? 0 : p.family.wait > 0 && !(other.lag > LEFT_BEHIND) ? PLANTED : 1);
    const limit = (p) => {
      const [dx, dz] = [p.lx - p.fromX, p.lz - p.fromZ];
      const over = Math.hypot(dx, dz) / Math.max(BRISK * dt, p.stride);
      if (over > 1) [p.lx, p.lz] = [p.fromX + dx / over, p.fromZ + dz / over];
    };
    const things = [...(net.things?.() || []), ...passers];
    for (let pass = 0; pass < PASSES; pass++) {
      for (let i = 0; i < out.length; i++) {
        const a = out[i];
        for (let j = 0; j < i; j++) {
          const b = out[j];
          const [dx, dz] = [a.lx - b.lx, a.lz - b.lz];
          const need = wide(a) + wide(b);
          if (Math.abs(dx) > need || Math.abs(dz) > need || (a.sitting && b.sitting)) continue;
          const d = Math.hypot(dx, dz);
          if (d >= need) continue;
          const [nx, nz] = d > 0.02 ? [dx / d, dz / d] : [Math.cos(a.turn), -Math.sin(a.turn)];
          const [ka, kb] = [yields(a, b), yields(b, a)];
          const far = need - d;
          if (ka) nudge(a, nx, nz, Math.min(most, (far * ka) / (ka + kb)));
          if (kb) nudge(b, -nx, -nz, Math.min(most, (far * kb) / (ka + kb)));
        }
        if (a.sitting) continue;
        for (const [x, z, r, id] of things) {
          if (id && a.family.stop?.id === id) continue;
          const [dx, dz] = [a.lx - x, a.lz - z];
          const d = Math.hypot(dx, dz);
          const need = r + wide(a);
          if (d >= need) continue;
          const [nx, nz] = d > 0.02 ? [dx / d, dz / d] : [Math.cos(a.turn), -Math.sin(a.turn)];
          nudge(a, nx, nz, Math.min(most, need - d));
        }
      }
    }
    out.forEach(limit);
  }

  function gesture(p, family, slot, dt) {
    if (!(family.wait > 0)) {
      p.act = null;
      p.actFor = 0;
      return;
    }
    if (family.offer && family.members[slot] === family.feeder) {
      p.act = family.offer;
      p.actFor = 0;
      return;
    }
    p.actFor = (p.actFor ?? 0) - dt;
    if (p.actFor > 0) return;
    const lone = family.members.length === 1;
    p.act = p.kid ? (random() < 0.55 ? "hop" : "point") : ACTS[Math.floor(random() * (lone ? 3 : ACTS.length))];
    if (family.glance && p.act === "chat") p.act = "point";
    p.actFor = p.act === "hop" ? between(0.8, 1.6) : between(1.6, 3.6);
  }

  function settle(family, dt, rush) {
    const size = family.members.length;
    const stopped = family.wait > 0 && family.stop?.done;
    family.members.forEach((index, slot) => {
      const p = people[index];
      let [x, z, turn, seat] = stopped ? gather(family, slot, size) : place(family, slot, size);
      if (family.glance) turn = Math.atan2(family.glance[0] - p.lx, family.glance[1] - p.lz);
      const [ox, oz] = seat ? [0, 0] : sidestep(p, family, x, z, family.wait > 0);
      const ease = Math.min(1, dt * 2.6);
      p.ox += (ox - p.ox) * ease;
      p.oz += (oz - p.oz) * ease;
      x += p.ox;
      z += p.oz;
      const [dx, dz] = [x - p.lx, z - p.lz];
      const far = Math.hypot(dx, dz);
      [p.fromX, p.fromZ] = [p.lx, p.lz];
      const step = Math.min(far, family.pace * 1.7 * rush * dt * (family.state === "in" ? family.hurry : 1));
      if (far > 1e-6) {
        p.lx += (dx / far) * step;
        p.lz += (dz / far) * step;
      }
      const goal = far > 0.45 ? Math.atan2(dx, dz) : turn;
      const off = Math.atan2(Math.sin(goal - p.turn), Math.cos(goal - p.turn));
      p.stride = step;
      p.lag = family.wait > 0 ? 0 : far - step;
      p.turn += off * Math.min(1, dt * 6);
      p.sitting = !!seat && far - step < 0.05;
      p.seatTurn = turn;
      p.st = family.state;
      gesture(p, family, slot, dt);
      if (far - step > 0.3) p.act = null;
    });
  }

  return {
    families,
    spawn,
    goHome,
    count: (...states) => families.reduce((n, f) => n + (states.includes(f.state) ? f.members.length : 0), 0),
    rewire(next) {
      net = next;
      const linked = net.door && net.has(...net.door) ? reachable(net, net.door).from : null;
      for (const family of families) {
        if (family.state === "in") {
          family.route = [{ to: net.gate, enter: true }];
          continue;
        }
        if (family.state === "exit") continue;
        const blocked = family.route.some((leg) => leg.cell && !net.has(...leg.cell)) || (family.cell && !net.has(...family.cell));
        const here = linked && standing(family);
        if (here && !linked.has(cellKey(...here)) && family.state === "zoo") {
          goHome(family);
          continue;
        }
        if (family.state === "leave") {
          if (!blocked) continue;
          family.state = "zoo";
          goHome(family);
        } else if (blocked || (family.stop && !net.stops().some((s) => s.id === family.stop.id))) {
          family.wait = 0;
          family.glance = null;
          choose(family);
        }
      }
    },
    clear() {
      families.length = 0;
      for (const p of people) Object.assign(p, { family: null, st: "off", sitting: false });
    },
    step(dt, { rush = () => 1, passers = [], ...events } = {}) {
      for (const family of families) {
        const hurry = rush(family);
        if (family.state === "zoo" && (family.stay -= dt) <= 0 && seenEnough(family)) goHome(family);
        lead(family, dt, hurry, events);
        settle(family, dt, hurry);
      }
      if (net) keepApart(dt, passers);
      for (let i = families.length - 1; i >= 0; i--) {
        if (families[i].state !== "off") continue;
        for (const index of families[i].members) Object.assign(people[index], { family: null, st: "off", sitting: false });
        families.splice(i, 1);
      }
    },
  };
}
