import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import assert from "node:assert/strict";
import { wildOf } from "./water-stub.mjs";
import { createLevels } from "../look-test/content/levels.js";
import { helpFor } from "../look-test/goal-help.js";
import { fixedCells } from "../look-test/fixed-cells.js";
import { SP, needM2 } from "../look-test/animal-catalog.js";
import { PEN_MIN_SIDE, tilesFor } from "../look-test/scale.js";

const zero = () => 0;
const game = new Proxy({ groupsCache: [], bloomed: 0, trailing: 0, fmt: String, DECO: {} }, { get: (t, k) => (k in t ? t[k] : zero) });
const all = createLevels(["a:panda"], game);
const levels = all.slice(10, 20);
const require = createRequire(import.meta.url);
const answers = [require("./robot/builds.js"), require("./robot/other-way.js")];

const lotOf = (level) => {
  const state = { money: level.money, nid: 0, spent: 0, anims: [], encs: [], objs: [], paths: {}, terr: {}, deco: [] };
  level.start(state);
  const taken = new Set([...Object.keys(state.paths), ...state.deco.map((d) => d.c + "," + d.r), ...fixedCells(level).map(([c, r]) => c + "," + r)]);
  for (const e of state.encs) for (let c = e.c0; c < e.c0 + e.w; c++) for (let r = e.r0; r < e.r0 + e.h; r++) taken.add(c + "," + r);
  return { state, taken };
};

const place = (level, taken, tiles) => {
  for (let w = PEN_MIN_SIDE; w <= level.W; w++) {
    const h = Math.max(PEN_MIN_SIDE, Math.ceil(tiles / w));
    for (let c0 = 0; c0 + w <= level.W; c0++)
      for (let r0 = 0; r0 + h <= level.H; r0++) {
        const cells = [];
        for (let c = c0; c < c0 + w; c++) for (let r = r0; r < r0 + h; r++) cells.push(c + "," + r);
        if (cells.every((k) => !taken.has(k))) return cells.forEach((k) => taken.add(k)), true;
      }
  }
  return false;
};

test("del 11 al 20, alguna respuesta entra sin mover ni quitar nada, o hay terreno para comprar", () => {
  for (const level of levels.filter((one) => !one.land)) {
    const works = answers.some((builds) => {
      const { taken } = lotOf(level);
      return builds[level.key].pens.filter((spec) => !spec.use).every((spec) => place(level, taken, Math.max(6, spec.tiles || tilesFor(needM2({ ...spec.animals, ...spec.keep })))));
    });
    assert.ok(works, level.key);
  }
});

test("del 11 al 20 ningún terreno empieza igual que otro", () => {
  const drawn = levels.map((level) => {
    const { state } = lotOf(level);
    return JSON.stringify([state.encs.map(({ c0, r0, w, h }) => [c0, r0, w, h]), Object.keys(state.paths).sort(), state.deco.map((d) => d.t + d.c + "," + d.r)]);
  });
  assert.equal(new Set(drawn).size, levels.length);
});

test("lo que muestra la entrada existe y tiene dibujo", () => {
  for (const level of all) for (const name of level.scene || []) assert.ok(existsSync(new URL("../look-test/sprites/" + name + ".webp", import.meta.url)), level.key + ": " + name);
});

const parts = all.flatMap((level) => (level.stages || []).filter((part) => part.kind === "goal").map((part) => ({ level, part })));

test("una parte con meta propia trae plata, avance y una ayuda con botón", () => {
  assert.ok(parts.length >= 3);
  for (const { level, part } of parts) {
    assert.ok(part.grant >= 500, level.key);
    assert.match(part.prog({ shots: {} }), /^0\/\d+$/, level.key);
    assert.ok(part.cast.every((sp) => SP[sp]), level.key);
    const sad = part.cast.map((k, i) => ({ e: { id: i }, k, cnt: 2, P: [], score: 6, next: [] }));
    const { text, move } = helpFor(part, {
      groups: sad, pens: 1, total: 4, kinds: 2, count: () => 2, canUse: () => true, fits: () => true, hasTab: () => true,
      lit: 0, night: false, beauty: 20, price: 10, fair: 15, complaints: [], served: () => false, born: () => 0, ...wildOf(), penOf: () => ({ id: 1 }), gaze: { looks: () => 0, screenFor: () => [0, 0], unseen: () => false, earning: 0 }, flood: { up: true }, ladders: () => [[0, 0]], funLeft: () => ({ found: [], kinds: 0 }),
    });
    assert.ok(text.length > 8 && move, level.key + ": " + text);
  }
});

test("la foto de una parte tiene que ser nueva", () => {
  const photo = parts.find(({ part }) => part.snap).part;
  const state = { shots: { [photo.snap]: 1, zorro: 1 } };
  assert.equal(photo.ok(state), true);
  photo.begin(state);
  assert.equal(photo.ok(state), false);
  assert.deepEqual(state.shots, { zorro: 1 });
});
