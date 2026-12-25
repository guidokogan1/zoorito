import test from "node:test";
import assert from "node:assert/strict";
import { SP } from "../look-test/animal-catalog.js";
import { createLevels } from "../look-test/content/levels.js";

const zero = () => 0;
const game = new Proxy({ groupsCache: [], fmt: String, DECO: {} }, { get: (t, k) => (k in t ? t[k] : zero) });
const levels = createLevels(["a:panda"], game);

test("la ayuda silenciosa afloja el presupuesto un 10% por paso", () => {
  const level = levels.find((l) => l.goals.some((g) => g.budget));
  const goal = level.goals.find((g) => g.budget);
  const over = { spent: goal.budget + Math.ceil(goal.budget * 0.05) };
  assert.equal(goal.ok({ ...over, ease: 0 }), false);
  assert.equal(goal.ok({ ...over, ease: 1 }), true);
});

test("la ayuda silenciosa baja la meta de visitantes sin cambiar el texto", () => {
  const party = { groupsCache: [], crowd: 0 };
  const crowded = createLevels(["a:panda"], new Proxy(party, { get: (t, k) => (k in t ? t[k] : zero) }));
  const goal = crowded.flatMap((l) => l.goals).find((g) => g.asks === "crowd");
  const need = Number(goal.t.match(/\d+/)[0]);
  party.crowd = Math.ceil(need * 0.9);
  assert.equal(goal.ok({ ease: 0 }), false);
  assert.equal(goal.prog({ ease: 0 }), party.crowd + "/" + need);
  assert.equal(goal.ok({ ease: 1 }), true);
  assert.equal(goal.prog({ ease: 1 }), need + "/" + need);
});

test("ninguna meta se cumple esperando: ni con horas ni con plata juntada", () => {
  const fresh = () => ({ spent: 0, earned: 0, gt: 0, anims: [], encs: [], objs: [], paths: {}, terr: {}, deco: [] });
  for (const level of levels)
    for (const goal of level.goals.filter((g) => !g.budget)) {
      assert.doesNotMatch(goal.t, /seguidas|[Jj]untá|\d h\b/, level.name);
      const before = goal.ok(fresh());
      goal.ok({ ...fresh(), gt: 1e6, earned: 1e9 });
      assert.equal(!!goal.ok({ ...fresh(), gt: 2e6, earned: 1e9 }), !!before, level.name + ": " + goal.t);
    }
});

test("un nivel de calor sólo ofrece sombrillas si algún animal suyo las necesita", () => {
  for (const level of levels.filter((l) => l.wx === "calor" && l.tools.includes("o:sombra"))) {
    const wild = level.tools.concat((level.cast || []).map((sp) => "a:" + sp));
    const animals = wild.filter((tool) => tool.startsWith("a:")).map((tool) => tool.slice(2));
    assert.ok(animals.some((sp) => SP[sp]?.heat), level.name + " ofrece sombrillas que nadie necesita");
  }
});
