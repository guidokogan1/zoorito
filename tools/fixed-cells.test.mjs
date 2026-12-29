import test from "node:test";
import assert from "node:assert/strict";
import { createLevels } from "../look-test/content/levels.js";
import { strings } from "../look-test/content/strings.js";
import { barredAt, blocksRect, bridgeAt, fixedAt, fixedCells, gives, isWater } from "../look-test/fixed-cells.js";
import { reaches } from "../look-test/path-net.js";

const zero = () => 0;
const game = new Proxy({ groupsCache: [], fmt: String, DECO: {} }, { get: (t, k) => (k in t ? t[k] : zero) });
const levels = createLevels(["a:panda"], game).filter((level) => level.fixed);
const river = { fixed: [{ kind: "rio", at: [[3, 0, 2, 6]] }, { kind: "puente", at: [[3, 5, 2, 1]] }, { kind: "risco", at: [[9, 9]] }] };

const lotOf = (level) => {
  const state = { money: level.money, nid: 0, spent: 0, anims: [], encs: [], objs: [], paths: {}, terr: {}, deco: [] };
  level.start(state);
  return state;
};

test("el río corta el paso, salvo en el puente", () => {
  assert.equal(fixedAt(river, 3, 2), "rio");
  assert.equal(barredAt(river, 3, 2), true);
  assert.equal(bridgeAt(river, 4, 5), true);
  assert.equal(barredAt(river, 4, 5), false);
  assert.equal(fixedAt(river, 5, 2), null);
  assert.equal(fixedAt({}, 3, 2), null);
});

test("un corral que toca el agua bebe, y el que toca el risco tiene sombra", () => {
  assert.equal(gives(river, { c0: 0, r0: 0, w: 3, h: 3 }).water, "rio");
  assert.equal(gives(river, { c0: 6, r0: 0, w: 3, h: 3 }).water, null);
  assert.equal(gives(river, { c0: 6, r0: 8, w: 3, h: 3 }).shade, "risco");
  assert.equal(gives({}, { c0: 0, r0: 0, w: 3, h: 3 }).water, null);
  assert.equal(blocksRect(river, 2, 1, 3, 3), "rio");
  assert.equal(blocksRect(river, 5, 1, 3, 3), null);
});

test("nada empieza sobre lo que no se mueve, y no se guarda como suelo", () => {
  for (const level of levels) {
    const state = lotOf(level);
    for (const e of state.encs) assert.equal(blocksRect(level, e.c0, e.r0, e.w, e.h), null, level.key + " corral " + e.id);
    for (const d of state.deco) assert.equal(fixedAt(level, d.c, d.r), null, level.key + " " + d.t);
    for (const k of Object.keys(state.paths)) assert.equal(barredAt(level, ...k.split(",").map(Number)), false, level.key + " camino " + k);
    for (const [c, r] of fixedCells(level)) assert.equal(state.terr[c + "," + r], undefined, level.key);
  }
});

test("la puerta y cada rincón del terreno se alcanzan a pie", () => {
  for (const level of levels) {
    const inside = (c, r) => c >= 0 && r >= 0 && c < level.W && r < level.H && !barredAt(level, c, r);
    const door = [level.W / 2 - 1, level.H - 1];
    assert.ok(inside(...door) && inside(level.W / 2, level.H - 1), level.key);
    for (let c = 0; c < level.W; c++) for (let r = 0; r < level.H; r++)
      if (inside(c, r)) assert.ok(reaches([c, r], inside, (a, b) => a === door[0] && b === door[1]), `${level.key}: ${c},${r}`);
  }
});

test("los puentes ya tienen camino, y cada cosa fija dice para qué sirve", () => {
  for (const level of levels) {
    const { paths } = lotOf(level);
    const cells = fixedCells(level).filter(([c, r]) => c >= 0 && r >= 0 && c < level.W && r < level.H);
    for (const [c, r, kind] of cells) {
      if (bridgeAt(level, c, r)) assert.ok(isWater(kind) && paths[c + "," + r], level.key);
      assert.ok(strings.land.gives[kind], kind);
    }
  }
});
