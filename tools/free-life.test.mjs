import test from "node:test";
import assert from "node:assert/strict";
import { SP } from "../look-test/animal-catalog.js";
import { CATS } from "../look-test/content/freeplay.js";
import { freeTexts } from "../look-test/content/free-texts.js";
import { BLEND, SETTLE, beginFairPull, expertsCost, hasEnough, peoplePulled, pullOf, trackArrivals, worthOf } from "../look-test/species-pull.js";
import { pensInSight } from "../look-test/pens-in-sight.js";
import { PARTS, PART_TIME, WORKS, canPay, isOpen, layPart, openWork, workNow, worksInSight } from "../look-test/big-works.js";
import { GROVE, TASKS, ZONES, bestGrove, bestMix, bestZone, earnFame, fameCeiling, fameWaits, finishTask, settleTasks, taskNow, taskOf } from "../look-test/free-tasks.js";
import { closeDay } from "../look-test/day-balance.js";
import { COMFY, TASTES, dateKey, isGranted, surpriseFor, welcomeBack } from "../look-test/comeback.js";

const herd = (k, cnt, mood = "feliz", id = 1) => ({ k, cnt, mood, e: { id } });
const isDoor = (c, r) => r === 10 && (c === 4 || c === 5);
const road = (...cells) => Object.fromEntries(cells.map((cell) => [cell, "arena"]));

test("la variedad trae al menos el doble que repetir", () => {
  const S = { gt: 0 };
  beginFairPull(S, true);
  const same = peoplePulled(S, [herd("gallina", 30)]);
  const mixed = peoplePulled(S, ["gallina", "vaca", "oveja", "cerdo", "cabra", "burro"].map((k) => herd(k, 5)));
  assert.equal(same, 46);
  assert.ok(mixed >= same * 2, mixed + " y " + same);
});

test("los leones atraen más que las gallinas y nadie baja de cinco", () => {
  assert.ok(pullOf("leon") > pullOf("gallina") * 1.8);
  for (const sp of Object.keys(SP)) assert.ok(pullOf(sp) >= 5 && pullOf(sp) <= 12, sp);
});

test("dos corrales de la misma especie cuentan juntos", () => {
  const S = { gt: 0 };
  beginFairPull(S, true);
  assert.equal(peoplePulled(S, [herd("vaca", 4), herd("vaca", 4, "feliz", 2)]), 24);
  assert.equal(peoplePulled(S, [herd("vaca", 3), herd("vaca", 3, "regular", 2)]), 17);
  assert.ok(hasEnough([herd("vaca", 4), herd("vaca", 4)], "vaca"));
  assert.ok(!hasEnough([herd("vaca", 4)], "vaca"));
});

test("una partida guardada cambia de a poco y se le avisa una sola vez", () => {
  const S = { gt: 5000 };
  assert.equal(beginFairPull(S, false), true);
  assert.equal(beginFairPull(S, false), false);
  const zoo = [herd("gallina", 200)];
  assert.equal(peoplePulled(S, zoo), 1000);
  let before = 1000;
  for (let step = 1; step <= 60; step++) {
    S.gt = 5000 + (BLEND * step) / 60;
    const people = peoplePulled(S, zoo);
    assert.ok(people <= before && before - people < 1000 * 0.02);
    before = people;
  }
  assert.equal(before, 216);
});

test("sólo cuenta el corral al que llega el camino", () => {
  const near = { id: 1, c0: 0, r0: 4, w: 3, h: 3 };
  const far = { id: 2, c0: 8, r0: 0, w: 3, h: 3 };
  const corner = { id: 3, c0: 0, r0: 0, w: 3, h: 3 };
  const encs = [near, far, corner];
  assert.deepEqual([...pensInSight({ paths: {}, encs }, isDoor)], []);
  assert.deepEqual([...pensInSight({ paths: road("4,9", "4,8", "4,7", "4,6", "3,6", "3,3"), encs }, isDoor)], [1]);
  const seen = pensInSight({ paths: road("4,9", "4,8", "4,7", "4,6", "3,6"), encs }, isDoor);
  const S = { gt: 0 };
  beginFairPull(S, true);
  assert.equal(peoplePulled(S, [herd("vaca", 4), herd("oveja", 4, "feliz", 2)], seen), 20);
  assert.equal(worthOf(S, false), 0);
  assert.equal(worthOf(S, true), 1);
  assert.equal(worthOf({ gt: 100, fairPull: 100 }, false), 1);
});

test("los especialistas entran tarde, de a poco y nunca ahogan", () => {
  const S = { gt: 0, arrived: {} };
  trackArrivals(S, new Set(["elefante", "gallina"]));
  assert.equal(expertsCost(S, { step: 2, left: 1e6 }), 0);
  assert.equal(expertsCost(S, { step: 3, left: 1e6 }), 0);
  S.gt = SETTLE - 1;
  assert.equal(expertsCost(S, { step: 3, left: 1e6 }), 0);
  S.gt = BLEND;
  assert.equal(expertsCost(S, { step: 3, left: 1e6 }), (SP.elefante.price + SP.gallina.price) * 0.0125);
  assert.equal(expertsCost(S, { step: 3, left: 20 }), 2);
  assert.equal(expertsCost(S, { step: 3, left: -5 }), 0);
  trackArrivals(S, new Set(["gallina"]));
  assert.deepEqual(Object.keys(S.arrived), ["gallina"]);
});

const zooWith = (groups, extra = {}) => ({ groups, pairOf: () => null, groveOf: () => ({ trees: 0, bench: false }), ...extra });
const near = (k, id, c0) => ({ ...herd(k, 3), e: { id, c0, r0: 0, w: 4, h: 4 } });

test("sin el encargo no se sube, y con el encargo se sube una vez", () => {
  const S = { gt: 0, renown: 0 };
  settleTasks(S);
  assert.equal(taskOf(S), "variety");
  assert.equal(earnFame(S, 80), null);
  assert.equal(S.renown, CATS[1].at - 1);
  assert.ok(fameWaits(S));
  assert.ok(!taskNow(S, zooWith([herd("vaca", 9), herd("oveja", 2)])).done);
  assert.ok(taskNow(S, zooWith([herd("vaca", 9), herd("oveja", 2), herd("cerdo", 2)])).done);
  finishTask(S, "variety");
  assert.equal(earnFame(S, 1), 1);
  assert.equal(S.renown, 81);
  assert.equal(earnFame(S, 1e4), null);
  assert.equal(S.renown, fameCeiling(S));
});

test("los escalones ya alcanzados se dan por cumplidos", () => {
  for (let step = 0; step < CATS.length; step++) {
    const S = { gt: 0, renown: CATS[step].at };
    settleTasks(S);
    assert.equal(S.asks.length, Math.min(step, TASKS.length));
    assert.ok(fameCeiling(S) >= S.renown);
  }
});

test("una zona son tres especies de la misma tierra, cerca", () => {
  assert.equal(bestZone([near("zorro", 1, 0), near("lobo", 2, 6), near("mapache", 3, 13)]).kinds, 3);
  assert.equal(bestZone([near("zorro", 1, 0), near("lobo", 2, 6), near("mapache", 3, 40)]).kinds, 2);
  assert.equal(bestZone([near("zorro", 1, 0), near("zorro", 2, 6), near("vaca", 3, 12)]).kinds, 1);
});

test("el bosque se cuenta fuera de los corrales y con su banco", () => {
  const trees = Array.from({ length: GROVE }, (_, i) => ({ t: "pino", c: i % 3, r: Math.floor(i / 3) }));
  const { at, ...grove } = bestGrove(trees, () => false);
  assert.deepEqual(grove, { trees: GROVE, bench: false, worth: GROVE });
  assert.equal(at.length, 2);
  assert.ok(bestGrove([...trees, { t: "banco", c: 3, r: 3 }], () => false).bench);
  assert.equal(bestGrove(trees, () => true).trees, 0);
  const forest = Array.from({ length: 4000 }, (_, i) => ({ t: "pino", c: (i % 200) * 6, r: Math.floor(i / 200) * 6 }));
  const start = performance.now();
  bestGrove(forest, () => false);
  assert.ok(performance.now() - start < 2000);
});

test("la suma de los días es lo ganado menos lo gastado", () => {
  const S = { earned: 500, run: 40, fined: 0 };
  assert.equal(closeDay(S), null);
  let sum = 0;
  for (const [earned, run, fined] of [[300, 50, 0], [0, 90, 200], [1200, 100, 0]]) {
    S.earned += earned;
    S.run += run;
    S.fined += fined;
    sum += closeDay(S);
  }
  assert.equal(sum, S.earned - 500 - (S.run - 40) - S.fined);
});

const zoo = { step: 3, kinds: ["vaca", "cebra"], roomy: ["vaca", "cebra"] };

test("misma fecha, misma sorpresa, y los tres tipos aparecen", () => {
  const kinds = {};
  for (let day = 1; day <= 300; day++) {
    const today = dateKey(new Date(2027, 0, day));
    const surprise = surpriseFor(today, zoo);
    assert.deepEqual(surpriseFor(today, zoo), surprise);
    kinds[surprise.kind] = (kinds[surprise.kind] || 0) + 1;
  }
  assert.ok(["rescue", "photo", "fan"].every((kind) => kinds[kind] > 60), JSON.stringify(kinds));
});

test("faltar no castiga y atrasar el reloj no regala", () => {
  const first = welcomeBack(null, "2027-01-05", zoo);
  assert.deepEqual(first, { last: "2027-01-05", surprise: null });
  assert.equal(welcomeBack(first.last, "2027-01-05", zoo).surprise, null);
  assert.equal(welcomeBack(first.last, "2027-01-04", zoo).surprise, null);
  assert.equal(welcomeBack(first.last, "2027-01-04", zoo).last, "2027-01-05");
  assert.equal(welcomeBack(first.last, "2027-02-09", zoo).surprise.day, "2027-02-09");
});

test("cada sorpresa se cumple jugando", () => {
  assert.ok(isGranted({ kind: "photo", sp: "vaca" }, { photo: "vaca" }));
  assert.ok(!isGranted({ kind: "photo", sp: "vaca" }, { photo: "cebra" }));
  assert.ok(isGranted({ kind: "taste", taste: "birds" }, { happy: ["gallina"] }));
  assert.ok(!isGranted({ kind: "rescue", sp: "vaca" }, { guest: COMFY - 1 }));
  assert.ok(isGranted({ kind: "rescue", sp: "vaca" }, { guest: COMFY }));
  assert.ok(isGranted({ kind: "fan", sp: "gallina" }, { score: COMFY }) && !isGranted({ kind: "fan", sp: "gallina" }, { score: COMFY - 1 }));
  assert.equal(surpriseFor("2027-01-01", { step: 0, kinds: [], roomy: [] }), null);
  for (const taste of Object.values(TASTES)) for (const sp of taste) assert.ok(SP[sp], sp);
});

test("los textos entran en su lugar", () => {
  const herds = Object.values(SP).map((s) => (s.art === "una" ? "las " : "los ") + s.pl.toLowerCase());
  const one = Object.values(SP).map((s) => s.art + " " + s.name.toLowerCase());
  const { tasks, report, pull, comeback, wish, works } = freeTexts;
  const within = (limit, texts) => assert.deepEqual(texts.filter((text) => [...text].length > limit), []);
  within(28, [tasks.noPair, ...Object.values(tasks.forCub), tasks.full, tasks.wildLot, tasks.bench, tasks.trees(5), ...Object.keys(ZONES).map(tasks.closer), ...TASKS.map((id) => tasks.short(id, "savanna")), ...Object.values(wish).filter((text) => typeof text === "string"), ...Object.values(comeback.tasteNow), comeback.fanShort, comeback.gives(15, true), pull.short(9), ...Object.values(SP).map((s) => comeback.photoNow(s.pl.toLowerCase()))]);
  within(48, [...TASKS.map((id) => tasks.goal(id, "savanna")), ...herds.map(report.mostSeen), pull.variety, pull.enough, pull.unseen, pull.unseenSoon(12), ...herds.map(comeback.fan)]);
  within(28, WORKS.flatMap(({ id, part }) => [works.gives(id), works.short(id), works.next(id, part)]));
  within(16, WORKS.map(({ part }) => works.pay(part)));
  within(48, WORKS.map(({ id }) => works.open(id)));
  within(16, [pull.lay(9999)]);
  within(48, [report.noRoad(12), ...herds.map((names) => wish.fame(names, 5))]);
  within(60, [...one.map(comeback.rescue), ...herds.map(comeback.photo)]);
});

test("una obra se paga en tres partes, tarda un día y abre una sola vez", () => {
  const S = { gt: 100, renown: CATS[1].at - 1 };
  assert.equal(workNow(S), null);
  S.renown = CATS[1].at;
  for (const { id } of WORKS) {
    for (let part = 1; part <= PARTS; part++) {
      assert.ok(canPay(workNow(S)));
      assert.equal(workNow(S).id, id);
      layPart(S, id);
      assert.ok(!canPay(workNow(S)));
      assert.equal(openWork(S), null);
      S.gt += PART_TIME;
    }
    assert.ok(!isOpen(S, id));
    assert.equal(openWork(S), id);
    assert.ok(isOpen(S, id));
    assert.equal(openWork(S), null);
  }
  assert.equal(workNow(S), null);
  assert.equal(worksInSight(S).length, WORKS.length);
});

test("una partida que ya tenía cuatro encargos no pierde fama con los nuevos", () => {
  for (let step = 0; step < CATS.length; step++) {
    const S = { gt: 0, renown: CATS[step].at + 5, asks: ["variety", "cub", "zone", "grove"] };
    settleTasks(S);
    assert.ok(S.asks.length >= Math.min(step, TASKS.length));
    assert.equal(new Set(S.asks).size, S.asks.length);
    const before = S.renown;
    earnFame(S, 1);
    assert.ok(S.renown > before);
  }
});

test("tres especies juntas cuentan en un mismo corral", () => {
  const home = { id: 1 };
  const mates = ["vaca", "oveja", "caballo"].map((k) => ({ ...herd(k, 2), e: home }));
  assert.equal(bestMix(mates).happy, 3);
  assert.equal(bestMix([mates[0], herd("oveja", 2, "feliz", 2), herd("cerdo", 2, "feliz", 3)]).happy, 1);
});
