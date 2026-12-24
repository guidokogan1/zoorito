import test from "node:test";
import assert from "node:assert/strict";
import { MOVE } from "../look-test/movement.js";
import { SP } from "../look-test/animal-catalog.js";
import { crossingKind, findRoute } from "../look-test/locomotion.js";
import { gateCells, penGates, resolveGate } from "../look-test/pens.js";

const HEIGHT = { rustico: 1.55, clasico: 1.9, alto: 2.3 };
const bounds = { c0: 0, r0: 0, c1: 14, r1: 12 };
const penA = { id: 1, c0: 3, r0: 3, w: 4, h: 3, design: "clasico", gate: { side: "S", i: 1 } };
const penB = { id: 2, c0: 8, r0: 3, w: 3, h: 3, design: "clasico", gate: { side: "S", i: 1 } };
const entrance = [[13, 11]];

function world(overrides = {}) {
  const pens = overrides.pens || [penA, penB];
  return {
    start: [4, 4],
    goals: entrance,
    bounds,
    pens,
    gateOf: (pen) => gateCells(pen, resolveGate(pen, () => false)),
    fenceHeightOf: (pen) => HEIGHT[pen.design],
    isPath: (c, r) => r === 7 || c === 13,
    isWater: () => false,
    isBlocked: () => false,
    move: MOVE.cerdo,
    ...overrides,
  };
}

const insideAnyPen = (step, pens) => pens.find((p) => step.c >= p.c0 && step.c < p.c0 + p.w && step.r >= p.r0 && step.r < p.r0 + p.h);
const blockGateExit = (c, r) => c === 4 && r === 6;

test("crossingKind: saltar exige altura, trepar exige cerco trepable", () => {
  assert.equal(crossingKind(MOVE.leon, HEIGHT.clasico), "hop");
  assert.equal(crossingKind(MOVE.leon, HEIGHT.alto), null);
  assert.equal(crossingKind(MOVE.cebra, HEIGHT.clasico), null);
  assert.equal(crossingKind(MOVE.cebra, HEIGHT.rustico), "hop");
  assert.equal(crossingKind(MOVE.cabra, HEIGHT.clasico), "climb");
  assert.equal(crossingKind(MOVE.cabra, HEIGHT.alto), null);
  assert.equal(crossingKind(MOVE.cerdo, HEIGHT.rustico), null);
});

test("un caminante sale solo por la puerta", () => {
  const route = findRoute(world());
  assert.ok(route);
  const kinds = route.map((s) => s.kind).filter(Boolean);
  assert.deepEqual(kinds, ["gate"]);
  const gate = route.find((s) => s.kind === "gate");
  assert.deepEqual([gate.c, gate.r], [4, 6]);
});

test("ningún caminante pisa un corral ajeno en todo el recorrido", () => {
  for (const [id, move] of Object.entries(MOVE)) {
    if (move.entersPens) continue;
    const route = findRoute(world({ move, isBlocked: () => false }));
    assert.ok(route, id);
    for (const step of route.slice(1)) {
      const pen = insideAnyPen(step, [penA, penB]);
      assert.ok(!pen || pen === penA, id + " entra a un corral ajeno");
    }
  }
});

test("con la puerta tapada el cerdo no sale y el león salta el cerco clásico", () => {
  assert.equal(findRoute(world({ move: MOVE.cerdo, isBlocked: blockGateExit })), null);
  const route = findRoute(world({ move: MOVE.leon, isBlocked: blockGateExit }));
  assert.ok(route);
  assert.ok(route.some((s) => s.kind === "hop"));
});

test("un cerco alto frena al león y a la cabra pero no abre nada al cerdo", () => {
  const tall = { ...penA, design: "alto" };
  for (const id of ["leon", "cabra", "cerdo", "cebra"]) {
    const route = findRoute(world({ pens: [tall, penB], move: MOVE[id], isBlocked: blockGateExit }));
    assert.equal(route, null, id);
  }
  const deer = findRoute(world({ pens: [tall, penB], move: MOVE.ciervo, isBlocked: blockGateExit }));
  assert.ok(deer.some((s) => s.kind === "hop"));
});

test("trepar es un cruce de tipo climb y el mono es el único que entra a otro corral", () => {
  const climbRoute = findRoute(world({ move: MOVE.cabra, isBlocked: blockGateExit }));
  assert.ok(climbRoute.some((s) => s.kind === "climb"));
  const intoB = { goals: [[9, 4]] };
  assert.equal(findRoute(world({ ...intoB, move: MOVE.cerdo })), null);
  assert.equal(findRoute(world({ ...intoB, move: MOVE.leon })), null);
  assert.ok(findRoute(world({ ...intoB, move: MOVE.mono })));
});

test("el agua solo la cruzan los que nadan", () => {
  const river = (c, r) => r === 8 && c < 13;
  const bridgeLess = (c, r) => r === 8;
  const noPath = () => false;
  const detour = findRoute(world({ move: MOVE.cerdo, isWater: river, isPath: noPath }));
  assert.ok(detour);
  assert.ok(detour.every((s) => !river(s.c, s.r)));
  assert.equal(findRoute(world({ move: MOVE.cerdo, isWater: bridgeLess, isPath: noPath })), null);
  const swim = findRoute(world({ move: MOVE.tigre, isWater: bridgeLess, isPath: noPath }));
  assert.ok(swim.some((s) => bridgeLess(s.c, s.r)));
});

test("prefiere el sendero cuando hay un rodeo de igual largo", () => {
  const route = findRoute(world({ move: MOVE.cerdo, isPath: (c, r) => r === 7 || c === 13 }));
  const onPath = route.filter((s) => s.r === 7 || s.c === 13).length;
  assert.ok(onPath >= 8);
});

test("cada especie tiene rasgos de movimiento válidos", () => {
  assert.deepEqual(Object.keys(MOVE).sort(), Object.keys(SP).sort());
  for (const [id, move] of Object.entries(MOVE)) {
    assert.ok(["walk", "jump", "climb", "fly"].includes(move.fence), id);
    if (move.fence === "jump") assert.ok(move.jumpH >= 1 && move.jumpH <= 3, id);
    assert.ok(move.burst > 0 && move.rest >= 0 && move.speed > 0, id);
  }
});

test("el reparto sigue lo acordado: el cerdo camina, el mono entra a corrales, el león salta", () => {
  assert.equal(MOVE.cerdo.fence, "walk");
  assert.equal(MOVE.leon.fence, "jump");
  assert.deepEqual(
    Object.entries(MOVE).filter(([, m]) => m.entersPens).map(([id]) => id),
    ["mono"],
  );
  const count = (fence) => Object.values(MOVE).filter((m) => m.fence === fence).length;
  assert.deepEqual([count("jump"), count("climb"), count("walk")], [15, 10, 20]);
});

test("con la puerta tapada el cerdo sale por la segunda puerta", () => {
  const twoGates = { ...penA, gate2: { side: "E", i: 1 } };
  const route = findRoute(
    world({
      pens: [twoGates, penB],
      isBlocked: blockGateExit,
      gateOf: (pen) => penGates(pen).map((gate) => gateCells(pen, gate)),
    }),
  );
  assert.ok(route);
  const door = route.find((s) => s.kind === "gate");
  assert.deepEqual([door.c, door.r], gateCells(twoGates, twoGates.gate2).outside);
});

test("una persona del equipo no salta ni trepa: solo cruza por la puerta", () => {
  const keeper = { fence: "walk", swim: false, entersPens: false };
  const route = findRoute(world({ move: keeper, start: [13, 11], goals: [gateCells(penA, penA.gate).outside] }));
  assert.ok(route);
  assert.ok(route.every((s) => !s.kind));
  assert.equal(findRoute(world({ move: keeper, start: [4, 4], isBlocked: blockGateExit })), null);
});
