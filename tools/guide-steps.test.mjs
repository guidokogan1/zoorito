import { helpFor } from "../look-test/goal-help.js";
import test from "node:test";
import assert from "node:assert/strict";
import { stepAt, guideState, pathOf, deepest, skippedWith, worldTarget, helpInHand, lessonDue, lessonsBehind, waitsForCalm, needOfStep, toolsOf, staleSave, gestureShare, menuPath } from "../look-test/guide-steps.js";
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

test("un dato espera si un animal está mal, y un paso que se hace con la mano no", () => {
  const tells = { t: "Con nota 7, están cómodos.", hold: 1 };
  const does = { t: "Tócalo.", beast: "suelto" };
  assert.equal(waitsForCalm({ when: () => true, steps: [tells] }, 0), true);
  assert.equal(waitsForCalm({ when: () => true, steps: [does] }, 0), false);
  assert.equal(waitsForCalm({ at: "uno", steps: [tells, tells] }, 0), false);
  assert.equal(waitsForCalm({ at: "uno", steps: [does, tells] }, 1), true);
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

test("los diez primeros niveles enseñan paso a paso", () => {
  for (const level of levels.slice(0, 10)) assert.ok(level.steps.length >= 3, level.key);
});

const TEACHES = {
  fed: (tools) => tools.has("o:agua") && tools.has("o:comida"),
  hand: (_, points) => points.has("walk"),
  photo: (_, points) => points.has("camera"),
  road: (tools) => tools.has("camino"),
  feeding: (tools) => tools.has("d:zanahorias"),
  crowd: (tools, points) => ["d:puesto", "d:bebidas"].some((one) => tools.has(one)) || points.has("keeper"),
  shelter: (tools) => tools.has("d:arbusto"),
  beauty: (tools) => tools.has("d:flores") && tools.has("d:arbol"),
  shore: (tools) => tools.has("recinto"),
  height: (tools) => tools.has("h:subir"),
  service: (tools) => ["d:bebidas", "d:puesto", "d:banos"].every((one) => tools.has(one)),
  people: (_, points) => points.has("cheaper"),
  staff: (_, points) => points.has("keeper") && points.has("cleaner"),
};

test("ninguna estrella de los diez primeros niveles queda sin un paso que la enseñe", () => {
  const wrong = [];
  let budgetsTaught = false;
  for (const { key, steps, goals, boss } of levels.slice(0, 10)) {
    const tools = new Set(steps.map((step) => step.tool));
    const points = new Set(steps.map((step) => step.point));
    budgetsTaught ||= points.has("spend");
    for (const goal of goals) {
      const kind = goal.asks || (goal.snap && "photo");
      const taught = goal.budget
        ? budgetsTaught
        : goal.wants
          ? Object.keys(goal.wants).some((sp) => steps.some((step) => step.fix && step.look === sp))
          : TEACHES[kind]?.(tools, points) || (boss && kind === "happy");
      if (!taught) wrong.push(key + ": " + goal.t);
    }
  }
  assert.deepEqual(wrong, []);
});

test("si el nivel empieza con menos animales de los que pide, la guía dice que traigas los que faltan", () => {
  const wrong = [];
  for (const level of levels.slice(0, 10)) {
    const S = { paths: {}, encs: [], anims: [], objs: [], deco: [], terr: {}, hgt: {}, nid: 0 };
    level.start(S);
    for (const { wants } of level.goals)
      for (const [sp, need] of Object.entries(wants || {}))
        if (S.anims.filter((one) => one.sp === sp).length < need && !level.steps.some((step) => step.tool === "a:" + sp)) wrong.push(level.key + ": " + sp);
  }
  assert.deepEqual(wrong, []);
});

test("cada línea de la guía es corta y todo paso termina o se puede hacer", () => {
  const wrong = guided.flatMap(({ where, steps }) => steps.filter((step) => !step.t || step.t.length > 28 || (step.desk || "").length > 28 || !(step.done || step.hold)).map((step) => where + ": " + step.t));
  assert.deepEqual(wrong, []);
});

test("la guía solo pide herramientas que el nivel ofrece", () => {
  const wrong = guided.flatMap(({ where, level, steps }) => steps.filter((step) => step.tool && step.tool !== "borrar" && level && !level.tools.includes(step.tool)).map((step) => where + ": " + step.tool));
  assert.deepEqual(wrong, []);
});

const NEEDS = [{ k: "compania" }, { k: "space" }, { k: "bebedero" }, { k: "comida" }, { k: "sucio" }, { k: "mezcla" }, { k: "piso" }];
test("en cada paso con herramienta la ficha pide lo mismo que la guía", () => {
  let checked = 0;
  for (const { where, steps } of guided)
    for (const step of steps) {
      const sp = step.tool?.startsWith("a:") ? step.tool.slice(2) : "caballo";
      const floor = step.tool?.startsWith("p:") ? step.tool.slice(2) : "pasto";
      const P = NEEDS.map((need) => (need.k === "compania" ? { ...need, mate: sp } : need.k === "piso" ? { ...need, floor } : need));
      const key = step.tool || (step.grow ? "grow" : step.point);
      const wanted = P.find((need) => toolsOf(need).includes(key));
      const found = needOfStep([{ k: "caballo", P }], step)?.problem;
      assert.equal(found, wanted, where + ": " + step.t);
      if (wanted) checked++;
    }
  assert.ok(checked >= 15, String(checked));
});

test("sin paso, o si el corral no tiene ese problema, la ficha elige sola", () => {
  const groups = [{ k: "caballo", P: [{ k: "compania", mate: "caballo" }] }];
  assert.equal(needOfStep(groups, null), null);
  assert.equal(needOfStep(groups, { tool: "o:agua" }), null);
});

test("cada lección está en un nivel que existe", () => {
  for (const { id, at, known } of lessons) assert.ok(levels.some((level) => level.key === (at || known)), id);
  assert.equal(new Set(lessons.map(({ id }) => id)).size, lessons.length);
});

test("con la ventana de Metas abierta, la mano sólo señala cómo seguir", () => {
  const path = pathOf({ tool: "pasto" }, () => "piso");
  assert.equal(deepest(path, (selector) => selector === "#modal #mOk2"), "#modal #mOk2");
  assert.ok(!path.some((selector) => String(selector).includes("data-move-goal")));
});

test("la mano sube un cuadro seco, y sigue en el más alto", () => {
  const step = { tool: "h:subir", pen: 1, cells: [[2, 2]] };
  assert.deepEqual(worldTarget(step, zoo(), helpers).from, [2, 2]);
  assert.notDeepEqual(worldTarget(step, zoo({ terr: { "2,2": "agua" } }), helpers).from, [2, 2]);
  assert.deepEqual(worldTarget(step, zoo({ hgt: { "1,1": 1 } }), helpers).from, [1, 1]);
  assert.notDeepEqual(worldTarget(step, zoo({ hgt: { "2,2": 3 } }), helpers).from, [2, 2]);
});

test("a pie la luna queda fija en el cielo; sólo las postales la acomodan", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = (name) => readFile(new URL("../look-test/" + name, import.meta.url), "utf8");
  const [cine, walk, portrait] = await Promise.all(["cine.js", "walk.js", "portrait.js"].map(source));
  assert.match(cine, /moonDir\.value\.copy\(MOON_SPOT\)/);
  for (const onFoot of [walk, portrait]) assert.doesNotMatch(onFoot, /moonAhead/);
});

test("si el corral de la orilla está vacío, la ayuda ofrece llevar animales", () => {
  const goal = createLevels(["a:panda"], game).flatMap((level) => level.goals).find((one) => one.asks === "shore");
  const bank = { id: 2, c0: 9, r0: 6, w: 4, h: 3 };
  const world = { groups: [{ e: { id: 1 }, k: "cabra", cnt: 3, P: [] }, { e: { id: 1 }, k: "burro", cnt: 2, P: [] }], canUse: () => true };
  assert.equal(helpFor(goal, { ...world, vacant: [bank] }).move.sp, "burro");
  assert.equal(helpFor(goal, { ...world, vacant: [] }).move.tool, "recinto");
});

test("saltar el corral salta también lo que va adentro", () => {
  const steps = [{ tool: "recinto" }, { tool: "a:ciervo", pen: "new" }, { look: "ciervo", fix: true }, { tool: "d:flores" }];
  assert.deepEqual(skippedWith(steps, 0), [0, 1, 2]);
  assert.deepEqual(skippedWith(steps, 1), [1]);
  assert.deepEqual(skippedWith(steps.slice(0, 3), 0), [0, 1, 2]);
});

test("la mano nunca pinta encima del agua que ya pidió", () => {
  const S = { terr: { "0,0": "agua" }, encs: [{ id: 1, c0: 0, r0: 0, w: 2, h: 1 }], anims: [] };
  assert.deepEqual(worldTarget({ tool: "p:roca", pen: 1, left: 2 }, S, {}).cells, [[1, 0]]);
});

test("quedarse sin corrales no rompe ninguna meta ni ningún paso", () => {
  const empty = zoo({ encs: [], objs: [], deco: [], hgt: {}, got: [], stage: 0, money: 100, guests: 0 });
  const bare = new Proxy({ DECO: {}, groupsCache: [] }, { get: (known, key) => known[key] ?? (() => 0) });
  for (const level of createLevels(["a:panda"], bare)) {
    for (const step of level.steps || []) assert.doesNotThrow(() => step.done?.(structuredClone(empty)), level.key + ": " + step.t);
    for (const goal of [...level.goals, ...(level.stages || [])]) {
      assert.doesNotThrow(() => goal.ok?.(structuredClone(empty)), level.key + ": " + goal.t);
      assert.doesNotThrow(() => goal.prog?.(structuredClone(empty)), level.key + ": " + goal.t);
    }
  }
});
