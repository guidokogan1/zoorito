import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { judge, moodsOf } from "../look-test/outcome.js";
import { createTapGuard, GUARD_MS } from "../look-test/tap-guard.js";
import { firstZoo } from "../look-test/goal-help.js";
import { strings } from "../look-test/content/strings.js";

const NEEDS = ["space", "bebedero", "comida", "piso", "compania", "mezcla"];
const group = (id, k, cnt, ...needs) => ({ e: { id }, k, cnt, P: needs.map((need) => ({ k: need, left: 1 })) });
const states = [[], ...NEEDS.map((need) => [need]), ["space", "comida"], ["bebedero", "comida"]];

test("verde sólo si nada empeoró y nadie quedó mal", () => {
  for (const was of [null, ...states])
    for (const now of states)
      for (const guided of [false, true]) {
        const before = moodsOf(was ? [group(1, "caballo", 1, ...was)] : []);
        const after = moodsOf([group(1, "caballo", 2, ...now)]);
        const { tone, need } = judge({ before, after, guided });
        const where = JSON.stringify({ was, now, guided, tone });
        if (now.length) assert.notEqual(tone, "good", where);
        else assert.equal(tone, "good", where);
        if (was && now.some((one) => !was.includes(one))) assert.equal(tone, "warn", where);
        if (tone === "warn") assert.ok(need.P.length, where);
      }
});

test("lo que no se pudo nunca lleva el tilde", () => {
  assert.equal(judge({ refused: true }).tone, "warn");
  assert.equal(judge({ offGoal: true }).tone, "warn");
});

test("un corral que ya estaba mal y no se tocó no ensucia el aviso", () => {
  const sad = group(1, "bisonte", 3, "space");
  assert.equal(judge({ before: moodsOf([sad]), after: moodsOf([sad, group(2, "vaca", 2)]) }).tone, "good");
  assert.equal(judge({ before: [], after: moodsOf([group(1, "vaca", 2, "reponer")]) }).tone, "good");
});

test("vender uno de un corral triste no pide agrandarlo", () => {
  const herd = (cnt) => moodsOf([group(1, "bisonte", cnt, "space")]);
  assert.deepEqual(judge({ before: herd(4), after: herd(3) }), { tone: "info", need: null });
});

const source = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");
const argsAt = (from) => {
  let depth = 1;
  let at = from;
  for (; depth; at++) depth += source[at] === "(" ? 1 : source[at] === ")" ? -1 : 0;
  return source.slice(from, at - 1);
};
const calls = [...source.matchAll(/(?<![\w.$])(say|sayUndo|sayShort|toast\.show)\(/g)].map((hit) => ({ name: hit[1], at: hit.index, args: argsAt(hit.index + hit[0].length) }));

test("todo aviso en verde escrito a mano cuenta algo bueno", () => {
  const green = calls.filter(({ args }) => /'good'/.test(args)).map(({ args }) => args);
  const allowed = /^(text,4200|news\.join|STR\.free\.(asked|renewed)|g\.t\+|done,3200|report\.line|STR\.free\.works\.gives|STR\.free\.wish\.fame|at\.gives,|id==='cub'|text,\{ms:8000,heading:STR\.free\.comeback|STR\.free\.comeback\.prize|STR\.day\.detail\(.*status:sad\?'warn')/;
  assert.ok(calls.length > 90);
  assert.deepEqual(green.filter((args) => !allowed.test(args)), []);
});

test("todo rechazo avisa en ámbar", () => {
  const refusal = /Primero |outside|Tiene que ir|Va fuera|Esto va fuera|ya está ocupado|Ahí hay|Va al lado|tierLocked|tradeOnly|Los animales van|legend\.lake|limits\.|tooSmall|tooBig|land\.blocked|noRoom|más pequeño|Ya está en ese|clash|gate\.none|gate\.miss|noAnimals|pen\.full|crewFull|de sobra|El camino va|Ya está en lo|Te faltan|land\.short|noPen|move\.pick/i;
  const loose = calls.filter(({ name, args, at }) => name === "say" && refusal.test(args) && !/area\.penSize|legend\.lake,4200/.test(args) && !/sMiss\(\)[;,]\s*$/.test(source.slice(at - 12, at))).map(({ args }) => args.slice(0, 70));
  assert.deepEqual(loose, []);
  assert.match(source, /toast\.show\(s,\{ms,status:missed\?'warn':status\}\)/);
});

test("el corral nuevo no manda a pintar", () => {
  assert.equal(strings.pen.made, "Corral nuevo.");
  assert.doesNotMatch(source, /Ahora píntale|Tócalo para equiparlo/);
});

test("el segundo toque en el mismo lugar no atraviesa lo que se cerró", () => {
  let time = 1000;
  const guard = createTapGuard({ now: () => time });
  assert.equal(guard.down(200, 700), false);
  guard.arm();
  time += 90;
  assert.equal(guard.down(202, 701), true);
  assert.equal(guard.down(60, 300), false);
  time += GUARD_MS;
  assert.equal(guard.down(202, 701), false);
});

test("Mi zoo guía hasta que funciona solo", () => {
  const herd = (...needs) => [group(1, "vaca", 2, ...needs)];
  const world = { pens: 1, total: 2, reached: false, groups: herd("comida", "bebedero"), canUse: () => true };
  assert.equal(firstZoo({ ...world, pens: 0 }).move.tool, "recinto");
  assert.equal(firstZoo({ ...world, total: 0, groups: [] }).move.tab, "animales");
  assert.equal(firstZoo(world).move.item, "agua");
  assert.equal(firstZoo({ ...world, groups: herd("comida") }).move.item, "comida");
  assert.equal(firstZoo({ ...world, groups: herd() }).move.tool, "camino");
  assert.equal(firstZoo({ ...world, reached: true, groups: herd("space") }).move.kind, "grow");
  assert.equal(firstZoo({ ...world, reached: true, groups: herd() }), null);
});
