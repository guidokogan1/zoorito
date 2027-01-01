export const STROLLERS = Object.freeze([
  "gallina", "conejo", "pavoreal", "carpincho", "oveja", "cabra", "cerdo", "alpaca", "llama", "pony", "burro", "ciervo", "reno", "tortuga", "pinguino",
]);
export const PER_HERD = 3;
const LEAST_OUT = 4;
const MOST_OUT = 12;
const CELLS_EACH = 120;
const OUTING = [55, 95];
const PAUSE = [2.5, 6];
const JITTER = 0.42;
const NEAR = 0.32;
const TURN = 4.2;
const DOOR_REACH = 2.6;
const WANTED = [3, 8];
const POSES_EVERY = 14;
const HEEL = 5.2;
const AT_HEEL = 0.28;
const REROUTE = 0.6;
const STRAIGHT = 2.4;

export const canStroll = (sp) => STROLLERS.includes(sp);

export const mostOut = (cells) => Math.max(LEAST_OUT, Math.min(MOST_OUT, Math.floor(cells / CELLS_EACH)));

export function whoGoesNext(herds, outNow, cells) {
  const total = herds.reduce((sum, { out }) => sum + out.length, 0);
  if (outNow === false || total >= mostOut(cells)) return null;
  const ready = herds.filter(({ out, home }) => home.length && out.length < PER_HERD).sort((a, b) => a.out.length - b.out.length);
  return ready[0]?.home[0] ?? null;
}

export function nextSpot(cells, { from, busy = [], shown = () => false, random = Math.random, tries = 8 }) {
  let best = null;
  for (let i = 0; i < tries && cells.length; i++) {
    const cell = cells[Math.floor(random() * cells.length)];
    const far = Math.abs(cell[0] - from[0]) + Math.abs(cell[1] - from[1]);
    if (!far) continue;
    const off = Math.max(0, WANTED[0] - far, far - WANTED[1]);
    const crowded = busy.some(([c, r]) => Math.abs(c - cell[0]) + Math.abs(r - cell[1]) < 4);
    const score = (shown(...cell) ? 2 : 0) - off - (crowded ? 4 : 0) + random();
    if (!best || score > best.score) best = { cell, score };
  }
  return best?.cell ?? null;
}

export function createStroll({ x, z, heading, pace, tile, toWorld, cellAt, route, goals, homeCells, isOpen, grazes = () => false, showsOff = false, random = Math.random }) {
  const between = ([a, b]) => a + random() * (b - a);
  const state = { x, z, heading, moving: false, act: "Idle", phase: "out", left: between(OUTING), wait: 0, goal: null, door: null, lost: false, done: false, speed: 0, posed: 0 };
  let legs = [];
  let doors = [];
  let offer = null;
  let leader = null;
  let reroute = 0;

  const follow = (steps) => {
    doors = [];
    legs = steps.slice(1).map((step, i, rest) => {
      const [px, pz] = toWorld(step.c, step.r);
      const before = steps[i];
      const tight = step.kind === "gate" || rest[i + 1]?.kind === "gate" || rest[i + 1] === undefined;
      if (step.kind === "gate") {
        const [bx, bz] = toWorld(before.c, before.r);
        const outside = state.phase === "home" ? [before.c, before.r] : [step.c, step.r];
        doors.push({ at: [(px + bx) / 2, (pz + bz) / 2], outside });
      }
      const loose = tight ? 0 : JITTER * tile * 0.5;
      return { cell: [step.c, step.r], gate: step.kind === "gate", x: px + (random() * 2 - 1) * loose, z: pz + (random() * 2 - 1) * loose };
    });
  };

  const goHome = () => {
    state.phase = "home";
    leader = null;
    offer = null;
    state.facing = null;
    state.goal = null;
    state.wait = 0;
    const way = route(cellAt(state.x, state.z), homeCells());
    if (!way) {
      state.lost = true;
      return;
    }
    follow(way);
  };

  const goSomewhere = () => {
    const here = cellAt(state.x, state.z);
    const goal = goals(here, state.phase);
    const way = goal && route(here, [goal]);
    if (!way) {
      if (state.phase === "out") state.lost = true;
      else state.wait = between(PAUSE);
      return;
    }
    state.goal = goal;
    follow(way);
  };

  const rest = () => {
    state.goal = null;
    state.moving = false;
    if (offer) {
      Object.assign(state, { wait: offer.seconds, act: "Nibble", facing: offer.hand });
      offer = null;
      return;
    }
    if (state.phase === "out") state.phase = "about";
    state.wait = between(PAUSE);
    const showing = showsOff && random() < 0.5;
    if (showing) state.wait += 4;
    state.act = !showing && grazes(...cellAt(state.x, state.z)) ? "Eating" : "Idle";
  };

  const nearDoor = () => {
    const close = doors.find(({ at: [dx, dz] }) => Math.hypot(dx - state.x, dz - state.z) < DOOR_REACH);
    state.door = close?.outside ?? null;
  };

  const heel = (dt) => {
    const far = Math.hypot(leader[0] - state.x, leader[1] - state.z);
    state.wait = 0;
    state.posed = POSES_EVERY;
    doors = [];
    reroute -= dt;
    if (far < AT_HEEL) {
      legs = [];
      state.speed = 0;
      state.moving = false;
      state.act = "Idle";
      turnTo(Math.atan2(leader[2] - state.x, leader[3] - state.z), dt);
      return false;
    }
    if (far < STRAIGHT && isOpen(...cellAt(leader[0], leader[1]))) legs = [{ cell: cellAt(leader[0], leader[1]), x: leader[0], z: leader[1] }];
    else if (reroute <= 0 || !legs.length) {
      reroute = REROUTE;
      const way = route(cellAt(state.x, state.z), [cellAt(leader[0], leader[1])]);
      if (way) follow(way);
    }
    if (!legs.length) {
      state.speed = 0;
      state.moving = false;
      state.act = "Idle";
    }
    return legs.length > 0;
  };

  return {
    state,
    lead(spot) {
      if (!spot && leader) {
        legs = [];
        state.goal = null;
      }
      leader = spot && state.phase === "about" ? spot : null;
      return !!leader;
    },
    get led() {
      return !!leader;
    },
    linger(seconds) {
      if (state.phase === "about") state.left = Math.max(state.left, seconds);
    },
    recall() {
      if (state.phase !== "home") goHome();
    },
    pose(seconds) {
      if (state.phase !== "about" || state.posed > 0 || (!state.goal && state.wait > seconds)) return;
      if (doors.some(({ at: [dx, dz] }) => Math.hypot(dx - state.x, dz - state.z) < DOOR_REACH)) return;
      state.moving = false;
      state.posed = POSES_EVERY;
      state.wait = Math.max(state.wait, seconds);
      state.act = "Idle";
    },
    get tasting() {
      return state.wait > 0 && state.act === "Nibble";
    },
    treat(seconds, hand, gap) {
      if (state.phase !== "about" || leader) return false;
      const [dx, dz] = [state.x - hand[0], state.z - hand[1]];
      const far = Math.hypot(dx, dz) || 1;
      const [x, z] = [hand[0] + (dx / far) * gap, hand[1] + (dz / far) * gap];
      if (!isOpen(...cellAt(x, z))) return false;
      doors = [];
      offer = { seconds, hand };
      state.wait = 0;
      legs = [{ cell: cellAt(x, z), x, z }];
      return true;
    },
    letGo() {
      offer = null;
      if (state.act === "Nibble") state.wait = Math.min(state.wait, 0.3);
    },
    advance(dt, { slow = 1 } = {}) {
      if (state.done || state.lost) return state;
      state.posed -= dt;
      nearDoor();
      if (leader && !heel(dt)) return state;
      if (state.wait > 0) {
        state.wait -= dt;
        state.speed = 0;
        if (state.phase === "about") state.left -= dt;
        if (state.facing) turnTo(Math.atan2(state.facing[0] - state.x, state.facing[1] - state.z), dt);
        if (state.wait <= 0) state.facing = null;
        return state;
      }
      if (!legs.length) {
        if (state.phase === "home") state.done = true;
        else if (state.phase === "about" && state.left <= 0) goHome();
        else goSomewhere();
        return state;
      }
      if (state.phase === "about" && !leader) state.left -= dt;
      const next = legs[0];
      if (!isOpen(...next.cell)) {
        legs = [];
        if (!isOpen(...cellAt(state.x, state.z))) state.lost = true;
        else if (state.phase === "home") goHome();
        else state.wait = 0.4;
        return state;
      }
      const [dx, dz] = [next.x - state.x, next.z - state.z];
      const far = Math.hypot(dx, dz);
      const off = turnTo(Math.atan2(dx, dz), dt);
      const wish = (leader ? Math.min(HEEL, Math.max(pace, Math.hypot(leader[0] - state.x, leader[1] - state.z) * 2.4)) : pace * slow) * (Math.abs(off) > 1.2 ? 0.25 : 1);
      state.speed += (wish - state.speed) * Math.min(1, dt * 5);
      state.moving = state.speed > 0.05;
      state.act = "Walk";
      const step = Math.min(far, state.speed * dt);
      const ahead = far < 0.7 ? 1 : 0.4;
      const [ux, uz] = [(dx / (far || 1)) * ahead + Math.sin(state.heading) * (1 - ahead), (dz / (far || 1)) * ahead + Math.cos(state.heading) * (1 - ahead)];
      const long = Math.hypot(ux, uz) || 1;
      state.x += (ux / long) * step;
      state.z += (uz / long) * step;
      if (far - step < (legs.length > 1 ? NEAR : 0.06)) {
        legs.shift();
        if (next.gate && state.phase === "out") state.phase = "about";
      }
      if (!legs.length && state.phase !== "home" && !leader) rest();
      return state;
    },
  };

  function turnTo(goal, dt) {
    const off = Math.atan2(Math.sin(goal - state.heading), Math.cos(goal - state.heading));
    state.heading += off * Math.min(1, dt * TURN);
    return off;
  }
}
