import test from "node:test";
import assert from "node:assert/strict";
import { SP } from "../look-test/animal-catalog.js";
import { CATS, DAY } from "../look-test/content/freeplay.js";
import { freeTexts } from "../look-test/content/free-texts.js";
import { BLEND, SETTLE, beginFairPull, expertsCost, hasEnough, peoplePulled, trackArrivals, worthOf } from "../look-test/species-pull.js";
import { pensInSight } from "../look-test/pens-in-sight.js";
import { TASKS, TRIAL, fameCeiling, fameWaits, progressOf, settleTasks, startTrial, taskOf, tendTask } from "../look-test/free-tasks.js";
import { closeDay, dayReport } from "../look-test/day-report.js";
import { PRIZE, STAY, TASTES, dateKey, isGranted, stamped, surpriseFor, welcomeBack } from "../look-test/comeback.js";

const herd = (k, cnt, mood = "feliz", id = 1) => ({ k, cnt, mood, e: { id } });
const isDoor = (c, r) => r === 10 && (c === 4 || c === 5);
const road = (...cells) => Object.fromEntries(cells.map((cell) => [cell, "arena"]));
const quiet = { happyKinds: 0, bestPair: 0, mess: 0, happy: 0, animals: 0 };

test("la variedad trae al menos el doble que repetir", () => {
  const S = { gt: 0 };
  beginFairPull(S, true);
  const same = peoplePulled(S, [herd("gallina", 30)]);
  const mixed = peoplePulled(S, ["gallina", "vaca", "oveja", "cerdo", "cabra", "burro"].map((k) => herd(k, 5)));
  assert.equal(same, 46);
  assert.ok(mixed >= same * 2, mixed + " y " + same);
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
  assert.equal(expertsCost(S, SP, { step: 2, left: 1e6 }), 0);
  assert.equal(expertsCost(S, SP, { step: 3, left: 1e6 }), 0);
  S.gt = SETTLE - 1;
  assert.equal(expertsCost(S, SP, { step: 3, left: 1e6 }), 0);
  S.gt = BLEND;
  assert.equal(expertsCost(S, SP, { step: 3, left: 1e6 }), (SP.elefante.price + SP.gallina.price) * 0.05);
  assert.equal(expertsCost(S, SP, { step: 3, left: 20 }), 10);
  assert.equal(expertsCost(S, SP, { step: 3, left: -5 }), 0);
  trackArrivals(S, new Set(["gallina"]));
  assert.deepEqual(Object.keys(S.arrived), ["gallina"]);
});

test("sin el encargo no se sube, y con el encargo se sube una vez", () => {
  const S = { gt: 0, renown: 0 };
  settleTasks(S);
  assert.equal(taskOf(S).id, "variety");
  S.renown = fameCeiling(S);
  assert.equal(S.renown, CATS[1].at - 1);
  assert.ok(fameWaits(S));
  assert.equal(tendTask(S, { ...quiet, happyKinds: 2 }), null);
  assert.deepEqual(tendTask(S, { ...quiet, happyKinds: 3 }), { id: "variety", done: true });
  assert.equal(tendTask(S, { ...quiet, happyKinds: 3 }), null);
  assert.equal(fameCeiling(S), Infinity);
});

test("los escalones ya alcanzados se dan por cumplidos", () => {
  for (let step = 0; step < CATS.length; step++) {
    const S = { gt: 0, renown: CATS[step].at };
    settleTasks(S);
    assert.equal(S.asks.length, Math.min(step, TASKS.length));
    assert.ok(fameCeiling(S) >= S.renown);
  }
});

test("ningún encargo es esperar: todos tienen botón o lugar adonde ir", () => {
  TASKS.forEach((task, step) => {
    const S = { gt: 0, renown: CATS[step].at };
    settleTasks(S);
    const seen = progressOf(S, quiet);
    assert.ok(seen.start || seen.act, task.id);
    assert.equal(seen.have, 0);
    assert.ok(freeTexts.tasks[task.id]);
  });
});

test("la prueba de limpieza se gana limpiando y fallar no cuesta nada", () => {
  const S = { gt: 100, renown: CATS[2].at };
  settleTasks(S);
  assert.equal(tendTask(S, quiet), null);
  assert.ok(startTrial(S, { mess: 2 }));
  assert.equal(startTrial(S, { mess: 2 }), null);
  assert.equal(tendTask(S, { ...quiet, mess: 1 }), null);
  assert.equal(progressOf(S, { ...quiet, mess: 1 }).have, 1);
  S.gt += TRIAL;
  assert.deepEqual(tendTask(S, { ...quiet, mess: 1 }), { id: "clean", done: false });
  assert.equal(S.renown, CATS[2].at);
  startTrial(S, { mess: 2 });
  assert.deepEqual(tendTask(S, quiet), { id: "clean", done: true });
});

test("el calor se gana con 8 de cada 10 felices", () => {
  const S = { gt: 0, renown: CATS[3].at };
  settleTasks(S);
  startTrial(S);
  assert.equal(tendTask(S, { ...quiet, happy: 7, animals: 10 }), null);
  assert.equal(tendTask(S, quiet), null);
  assert.deepEqual(tendTask(S, { ...quiet, happy: 8, animals: 10 }), { id: "heat", done: true });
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

test("el informe tiene tres renglones como mucho y un solo consejo", () => {
  const urgent = { text: "Los osos tienen calor", act: "enc:4" };
  const call = { text: "2 propuestas de otros zoos", act: "zoos" };
  const full = dayReport({ balance: 12400.4, event: "Nació una cría de cebra", mostSeen: "las cebras", urgent, call }, freeTexts.report);
  assert.deepEqual(full, { lines: ["Hoy ganaste $12.400", "Nació una cría de cebra", urgent.text], act: "enc:4" });
  assert.deepEqual(dayReport({ balance: -30, mostSeen: "las cebras", call }, freeTexts.report), { lines: ["Hoy perdiste $30", "Lo más visto: las cebras", call.text], act: "zoos" });
  assert.deepEqual(dayReport({ balance: null }, freeTexts.report), { lines: [], act: "" });
});

const zoo = { step: 3, kinds: ["vaca", "cebra"], happy: ["vaca"], roomy: ["vaca"] };

test("misma fecha, misma sorpresa, y los tres tipos aparecen", () => {
  const kinds = {};
  for (let day = 1; day <= 300; day++) {
    const today = dateKey(new Date(2027, 0, day));
    const surprise = surpriseFor(today, zoo);
    assert.deepEqual(surpriseFor(today, zoo), surprise);
    kinds[surprise.kind] = (kinds[surprise.kind] || 0) + 1;
  }
  assert.ok(["rescue", "photo", "taste"].every((kind) => kinds[kind] > 60), JSON.stringify(kinds));
});

test("faltar no castiga y atrasar el reloj no regala", () => {
  const first = welcomeBack(undefined, "2027-01-05", zoo);
  assert.equal(first.surprise, null);
  assert.equal(welcomeBack(first.visits, "2027-01-05", zoo).surprise, null);
  assert.equal(welcomeBack(first.visits, "2027-01-04", zoo).surprise, null);
  const month = welcomeBack(first.visits, "2027-02-09", zoo);
  assert.equal(month.surprise.day, "2027-02-09");
  const paid = stamped(month.visits, month.surprise);
  assert.equal(paid.tickets, PRIZE);
  assert.equal(stamped(paid.visits, month.surprise).tickets, 0);
  assert.equal(welcomeBack(paid.visits, "2027-02-01", zoo).surprise, null);
});

test("cada sorpresa se cumple jugando", () => {
  assert.ok(isGranted({ kind: "photo", sp: "vaca" }, { photo: "vaca" }));
  assert.ok(!isGranted({ kind: "photo", sp: "vaca" }, { photo: "cebra" }));
  assert.ok(isGranted({ kind: "taste", taste: "birds" }, { happy: ["gallina"] }));
  assert.ok(!isGranted({ kind: "rescue", sp: "vaca" }, { gt: 1e9 }));
  assert.ok(isGranted({ kind: "rescue", sp: "vaca", until: STAY }, { gt: STAY }));
  assert.equal(surpriseFor("2027-01-01", { step: 0, kinds: [], happy: Object.values(TASTES).flat(), roomy: [] }), null);
  for (const taste of Object.values(TASTES)) for (const sp of taste) assert.ok(SP[sp], sp);
  assert.equal(DAY * 2, STAY);
});

test("los textos entran en su lugar", () => {
  const herds = Object.values(SP).map((s) => (s.art === "una" ? "las " : "los ") + s.pl.toLowerCase());
  const one = Object.values(SP).map((s) => s.art + " " + s.name.toLowerCase());
  const { tasks, report, pull, comeback } = freeTexts;
  const texts = [...Object.values(tasks).filter((text) => typeof text === "string"), pull.variety, pull.unseen, pull.unseenSoon(12), comeback.title, comeback.rescued, ...Object.values(comeback.taste), ...herds.flatMap((names) => [report.mostSeen(names), pull.enough(names)]), ...one.flatMap((name) => [comeback.rescue(name), comeback.photo(name)])];
  assert.deepEqual(texts.filter((text) => [...text].length > 60), []);
});
