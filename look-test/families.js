const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const LANE = 0.42;
const ABREAST = 0.3;
const ROW = 0.8;
const SHOULDER = 0.62;
const MIXES = [["adult"], ["adult", "adult"], ["adult", "kid"], ["adult", "kid", "adult"], ["adult", "kid", "adult", "kid"]];
const ODDS = [0.24, 0.24, 0.22, 0.2, 0.1];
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

export function createFamilies(people, random = Math.random) {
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
    family.route = cells.map((cell) => ({ cell, to: net.at(...cell) }));
  }

  function standing(family) {
    const ahead = family.route[0]?.cell;
    if (ahead && net.has(...ahead)) return ahead;
    if (family.cell && net.has(...family.cell)) return family.cell;
    return nearestCell(family.x, family.z);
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
    const close = open.sort((a, b) => near(a) - near(b)).slice(0, random() < 0.7 ? 6 : open.length);
    const stop = close.length ? close[Math.floor(random() * close.length)] : null;
    const goal = stop ? [stop.c, stop.r] : cells[Math.floor(random() * cells.length)];
    follow(family, wayBack(from, goal));
    if (!stop) return;
    family.stop = stop;
    family.seen = [...family.seen, stop.about].slice(-4);
  }

  function goHome(family) {
    if (family.state === "leave" || family.state === "exit") return;
    family.state = "leave";
    family.stop = null;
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
      state: "in", members: [], stay, reach, x: gx, z: gz + reach, turn: Math.PI, wait: 0, stop: null, seen: [], cell: null,
      pace: between(1.3, 1.65) * (mix.includes("kid") ? 0.94 : 1), hurry: Math.max(1, Math.min(1.7, reach / 14)), route: [{ to: [gx, gz], enter: true }],
    };
    family.trail = [{ x: gx, z: gz + reach + 4, d: 0 }, { x: gx, z: gz + reach, d: 4 }];
    family.gone = 4;
    mix.forEach((kind, slot) => {
      const index = free.splice(Math.floor(random() * free.length), 1)[0];
      const person = people[index];
      const [x, z, turn] = place(family, slot, mix.length);
      Object.assign(person, { family, kid: kind === "kid", st: "in", lx: x, lz: z, turn, sitting: false });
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
    const [fx, fz] = [stop.face[0] - family.x, stop.face[1] - family.z];
    const far = Math.hypot(fx, fz) || 1;
    const across = (slot - (size - 1) / 2) * SHOULDER;
    return [family.x + (fx / far) * 0.45 - (fz / far) * across, family.z + (fz / far) * 0.45 + (fx / far) * across, Math.atan2(fx, fz)];
  }

  function lead(family, dt, rush, { onEnter, reach }) {
    if (family.wait > 0) {
      family.wait -= dt * rush;
      return;
    }
    let left = family.pace * dt * rush * (family.state === "in" ? family.hurry : 1);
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
        family.wait = between(...(family.stop.seats ? [7, 13] : [3.5, 8]));
      } else choose(family);
    }
  }

  function settle(family, dt, rush) {
    const size = family.members.length;
    const stopped = family.wait > 0 && family.stop?.done;
    family.members.forEach((index, slot) => {
      const p = people[index];
      const [x, z, turn, seat] = stopped ? gather(family, slot, size) : place(family, slot, size);
      const [dx, dz] = [x - p.lx, z - p.lz];
      const far = Math.hypot(dx, dz);
      const step = Math.min(far, family.pace * 1.7 * rush * dt * (family.state === "in" ? family.hurry : 1));
      if (far > 1e-6) {
        p.lx += (dx / far) * step;
        p.lz += (dz / far) * step;
      }
      const goal = far > 0.12 ? Math.atan2(dx, dz) : turn;
      const off = Math.atan2(Math.sin(goal - p.turn), Math.cos(goal - p.turn));
      p.turn += off * Math.min(1, dt * 9);
      p.sitting = !!seat && far - step < 0.05;
      p.seatTurn = turn;
      p.st = family.state;
    });
  }

  return {
    families,
    spawn,
    goHome,
    count: (...states) => families.reduce((n, f) => n + (states.includes(f.state) ? f.members.length : 0), 0),
    rewire(next) {
      net = next;
      for (const family of families) {
        if (family.state === "in") {
          family.route = [{ to: net.gate, enter: true }];
          continue;
        }
        if (family.state === "exit") continue;
        const blocked = family.route.some((leg) => leg.cell && !net.has(...leg.cell)) || (family.cell && !net.has(...family.cell));
        if (family.state === "leave") {
          if (!blocked) continue;
          family.state = "zoo";
          goHome(family);
        } else if (blocked || (family.stop && !net.stops().some((s) => s.id === family.stop.id))) {
          family.wait = 0;
          choose(family);
        }
      }
    },
    clear() {
      families.length = 0;
      for (const p of people) Object.assign(p, { family: null, st: "off", sitting: false });
    },
    step(dt, { rush = () => 1, ...events } = {}) {
      for (const family of families) {
        const hurry = rush(family);
        if (family.state === "zoo" && (family.stay -= dt) <= 0) goHome(family);
        lead(family, dt, hurry, events);
        settle(family, dt, hurry);
      }
      for (let i = families.length - 1; i >= 0; i--) {
        if (families[i].state !== "off") continue;
        for (const index of families[i].members) Object.assign(people[index], { family: null, st: "off", sitting: false });
        families.splice(i, 1);
      }
    },
  };
}
