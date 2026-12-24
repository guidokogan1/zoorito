const MARGIN = 0.14;
const STUCK = 0.9;
const STROLL = 1.2;
const TURNABLE = 0.75;

function spanOf(body, turn) {
  const s = Math.sin(turn);
  const c = Math.cos(turn);
  const side = (k) => body.side * Math.abs(k);
  const reach = (along, across) => [
    Math.min(along * body.front, -along * body.rear) - side(across),
    Math.max(along * body.front, -along * body.rear) + side(across),
  ];
  return [reach(s, c), reach(c, s)];
}

const within = (value, low, high) => (low > high ? (low + high) / 2 : Math.min(high, Math.max(low, value)));

export function fitPoint([x0, z0, x1, z1], body, turn, x, z) {
  const [[left, right], [back, front]] = spanOf(body, turn);
  return [within(x, x0 + MARGIN - left, x1 - MARGIN - right), within(z, z0 + MARGIN - back, z1 - MARGIN - front)];
}

export function cramped([x0, z0, x1, z1], body) {
  const length = body.front + body.rear;
  const [short, long] = [x1 - x0, z1 - z0].sort((a, b) => a - b);
  return long < length + STROLL || short < length * TURNABLE;
}

export function canFace([x0, z0, x1, z1], body, from, to) {
  const swing = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  for (let i = 0; i <= 8; i++) {
    const [[left, right], [back, front]] = spanOf(body, from + (swing * i) / 8);
    if (right - left + 2 * MARGIN > x1 - x0 || front - back + 2 * MARGIN > z1 - z0) return false;
  }
  return true;
}

export function reachable(room, body, from, [x, z]) {
  const headingTo = (to) => Math.atan2(to[0] - from.x, to[1] - from.z);
  let to = [x, z];
  for (let i = 0; i < 6; i++) {
    const turn = headingTo(to);
    const next = fitPoint(room, body, turn, x, z);
    const change = headingTo(next) - turn;
    if (Math.abs(Math.atan2(Math.sin(change), Math.cos(change))) < 0.2) return next;
    to = next;
  }
  return null;
}

export function overhang([x0, z0, x1, z1], body, turn, x, z) {
  const [[left, right], [back, front]] = spanOf(body, turn);
  return Math.max(0, x0 - x - left, x + right - x1, z0 - z - back, z + front - z1);
}

export function stayInside(b, room, body, dt) {
  const { position, rotation } = b.root;
  const tight = ([x0, z0, x1, z1], turn) => {
    const [[left, right], [back, front]] = spanOf(body, turn);
    return Math.max(0, right - left + 2 * MARGIN - (x1 - x0)) + Math.max(0, front - back + 2 * MARGIN - (z1 - z0));
  };
  if (!b.v && tight(room, rotation.y) > 0.01) {
    const step = Math.min(0.2, dt * 1.6);
    const axis = room[2] - room[0] > room[3] - room[1] ? Math.PI / 2 : 0;
    const off = Math.atan2(Math.sin(2 * (axis - rotation.y)), Math.cos(2 * (axis - rotation.y))) / 2;
    rotation.y += Math.sign(off) * Math.min(Math.abs(off), step);
  }
  const [x, z] = fitPoint(room, body, rotation.y, position.x, position.z);
  const [dx, dz] = [x - position.x, z - position.z];
  const far = Math.hypot(dx, dz);
  if (far > 1e-5) {
    const step = Math.min(far, dt * (2.4 + far * 6));
    position.x += (dx / far) * step;
    position.z += (dz / far) * step;
  }
  const moved = b.was ? Math.hypot(position.x - b.was[0], position.z - b.was[1]) : 1;
  b.still = b.v > 0 && moved < b.v * dt * 0.25 ? (b.still || 0) + dt : 0;
  b.was = [position.x, position.z];
  if (b.still > STUCK) {
    b.still = 0;
    b.plan = null;
  }
}
