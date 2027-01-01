import test from "node:test";
import assert from "node:assert/strict";
import { boatStub, jungleOf, lightOf, waterOf, wildOf } from "./water-stub.mjs";
import { createLevels } from "../look-test/content/levels.js";
import { helpFor, helpKind, moveLabel } from "../look-test/goal-help.js";
import { SP } from "../look-test/animal-catalog.js";

const zero = () => 0;
const game = new Proxy({ groupsCache: [], fmt: String, DECO: {} }, { get: (t, k) => (k in t ? t[k] : zero) });
const levels = createLevels(["a:panda"], game);
const pen = { id: 1 };

function worldOf(level, animals = {}, change = {}) {
  const canUse = (tool) => (tool === "grow" ? !!level.edit : level.tools.includes(tool));
  const groups = Object.entries(animals).map(([k, { n = 2, P = [], score = 6, next = [] }]) => ({ e: pen, k, cnt: n, P, score, next }));
  return {
    groups, pens: groups.length, total: groups.reduce((t, g) => t + g.cnt, 0), kinds: groups.length,
    count: (sp) => animals[sp]?.n ?? 0, canUse, fits: () => true,
    hasTab: (tab) => tab === "animales" ? level.tools.some((t) => t.startsWith("a:")) : level.tools.some((t) => ["d:arbol", "d:flores", "d:banco", "d:arbusto"].includes(t)),
    lit: 0.4, night: !!level.night, beauty: 20, price: 10, fair: 15, complaints: [], served: () => false, born: () => 0, ...wildOf(), penOf: () => ({ id: 1 }), gaze: { looks: () => 0, screenFor: () => [0, 0], unseen: () => false, earning: 0 }, ladders: () => [[0, 0]], funLeft: () => ({ found: [], kinds: 0 }), flood: waterOf(level), jungle: jungleOf(level), boat: boatStub(level), light: lightOf(level), ...change,
  };
}
const openGoals = levels.flatMap((level, i) => level.goals.filter((goal) => !goal.budget).map((goal) => ({ level, goal, where: "nivel " + (i + 1) + ", " + goal.t })));
const speciesOf = (level) => level.tools.filter((t) => t.startsWith("a:")).map((t) => t.slice(2));

test("toda meta de los 72 niveles sabe decir qué falta", () => {
  for (const { goal, where } of openGoals) assert.ok(helpKind(goal), where);
});

test("con el zoo vacío siempre hay un texto y un botón que ese nivel permite", () => {
  for (const { level, goal, where } of openGoals) {
    const { text, move } = helpFor(goal, worldOf(level));
    assert.ok(text.length > 8, where);
    if (level.tools.includes("recinto")) assert.ok(move, where + ": " + text);
    if (move?.tool && move.tool !== "camino") assert.ok(level.tools.includes(move.tool), where + " ofrece " + move.tool);
    if (move) assert.ok(moveLabel(move, () => "Cosa"), where + " sin nombre de botón");
  }
});

test("si un animal tiene un problema, lo primero es ese problema", () => {
  for (const { level, goal, where } of openGoals) {
    if (["beauty", "light", "service", "road", "staff"].includes(goal.asks) || goal.ticket) continue;
    const sp = goal.snap || (goal.wants && Object.keys(goal.wants)[0]) || goal.kinds?.[0] || speciesOf(level)[0];
    if (!sp) continue;
    const { text, move } = helpFor(goal, worldOf(level, { [sp]: { P: [{ k: "comida", txt: "Tienen hambre." }] } }));
    assert.match(text, goal.asks === "wild" ? /^Para comer: / : /con hambre$/, where);
    assert.ok(move, where);
  }
});

test("un corral con 6/10 siempre dice cuánto falta y de qué", () => {
  for (const { level, goal, where } of openGoals) {
    if (goal.asks !== "well") continue;
    const sp = goal.kinds?.[0] || speciesOf(level)[0] || "cabra";
    const next = [{ kind: Object.keys(SP[sp].terr)[0] || "area", missing: 3, ok: false }];
    const { text, move } = helpFor(goal, worldOf(level, { [sp]: { n: 9, next } }));
    assert.match(text.replace(/\u00a0/g, " "), /3 casillas/, where);
    assert.ok(move, where);
  }
});

test("todos los botones tienen nombre", () => {
  const moves = [
    { kind: "care", item: "agua", pen }, { kind: "tool", tool: "a:oso" }, { kind: "tool", tool: "recinto" }, { kind: "tool", tool: "p:roca" },
    { kind: "grow", pen }, { kind: "staff" }, { kind: "pen", pen }, { kind: "visitors" }, { kind: "camera" }, { kind: "tab", tab: "deco" },
    { kind: "tab", tab: "animales" }, { kind: "go", act: "enc:3" }, { kind: "go", act: "tab:caminos" }, { kind: "go", act: "k:d:banco" },
  ];
  for (const move of moves) assert.ok(moveLabel(move, () => "Banco")?.length > 1, JSON.stringify(move));
});

test("si no entra con los que ya están, manda a hacer otro corral", () => {
  const level = levels[6];
  const { text, move } = helpFor(level.goals[0], worldOf(level, { caballo: { n: 2 } }, { fits: () => false }));
  assert.match(text, /Falta corral para 2 lobos/);
  assert.equal(move.tool, "recinto");
});

test("si el animal pedido no entra, manda a comprar terreno sólo cuando hace falta", () => {
  const level = levels[17];
  const goal = level.goals[0];
  const tight = helpFor(goal, worldOf(level, {}, { pens: 4, fits: () => false, landFor: () => true }));
  assert.equal(tight.move.kind, "land");
  assert.match(tight.text, /No caben 2 elefantes/);
  assert.equal(moveLabel(tight.move, () => "Cosa"), "Comprar terreno");
  const roomy = helpFor(goal, worldOf(level, {}, { pens: 4, fits: () => false, landFor: () => false }));
  assert.equal(roomy.move.tool, "recinto");
});

test("con todos felices y el zoo lindo, el consejo nunca pide algo que el nivel no deja hacer", () => {
  for (const level of levels) {
    const start = { encs: [], terr: {}, anims: [], objs: [], paths: {}, deco: [], nid: 0 };
    level.start(start);
    const herd = {};
    for (const { sp } of start.anims) herd[sp] = { n: (herd[sp]?.n || 0) + 1, score: 7, next: [] };
    if (!start.anims.length) continue;
    for (const beauty of [30, 62, 76, 90])
      for (const goal of level.goals.filter((g) => ["crowd", "happy", "species", "people"].includes(g.asks))) {
        const world = worldOf(level, herd, { beauty, crowd: 20, lit: 1, raining: false });
        const help = helpFor(goal, world);
        const canBring = level.tools.some((t) => t.startsWith("a:"));
        if (!canBring) assert.doesNotMatch(help.text, /[Tt]raé|[Mm]ás animales/, level.key + " belleza " + beauty + ": " + help.text);
      }
  }
});

test("si falta poca gente y no se compran animales, manda a decorar sin inventar un número", () => {
  const level = levels.find((l) => !speciesOf(l).length && l.tools.includes("d:flores") && l.goals.some((g) => g.asks === "crowd"));
  const goal = level.goals.find((g) => g.asks === "crowd");
  const herd = { hipopotamo: { n: 2, score: 7 }, ciervo: { n: 2, score: 7 }, burro: { n: 2, score: 7 } };
  const help = helpFor(goal, worldOf(level, herd, { beauty: 64, crowd: 37, price: 0, fair: 0, raining: false }));
  assert.match(help.text, /belleza/);
  assert.doesNotMatch(help.text, /\d/);
  assert.deepEqual(help.move, { kind: "tab", tab: "deco" });
  assert.match(helpFor(goal, worldOf(level, herd, { beauty: 64, crowd: 18, price: 0, fair: 0, raining: true })).text, /Llueve/);
});

test("sin bebederos ni agua para pintar, la ayuda no manda a poner otro", () => {
  const level = levels.find(({ key }) => key === "cabrasalsol");
  const thirsty = { cabra: { n: 8, P: [{ k: "bebedero", txt: "Tienen sed. Falta agua." }] } };
  const none = helpFor(level.goals[0], worldOf(level, thirsty, { drinkers: 0, puddles: 0 }));
  assert.equal(none.move.kind, "pen");
  assert.match(none.text, /^Sin bebederos/);
  assert.equal(helpFor(level.goals[0], worldOf(level, thirsty, { drinkers: 1, puddles: 0 })).move.item, "agua");
  const oasis = levels.find(({ key }) => key === "eloasis");
  assert.equal(helpFor(oasis.goals[0], worldOf(oasis, thirsty, { drinkers: 0, puddles: 2 })).move.tool, "p:agua");
  const drained = helpFor(oasis.goals[0], worldOf(oasis, thirsty, { drinkers: 0, puddles: 0 }));
  assert.equal(drained.move.tool, "borrar");
  assert.match(drained.text, /usó el agua/);
});

test("la suciedad avisa con el botón de contratar antes de que baje el ánimo", () => {
  const level = levels.find(({ key }) => key === "granapertura");
  const calm = helpFor(level.goals[0], worldOf(level, { caballo: {} }, { soiled: true }));
  assert.equal(moveLabel(calm.move, String, calm.text), "Contratar");
  const thirsty = helpFor(level.goals[0], worldOf(level, { caballo: { P: [{ k: "bebedero" }] } }, { soiled: true }));
  assert.equal(thirsty.move.kind, "care");
});

test("con la entrada ya cara, la ayuda es decorar", () => {
  for (const { level, goal, where } of openGoals.filter(({ goal }) => goal.ticket)) {
    assert.equal(helpFor(goal, worldOf(level)).move.kind, "money", where);
    const { text, move } = helpFor(goal, worldOf(level, {}, { price: goal.ticket, fair: goal.ticket - 5 }));
    assert.doesNotMatch(text, /\d+ de \d+/, where);
    assert.ok(move, where);
  }
});

test("si algo pegado a la valla no deja agrandar, la ayuda ofrece quitarlo", () => {
  const level = levels.find(({ key }) => key === "cuelloslargos");
  const world = worldOf(level, { cebra: { n: 3, P: [{ k: "space", left: 19 }] } });
  assert.equal(helpFor(level.goals[0], world).move.kind, "grow");
  world.groups[0].fenced = true;
  const { text, move } = helpFor(level.goals[0], world);
  assert.equal(move.tool, "borrar");
  assert.equal(moveLabel(move, String, text), "Despejar");
});

test("si el corral no puede crecer, la ayuda manda a mover o a hacer otro", () => {
  const level = levels.find(({ key }) => key === "lamanada");
  const world = worldOf(level, { cebra: { n: 5, P: [{ k: "space", left: 2 }] } });
  world.groups[0].walled = true;
  assert.equal(helpFor(level.goals[0], world).move.kind, "pen");
  assert.match(helpFor(level.goals[0], world).text, /Mover/);
  world.groups[0].alone = true;
  assert.equal(helpFor(level.goals[0], world).move.tool, "recinto");
});

test("hacer camino se ofrece sólo si el corral no se ve desde un camino", () => {
  const goal = { asks: "feeding", every: 4, n: 4 };
  const level = levels.find(({ key }) => key === "laszanahorias");
  const animals = { conejo: {}, burro: {}, oveja: {}, pony: {} };
  const fed = { n: 12, by: { conejo: 1, oveja: 1, pony: 1 } };
  const far = helpFor(goal, worldOf(level, animals, { stands: 1, fed, crowd: 20, inSight: () => false }));
  assert.equal(far.move.kind, "road");
  const near = helpFor(goal, worldOf(level, animals, { stands: 1, fed, crowd: 20, inSight: () => true }));
  assert.equal(near.move, null);
  assert.match(near.text, /burros/);
});

test("sin agua que repartir y con una laguna cerca, la guía manda a acercar el corral", () => {
  const level = levels.find(({ key }) => key === "eloasis");
  const thirsty = { cabra: { n: 3, P: [{ k: "bebedero", txt: "Tienen sed." }] } };
  const { text, move } = helpFor(level.goals[0], worldOf(level, thirsty, { drinkers: 0, puddles: 0, lakeside: true }));
  assert.match(text, /laguna/);
  assert.equal(move.kind, "movePen");
  assert.equal(moveLabel(move, String, text), "Mover");
});

test("si algo no deja agrandar, la guía dice cuántas cosas son y las marca", () => {
  const level = levels.find(({ key }) => key === "cuelloslargos");
  const world = worldOf(level, { cebra: { n: 3, P: [{ k: "space", left: 9 }] } }, { jamOf: () => [[5, 3], [5, 5]] });
  world.groups[0].fenced = true;
  const { text, move, cells } = helpFor(level.goals[0], world);
  assert.match(text, /Quita 2 cosas/);
  assert.equal(move.tool, "borrar");
  assert.equal(cells.length, 2);
});

test("el botón de una queja que pide camino dice que hace el camino", () => {
  assert.equal(moveLabel({ kind: "go", act: "road" }, () => "Cosa", "Nadie llega hasta el fondo."), "Hacer camino");
});

test("el botón de una queja que nombra un corral también dice que hace el camino", () => {
  assert.equal(moveLabel({ kind: "go", act: "road:3" }, () => "Cosa", "Falta camino: íbices"), "Hacer");
});

test("si otro vive igual de alto que el leopardo, la ayuda manda a mudarlo", () => {
  const level = levels.find(({ key }) => key === "lacima");
  const goal = { ...level.goals[0], snug: () => true };
  const world = worldOf(level, { irbis: { n: 1 }, ibice: { n: 3 } });
  const { text, move } = helpFor(goal, { ...world, rival: () => world.groups[1] });
  assert.equal(text, "Igual de alto: íbices");
  assert.equal(move.kind, "movePen");
});

test("donde un borde alto tapa las miradas, la ayuda marca el borde antes que los arbustos", () => {
  const level = levels.find(({ key }) => key === "elmirador");
  const world = worldOf(level, { irbis: { n: 1, P: [{ k: "miradas", left: 3 }] } });
  const { move, cells } = helpFor(level.goals[0], { ...world, gaze: { ...world.gaze, rimFor: () => [[8, 3], [9, 3]] } });
  assert.equal(move.tool, "h:subir");
  assert.equal(cells.length, 2);
});
