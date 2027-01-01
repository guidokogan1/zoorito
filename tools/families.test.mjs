import test from "node:test";
import assert from "node:assert/strict";
import { createFamilies } from "../look-test/families.js";

const T = 2;
const seeded = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const worldOf = (paths, stops = []) => {
  const open = new Set(paths.map(String));
  const at = (c, r) => [c * T, r * T];
  return { cells: paths, has: (c, r) => open.has(c + "," + r), at, stops: () => stops, gate: [8, 20], door: [4, 9] };
};
const ring = [];
for (let c = 0; c < 10; c++) for (let r = 0; r < 10; r++) if (c === 0 || r === 0 || c === 9 || r === 9 || c === 4) ring.push([c, r]);
const stops = [
  { id: "a", about: "a", c: 0, r: 4, face: [4, 8] },
  { id: "b", about: "b", c: 9, r: 2, face: [14, 4] },
  { id: "banco", about: "banco", c: 4, r: 4, face: [10, 8], seats: [[10, 7.6, 1], [10, 8.4, 1]] },
];

function stroll({ seconds = 240, change } = {}) {
  const people = Array.from({ length: 40 }, () => ({}));
  const crowd = createFamilies(people, seeded(77));
  crowd.clear();
  crowd.rewire(worldOf(ring, stops));
  const seen = { jump: 0, lonely: 0, entries: 0, sat: 0, homes: 0 };
  const dt = 1 / 30;
  for (let t = 0; t < seconds; t += dt) {
    if (Math.floor(t / 6) !== Math.floor((t - dt) / 6)) crowd.spawn(4, 40, 30);
    change?.(crowd, t, dt);
    const before = people.map((p) => (p.family ? [p.family, p.lx, p.lz] : null));
    crowd.step(dt, { onEnter: () => seen.entries++ });
    people.forEach((p, i) => {
      if (before[i] && !p.family) seen.homes++;
      if (!p.family || before[i]?.[0] !== p.family) return;
      seen.jump = Math.max(seen.jump, Math.hypot(p.lx - before[i][1], p.lz - before[i][2]) / dt);
      if (p.sitting) seen.sat++;
      if (!p.kid) return;
      const adults = p.family.members.map((m) => people[m]).filter((m) => !m.kid);
      seen.lonely = Math.max(seen.lonely, Math.min(...adults.map((a) => Math.hypot(a.lx - p.lx, a.lz - p.lz))));
    });
  }
  return seen;
}

test("nobody jumps, children stay with an adult, families go home", () => {
  const seen = stroll();
  assert.ok(seen.jump < 5, `fastest step ${seen.jump}`);
  assert.ok(seen.lonely < 2.4, `child ${seen.lonely} away from an adult`);
  assert.ok(seen.entries > 20);
  assert.ok(seen.sat > 0);
  assert.ok(seen.homes > 20);
});

test("removing and adding paths under the crowd never teleports anyone", () => {
  const cut = ring.filter(([c, r]) => c !== 4 && !(c === 0 && r > 2 && r < 6));
  const seen = stroll({ change: (crowd, t, dt) => {
    if (Math.floor(t / 9) !== Math.floor((t - dt) / 9)) crowd.rewire(worldOf(Math.floor(t / 9) % 2 ? cut : ring, stops));
  } });
  assert.ok(seen.jump < 5, `fastest step ${seen.jump}`);
  assert.ok(seen.lonely < 2.4, `child ${seen.lonely} away from an adult`);
});

test("without any path families still walk home", () => {
  const seen = stroll({ change: (crowd, t, dt) => {
    if (t > 60 && t - dt <= 60) crowd.rewire({ ...worldOf([]), door: null });
  } });
  assert.ok(seen.homes > 10);
  assert.ok(seen.jump < 5);
});

test("people do not walk through each other or through lamps", () => {
  const people = Array.from({ length: 40 }, () => ({}));
  const crowd = createFamilies(people, seeded(31));
  const lamp = [0.7, 6, 0.12, "farol"];
  crowd.clear();
  crowd.rewire({ ...worldOf(ring, stops), things: () => [lamp] });
  let [close, pairs, inLamp] = [0, 0, 0];
  for (let i = 0; i < 180 * 30; i++) {
    if (i % 180 === 0) crowd.spawn(4, 40, 30);
    crowd.step(1 / 30);
    const out = people.filter((p) => p.family && !p.sitting);
    out.forEach((a, n) => {
      if (Math.hypot(a.lx - lamp[0], a.lz - lamp[1]) < 0.2) inLamp++;
      out.slice(0, n).forEach((b) => {
        pairs++;
        if (Math.hypot(a.lx - b.lx, a.lz - b.lz) < 0.3) close++;
      });
    });
  }
  assert.ok(close / pairs < 0.0005, `${close} of ${pairs}`);
  assert.ok(inLamp < 30, `${inLamp} frames inside the lamp`);
});

test("a family with little time still sees one pen before going home", () => {
  const road = Array.from({ length: 24 }, (_, c) => [c, 9]);
  const pen = { id: "lejos", about: "lejos", c: 23, r: 9, face: [46, 12] };
  const crowd = createFamilies(Array.from({ length: 8 }, () => ({})), seeded(5));
  crowd.clear();
  crowd.rewire(worldOf(road, [pen]));
  const family = crowd.spawn(4, 8, 10);
  let left = null;
  for (let t = 0; t < 120 && family.state !== "off"; t += 1 / 30) {
    crowd.step(1 / 30);
    if (left === null && family.state === "leave") left = family.looked === true;
  }
  assert.equal(left, true);
  assert.equal(family.state, "off");
});

test("a family that crosses a strolling animal stops to look at it once", () => {
  const people = Array.from({ length: 12 }, () => ({}));
  const crowd = createFamilies(people, seeded(5));
  crowd.clear();
  const hen = { about: "suelto1", at: [8, 9], r: 0.3, seen: (seconds) => looks.push(seconds) };
  const looks = [];
  crowd.rewire({ ...worldOf(ring, stops), sights: () => [hen] });
  crowd.spawn(1, 200, 6);
  let watching = 0;
  for (let t = 0; t < 120; t += 1 / 30) {
    crowd.step(1 / 30);
    const [family] = crowd.families;
    if (family?.glance === hen.at) watching += 1 / 30;
  }
  assert.equal(looks.length, 1);
  assert.ok(watching > 3.5 && watching < 7.5, `${watching}`);
});

test("a family buys one bag at the stand and then goes to a pen where it can feed", () => {
  const people = Array.from({ length: 12 }, () => ({}));
  const crowd = createFamilies(people, seeded(9));
  crowd.clear();
  const withStand = stops.map((stop, i) => (i ? { ...stop, rail: stop.face, pen: i } : { ...stop, sells: true }));
  const bought = [];
  crowd.rewire({ ...worldOf(ring, withStand), feeds: () => true });
  crowd.spawn(1, 200, 6);
  const [family] = crowd.families;
  const fed = [];
  const onStop = (f) => {
    if (f.stop.sells && !f.bought) Object.assign(f, { bought: true, treats: 3, seen: [] }), bought.push(f);
    else if (f.treats > 0) fed.push(f.stop.pen);
  };
  for (let t = 0; t < 240 && !fed.length; t += 1 / 30) crowd.step(1 / 30, { onStop });
  assert.equal(bought.length, 1);
  assert.ok(fed.length && family.treats === 3);
});

test("after two sights a family heads for a free bench", () => {
  const pens = Array.from({ length: 8 }, (_, i) => ({ id: "pen" + i, about: "pen" + i, c: i + 1, r: 0, face: [i * 2 + 2, -4] }));
  const people = Array.from({ length: 4 }, () => ({}));
  const crowd = createFamilies(people, seeded(5));
  crowd.rewire(worldOf(ring, [...pens, stops[2]]));
  const family = crowd.spawn(4, 1e5, 4);
  const visits = [];
  let last = null;
  for (let t = 0; t < 900; t += 1 / 20) {
    crowd.step(1 / 20, {});
    if (family.stop && family.stop.id !== last) visits.push((last = family.stop.id));
  }
  const sits = visits.filter((id) => id === "banco").length;
  assert.ok(sits >= visits.length / 6, `${sits} of ${visits.length}`);
  assert.ok(sits <= visits.length / 2, `${sits} of ${visits.length}`);
});

test("with food in hand a family goes first to the animals that still have not eaten", () => {
  const people = Array.from({ length: 12 }, () => ({}));
  const crowd = createFamilies(people, seeded(9));
  crowd.clear();
  const pens = stops.map((stop, i) => ({ ...stop, rail: stop.face, pen: i }));
  const last = pens.length - 1;
  crowd.rewire({ ...worldOf(ring, pens), feeds: () => true, craves: (stop) => stop.pen === last });
  crowd.spawn(1, 200, 6);
  const [family] = crowd.families;
  Object.assign(family, { treats: 3, bought: true });
  const visited = [];
  for (let t = 0; t < 240 && !visited.length; t += 1 / 30) crowd.step(1 / 30, { onStop: (f) => visited.push(f.stop.pen) });
  assert.equal(visited[0], last);
});

test("cutting the road sends home whoever was left on the far side", () => {
  const people = Array.from({ length: 40 }, () => ({}));
  const crowd = createFamilies(people, seeded(9));
  crowd.clear();
  crowd.rewire(worldOf(ring, stops));
  for (let i = 0; i < 90 * 30; i++) {
    if (i % 180 === 0) crowd.spawn(4, 400, 30);
    crowd.step(1 / 30);
  }
  const whole = worldOf(ring, stops);
  const [dc, dr] = whole.door;
  const near = ring.filter(([c, r]) => Math.abs(c - dc) + Math.abs(r - dr) <= 2);
  const far = ring.filter(([c, r]) => Math.abs(c - dc) + Math.abs(r - dr) >= 5);
  const away = crowd.families.filter((f) => f.state === "zoo" && f.cell && far.some(([c, r]) => c === f.cell[0] && r === f.cell[1]));
  assert.ok(away.length > 0);
  crowd.rewire(worldOf([...near, ...far], stops));
  assert.ok(away.every((f) => f.state === "leave"));
});
