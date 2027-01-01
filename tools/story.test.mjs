import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createLevels } from "../look-test/content/levels.js";
import { STAGES, levelAt } from "../look-test/content/stages.js";
import { STORY, CAST } from "../look-test/content/story.js";
import { SP } from "../look-test/animal-catalog.js";

const game = new Proxy({ groupsCache: [], fmt: String, DECO: {} }, { get: (target, key) => (key in target ? target[key] : () => 0) });
const levels = createLevels([], game);
const LONGEST = 118;

test("cada nivel tiene quien lo pide, por qué y cómo termina", () => {
  assert.deepEqual(Object.keys(STORY).sort(), levels.map(({ key }) => key).sort());
  for (const [key, { who, ask, end }] of Object.entries(STORY)) {
    assert.ok(CAST[who], key);
    assert.ok(existsSync(new URL(`../look-test/cast/${who}.webp`, import.meta.url)), who);
    for (const line of [ask, end]) assert.ok(line.length > 20 && line.length <= LONGEST, `${key} (${line.length}): ${line}`);
  }
});

test("desde el nivel 10 la historia sigue en más partes, y al final son más", () => {
  levels.forEach((level, i) => assert.equal(level.stages.length > 0, i >= 9, level.key));
  const average = (from, to) => levels.slice(from, to).reduce((sum, { stages }) => sum + stages.length, 0) / (to - from);
  assert.ok(average(50, 70) > average(10, 20));
});

test("cada parte dice qué pasó, pide animales que existen y da la plata para hacerlo", () => {
  for (const [key, parts] of Object.entries(STAGES))
    for (const { beat, wants = {}, out } of parts) {
      assert.ok(beat.length > 15 && beat.length <= LONGEST, `${key} (${beat.length}): ${beat}`);
      for (const sp of [...Object.keys(wants), ...(out ? [out] : [])]) assert.ok(SP[sp], key + " " + sp);
    }
  for (const level of levels) for (const part of level.stages) assert.ok(part.grant >= 500 && !/undefined|NaN/.test(part.t + (part.leaves?.name || "")), level.key + " " + part.t);
});

test("ninguna parte manda a vender un animal que hace falta para una estrella", () => {
  for (const level of levels)
    for (const { out } of level.stages.filter((part) => part.out))
      for (const goal of level.goals) assert.ok(!(out in (goal.wants || {})) && goal.snap !== out && !goal.kinds?.includes?.(out) && !goal.t.toLowerCase().includes(SP[out].pl.toLowerCase()), `${level.key}: ${out} en "${goal.t}"`);
});

test("al pasar de parte se puede traer lo que pide", () => {
  for (const level of levels)
    level.stages.forEach((part, i) => {
      const now = levelAt(level, i + 1);
      for (const sp of Object.keys(part.wants || {})) assert.ok(now.tools.includes("a:" + sp), level.key);
      if (part.wants) assert.ok(now.tools.includes("recinto") && now.tools.includes("borrar"), level.key);
    });
  const [dry] = levels.filter(({ key }) => key === "elpozo");
  assert.equal(levelAt(dry, 1).limits.agua, dry.limits.agua + 1);
  assert.equal(levelAt(dry, 0), dry);
});

test("con calor, quien sufre el sol siempre tiene sombrilla en su nivel", () => {
  for (const level of levels.filter(({ wx }) => wx === "calor")) {
    for (let stage = 0; stage <= level.stages.length; stage++) {
      const { tools } = levelAt(level, stage);
      const hot = tools.filter((tool) => tool.startsWith("a:") && SP[tool.slice(2)].heat);
      if (hot.length) assert.ok(tools.includes(level.jungle ? "d:ceiba" : "o:sombra"), level.key + ", parte " + (stage + 1) + ": " + hot);
    }
  }
});

test("ningún nivel pide dos veces lo mismo en sus tres estrellas", () => {
  const twice = [];
  for (const level of levels) {
    const herds = level.goals.filter(({ asks, wants }) => wants || ["happy", "species", "well"].includes(asks));
    const single = ({ asks, kinds }) => asks === "well" && kinds?.length > 0;
    const opposite = (one, other) => one.beside !== other.beside || one.wants && other.wants && one.asks !== other.asks && !Object.keys(one.wants).some((sp) => sp in other.wants);
    const overlap = (one, other) => !opposite(one, other) && (one.wants && single(other) ? other.kinds.some((sp) => one.wants[sp]) : !single(one) && !single(other));
    const sameHerd = herds.some((one, i) => herds.slice(i + 1).some((other) => overlap(one, other) || overlap(other, one)));
    const plain = level.goals.map(({ asks, budget, wants }) => (budget ? "presupuesto" : wants ? "felices" : asks)).filter((kind) => kind !== "people" && kind !== "felices" && kind !== "well");
    if (sameHerd || new Set(plain).size !== plain.length) twice.push(level.key + ": " + level.goals.map(({ t }) => t).join(" · "));
  }
  assert.deepEqual(twice, []);
});
