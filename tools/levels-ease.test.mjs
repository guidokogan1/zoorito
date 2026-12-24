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

test("la ayuda silenciosa baja la meta de recaudación sin cambiar el texto", () => {
  const level = levels.find((l) => l.goals.some((g) => /^Juntá/.test(g.t)));
  const goal = level.goals.find((g) => /^Juntá/.test(g.t));
  const amount = Number(goal.t.match(/\$([\d.]+)/)[1].replace(/\./g, ""));
  const short = { earned: Math.round(amount * 0.9) };
  assert.equal(goal.ok({ ...short, ease: 0 }), false);
  assert.equal(goal.ok({ ...short, ease: 1 }), true);
  assert.equal(goal.prog({ earned: Math.round(amount * 0.85), ease: 1 }).split("/")[1], goal.t.match(/\$([\d.]+)/)[1]);
});

test("un nivel de calor sólo ofrece sombrillas si algún animal suyo las necesita", () => {
  for (const level of levels.filter((l) => l.wx === "calor" && l.tools.includes("o:sombra"))) {
    const wild = level.tools.concat((level.cast || []).map((sp) => "a:" + sp));
    const animals = wild.filter((tool) => tool.startsWith("a:")).map((tool) => tool.slice(2));
    assert.ok(animals.some((sp) => SP[sp]?.heat), level.name + " ofrece sombrillas que nadie necesita");
  }
});
