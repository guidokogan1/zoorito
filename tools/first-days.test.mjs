import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { roadOffer } from "../look-test/road-offer.js";
import { firstZoo, onlyHunger, repair, starving } from "../look-test/goal-help.js";
import { taskNow } from "../look-test/free-tasks.js";
import { BLEND, moodPay, paidByMood } from "../look-test/species-pull.js";
import { dayReport } from "../look-test/one-voice.js";
import { strings } from "../look-test/content/strings.js";
import { NEWS } from "../look-test/content/news.js";

const index = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");
const pen = (id, c0, r0) => ({ id, c0, r0, w: 3, h: 3 });
const offer = (pens, paths, blocked = []) => {
  const inside = (c, r) => pens.some((p) => c >= p.c0 && c < p.c0 + p.w && r >= p.r0 && r < p.r0 + p.h);
  const has = new Set(paths.map(String));
  const no = new Set(blocked.map(String));
  return roadOffer({ pens, isPath: (c, r) => has.has(c + "," + r), isDoor: (c, r) => r === 14 && c === 9, canPave: (c, r) => c >= 0 && c < 20 && r >= 0 && r < 14 && !inside(c, r) && !no.has(c + "," + r) });
};

test("el camino ofrecido une la entrada con el corral y cuesta sólo lo que falta", () => {
  const whole = offer([pen(1, 8, 4)], []);
  assert.equal(whole.add.length, 7);
  assert.equal(whole.joins, false);
  const short = offer([pen(1, 8, 4)], [[9, 13], [9, 12], [9, 11], [9, 10], [9, 9], [9, 8]]);
  assert.deepEqual(short.add, [[9, 7]]);
  assert.equal(short.joins, true);
  const gate = offer([pen(1, 8, 4)], [[9, 12], [9, 11], [9, 10], [9, 9], [9, 8], [9, 7]]);
  assert.deepEqual(gate.add, [[9, 13]]);
});

test("el camino rodea lo que estorba, elige el corral más cercano y se calla si no hay paso", () => {
  const around = offer([pen(1, 8, 4)], [], [[9, 10], [8, 10], [10, 10]]);
  assert.ok(around.add.every(([c, r]) => r !== 10 || c < 8 || c > 10));
  assert.equal(offer([pen(1, 0, 0), pen(2, 8, 9)], []).pen.id, 2);
  assert.equal(offer([pen(1, 8, 4)], [], Array.from({ length: 20 }, (_, c) => [c, 10])), null);
});

const herd = (k, ...P) => ({ e: { id: k }, k, cnt: 3, mood: P.length ? "regular" : "feliz", P });

test("el hambre va antes que el camino; la escasez de un minuto, no", () => {
  const world = { pens: 1, total: 3, reached: false, canUse: () => true };
  assert.equal(firstZoo({ ...world, groups: [herd("vaca", { k: "reponer" })] }).move.role, "keeper");
  assert.equal(starving(herd("vaca", { k: "comida" })), true);
  assert.equal(starving(herd("vaca", { k: "comida", brief: true })), false);
  assert.equal(starving(herd("vaca", { k: "piso" })), false);
  assert.deepEqual(onlyHunger(herd("vaca", { k: "piso" }, { k: "bebedero" })).P, [{ k: "bebedero" }]);
  assert.match(index, /firstDoable\(\[dangerNow,firstSteps,hungryNow,roadFirst,/);
});

test("cada problema del equipo lleva al trabajador que falta", () => {
  const world = { canUse: () => true };
  for (const [k, role] of Object.entries({ enfermo: "vet", sucio: "cleaner", reponer: "keeper", reponerA: "keeper" })) assert.equal(repair(herd("vaca", { k }), world).move.role, role);
});

test("una cuenta llena sin terminar cuenta lo que falta", () => {
  const S = { asks: ["variety", "cub", "zone"], renown: 200 };
  const grove = (bench) => taskNow(S, { groups: [], groveOf: () => ({ trees: 6, bench }) });
  assert.deepEqual([grove(false).have, grove(false).need, grove(false).done], [0, 1, false]);
  assert.deepEqual([grove(true).have, grove(true).need, grove(true).done], [6, 6, true]);
  const cub = taskNow({ asks: ["variety"], renown: 50 }, { groups: [], pairOf: () => ({ score: 8, room: false }) });
  assert.deepEqual([cub.have, cub.need, cub.done], [0, 1, false]);
});

test("la gente contenta paga más, y nadie pasa a perder dinero", () => {
  const groups = (happy, sad) => [{ cnt: happy, mood: "feliz" }, { cnt: sad, mood: "regular" }];
  const old = { gt: 1000 };
  assert.equal(moodPay(old, groups(30, 79)), 1);
  old.gt += BLEND;
  const poor = moodPay(old, groups(30, 79));
  assert.ok(poor < 0.65 && poor > 0.4);
  assert.equal(moodPay(old, groups(90, 19)), 1);
  assert.ok(moodPay(old, groups(2, 2)) > 0.95);
  for (const before of [10, 50, 400]) for (const costs of [0, 45, 380, 900]) assert.ok(paidByMood(before, costs, 0.4) >= Math.min(before, costs));
});

test("si baja el dinero por falta de camino, el informe lo dice primero", () => {
  const line = (noRoad) => dayReport({ balance: -300, noRoad, seen: "a" }, strings.free.report).line;
  assert.equal(line(2), "2 corrales sin camino no dan dinero");
  assert.equal(line(0), "a");
});

test("nada malo antes de la primera entrada, y lo nuevo se anuncia cerca de su nivel", () => {
  assert.match(index, /CARDS\[k\]\.ty!=='malo'\|\|!!S\.sold/);
  assert.match(index, /const cardFits=k=>cardReady\(k\)/);
  assert.match(index, /watched&&!store\.get\('taughtEntry',false\)/);
  assert.ok(NEWS.from >= 5 && NEWS.from <= 20);
  assert.match(index, /levelsWon\(\)<\(NEWS\.from\|\|0\)/);
});
