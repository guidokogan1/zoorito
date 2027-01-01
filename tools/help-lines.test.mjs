import test from "node:test";
import assert from "node:assert/strict";
import { boatStub, jungleOf, lightOf, waterOf, wildOf } from "./water-stub.mjs";
import { readFileSync } from "node:fs";
import { createLevels } from "../look-test/content/levels.js";
import { createLessons } from "../look-test/content/lessons.js";
import { strings } from "../look-test/content/strings.js";
import { helpFor, moveLabel, repeats, goalIcon, shortProgress, LINE_MAX, LABEL_MAX } from "../look-test/goal-help.js";
import { SP } from "../look-test/animal-catalog.js";
import { ICON } from "../look-test/ui/icons.js";

const zero = () => 0;
const game = new Proxy({ groupsCache: [], fmt: String, DECO: {} }, { get: (t, k) => (k in t ? t[k] : zero) });
const everyAnimal = Object.keys(SP).map((sp) => "a:" + sp);
const levels = createLevels(everyAnimal, game);
const page = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");
const names = Object.fromEntries([...page.matchAll(/'?([\w]+:?[\w]*)'?:\{n:'([^']+)'/g)].map(([, tool, name]) => [tool, name]));
const pen = { id: 1 };
const FLOORS = ["pasto", "tierra", "arena", "roca", "agua"];
const PROBLEMS = [
  ...Object.keys(strings.help.state).map((k) => ({ k })),
  ...FLOORS.map((floor) => ({ k: "piso", floor })),
  ...Object.keys(strings.help.scene).flatMap((k) => [{ k }, { k, hired: true }]),
];
const LACKS = [...FLOORS, ...Object.keys(strings.help.brief).filter((kind) => !["floor", "climb"].includes(kind))].flatMap((kind) => [1, 3, 27].map((missing) => ({ kind, missing, ok: false })));

function worldOf(level, animals = {}, change = {}) {
  const groups = Object.entries(animals).map(([k, { n = 2, P = [], score = 6, next = [], climbs = false, boxed = false }]) => ({ e: pen, k, cnt: n, P, score, next, climbs, boxed }));
  const tabs = { animales: /^a:/, deco: /^d:(arbol|flores|banco|arbusto)$/ };
  return {
    groups, pens: groups.length, total: groups.reduce((sum, { cnt }) => sum + cnt, 0), kinds: groups.length,
    count: (sp) => animals[sp]?.n ?? 0, canUse: (tool) => (tool === "grow" ? !!level.edit : level.tools.includes(tool)), fits: () => true,
    hasTab: (tab) => level.tools.some((tool) => tabs[tab]?.test(tool)), penOf: () => pen, stepsFor: () => 0, inside: 3, adorned: 0, crowd: 4,
    lit: 0.4, night: !!level.night, beauty: 20, price: 10, fair: 15, complaints: [], served: () => false, born: () => 0, ...wildOf(), gaze: { looks: () => 0, screenFor: () => [0, 0], unseen: () => false, earning: 0 }, ladders: () => [[0, 0]], funLeft: () => ({ found: [], kinds: 0 }), spent: 0, cap: Infinity, money: (value) => value.toLocaleString("es-AR"), flood: waterOf(level), jungle: jungleOf(level), boat: boatStub(level), light: lightOf(level), ...change,
  };
}

const complaints = [...page.matchAll(/\badd\('([^']+)',[^;]*?,1,/g)].map(([, said]) => said)
  .concat([...page.matchAll(/(?:comida|bebida|bano):\['([^']+)'/g)].map(([, said]) => said))
  .concat(["wantDecor", "dark", "wet", "shutOut", "farPens"].map((key) => strings.visitors[key]));

const worldsFor = (level, goal) => {
  const wanted = Object.keys(goal.wants || {});
  const kinds = [...new Set([...wanted, ...(goal.kinds?.length ? goal.kinds : []), goal.snap, goal.out, goal.sp].filter(Boolean))];
  const cast = kinds.length ? kinds : level.tools.filter((tool) => tool.startsWith("a:")).map((tool) => tool.slice(2)).slice(0, 8);
  return [
    ...[{ climb: { joined: true, tired: [1, 1] } }, { climb: { joined: true, tired: null } }].map((change) => worldOf(level, {}, change)),
    ...cast.flatMap((sp) => [{ bowlsIn: () => false, wildLack: () => null }, { wildLack: () => null }, { wildLack: () => "pond" }, { born: () => 1 }].map((change) => worldOf(level, { [sp]: { n: 2, score: 10 } }, change))),
    ...[{ up: true }, { up: true, n: 1 }, { up: true, n: 2, iceLeft: 99 }, { proof: true }, { proof: true, up: true }, { free: 0 }, { digFor: () => [] }, { shadeSpot: () => null }].map((change) => worldOf(level, {}, { flood: waterOf(level, change) })),
    worldOf(level), worldOf(level, {}, { landFor: () => true, fits: () => false }), worldOf(level, {}, { pens: 2 }), worldOf(level, {}, { pens: 2, fits: () => false }),
    worldOf(level, {}, { spent: 5200, cap: 4000 }),
    worldOf(level, {}, { polled: 4, quorum: 10 }), worldOf(level, {}, { polled: 4, quorum: 10, crowd: 30 }),
    ...cast.flatMap((sp) => [
      ...[1, 2, 5].flatMap((n) => PROBLEMS.map((problem) => worldOf(level, { [sp]: { n, P: [problem] } }))),
      ...(waterOf(level) ? [{ up: true, wetIn: () => true }, { onIce: () => true }, { soaks: () => true }, { free: 0 }] : []).flatMap((change) => PROBLEMS.map((problem) => worldOf(level, { [sp]: { n: 4, P: [problem] } }, { flood: waterOf(level, change) }))),
      ...LACKS.flatMap((lack) => [false, true].map((climbs) => worldOf(level, { [sp]: { n: 4, next: [lack], climbs, boxed: climbs } }))),
      ...[{}, { raining: true }, { price: 40 }, { beauty: 70 }, { beauty: 95 }, { crowd: 999 }, { lit: 1, night: true }].map((change) => worldOf(level, { [sp]: { n: 60, score: 10 } }, change)),
      ...complaints.map((t) => worldOf(level, { [sp]: { n: 60, score: 10 } }, { complaints: [{ t, tip: "x", act: null, dear: /entrada/.test(t) }] })),
    ]),
  ];
};

const asked = levels.flatMap((level, i) => [...level.goals, ...(level.stages || [])].map((goal) => ({ level, goal, where: "nivel " + (i + 1) })));
const said = new Map();
for (const { level, goal, where } of asked)
  for (const world of worldsFor(level, goal)) {
    const help = helpFor(goal, world);
    if (!help) continue;
    said.set(help.text + "|" + moveLabel(help.move, (tool) => names[tool] || "Cosa", help.text), where);
  }

test("cada línea de ayuda entra en un renglón y no la repite su botón", () => {
  assert.ok(said.size > 200, "sólo " + said.size);
  const wrong = [...said].filter(([both]) => {
    const [line, label] = both.split("|");
    return !line || [...line].length > LINE_MAX || label.length > LABEL_MAX || /\.$|«|undefined|NaN/.test(line) || repeats(label, line);
  });
  assert.deepEqual(wrong.map(([both, where]) => where + ": " + both), []);
});

test("las líneas fijas del cartel también entran", () => {
  const lines = [...Object.values(strings.land.guide), strings.coach.allStars, strings.coach.freePen, strings.fail.coach, strings.help.lacking("9.999"), ...complaints];
  assert.ok(complaints.length > 14, "sólo " + complaints.length);
  assert.deepEqual(lines.filter((line) => [...line].length > LINE_MAX), []);
});

test("los pasos guiados de los 72 niveles también entran", () => {
  const steps = [...levels.flatMap((level) => level.steps || []), ...createLessons(game).flatMap((lesson) => lesson.steps)];
  assert.deepEqual(steps.flatMap(({ t, desk }) => [t, desk]).filter((line) => line && [...line].length > LINE_MAX), []);
});

test("toda meta tiene ícono y su avance queda en números", () => {
  for (const { goal, where } of asked) assert.ok(ICON[goalIcon(goal)] || goalIcon(goal) === "subir", where + ": " + goalIcon(goal));
  assert.equal(shortProgress("30% / 70%"), "30/70%");
  assert.equal(shortProgress(undefined), "");
});

if (process.env.LISTA) console.log([...said.keys()].sort().join("\n"));
