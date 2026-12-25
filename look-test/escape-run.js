const CLIMB_UP = 1.1;
const CLIMB_TOP = 0.35;
const CLIMB_DOWN = 0.8;
const HOP_TIME = 0.9;
const REST_SPEED = 0.3;
const BURST_SPEED = 0.62;
const SPOOK_SPEED = 1.5;
const DOUBLE_TAP_WINDOW = 0.6;

const smooth = (u) => u * u * (3 - 2 * u);

export function hopApex(fenceHeight, size) {
  return Math.max(fenceHeight + 0.45, 0.35 * size);
}

export function escapeSeconds(route, { move, runSpeed, tile }) {
  const pace = (BURST_SPEED * move.burst + REST_SPEED * move.rest) / (move.burst + move.rest);
  const crossings = route.reduce((t, step) => t + (step.kind === "hop" ? HOP_TIME : step.kind === "climb" ? CLIMB_UP + CLIMB_TOP + CLIMB_DOWN : 0), 0);
  return ((route.length - 1) * tile) / (runSpeed * move.speed * pace) + crossings;
}

export function longWayOut({ start, goals, spots, find, seconds, least, random = Math.random }) {
  const straight = find(start, goals);
  if (!straight) return null;
  let route = straight;
  let lap = [straight[0]];
  let at = start;
  for (let tries = 0; tries < 8 && spots.length && seconds(route) < least; tries++) {
    const spot = [1, 2, 3].map(() => spots[Math.floor(random() * spots.length)]).reduce((a, b) => (Math.hypot(b[0] - at[0], b[1] - at[1]) > Math.hypot(a[0] - at[0], a[1] - at[1]) ? b : a));
    const leg = find(at, [spot]);
    const rest = leg && find(spot, goals);
    if (!rest || leg.length < 2) continue;
    lap = [...lap, ...leg.slice(1)];
    at = spot;
    route = [...lap, ...rest.slice(1)];
  }
  return route;
}

export function createEscapeRun({ route, toWorld, move, runSpeed, size, tile }) {
  const cells = route.map((step) => ({ ...step, point: toWorld(step.c, step.r) }));
  const state = {
    index: 0,
    progress: 0,
    clock: 0,
    bursting: true,
    phaseClock: 0,
    spooked: 0,
    lastHit: -Infinity,
    done: false,
    motion: "run",
    x: cells[0].point[0],
    z: cells[0].point[1],
    y: 0,
    heading: 0,
    crossingClock: 0,
  };

  function currentSpeed() {
    const base = runSpeed * move.speed * (state.bursting ? BURST_SPEED : REST_SPEED);
    return base * (state.spooked > 0 ? SPOOK_SPEED : 1);
  }

  function tickStamina(dt) {
    state.phaseClock += dt;
    const limit = state.bursting ? move.burst : move.rest;
    if (state.phaseClock >= limit) {
      state.phaseClock = 0;
      state.bursting = !state.bursting;
    }
    if (state.spooked > 0) state.spooked = Math.max(0, state.spooked - dt);
  }

  function place(from, to, u, y, motion) {
    state.x = from[0] + (to[0] - from[0]) * u;
    state.z = from[1] + (to[1] - from[1]) * u;
    state.y = y;
    state.motion = motion;
    const dx = to[0] - from[0];
    const dz = to[1] - from[1];
    if (dx || dz) state.heading = Math.atan2(dx, dz);
  }

  function crossingDuration(kind) {
    if (kind === "hop") return HOP_TIME;
    if (kind === "climb") return CLIMB_UP + CLIMB_TOP + CLIMB_DOWN;
    return 0;
  }

  function placeCrossing(from, to, step) {
    const t = state.crossingClock;
    if (step.kind === "hop") {
      const u = Math.min(1, t / HOP_TIME);
      place(from, to, u, 4 * hopApex(step.height, size) * u * (1 - u), "hop");
      return;
    }
    if (t < CLIMB_UP) {
      place(from, to, (t / CLIMB_UP) * 0.5, step.height * smooth(t / CLIMB_UP), "climb");
    } else if (t < CLIMB_UP + CLIMB_TOP) {
      place(from, to, 0.5, step.height, "climb");
    } else {
      const u = (t - CLIMB_UP - CLIMB_TOP) / CLIMB_DOWN;
      place(from, to, 0.5 + 0.5 * Math.min(1, u), step.height * (1 - smooth(Math.min(1, u))), "climb");
    }
  }

  function advance(dt) {
    if (state.done) return state;
    state.clock += dt;
    tickStamina(dt);
    let remaining = dt;
    while (remaining > 0 && !state.done) {
      const step = cells[state.index + 1];
      if (!step) {
        state.done = true;
        break;
      }
      const from = cells[state.index].point;
      const to = step.point;
      const duration = crossingDuration(step.kind);
      if (duration) {
        const need = duration - state.crossingClock;
        const used = Math.min(remaining, need);
        state.crossingClock += used;
        remaining -= used;
        placeCrossing(from, to, step);
        if (state.crossingClock >= duration) {
          state.index += 1;
          state.crossingClock = 0;
          state.progress = 0;
          state.y = 0;
        }
        continue;
      }
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || tile;
      const travel = currentSpeed() * remaining;
      const left = length * (1 - state.progress);
      if (travel >= left) {
        remaining -= currentSpeed() > 0 ? left / currentSpeed() : remaining;
        state.index += 1;
        state.progress = 0;
        place(from, to, 1, 0, state.bursting ? "run" : "trot");
      } else {
        state.progress += travel / length;
        remaining = 0;
        place(from, to, state.progress, 0, state.bursting ? "run" : "trot");
      }
    }
    return state;
  }

  function tap() {
    if (state.done) return "none";
    if (!state.bursting) return "caught";
    if (state.clock - state.lastHit <= DOUBLE_TAP_WINDOW) return "caught";
    state.lastHit = state.clock;
    return "hit";
  }

  function spook() {
    state.spooked = 1;
  }

  return { state, advance, tap, spook };
}
