import test from "node:test";
import assert from "node:assert/strict";
import {
  canAddGate,
  defaultGate,
  fitSecondGate,
  gateSlots,
  isLargePen,
  penGates,
  fenceRuns,
  gateCells,
  isValidGate,
  resolveGate,
  runEndpoints,
  sideLength,
} from "../look-test/pens.js";
import { LARGE_PEN_M2, TILE_M2 } from "../look-test/scale.js";
import { SECOND_GATE_PRICE } from "../look-test/content/economy.js";

const pen = { id: 1, c0: 3, r0: 2, w: 4, h: 3 };
const none = () => false;

test("sin senderos la puerta nace al sur, en el medio", () => {
  assert.deepEqual(defaultGate(pen, none), { side: "S", i: 1 });
});

test("la puerta prefiere el lado que da a un sendero", () => {
  const pathEast = (c, r) => c === pen.c0 + pen.w && r === pen.r0 + 1;
  const gate = defaultGate(pen, pathEast);
  assert.equal(gate.side, "E");
  assert.deepEqual(gateCells(pen, gate).outside, [pen.c0 + pen.w, pen.r0 + 1]);
});

test("la puerta por defecto es determinista y válida para cualquier tamaño", () => {
  for (let w = 2; w <= 8; w++) {
    for (let h = 2; h <= 8; h++) {
      const p = { c0: 0, r0: 0, w, h };
      const gate = defaultGate(p, none);
      assert.ok(isValidGate(p, gate));
      assert.deepEqual(defaultGate(p, none), gate);
    }
  }
});

test("una puerta guardada y válida se respeta, una inválida se reemplaza", () => {
  assert.deepEqual(resolveGate({ ...pen, gate: { side: "N", i: 2 } }, none), { side: "N", i: 2 });
  assert.deepEqual(resolveGate({ ...pen, gate: { side: "N", i: 9 } }, none), { side: "S", i: 1 });
  assert.deepEqual(resolveGate({ ...pen, gate: { side: "X", i: 0 } }, none), { side: "S", i: 1 });
});

test("el cerco deja un hueco de exactamente una casilla", () => {
  const gate = { side: "S", i: 1 };
  const runs = fenceRuns(pen, gate);
  const south = runs.filter((run) => run.side === "S");
  const covered = south.reduce((sum, run) => sum + (run.to - run.from), 0);
  assert.equal(covered, sideLength(pen, "S") - 1);
  assert.deepEqual(south, [
    { side: "S", from: 0, to: 1 },
    { side: "S", from: 2, to: 4 },
  ]);
  assert.equal(runs.filter((run) => run.side !== "S").length, 3);
});

test("una puerta en la esquina deja un solo tramo en ese lado", () => {
  const south = fenceRuns(pen, { side: "S", i: 0 }).filter((run) => run.side === "S");
  assert.deepEqual(south, [{ side: "S", from: 1, to: 4 }]);
});

test("los tramos terminan a un tile exacto del hueco en coordenadas de mundo", () => {
  const gate = { side: "S", i: 1 };
  const [first, second] = fenceRuns(pen, gate).filter((run) => run.side === "S");
  const half = { w: 5, h: 4 };
  const a = runEndpoints(pen, first, 2, half);
  const b = runEndpoints(pen, second, 2, half);
  assert.equal(b[0] - a[2], 2);
  assert.equal(a[1], b[1]);
});

test("las celdas de la puerta: la de adentro pertenece al corral y la de afuera no", () => {
  for (const side of ["N", "E", "S", "W"]) {
    const gate = { side, i: 0 };
    const { inside, outside } = gateCells(pen, gate);
    const within = ([c, r]) => c >= pen.c0 && c < pen.c0 + pen.w && r >= pen.r0 && r < pen.r0 + pen.h;
    assert.ok(within(inside), side);
    assert.ok(!within(outside), side);
  }
});

const all = () => true;
const sideOfLarge = Math.ceil(Math.sqrt(LARGE_PEN_M2 / TILE_M2));

test("sin sendero al lado, la puerta mira al sendero más cercano", () => {
  const far = { c0: 10, r0: 10, w: 4, h: 4 };
  const distance = (c, r) => Math.abs(c - 30);
  const gate = defaultGate(far, none, distance);
  assert.equal(gate.side, "E");
  const blocked = (c, r) => (c >= 14 ? Infinity : Math.abs(r - 0));
  assert.equal(defaultGate(far, none, blocked).side, "N");
});

test("los bordes válidos son los que dan a un sendero o a tierra que llega a uno", () => {
  const box = { c0: 0, r0: 0, w: 3, h: 3, gate: { side: "S", i: 1 } };
  const onlySouth = (c, r) => r === 3;
  const slots = gateSlots(box, onlySouth);
  assert.deepEqual(slots, [
    { side: "S", i: 0 },
    { side: "S", i: 2 },
  ]);
  for (const slot of gateSlots(box, all)) assert.ok(isValidGate(box, slot));
  assert.equal(gateSlots(box, all).length, 4 * 3 - 1);
});

test("una puerta no puede caer en la misma casilla que otra", () => {
  const box = { c0: 0, r0: 0, w: 3, h: 3, gate: { side: "S", i: 0 } };
  const corners = gateSlots(box, all).filter((slot) => slot.side === "W" && slot.i === 2);
  assert.deepEqual(corners, []);
});

test("la segunda puerta solo se compra en corrales grandes y una sola vez", () => {
  assert.equal(SECOND_GATE_PRICE, 50);
  const small = { c0: 0, r0: 0, w: 10, h: 10, gate: { side: "S", i: 4 } };
  assert.equal(isLargePen(small), false);
  assert.equal(canAddGate(small), false);
  const large = { c0: 0, r0: 0, w: sideOfLarge, h: sideOfLarge, gate: { side: "S", i: 4 } };
  assert.equal(isLargePen(large), true);
  assert.equal(canAddGate(large), true);
  const twice = { ...large, gate2: { side: "N", i: 2 } };
  assert.equal(canAddGate(twice), false);
  assert.equal(penGates(twice).length, 2);
});

test("dos puertas abren dos huecos en el cerco", () => {
  const box = { c0: 0, r0: 0, w: 5, h: 3 };
  const south = fenceRuns(box, [{ side: "S", i: 1 }, { side: "S", i: 3 }]).filter((run) => run.side === "S");
  assert.deepEqual(south, [
    { side: "S", from: 0, to: 1 },
    { side: "S", from: 2, to: 3 },
    { side: "S", from: 4, to: 5 },
  ]);
});

test("al achicar el corral la segunda puerta se acomoda adentro del borde", () => {
  const shrunk = { c0: 0, r0: 0, w: 4, h: 4, gate: { side: "S", i: 1 }, gate2: { side: "N", i: 9 } };
  assert.deepEqual(fitSecondGate(shrunk), { side: "N", i: 3 });
  const clash = { c0: 0, r0: 0, w: 4, h: 4, gate: { side: "S", i: 3 }, gate2: { side: "S", i: 7 } };
  const moved = fitSecondGate(clash);
  assert.ok(isValidGate(clash, moved));
  assert.notDeepEqual(gateCells(clash, moved).inside, gateCells(clash, clash.gate).inside);
  assert.equal(fitSecondGate({ ...clash, gate2: { side: "Q", i: 0 } }), null);
});
