import test from "node:test";
import assert from "node:assert/strict";
import { BAG_OF, MY_QUEUE, createFeeding, handFor, likesCarrots, stoopFor } from "../look-test/feeding.js";

const table = ({ herd = ["cabra", "oveja"], arrives = () => true } = {}) => {
  const log = [];
  const feeding = createFeeding({
    find: (guest, tried) => herd.find((one) => !tried.has(one)) ?? null,
    call: (beast) => log.push("call " + beast),
    near: arrives,
    free: (beast) => log.push("free " + beast),
    bite: (beast) => log.push("bite " + beast),
  });
  return { feeding, log };
};
const serve = (feeding, guest, seconds) => {
  let t = 0;
  while (t < seconds && feeding.step(guest, 0.05)) t += 0.05;
  return t;
};

test("no predator or shy animal takes carrots from a hand", () => {
  for (const sp of ["leon", "tigre", "lobo", "cocodrilo", "pangolin", "oso"]) assert.equal(likesCarrots(sp), false);
  assert.ok(likesCarrots("cabra") && likesCarrots("jirafa"));
});

test("a bag is eaten one carrot at a time and then it is over", () => {
  const { feeding, log } = table();
  const guest = { treats: BAG_OF };
  const took = serve(feeding, guest, 60);
  assert.equal(guest.treats, 0);
  assert.equal(log.filter((line) => line.startsWith("bite")).length, BAG_OF);
  assert.ok(took > 7 && took < 10, `${took}`);
  assert.equal(feeding.of(guest), null);
});

test("the one that never comes is let go and another is called", () => {
  const { feeding, log } = table({ arrives: (beast) => beast === "oveja" });
  const guest = { treats: 1 };
  serve(feeding, guest, 60);
  assert.deepEqual(log, ["call cabra", "free cabra", "call oveja", "bite oveja", "free oveja"]);
});

test("with nobody to feed the family keeps its carrots and moves on", () => {
  const { feeding } = table({ herd: [] });
  const guest = { treats: 2 };
  assert.equal(feeding.step(guest, 0.05), false);
  assert.equal(guest.treats, 2);
});

test("leaving halfway frees the animal", () => {
  const { feeding, log } = table();
  const guest = { treats: 3 };
  feeding.step(guest, 0.05);
  feeding.drop(guest);
  assert.deepEqual(log, ["call cabra", "free cabra"]);
});

test("a tall animal bows more and a hand goes down for a small one", () => {
  assert.ok(stoopFor(4) > stoopFor(1.6));
  assert.equal(handFor(0.5), "feedLow");
  assert.equal(handFor(2), "feed");
});

test("every carrot the player taps is eaten by the same animal, and fast", () => {
  const { feeding, log } = table();
  const guest = { treats: 6, stays: true };
  let t = 0;
  while (guest.treats > 0 && t < 30) {
    feeding.step(guest, 0.05);
    t += 0.05;
  }
  assert.equal(log.filter((line) => line === "bite cabra").length, 6);
  assert.equal(log.filter((line) => line.startsWith("call")).length, 1);
  assert.ok(t < 4, `${t}`);
});

test("the animal waits for one more carrot before it leaves the player", () => {
  const { feeding, log } = table();
  const guest = { treats: 1, stays: true };
  serve(feeding, guest, 2);
  assert.equal(guest.treats, 0);
  assert.ok(!log.includes("free cabra"));
  guest.treats = 1;
  serve(feeding, guest, 1.5);
  assert.equal(log.filter((line) => line === "bite cabra").length, 2);
  serve(feeding, guest, 6);
  assert.ok(log.includes("free cabra"));
});

test("a full queue from the player is never thrown away", () => {
  const { feeding } = table();
  const guest = { treats: MY_QUEUE, stays: true };
  serve(feeding, guest, 60);
  assert.equal(guest.treats, 0);
});

const walking = (speed, treats) => {
  let away = 8;
  const log = [];
  const feeding = createFeeding({
    find: (guest, tried) => ["cebra"].find((one) => !tried.has(one)) ?? null,
    call: () => {},
    near: () => (away -= speed * 0.05) < 1,
    free: () => {},
    bite: () => log.push("bite"),
    toss: () => log.push("toss"),
  });
  const guest = { treats, stays: true };
  let t = 0;
  while (guest.treats > 0 && t < 30) {
    feeding.step(guest, 0.05);
    t += 0.05;
  }
  return { t, log };
};

test("one tap waits for the animal to come to the hand, and a stuck one still gets its food", () => {
  assert.deepEqual(walking(4, 1).log, ["bite"]);
  const stuck = walking(0, 1);
  assert.deepEqual(stuck.log, ["toss"]);
  assert.ok(stuck.t < 3, String(stuck.t));
});

test("eight taps in a row are eight meals in under two seconds, near or far", () => {
  for (const speed of [0, 4, 200]) {
    const { t, log } = walking(speed, 8);
    assert.equal(log.length, 8);
    assert.ok(t < 2, speed + ": " + t);
  }
});

test("by hand, once a kind has eaten the next carrot goes to the one still waiting", () => {
  const ate = new Set();
  const herd = ["gacela", "cebra"];
  const feeding = createFeeding({
    find: (guest, tried) => herd.filter((one) => !tried.has(one)).sort((a, b) => ate.has(a) - ate.has(b))[0] ?? null,
    call: () => {},
    near: () => true,
    free: () => {},
    bite: (beast) => ate.add(beast),
    passOn: (beast) => ate.has(beast) && herd.some((one) => !ate.has(one)),
  });
  serve(feeding, { treats: 2, stays: true }, 20);
  assert.deepEqual([...ate], ["gacela", "cebra"]);
});
