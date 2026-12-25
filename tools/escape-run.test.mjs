import test from "node:test";
import assert from "node:assert/strict";
import { createEscapeRun, hopApex } from "../look-test/escape-run.js";
import { MOVE } from "../look-test/movement.js";
import { SP } from "../look-test/animal-catalog.js";

const TILE = 2;
const toWorld = (c, r) => [c * TILE, r * TILE];
const straight = (count, crossAt = null, kind = null, height = 0) =>
  Array.from({ length: count }, (_, i) => ({
    c: i,
    r: 0,
    kind: i === crossAt ? kind : null,
    height: i === crossAt ? height : 0,
  }));

function runOf(id, route) {
  return createEscapeRun({ route, toWorld, move: MOVE[id], runSpeed: SP[id].run, size: SP[id].size, tile: TILE });
}

function simulate(run, maxSeconds = 120, dt = 1 / 60) {
  const samples = [];
  for (let t = 0; t < maxSeconds && !run.state.done; t += dt) {
    run.advance(dt);
    samples.push({ ...run.state });
  }
  return samples;
}

test("recorre la ruta completa y termina en la última casilla", () => {
  const run = runOf("cerdo", straight(8));
  const samples = simulate(run);
  assert.ok(run.state.done);
  const last = samples.at(-1);
  assert.ok(Math.abs(last.x - 7 * TILE) < 1e-6);
  assert.ok(samples.every((s) => s.y === 0));
});

test("el salto pasa por encima de la altura del cerco justo sobre el cerco", () => {
  const height = 1.9;
  const run = runOf("leon", straight(6, 3, "hop", height));
  const samples = simulate(run).filter((s) => s.motion === "hop");
  assert.ok(samples.length > 20);
  const fenceX = 2.5 * TILE;
  const over = samples.filter((s) => Math.abs(s.x - fenceX) < 0.12 * TILE);
  assert.ok(over.length > 0);
  for (const s of over) assert.ok(s.y >= height, "atraviesa el cerco a y=" + s.y);
  assert.ok(hopApex(height, SP.leon.size) >= height + 0.45);
});

test("trepar sube hasta el alto del cerco, hace una pausa arriba y baja", () => {
  const height = 1.55;
  const run = runOf("cabra", straight(6, 3, "climb", height));
  const samples = simulate(run).filter((s) => s.motion === "climb");
  const top = samples.filter((s) => s.y === height);
  assert.ok(top.length >= 15);
  assert.ok(top.every((s) => s.x === top[0].x));
  assert.ok(samples.at(-1).y < 0.2);
  for (const s of samples.filter((q) => Math.abs(q.x - 2.5 * TILE) < 0.12 * TILE)) assert.ok(s.y >= height - 0.4);
});

test("el movimiento es continuo: sin saltos de posición entre cuadros", () => {
  for (const [id, kind, height] of [["leon", "hop", 1.9], ["cabra", "climb", 1.9], ["cerdo", null, 0]]) {
    const run = runOf(id, straight(7, 3, kind, height));
    const dt = 1 / 60;
    let previous = { x: run.state.x, z: run.state.z, y: run.state.y };
    for (let t = 0; t < 60 && !run.state.done; t += dt) {
      run.advance(dt);
      const jump = Math.hypot(run.state.x - previous.x, run.state.z - previous.z, run.state.y - previous.y);
      assert.ok(jump < 12 * dt, id + " salta " + jump);
      previous = { x: run.state.x, z: run.state.z, y: run.state.y };
    }
  }
});

test("alterna ráfagas y descansos según los rasgos de la especie", () => {
  const run = runOf("cerdo", straight(60));
  const seen = new Set();
  for (let t = 0; t < 12; t += 1 / 60) {
    run.advance(1 / 60);
    seen.add(run.state.bursting);
  }
  assert.deepEqual([...seen].sort(), [false, true]);
});

test("atrapar: descansando alcanza un toque, en ráfaga hacen falta dos seguidos", () => {
  const run = runOf("cerdo", straight(60));
  run.advance(0.1);
  assert.equal(run.tap(), "hit");
  run.advance(0.3);
  assert.equal(run.tap(), "caught");

  const slow = runOf("cerdo", straight(60));
  slow.advance(0.1);
  assert.equal(slow.tap(), "hit");
  slow.advance(0.8);
  assert.equal(slow.tap(), "hit");

  const resting = runOf("cerdo", straight(60));
  for (let t = 0; t < 4; t += 1 / 60) resting.advance(1 / 60);
  assert.equal(resting.state.bursting, false);
  assert.equal(resting.tap(), "caught");
});

test("un toque fallido asusta y acelera al animal un segundo", () => {
  const calm = runOf("burro", straight(60));
  const scared = runOf("burro", straight(60));
  scared.spook();
  calm.advance(0.5);
  scared.advance(0.5);
  assert.ok(scared.state.x > calm.state.x * 1.3);
  for (let t = 0; t < 1.2; t += 1 / 60) scared.advance(1 / 60);
  assert.equal(scared.state.spooked, 0);
});

test("la fuga es atrapable: cualquier especie tarda entre 6 y 60 segundos en recorrer 24 casillas", () => {
  for (const id of Object.keys(MOVE)) {
    const run = runOf(id, straight(25));
    const seconds = simulate(run, 200).length / 60;
    assert.ok(seconds > 6 && seconds < 60, id + " tarda " + seconds.toFixed(1) + " s");
  }
});

test("un animal que se escapa da vueltas y deja tiempo para atraparlo", async () => {
  const { escapeSeconds, longWayOut } = await import("../look-test/escape-run.js");
  const find = ([c, r], [[gc, gr]]) => {
    const way = [{ c, r, kind: null, height: 0 }];
    while (c !== gc || r !== gr) {
      if (c !== gc) c += Math.sign(gc - c);
      else r += Math.sign(gr - r);
      way.push({ c, r, kind: null, height: 0 });
    }
    return way;
  };
  const spots = [[0, 0], [9, 0], [0, 9], [9, 9]];
  for (const id of ["cabra", "jirafa", "gacela", "tortuga"]) {
    const seconds = (route) => escapeSeconds(route, { move: MOVE[id], runSpeed: SP[id].run, tile: TILE });
    const route = longWayOut({ start: [4, 8], goals: [[4, 10]], spots, find, seconds, least: 26 });
    assert.deepEqual([route[0].c, route[0].r, route.at(-1).c, route.at(-1).r], [4, 8, 4, 10]);
    const took = simulate(runOf(id, route)).length / 60;
    assert.ok(took > 18, id + " se va en " + took);
    route.slice(1).forEach((step, i) => assert.equal(Math.abs(step.c - route[i].c) + Math.abs(step.r - route[i].r), 1));
  }
});
