import test from "node:test";
import assert from "node:assert/strict";
import { penSite, reaches, reconnect } from "../look-test/path-net.js";

const set = (cells) => new Set(cells.map(([c, r]) => c + "," + r));
const has = (s) => (c, r) => s.has(c + "," + r);
const row = (r, from, to) => Array.from({ length: to - from + 1 }, (_, i) => [from + i, r]);

const base = {
  owned: (c, r) => c >= 0 && c < 20 && r >= 0 && r < 20,
  penAt: () => false,
  blockerAt: () => false,
};

test("un corral sobre un camino se puede poner y marca los tramos a quitar", () => {
  const paths = set(row(5, 0, 19));
  const site = penSite({ ...base, c0: 4, r0: 3, w: 5, h: 5, isPath: has(paths) });
  assert.equal(site.ok, true);
  assert.deepEqual(site.paths, row(5, 4, 8));
});

test("lo que de verdad bloquea: otro corral, una construcción o terreno ajeno", () => {
  const isPath = () => false;
  assert.equal(penSite({ ...base, c0: 18, r0: 0, w: 4, h: 4, isPath }).reason, "land");
  assert.equal(penSite({ ...base, penAt: (c) => c === 2, c0: 0, r0: 0, w: 4, h: 4, isPath }).reason, "pen");
  assert.equal(penSite({ ...base, blockerAt: (c, r) => c === 1 && r === 1, c0: 0, r0: 0, w: 4, h: 4, isPath }).reason, "thing");
});

test("si el corral corta un camino, el camino rodea el corral por el borde", () => {
  const pen = { c0: 4, r0: 3, w: 5, h: 5 };
  const inPen = (c, r) => c >= pen.c0 && c < pen.c0 + pen.w && r >= pen.r0 && r < pen.r0 + pen.h;
  const band = (c, r) => !inPen(c, r) && c >= pen.c0 - 1 && c <= pen.c0 + pen.w && r >= pen.r0 - 1 && r <= pen.r0 + pen.h;
  const paths = set(row(5, 0, 19).filter(([c, r]) => !inPen(c, r)));
  const isWalk = has(paths);
  const isAnchor = (c) => c === 0;
  const seeds = [[9, 5]];
  assert.equal(reaches(seeds[0], isWalk, isAnchor), false);
  const link = reconnect({ seeds, isWalk, isAnchor, canPave: band });
  assert.equal(link.ok, true);
  assert.ok(link.add.every(([c, r]) => band(c, r)));
  const after = new Set([...paths, ...link.add.map(([c, r]) => c + "," + r)]);
  assert.equal(reaches([19, 5], has(after), isAnchor), true);
  assert.equal(link.add.length, 11);
});

test("si no hay por dónde rodear, avisa", () => {
  const isWalk = has(set([[9, 5]]));
  const link = reconnect({ seeds: [[9, 5]], isWalk, isAnchor: (c) => c === 0, canPave: () => false });
  assert.deepEqual(link, { ok: false, add: [] });
});

test("una puerta que daba al borde comprado se une al borde nuevo por el costado", () => {
  const ring = set(row(-13, -1, 12));
  const strip = set(row(-1, 0, 11));
  const isAnchor = (c, r) => ring.has(c + "," + r) || c === -1 || c === 12;
  const isWalk = (c, r) => isAnchor(c, r);
  const link = reconnect({ seeds: [[3, -1]], isWalk, isAnchor, canPave: has(strip) });
  assert.equal(link.ok, true);
  assert.deepEqual(link.add.map(([c]) => c).sort((a, b) => a - b), [0, 1, 2, 3]);
});
