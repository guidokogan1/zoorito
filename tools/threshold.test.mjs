import test from "node:test";
import assert from "node:assert/strict";
import { entranceCells, owned, thresholdCells } from "../look-test/land.js";
import { reconnect } from "../look-test/path-net.js";

test("el umbral queda pegado al terreno y es lo único de afuera por donde se entra", () => {
  for (const [w, h] of [[10, 8], [13, 9], [20, 14]]) {
    const cells = thresholdCells(w, h);
    assert.equal(cells.length, w % 2 ? 3 : 2);
    for (const [c, r] of cells) {
      assert.equal(r, h);
      assert.ok(!owned(w, h, null, c, r));
      assert.ok(owned(w, h, null, c, r - 1));
    }
    const [left] = entranceCells(w, h);
    assert.ok(cells.some(([c, r]) => c === left[0] && r === left[1] - 1));
  }
});

test("un camino nuevo sale derecho, con una sola curva", () => {
  const { ok, add } = reconnect({ seeds: [[0, 0]], isWalk: (c, r) => c === 9 && r === 7, isAnchor: (c, r) => c === 9 && r === 7, canPave: (c, r) => c >= 0 && r >= 0 && c < 12 && r < 12 });
  assert.ok(ok);
  assert.equal(add.length, 16);
  const cells = new Set(add.map(String));
  const bends = add.filter(([c, r]) => (cells.has([c + 1, r].join()) || cells.has([c - 1, r].join())) && (cells.has([c, r + 1].join()) || cells.has([c, r - 1].join())));
  assert.ok(bends.length <= 1);
});
