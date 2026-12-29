import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SP } from "../look-test/animal-catalog.js";
import { createLevels } from "../look-test/content/levels.js";
import { STAGES } from "../look-test/content/stages.js";
import { cubTitle } from "../look-test/content/events.js";
import { strings } from "../look-test/content/strings.js";
import { proudPairs } from "../look-test/content/freeplay.js";
import { LOUD_SIDES, noisySides } from "../look-test/calm-rules.js";
import { stepsFor } from "../look-test/height-rules.js";
import { helpFor } from "../look-test/goal-help.js";

const index = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");
const steps = {};
const game = new Proxy({ groupsCache: [], fmt: String, DECO: {}, stepsFor: (sp) => steps[sp] || 0 }, { get: (target, key) => (key in target ? target[key] : () => 0) });
const levels = createLevels(Object.keys(SP).map((sp) => "a:" + sp), game);
const level = (key) => levels.find((one) => one.key === key);
const started = (key) => {
  const state = { encs: [], terr: {}, anims: [], objs: [], paths: {}, deco: [], nid: 0 };
  level(key).start(state);
  return state;
};

test("el nivel que lleva el nombre de un animal lo muestra primero", () => {
  const stars = { gransequia: "camello", reydelasabana: "leon", loquedicelagente: "oveja", elpanda: "panda", vecinosapretados: "alpaca", elmirador: "ibice" };
  for (const [key, sp] of Object.entries(stars)) assert.equal(level(key).cast[0], sp, key);
  for (const { key, cast = [], tools } of levels)
    for (const sp of cast) assert.ok(tools.includes("a:" + sp) || started(key).anims.some((a) => a.sp === sp) || (STAGES[key] || []).some(({ wants }) => wants?.[sp]), key + ": " + sp);
});

test("sólo nacen crías de parejas adultas y felices, y la carta dice de quién", () => {
  const anims = [{ sp: "oveja", enc: 1 }, { sp: "oveja", enc: 1 }, { sp: "llama", enc: 2 }, { sp: "llama", enc: 2 }, { sp: "cabra", enc: 3 }, { sp: "cabra", enc: 3, baby: true }];
  const mood = { oveja: "enojado", llama: "feliz", cabra: "feliz" };
  const groups = [1, 2, 3].map((id) => ({ e: { id }, k: anims.find((a) => a.enc === id).sp, mood: mood[anims.find((a) => a.enc === id).sp] }));
  assert.deepEqual(proudPairs(anims, groups, SP).map(({ sp }) => sp), ["llama"]);
  assert.equal(cubTitle("llama"), "¡Nació una cría de llama!");
  assert.match(index, /sprite:drawn\.pair\?\.sp,title:t/);
});

test("los escalones cuentan sólo en el corral de los íbices", () => {
  const encs = [{ id: 1, c0: 0, r0: 0, w: 2, h: 2 }, { id: 2, c0: 4, r0: 0, w: 2, h: 2 }];
  assert.equal(stepsFor("ibice", { encs, anims: [{ sp: "cabra", enc: 1 }] }, () => 3), 0);
  assert.equal(stepsFor("ibice", { encs, anims: [{ sp: "ibice", enc: 2 }] }, () => 3), 12);
  const goal = level("paraarriba").goals[0];
  assert.equal(goal.ok(), false);
  steps.ibice = 12;
  assert.equal(goal.ok(), true);
  steps.ibice = 0;
  const world = { groups: [], pens: 0, canUse: () => true, count: () => 0, fits: () => false, hasTab: () => true, stepsFor: () => 4 };
  assert.match(helpFor(goal, world).text, /íbice/);
  assert.equal(helpFor(goal, { ...world, groups: [{ k: "ibice", P: [], e: {} }] }).text, "Faltan 8 escalones en el corral de los íbices. Toca Subir y pasa el dedo por su suelo.");
});

test("el ruido molesta sólo en el nivel que lo enseña, y ahí empieza molestando a todos", () => {
  assert.deepEqual(levels.filter(({ loud }) => loud).map(({ key }) => key), ["silencio"]);
  assert.doesNotMatch(index, /FREE=\{[^}]*loud/);
  const state = started("silencio");
  const zoo = { paved: (c, r) => !!state.paths[c + "," + r], stand: (c, r) => state.deco.some((d) => d.c === c && d.r === r && ["puesto", "bebidas"].includes(d.t)) };
  for (const pen of state.encs) assert.ok(noisySides(pen, zoo).length >= LOUD_SIDES, String(pen.id));
});

test("el juego espera mientras una carta tapa el zoo", () => {
  assert.match(index, /if\(S&&speed&&!hubOpen&&!introOpen&&!behindModal\(\)\)\{\s*const gdt/);
});

test("el estante vacío dice por qué está vacío", () => {
  const { outOfReach } = strings.shop;
  assert.match(outOfReach("300", false, false), /más de \$300/);
  assert.match(outOfReach("300", true, false), /bloqueado/);
  assert.doesNotMatch(outOfReach("300", true, true), /\$/);
});

test("el ánimo concuerda con la especie y la cantidad", () => {
  const { mood } = strings.pen;
  assert.deepEqual([mood("enojado", 2, true), mood("enojado", 1, true), mood("enojado", 3, false), mood("feliz", 1, true), mood("feliz", 2, true), mood("regular", 2, true)], ["Están enojadas", "Está enojada", "Están enojados", "Está feliz", "Están felices", "Les falta algo"]);
  assert.equal(strings.sick.tag(true), "Está enferma");
  assert.match(strings.sick.problem(2, true, true), /2 enfermas/);
});
