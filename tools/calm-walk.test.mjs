import test from "node:test";
import assert from "node:assert/strict";
import { createFamilies } from "../look-test/families.js";
import { goingNowhere, keepsCalm, waitForRoom } from "../look-test/spread-out.js";

const T = 2;
const DT = 1 / 30;
const seeded = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;

function pacingPerMinute(seed) {
  const cells = Array.from({ length: 10 }, (_, r) => [4, r]);
  const open = new Set(cells.map(String));
  const people = Array.from({ length: 40 }, () => ({}));
  const crowd = createFamilies(people, seeded(seed));
  crowd.clear();
  crowd.rewire({ cells, has: (c, r) => open.has(c + "," + r), at: (c, r) => [c * T, r * T], stops: () => [], gate: [8, 20], door: [4, 9] });
  const trails = new Map();
  let minutes = 0;
  let paced = 0;
  for (let t = 0; t < 200; t += DT) {
    if (Math.floor(t / 7) !== Math.floor((t - DT) / 7)) crowd.spawn(4, 90, 30);
    crowd.step(DT, {});
    for (const person of people) {
      if (!person.family) {
        trails.delete(person);
        continue;
      }
      minutes += DT / 60;
      const trail = trails.get(person) || [];
      const last = trail.at(-1);
      trail.push({ t, x: person.lx, z: person.lz, step: last ? Math.hypot(person.lx - last.x, person.lz - last.z) : 0 });
      while (t - trail[0].t > 2) trail.shift();
      const walked = trail.reduce((sum, spot) => sum + spot.step, 0);
      const gained = Math.hypot(person.lx - trail[0].x, person.lz - trail[0].z);
      if (walked > 1 && gained < walked * 0.2) {
        paced++;
        trail.length = 0;
      }
      trails.set(person, trail);
    }
  }
  return paced / minutes;
}

test("visitors do not pace up and down a dead-end path", () => {
  for (const seed of [7, 77, 777]) assert.ok(pacingPerMinute(seed) < 0.45, `seed ${seed}: ${pacingPerMinute(seed)}`);
});

const walker = () => ({ id: 1, v: 1, plan: { to: [5, 0] }, root: { position: { x: 0, z: 0 } } });

test("an animal pushed back as fast as it walks notices it is going nowhere", () => {
  const beast = walker();
  let noticed = false;
  for (let t = 0; t < 2; t += DT) noticed ||= goingNowhere(beast, DT);
  assert.ok(noticed);
});

test("an animal that advances, or stands, is left alone", () => {
  const beast = walker();
  for (let t = 0; t < 3; t += DT) {
    beast.root.position.x += beast.v * DT;
    assert.equal(goingNowhere(beast, DT), false);
  }
  beast.v = 0;
  for (let t = 0; t < 3; t += DT) assert.equal(goingNowhere(beast, DT), false);
});

test("a blocked animal rests over a second and stays calm afterwards", () => {
  const beast = walker();
  waitForRoom(beast);
  assert.ok(beast.rest > 1);
  assert.equal(beast.plan, null);
  assert.ok(keepsCalm(beast));
});
