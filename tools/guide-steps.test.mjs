import test from "node:test";
import assert from "node:assert/strict";
import { stepAt, guideState, pathOf, deepest, worldTarget, helpInHand, lessonDue, lessonsBehind, staleSave, gestureShare, menuPath } from "../look-test/guide-steps.js";
import { createLevels } from "../look-test/content/levels.js";
import { createLessons } from "../look-test/content/lessons.js";

const game = new Proxy({ DECO: {} }, { get: (known, key) => known[key] ?? (() => 0) });
const levels = createLevels(["a:panda"], game);
const lessons = createLessons(game);
const holds = (step) => step.done;
const helpers = { freeSpot: () => [2, 2], fits: () => true, besidePath: () => [6, 6] };
const zoo = (over = {}) => ({ encs: [{ id: 1, c0: 1, r0: 1, w: 3, h: 3 }], anims: [], terr: {}, paths: {}, ...over });

test("la guía avanza, vuelve si se deshace lo importante y respeta lo saltado", () => {
  const steps = [{ done: true, keep: true }, { done: true }, { done: false }];
  assert.equal(stepAt(steps, { step: 0, skipped: [] }, holds), 2);
  assert.equal(stepAt([{ done: false, keep: true }, { done: false }], { step: 1, skipped: [] }, holds), 0);
  assert.equal(stepAt([{ done: false }, { done: false }], { step: 1, skipped: [] }, holds), 1);
  assert.equal(stepAt([{ done: false, keep: true }, { done: false }], { step: 1, skipped: [0] }, holds), 1);
  assert.equal(stepAt([{ done: false }], { step: 0, skipped: [0] }, holds), 1);
});

test("un avance guardado roto vuelve a empezar sin romper la partida", () => {
  assert.deepEqual(guideState(undefined), { step: 0, skipped: [] });
  assert.deepEqual(guideState({ step: -3, skipped: "x" }), { step: 0, skipped: [] });
  assert.deepEqual(guideState({ step: 2, skipped: [1, "a", null] }), { step: 2, skipped: [1] });
});

test("la mano sigue el menú de verdad, del botón más hondo al más externo", () => {
  const path = pathOf({ tool: "o:agua" }, () => "cuidado");
  assert.deepEqual(path.slice(0, 2), menuPath("o:agua", "cuidado").slice(0, 2));
  assert.equal(deepest(path, (one) => one === '[data-mn="build"]'), '[data-mn="build"]');
  assert.equal(deepest(path, (one) => one.includes("data-k") || one.includes("data-mn")), '.zk-card[data-k="o:agua"]');
  assert.deepEqual(pathOf({ look: 1 }, () => ""), []);
  assert.ok(pathOf({ point: "move", sp: "lobo" }, () => "").includes('[data-move="lobo"]'));
});

test("la mano señala la casilla o el arrastre que toca", () => {
  assert.deepEqual(worldTarget({ tool: "o:agua", pen: 1 }, zoo(), helpers).from, [2, 2]);
  assert.equal(worldTarget({ tool: "recinto", box: [5, 5, 3, 3] }, zoo(), helpers).cells.length, 9);
  assert.equal(worldTarget({ tool: "recinto", box: [5, 5, 3, 3] }, zoo(), { ...helpers, fits: () => false }), null);
  const floor = worldTarget({ tool: "p:pasto", pen: 1 }, zoo({ terr: { "1,1": "pasto" } }), helpers);
  assert.equal(floor.cells.length, 8);
  assert.equal(floor.gesture, "drag");
  assert.equal(worldTarget({ tool: "a:lobo", pen: "lobo" }, zoo(), helpers), null);
});

test("con la ayuda en la mano señala solo lo que falta, y nada si ya no hace falta", () => {
  const asks = [{ tool: "p:pasto", left: 3 }];
  assert.equal(worldTarget(helpInHand({ look: 1 }, "p:pasto", asks), zoo(), helpers).cells.length, 3);
  assert.equal(helpInHand({ look: 1 }, "a:oveja", asks), null);
});

test("un camino en dos tramos muestra el que falta", () => {
  const step = { tool: "camino", legs: [[[5, 5], [7, 5]], [[7, 5], [7, 4]]] };
  assert.deepEqual(worldTarget(step, zoo(), helpers).cells, [[5, 5], [6, 5], [7, 5]]);
  assert.deepEqual(worldTarget(step, zoo({ paths: { "5,5": 1, "6,5": 1, "7,5": 1 } }), helpers).cells, [[7, 5], [7, 4]]);
  assert.equal(worldTarget(step, zoo({ paths: { "5,5": 1, "6,5": 1, "7,5": 1, "7,4": 1 } }), helpers), null);
});

test("cada lección sale una sola vez y no a quien ya pasó ese nivel", () => {
  const list = [{ id: "a", at: "uno", steps: [] }, { id: "b", known: "uno", when: (S) => S.rain, steps: [] }];
  const at = (over) => lessonDue(list, { learned: {}, passed: () => false, key: "uno", state: {}, game, ...over })?.id;
  assert.equal(at({}), "a");
  assert.equal(at({ learned: { a: 1 } }), undefined);
  assert.equal(at({ passed: () => true, state: { rain: true } }), "b");
  assert.equal(at({ key: "dos", state: { lessons: { b: { step: 1 } } } }), "b");
  assert.deepEqual(lessonsBehind(list, (key) => key === "uno"), ["a", "b"]);
});

test("una noticia espera si un animal está mal, y una lección que lo ayuda no", () => {
  const news = { id: "lluvia", when: () => true, steps: [{ t: "Llueve.", hold: 1 }] };
  const rescue = { id: "fuga", when: () => true, steps: [{ t: "Tócalo.", beast: "suelto" }] };
  const base = { learned: {}, passed: () => false, key: "", state: {}, game };
  assert.equal(lessonDue([news], { ...base, trouble: true }), null);
  assert.equal(lessonDue([news], { ...base, trouble: false }), news);
  assert.equal(lessonDue([news, rescue], { ...base, trouble: true }), rescue);
});

test("una partida a medias de un nivel rehecho empieza de nuevo y las demás no", () => {
  assert.equal(staleSave({ rev: 1 }, { rev: 2 }), true);
  assert.equal(staleSave({}, { rev: 2 }), true);
  assert.equal(staleSave({ rev: 2 }, { rev: 2 }), false);
  assert.equal(staleSave({}, {}), false);
});

test("con movimiento reducido la mano queda quieta en su lugar", () => {
  assert.equal(gestureShare(0, true), 1);
  assert.equal(gestureShare(0, false), 0);
});

const guided = [
  ...levels.filter((level) => level.steps?.length).map((level) => ({ where: level.key, level, steps: level.steps })),
  ...lessons.map(({ id, at, steps }) => ({ where: id, level: levels.find((level) => level.key === at), steps })),
];

test("los nueve primeros niveles enseñan paso a paso", () => {
  for (const level of levels.slice(0, 9)) assert.ok(level.steps.length >= 3, level.key);
});

test("cada línea de la guía es corta y todo paso termina o se puede hacer", () => {
  const wrong = guided.flatMap(({ where, steps }) => steps.filter((step) => !step.t || step.t.length > 28 || (step.desk || "").length > 28 || !(step.done || step.hold)).map((step) => where + ": " + step.t));
  assert.deepEqual(wrong, []);
});

test("la guía solo pide herramientas que el nivel ofrece", () => {
  const wrong = guided.flatMap(({ where, level, steps }) => steps.filter((step) => step.tool && step.tool !== "borrar" && level && !level.tools.includes(step.tool)).map((step) => where + ": " + step.tool));
  assert.deepEqual(wrong, []);
});

test("cada lección está en un nivel que existe", () => {
  for (const { id, at, known } of lessons) assert.ok(levels.some((level) => level.key === (at || known)), id);
  assert.equal(new Set(lessons.map(({ id }) => id)).size, lessons.length);
});
