import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { bestShade, branchesOn, eatenTrees, grow, machineSeen, parkedAt, shadeIn, shadeMap, shadeNeed, touchesFence } from "../look-test/jungle-rules.js";

const tree = (c, r, t = "ceiba") => ({ t, c, r });
const pen = { c0: 2, r0: 2, w: 4, h: 3 };

test("un árbol grande da sombra a su casilla y a las cuatro de al lado", () => {
  assert.equal(shadeIn(pen, shadeMap({ trees: [tree(3, 3)] })), 5);
  assert.equal(shadeIn(pen, shadeMap({ trees: [tree(1, 2)] })), 1);
  assert.equal(shadeNeed(pen), 6);
});

test("la sombra cae hacia un lado de mañana y hacia el otro de tarde", () => {
  const trees = [tree(6, 3)];
  const east = { c0: 7, r0: 2, w: 3, h: 3 };
  assert.equal(shadeIn(pen, shadeMap({ trees, hour: "morning" })), 6);
  assert.equal(shadeIn(east, shadeMap({ trees, hour: "morning" })), 0);
  assert.equal(shadeIn(east, shadeMap({ trees, hour: "afternoon" })), 6);
});

test("cada boca deja un árbol sin hojas, y sin hojas no hay sombra", () => {
  const deco = [tree(3, 3), tree(5, 4), tree(9, 9), tree(4, 3, "brote")];
  const bare = eatenTrees([pen], deco, () => 1);
  assert.deepEqual([...bare], ["3,3"]);
  assert.equal(shadeIn(pen, shadeMap({ trees: deco.slice(0, 2), bare })), 3);
  assert.equal(eatenTrees([pen], deco, () => 5).size, 2);
});

test("una rama llega a la valla si el árbol la toca por dentro o por fuera", () => {
  const room = { c0: 2, r0: 2, w: 3, h: 3 };
  assert.deepEqual(branchesOn(room, [tree(3, 3), tree(1, 1), tree(6, 3), tree(3, 3, "brote")]), []);
  assert.deepEqual(branchesOn(room, [tree(2, 3), tree(5, 3)]), [[2, 3], [5, 3]]);
  assert.ok(touchesFence(room, 1, 2) && !touchesFence(room, 3, 3));
});

test("la ayuda elige la casilla que más sombra suma y respeta las prohibidas", () => {
  const free = () => true;
  const [c, r] = bestShade(pen, { cool: new Set(), free });
  assert.ok(r === 3 && (c === 3 || c === 4));
  const spot = bestShade({ c0: 2, r0: 2, w: 3, h: 3 }, { cool: new Set(), free, shun: (a, b) => touchesFence({ c0: 2, r0: 2, w: 3, h: 3 }, a, b) });
  assert.deepEqual(spot, [3, 3]);
  assert.equal(bestShade(pen, { cool: new Set(), free: () => false }), null);
});

test("los arbolitos crecen juntos y no se venden al precio de uno grande", () => {
  const deco = [tree(1, 1, "brote"), tree(2, 1)];
  assert.equal(grow(deco), 1);
  assert.deepEqual(deco, [{ t: "ceiba", c: 1, r: 1, grown: true }, { t: "ceiba", c: 2, r: 1 }]);
  assert.equal(grow(deco), 0);
});

test("una máquina se va con su parte o cuando la echan", () => {
  const machines = [{ id: 0, at: [9, 1, 3, 2], leaves: { part: 1 } }, { id: 1, at: [1, 1, 3, 2], leaves: { crowd: 20 } }];
  assert.equal(parkedAt(machines, 0).length, 2);
  assert.deepEqual(parkedAt(machines, 1).map(({ id }) => id), [1]);
  assert.equal(parkedAt(machines, 1, [1]).length, 0);
  assert.ok(machineSeen(machines[1], { paths: [[6, 2]], views: [] }));
  assert.ok(!machineSeen(machines[1], { paths: [[7, 2]], views: [] }));
  assert.ok(machineSeen(machines[1], { paths: [], views: [[7, 5]] }));
});

test("el juego hace crecer los arbolitos con la regla de la selva y no con la de agrandar corrales", () => {
  const game = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");
  assert.match(game, /grow as ripen/);
  assert.match(game, /growTrees=\(\)=>\{if\(!L\?\.jungle\|\|!ripen\(S\.deco\)\)/);
});
