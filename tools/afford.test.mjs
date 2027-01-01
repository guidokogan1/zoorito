import test from "node:test";
import assert from "node:assert/strict";
import { boatStub, jungleOf, lightOf, waterOf, wildOf } from "./water-stub.mjs";
import { createLevels } from "../look-test/content/levels.js";
import { strings } from "../look-test/content/strings.js";
import { penCost } from "../look-test/content/economy.js";
import { helpFor, firstZoo, moveLabel, repeats, LINE_MAX, LABEL_MAX } from "../look-test/goal-help.js";
import { costOf, payable, spareAnimals } from "../look-test/afford.js";
import { SP } from "../look-test/animal-catalog.js";

const zero = () => 0;
const game = new Proxy({ groupsCache: [], fmt: String, DECO: {} }, { get: (t, k) => (k in t ? t[k] : zero) });
const levels = createLevels(Object.keys(SP).map((sp) => "a:" + sp), game);
const NEEDS = ["comida", "bebedero", "space", "piso", "compania"];

const pricesOf = (level) => {
  const animals = level.tools.filter((tool) => tool.startsWith("a:")).map((tool) => SP[tool.slice(2)].price);
  const cheapest = (list) => (list.length ? Math.min(...list) : 0);
  return {
    tool: (tool) => (tool.startsWith("a:") ? SP[tool.slice(2)].price : tool === "borrar" ? 0 : 60),
    pen: (next) => penCost(12) + (next ? cheapest(next === "any" ? animals : next.map(([sp]) => SP[sp].price)) : 0),
    grow: () => 90,
    land: () => 800,
    cheapest: (tab) => (tab === "animales" ? cheapest(animals) : 40),
  };
};

function worldOf(level, groups, change = {}) {
  const canUse = (tool) => (tool === "grow" ? !!level.edit : level.tools.includes(tool));
  return {
    groups, pens: groups.length, total: groups.reduce((sum, { cnt }) => sum + cnt, 0), kinds: groups.length,
    count: (sp) => groups.filter(({ k }) => k === sp).reduce((sum, { cnt }) => sum + cnt, 0), canUse, fits: () => false,
    hasTab: (tab) => level.tools.some((tool) => (tab === "deco" ? /^d:(arbol|flores|banco|arbusto)$/ : /^a:/).test(tool)),
    penOf: () => ({ id: 1 }), stepsFor: () => 0, inside: 3, adorned: 0, crowd: 4, lit: 0.4, night: !!level.night, beauty: 20,
    price: 10, fair: 15, complaints: [], served: () => false, born: () => 0, ...wildOf(), gaze: { looks: () => 0, screenFor: () => [0, 0], unseen: () => false, earning: 0 }, ladders: () => [[0, 0]], funLeft: () => ({ found: [], kinds: 0 }), spent: 0, cap: Infinity, money: String, flood: waterOf(level), jungle: jungleOf(level), boat: boatStub(level), light: lightOf(level), ...change,
  };
}

const herd = (k, cnt, id, ...needs) => ({ e: { id }, k, cnt, P: needs.map((need) => ({ k: need, floor: "pasto" })), score: 6, next: [] });
const refundOf = ({ k }) => Math.round(SP[k].price / 2);
const strangerTo = (goals) => Object.keys(SP).find((sp) => !SP[sp].star && !goals.some((goal) => goal.wants?.[sp] || goal.snap === sp || goal.sp === sp || goal.out === sp || (Array.isArray(goal.kinds) && goal.kinds.includes(sp))));

function herdsFor(goal, goals) {
  const own = Object.keys(goal.wants || {})[0] || goal.snap || goal.sp || (Array.isArray(goal.kinds) && goal.kinds[0]) || "cabra";
  const other = strangerTo(goals);
  return [[], [herd(other, 4, 1)], [herd(own, 1, 1)], ...NEEDS.map((need) => [herd(own, 1, 1, need), herd(other, 3, 2, "space")])];
}

const sold = (groups, { sp, pen }) => groups.map((group) => (group.k === sp && group.e.id === pen.id ? { ...group, cnt: group.cnt - 1 } : group)).filter(({ cnt }) => cnt > 0);

function* overspent() {
  for (const [i, level] of levels.entries()) {
    const goals = [...level.goals, ...(level.stages || [])];
    const prices = pricesOf(level);
    for (const goal of goals.filter(({ budget }) => !budget))
      for (const groups of herdsFor(goal, goals))
        for (const share of [0, 0.25, 0.5])
          for (const perSecond of [0, 0.01, 5]) yield { where: "nivel " + (i + 1) + ", " + (goal.t || goal.kind) + ", " + JSON.stringify({ groups: groups.map(({ k, cnt, P }) => [k, cnt, P[0]?.k]), share, perSecond }), level, goal, goals, prices, groups, share, perSecond };
  }
}

test("sin dinero, los 72 niveles siempre ofrecen algo que se puede hacer", () => {
  const seen = { states: 0, sell: 0, wait: 0, restart: 0 };
  for (const { where, level, goal, goals, prices, share, perSecond, ...start } of overspent()) {
    let { groups } = start;
    const stepOf = () => {
      const help = helpFor(goal, worldOf(level, groups));
      return help && { help, cost: costOf(help, prices) };
    };
    const first = stepOf();
    if (!first?.cost) continue;
    let money = Math.floor(first.cost * share);
    seen.states++;
    for (let turn = 0; ; turn++) {
      assert.ok(turn < 12, "no termina: " + where);
      const step = stepOf();
      const now = payable({ steps: [step], money, perSecond, spares: spareAnimals(groups, goals, refundOf), fallback: "restart" });
      const said = moveLabel(now.move, () => "Cosa", now.text);
      assert.ok([...now.text].length <= LINE_MAX && said.length <= LABEL_MAX && !repeats(said, now.text), where + ": " + now.text + " · " + said);
      if (now.lack) {
        assert.ok(perSecond > 0 && now.lack / perSecond <= 300, where);
        seen.wait++;
        break;
      }
      if (now.move?.kind === "sellAnimal") {
        assert.ok(!goal.wants?.[now.move.sp], where + " vende lo que pide");
        money += refundOf({ k: now.move.sp });
        groups = sold(groups, now.move);
        seen.sell++;
        continue;
      }
      if (now.move?.kind === "restart") seen.restart++;
      else assert.ok(step.cost <= money, where + ": ofrece " + now.text + " sin dinero");
      break;
    }
  }
  assert.ok(seen.states > 1500 && seen.sell && seen.wait && seen.restart, JSON.stringify(seen));
});

const bison = { help: { text: "3 camellos, en otro corral", move: { kind: "tool", tool: "recinto" }, next: [["camello", 3]] }, cost: 715 };
const pen = { id: 7 };

test("recién comprado, deshacer va antes que vender", () => {
  const spares = [{ kind: "sellAnimal", sp: "bisonte", pen, n: 4, back: 225 }];
  assert.equal(payable({ steps: [bison], money: 320, undo: "bisonte", spares }).move.kind, "undo");
  const sale = payable({ steps: [bison], money: 320, spares });
  assert.deepEqual([sale.text, sale.move.label], ["No alcanza: sobra un bisonte", "Trasladar"]);
});

test("los animales con los que empieza el nivel nunca se ofrecen", () => {
  const horses = [{ e: { id: 1 }, k: "caballo", cnt: 3, P: [] }];
  const goals = [{ asks: "species", n: 0 }];
  assert.equal(spareAnimals(horses, goals, () => 100, { caballo: 3 }).length, 0);
  assert.equal(spareAnimals(horses, goals, () => 100, { caballo: 2 })[0].n, 1);
});

test("otra meta que sí se puede pagar va antes que reiniciar", () => {
  const free = { help: { text: "Tu cabra ya posa", move: { kind: "camera" } }, cost: 0 };
  assert.equal(payable({ steps: [bison, free], money: 0, fallback: "restart" }), free.help);
  assert.equal(payable({ steps: [bison], money: 0, fallback: "restart" }).move.kind, "restart");
});

test("deshacer y todas las especies entran en el renglón", () => {
  for (const sp of Object.keys(SP)) {
    const undo = payable({ steps: [bison], money: 0, undo: sp });
    const sale = payable({ steps: [bison], money: 0, spares: [{ kind: "sellAnimal", sp, pen, n: 1, back: 9999 }] });
    for (const { text } of [undo, sale]) assert.ok([...text].length <= LINE_MAX, text);
  }
});

test("Mi zoo sin dinero: vende, espera o abre otro zoo", () => {
  const free = { tools: ["recinto", "a:vaca", "o:agua", "o:comida", "p:pasto", "camino", "borrar"], edit: true };
  const prices = pricesOf(free);
  for (const [groups, pens] of [[[], 0], [[], 1], [[herd("vaca", 2, 1, "bebedero")], 1], [[herd("vaca", 1, 1, "comida")], 1]])
    for (const share of [0, 0.25, 0.5])
      for (const perSecond of [0, 5]) {
        const help = firstZoo(worldOf(free, groups, { pens, reached: true }));
        const cost = costOf(help, prices);
        const spares = spareAnimals(groups, [{ asks: "happy", n: 1 }], refundOf);
        const now = payable({ steps: [{ help, cost }], money: Math.floor(cost * share), perSecond, spares, patient: true, fallback: "zoos" });
        assert.ok(perSecond ? now.lack : ["zoos", "sellAnimal"].includes(now.move.kind), JSON.stringify(now));
      }
  assert.equal(strings.afford.over, "El dinero ya no alcanza");
});
