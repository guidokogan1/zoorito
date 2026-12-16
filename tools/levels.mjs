import assert from "node:assert/strict";
import { createLevels } from "../look-test/content/levels.js";
import { eventCards, counterActions, eventMessage } from "../look-test/content/events.js";
import { iconNames } from "../look-test/ui/icons.js";
const zero = () => 0;
const game = {
  belCache: 0,
  satCache: 0,
  groupsCache: [],
  DECO: {},
  count: zero,
  fameTxt: zero,
  fmt: String,
  frac: zero,
  hapIn: zero,
  happy: zero,
  happyAll: zero,
  objs: zero,
  priceOf: zero,
  reachEnc: zero,
  spHappy: zero,
  svcHave: zero,
};
const levels = createLevels(["p:pasto", "a:lobo", "a:real"], game);
assert.equal(new Set(levels.map((level) => level.key)).size, levels.length);
// El índice del nivel es parte del formato de guardado. Cambiar este orden exige migrar esas partidas.
const savedOrder = [
  "primercorral",
  "alpacasdemontana",
  "oladecalor",
  "abrirlaspuertas",
  "burrosyciervos",
  "unzoolindo",
  "ellobo",
  "lalaguna",
  "diadevisitas",
  "granzoo",
  "lagranjagrande",
  "loquedicelagente",
  "eldesierto",
  "lasabana",
  "masterreno",
  "losbabuinos",
  "elrio",
  "elreydelasabana",
  "osoytigre",
  "elpanda",
];
assert.deepEqual(
  levels.slice(0, savedOrder.length).map((level) => level.key),
  savedOrder,
);
function initial(level) {
  const state = {
    money: level.money,
    nid: 0,
    spent: 0,
    earned: 0,
    anims: [],
    encs: [],
    objs: [],
    paths: {},
    terr: {},
    deco: [],
  };
  level.start(state);
  return state;
}
for (const level of levels) {
  const state = initial(level);
  assert.deepEqual(state, initial(level));
  assert.equal(level.goals.length, 3, level.name);
  for (const animal of state.anims)
    assert.ok(
      state.encs.some((e) => e.id === animal.enc),
      level.name,
    );
  for (const object of state.objs)
    assert.ok(object.c >= 0 && object.r >= 0 && object.c < level.W && object.r < level.H, level.name);
  for (const goal of level.goals) {
    assert.ok(goal.t);
    goal.ok(state);
    goal.prog?.(state);
    if (goal.budget) {
      assert.equal(goal.ok({ spent: goal.budget }), true);
      assert.equal(goal.ok({ spent: goal.budget + 1 }), false);
    }
  }
  for (const step of level.steps) step.done(state);
}
// Los callbacks deben leer los valores actualizados, incluso si la escena cambia después del registro.
const beauty = levels.find((l) => l.key === "unzoolindo").goals[0];
assert.equal(beauty.ok({}), false);
game.belCache = 70;
assert.equal(beauty.ok({}), true);
assert.equal(beauty.prog({}), "70/70");
for (const card of Object.values(eventCards)) assert.ok(iconNames.includes(card.i), card.t);
for (const key of Object.keys(counterActions)) {
  assert.equal(eventCards[key].ty, "malo");
  assert.match(eventMessage(eventCards[key].d, true), /15 segundos/);
}
console.log("OK · " + levels.length + " niveles y " + Object.keys(eventCards).length + " cartas");
