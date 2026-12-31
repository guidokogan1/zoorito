import test from "node:test";
import assert from "node:assert/strict";
import { edgeSpots, herdFor, lapFor, spotEach } from "../look-test/moments.js";

const pen = { c0: 2, r0: 1, w: 6, h: 4 };
const inside = ([c, r]) => c >= pen.c0 && c < pen.c0 + pen.w && r >= pen.r0 && r < pen.r0 + pen.h;

test("la manada da vueltas para el mismo lado, desde donde esté cada una y sin salir del corral", () => {
  const around = (lap) => lap.slice(1).map(([c, r], i) => Math.sign((lap[i][0] - 4.5) * (r - 2.5) - (lap[i][1] - 2.5) * (c - 4.5)));
  for (const from of [[2, 1], [7, 1], [7, 4], [2, 4], [4, 2], [5, 4]]) {
    const lap = lapFor(pen, from);
    assert.equal(lap.length, 6);
    assert.ok(lap.every(inside), String(lap));
    assert.deepEqual([...new Set(around(lap))], [1], String(from));
  }
  for (const [w, h] of [[3, 3], [5, 2], [2, 2]])
    for (let c = 0; c < w; c++) for (let r = 0; r < h; r++) assert.ok(lapFor({ c0: 0, r0: 0, w, h }, [c, r]).every((at) => at?.[0] >= 0 && at[0] < w && at[1] >= 0 && at[1] < h), w + "x" + h);
});

test("en la orilla cada animal tiene su lugar y mira al agua", () => {
  const spots = edgeSpots(pen, (c) => c === 8);
  assert.deepEqual(spots.map(({ stand }) => stand[0]), [7, 7, 7, 7]);
  assert.ok(spots.every(({ face }) => face[0] === 8));
  const given = spotEach(spots, [[7, 4], [7, 4], [2, 1], [3, 3], [4, 4]]);
  assert.equal(new Set(given.slice(0, 4).map(({ stand }) => stand.join())).size, 4);
  assert.equal(given[4], null);
});

test("el momento lo hacen los felices", () => {
  const groups = [{ k: "leon", mood: "enojado", cnt: 4 }, { k: "leon", mood: "feliz", cnt: 1 }, { k: "leon", mood: "feliz", cnt: 2 }];
  assert.equal(herdFor(groups, ["leon"]).cnt, 2);
  assert.equal(herdFor(groups, ["cebra"]), null);
});
