import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as FP from "../look-test/content/freeplay.js";
import { GROUP_MIN, SOLO, SP } from "../look-test/animal-catalog.js";
import { strings } from "../look-test/content/strings.js";
import { eventCards, schoolDetail } from "../look-test/content/events.js";
import { dayReport, fameStep, overheard, sayable } from "../look-test/one-voice.js";
import { helpFor } from "../look-test/goal-help.js";
import { TASKS, taskNow } from "../look-test/free-tasks.js";

const seeded = (seed) => () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const herd = (sp) => (SOLO.has(sp) ? 1 : Math.max(2, GROUP_MIN[sp] || 1));
const adults = (S, sp, enc) => S.anims.filter((a) => a.sp === sp && !a.baby && (enc === undefined || a.enc === enc)).length;

function newZoo(rand) {
  const S = { gt: 0, renown: FP.CATS[1 + Math.floor(rand() * 10)].at, anims: [], encs: [], objs: [], deco: [], lent: {} };
  const kinds = Object.keys(SP).filter((sp) => SP[sp].price && FP.unlocked(sp, FP.catIndex(S.renown)));
  for (let pen = 1; pen <= 6; pen++) settle(S, kinds[Math.floor(rand() * kinds.length)], 1 + Math.floor(rand() * 7));
  return S;
}

function settle(S, sp, n) {
  const id = S.encs.length + 1;
  S.encs.push({ id, c0: id * 10, r0: 0, w: 4, h: 4 });
  for (let i = 0; i < n; i++) S.anims.push({ id: id * 100 + i, sp, enc: id, baby: i > 3 });
}

function accept(S, offer) {
  const { enc } = FP.surplusOf(S, offer.give);
  for (let i = 0; i < offer.n; i++) S.anims.splice(S.anims.findIndex((a) => a.sp === offer.give && !a.baby && a.enc === enc), 1);
  if (offer.kind !== "swap") return;
  settle(S, offer.get, offer.getN);
  S.lent[offer.get] = (S.lent[offer.get] || 0) + offer.getN;
}

test("en 200 zoos y 12 días, ningún zoo pide lo que hay que cuidar", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const rand = seeded(seed * 7919);
    const S = newZoo(rand);
    for (let day = 1; day <= 12; day++) {
      S.gt = day * FP.DAY;
      FP.updateNovelty(S, new Set(S.anims.map((a) => a.sp)));
      if (S.req && S.req.until <= S.gt) S.req = null;
      const happy = [...new Set(S.anims.map((a) => a.sp))];
      if (!S.req && (S.req = FP.requestFor(S, SP, rand, happy))) {
        assert.equal(!!S.req.see, happy.includes(S.req.sp), "la visita sabe si ya tienes " + S.req.sp);
        assert.ok(S.req.until > S.gt);
      }
      S.offers = FP.offersFor(S, SP, rand);
      for (const offer of S.offers) {
        const where = "semilla " + seed + ", día " + day + ", " + JSON.stringify(offer);
        assert.ok(FP.offerStands(S, offer), where);
        assert.notEqual(offer.give, S.req?.sp, where);
        assert.ok(!(offer.give in FP.TRADE) && !SOLO.has(offer.give), where);
        const { enc } = FP.surplusOf(S, offer.give);
        assert.ok(adults(S, offer.give, enc) - offer.n >= herd(offer.give), where);
        assert.ok(adults(S, offer.give) - offer.n >= (S.lent[offer.give] || 0), where);
        if (offer.kind === "swap") {
          assert.ok(offer.getN >= (GROUP_MIN[offer.get] || 1), where);
          assert.ok(!SOLO.has(offer.get) || offer.getN === 1, where);
          assert.ok(offer.pay + offer.n * SP[offer.give].price >= SP[offer.get].price * offer.getN * 0.75, where);
        }
      }
      if (S.offers.length && rand() < 0.5) accept(S, S.offers[Math.floor(rand() * S.offers.length)]);
      S.offers = S.offers.filter((offer) => FP.offerStands(S, offer));
    }
  }
});

test("nadie pide una especie que acabas de entregar", () => {
  const S = { gt: FP.DAY, renown: FP.CATS[1].at, anims: [{ sp: "vaca", enc: 1 }] };
  FP.updateNovelty(S, new Set(["vaca", "oveja"]));
  FP.updateNovelty(S, new Set(["vaca"]));
  for (let seed = 1; seed < 300; seed++) assert.notEqual(FP.requestFor(S, SP, seeded(seed * 31), []).sp, "oveja");
});

test("los animales de una propuesta vieja que ya no sobran no se ofrecen", () => {
  const S = { gt: 0, anims: [1, 2, 3, 4].map((id) => ({ id, sp: "oveja", enc: 1 })) };
  assert.ok(FP.offerStands(S, { kind: "sell", give: "oveja", n: 2 }));
  assert.ok(!FP.offerStands(S, { kind: "sell", give: "oveja", n: 3 }));
  assert.ok(!FP.offerStands({ ...S, req: { sp: "oveja", see: true } }, { kind: "sell", give: "oveja", n: 2 }));
  assert.ok(!FP.offerStands({ ...S, lent: { oveja: 3 } }, { kind: "sell", give: "oveja", n: 2 }));
  assert.ok(!FP.offerStands(S, { kind: "swap", give: "oveja", n: 2, get: "flamenco", getN: 2 }));
});

test("un clásico vale la mitad para siempre y sólo el cuidado lo renueva", () => {
  const S = { gt: 0, anims: [{ sp: "vaca", enc: 1 }], encs: [{ id: 1, c0: 0, r0: 0, w: 4, h: 4 }], objs: [], deco: [] };
  const here = new Set(["vaca"]);
  const wait = (days) => {
    S.gt += FP.DAY * days;
    FP.updateNovelty(S, here);
  };
  FP.updateNovelty(S, here);
  assert.deepEqual(FP.renewByCare(S), []);
  wait(60);
  assert.equal(FP.novelty(S, "vaca"), FP.CLASSIC_WORTH);
  assert.deepEqual(FP.renewalFor(S, SP, ["vaca"]), { sp: "vaca", how: "toy" });
  FP.updateNovelty(S, new Set());
  S.gt += FP.DAY * 30;
  FP.updateNovelty(S, here);
  assert.equal(FP.novelty(S, "vaca"), FP.CLASSIC_WORTH);
  S.objs.push({ t: "comida", c: 0, r: 0 });
  assert.deepEqual(FP.renewByCare(S), []);
  S.objs.push({ t: "juguete", c: 1, r: 0 });
  assert.deepEqual(FP.renewByCare(S), ["vaca"]);
  assert.equal(FP.novelty(S, "vaca"), 1);
  wait(6);
  S.objs.pop();
  FP.renewByCare(S);
  S.objs.push({ t: "juguete", c: 1, r: 0 });
  assert.deepEqual(FP.renewByCare(S), []);
  assert.deepEqual(FP.renewalFor(S, SP, ["vaca"]), { sp: "vaca", how: "bigger" });
  S.encs[0].w = 5;
  assert.deepEqual(FP.renewByCare(S), ["vaca"]);
  wait(6);
  assert.ok(FP.renew(S, "vaca"));
});

test("primero el animal con problemas, y nunca dos llamados a la vez", () => {
  const hungry = { t: "Los lobos están tristes", w: 3, neg: 1, act: "enc:1" };
  const seat = { t: "No hay dónde sentarse", w: 20, neg: 1, act: "k:d:banco" };
  const love = { t: "¡Me encantan los lobos!", w: 9, neg: 0, quiet: true };
  const wish = { t: "¿Y los osos?", w: 9, neg: 1, act: "tab:animales", goal: true };
  assert.deepEqual(overheard([seat, hungry, love]), [hungry]);
  assert.deepEqual(overheard([seat, love]), [seat]);
  assert.deepEqual(sayable([seat, hungry, wish], { saving: true }), [hungry, wish]);
  const texts = strings.free.report;
  const call = { visit: { text: "c", act: "zoos" }, offers: { text: "d", act: "zoos" } };
  assert.deepEqual(dayReport({ balance: 1200, seen: "a", born: ["b"], ...call }, texts), { heading: "Hoy ganaste $1.200", line: "a", act: "" });
  assert.deepEqual(dayReport({ balance: -3, mostSeen: "las cebras", ...call }, texts), { heading: "Hoy perdiste $3", line: "c", act: "zoos" });
  assert.deepEqual(dayReport({ balance: null }, texts), { heading: "", line: "", act: "" });
  const all = { trouble: { sp: "lobo" }, losing: true, complaint: { text: "x" }, renewal: { sp: "vaca", how: "toy" }, canAdd: true };
  assert.equal(fameStep(all).kind, "trouble");
  assert.equal(fameStep({ ...all, trouble: null }).kind, "complaint");
  assert.equal(fameStep({ ...all, trouble: null, losing: false }).kind, "renewal");
  assert.equal(fameStep({ canAdd: true }).kind, "add");
});

test("decorar no se pide mientras hay hambre que se puede resolver", () => {
  const group = { e: { id: 1 }, k: "vaca", cnt: 2, P: [{ k: "comida" }] };
  const world = { groups: [group], canUse: () => true, hasTab: () => true, beauty: 10, adorned: 0 };
  assert.equal(helpFor({ asks: "beauty" }, world).move.item, "comida");
  assert.equal(helpFor({ asks: "beauty" }, { ...world, groups: [{ ...group, P: [{ k: "reponer", hired: true }] }] }).move.kind, "tab");
});

test("ningún texto dice que un animal bien cuidado aburre", () => {
  const sources = ["content/strings.js", "ui/fame.js", "index.html", "content/events.js"].map((file) => readFileSync(new URL("../look-test/" + file, import.meta.url), "utf8")).join("\n");
  assert.doesNotMatch(sources, /ya cansan?|vieron mucho|ya no es novedad|mismos animales|data-tired/i);
});

test("los textos nuevos entran en su lugar", () => {
  const herds = Object.values(SP).map((s) => (s.art === "una" ? "las " : "los ") + s.pl.toLowerCase());
  const within = (limit, texts) => assert.deepEqual(texts.filter((text) => [...text].length > limit), []);
  within(58, herds.map(schoolDetail));
  within(48, herds.flatMap((names) => [strings.free.see(names), strings.free.seen(names, 146)]));
  within(48, [strings.goals.overOthers, strings.goals.overBudget]);
  assert.equal(eventCards.escuela.ty, "bueno");
});

const pen = (id, c0) => ({ id, c0, r0: 0, w: 4, h: 4 });
const group = (k, e, change = {}) => ({ k, e, cnt: 3, mood: "feliz", P: [], score: 7, next: [], ...change });

function worldOf({ groups = [], trees = 0, bench = false, pairRoom = true } = {}) {
  const pair = groups.find(({ cnt }) => cnt > 1);
  return {
    groups, pens: groups.length, total: groups.reduce((sum, { cnt }) => sum + cnt, 0), kinds: new Set(groups.map(({ k }) => k)).size,
    count: (sp) => groups.filter(({ k }) => k === sp).reduce((sum, { cnt }) => sum + cnt, 0), canUse: (id) => !id.startsWith("a:") || FP.unlocked(id.slice(2), 3), fits: () => false,
    hasTab: () => true, penOf: () => null, pairOf: () => pair && { ...pair, room: pairRoom, lacks: pairRoom ? [] : [{ k: pair.k, lack: { k: "space" } }] }, groveOf: () => ({ trees, bench }),
    served: () => false, stepsFor: () => 0, shots: {}, joins: () => true, offered: FP.CATS.slice(0, 4).flatMap(({ sp }) => sp),
  };
}

test("cada encargo dice una sola cosa y se puede empezar ya", () => {
  const farm = [group("vaca", pen(1, 0)), group("oveja", pen(2, 5)), group("cerdo", pen(3, 10))];
  const forest = [group("zorro", pen(4, 20)), group("lobo", pen(5, 25))];
  const worlds = [{}, { groups: farm.slice(0, 1) }, { groups: farm }, { groups: farm, pairRoom: false }, { groups: [...farm, ...forest] }, { groups: [group("zorro", pen(4, 0)), group("lobo", pen(5, 40))] }, { trees: 4 }, { trees: 6 }];
  TASKS.forEach((id, step) => {
    for (const parts of worlds) {
      const S = { renown: FP.CATS[step].at, asks: TASKS.slice(0, step) };
      const task = taskNow(S, worldOf(parts));
      if (task.done) continue;
      const { text, move } = task.help();
      assert.ok(move, id + ": " + text);
      assert.ok([...text].length <= 28, id + ": " + text);
      assert.doesNotMatch(text, /esper/i);
    }
  });
});

test("el encargo nunca pide lo que un aviso manda sacar", () => {
  const sad = { sp: "lobo", act: "enc:5" };
  assert.equal(fameStep({ trouble: sad, canAdd: true }).kind, "trouble");
  const zone = taskNow({ renown: FP.CATS[2].at, asks: TASKS.slice(0, 2) }, worldOf({ groups: [group("zorro", pen(4, 0), { P: [{ k: "comida" }], mood: "regular" })] }));
  assert.equal(zone.help().move.item, "comida");
});
