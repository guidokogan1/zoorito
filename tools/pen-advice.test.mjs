import test from "node:test";
import assert from "node:assert/strict";
import { adviceOf, closestTo, lacksOf, wholePlan } from "../look-test/pen-advice.js";
import { IDEALS } from "../look-test/welfare.js";
import { TILE_M2 } from "../look-test/scale.js";

const all = () => true;
const plain = (text) => text.replace(/\u00a0/g, " ");
const floor = (kind, missing) => ({ kind, missing, ok: false });

test("dice cuántos cuadraditos faltan y con qué se arregla", () => {
  const advice = adviceOf({ score: 6, P: [], next: [floor("roca", 3)] }, all);
  assert.equal(advice.to, 7);
  assert.equal(advice.tool, "p:roca");
  assert.equal(plain(advice.text), "3 casillas de roca");
});

test("junta todo lo que falta para el punto siguiente", () => {
  const advice = adviceOf({ score: 6, P: [], next: [floor("pasto", 1), { kind: "browse", missing: 1, ok: false }] }, all);
  assert.equal(plain(advice.text), "1 casilla de pasto y un árbol dentro");
});

test("si la herramienta no está en el nivel prueba con otra o no ofrece botón", () => {
  const next = [{ kind: "trees", value: 1, target: 2, ok: false }];
  assert.equal(adviceOf({ score: 8, P: [], next }, (tool) => tool === "d:pino").tool, "d:pino");
  const none = adviceOf({ score: 8, P: [], next }, () => false);
  assert.equal(none.tool, null);
  assert.equal(none.doable, false);
});

test("con una necesidad básica sin cubrir primero va esa", () => {
  assert.equal(adviceOf({ score: 4, P: [{ k: "comida" }], next: [] }, all), null);
});

test("el espacio y las zonas se cuentan en cuadraditos", () => {
  assert.deepEqual(lacksOf([{ kind: "area", value: 4 * TILE_M2, target: 6 * TILE_M2, ok: false }]), [{ kind: "area", n: 2, joined: false }]);
});

test("todas las formas de hábitat tienen su frase y su herramienta", () => {
  for (const { kind, extra } of Object.values(IDEALS))
    for (const need of [kind, extra[0]]) {
      const advice = adviceOf({ score: 8, P: [], next: [{ kind: need, value: 0, target: 90, ok: false }] }, all);
      assert.ok(advice.text.length > 3, need);
      assert.ok(advice.tool, need);
    }
});

test("propone el grupo que está más cerca y se puede arreglar", () => {
  const stuck = { score: 9, cnt: 2, P: [], next: [floor("agua", 2)] };
  const easy = { score: 6, cnt: 3, P: [], next: [floor("roca", 1)] };
  assert.equal(closestTo([stuck, easy], 10, (tool) => tool === "p:roca").group, easy);
  assert.equal(closestTo([easy], 6, all), null);
});

test("cada nivel ofrece lo que sus animales piden para llegar al 10, salvo el 3, el 4 y el 5, que enseñan el espacio, los caminos y a dibujar un corral", async () => {
  const { createLevels } = await import("../look-test/content/levels.js");
  const { IDEALS } = await import("../look-test/welfare.js");
  const { outOfReach } = await import("../look-test/pen-advice.js");
  const game = new Proxy({ groupsCache: [], fmt: String, DECO: {} }, { get: (box, key) => (key in box ? box[key] : () => 0) });
  const animals = ["a:panda", "d:arbol", "p:pasto"];
  const missing = createLevels(animals, game).flatMap((level) => {
    const kinds = level.tools.filter((tool) => tool.startsWith("a:")).map((tool) => tool.slice(2));
    return kinds
      .filter((kind) => outOfReach([{ kind: IDEALS[kind].kind }, { kind: IDEALS[kind].extra[0] }], (tool) => level.tools.includes(tool) || (tool === "p:agua" && !!(level.flood || level.marsh || level.thaw))))
      .map((kind) => level.key + ":" + kind);
  });
  assert.deepEqual(missing, ["necesitanlugar:oveja", "abrirlaspuertas:oveja", "tupropiocorral:cerdo"]);
});

test("el plan junta el tamaño final y todo el suelo, sin pedirlo en dos veces", () => {
  const plan = wholePlan({ terr: { pasto: 0.3, roca: 0.2 }, floors: { pasto: 6 }, tiles: 9, target: 13 });
  assert.deepEqual(plan, { area: 13, grow: 4, floors: [["roca", 3]] });
  assert.equal(wholePlan({ terr: { roca: 0.2 }, floors: {}, tiles: 13, target: 13 }), null);
  assert.equal(adviceOf({ k: "lobo", P: [], score: 6, next: [], plan }, () => true).text.replaceAll("\u00a0", " "), "13 casillas y 3 de roca");
});
