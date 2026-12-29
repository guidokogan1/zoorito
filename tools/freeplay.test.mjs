import test from "node:test";
import assert from "node:assert/strict";
import * as FP from "../look-test/content/freeplay.js";
import { SP } from "../look-test/animal-catalog.js";

function play(style, days) {
  const S = { gt: 0, renown: 0, anims: [] };
  let sps = ["vaca", "oveja", "cabra"];
  for (let gt = 0; gt < FP.DAY * days; gt += 5) {
    S.gt = gt;
    const cat = FP.catIndex(S.renown);
    if (gt % FP.DAY === 0 && gt > 0 && style !== "quieto") {
      const pool = Object.keys(SP).filter((k) => SP[k].price && FP.unlocked(k, cat) && !sps.includes(k)).sort((a, b) => SP[b].price - SP[a].price);
      const cap = 3 + Math.floor(cat / 2);
      if (pool.length) {
        if (sps.length >= cap) {
          sps.sort((a, b) => FP.novelty(S, b) - FP.novelty(S, a));
          sps.pop();
        }
        sps.push(pool[0]);
      }
    }
    FP.updateNovelty(S, new Set(sps));
    FP.tickRenown(S, { SP, groups: sps.map((k) => ({ k, cnt: 3, mood: "feliz" })), sat: Math.min(90, 62 + cat * 3) }, 5);
  }
  return FP.catIndex(S.renown);
}

test("doce categorías en orden y cada animal llega en una sola", () => {
  assert.equal(FP.CATS.length, 12);
  FP.CATS.forEach((c, i) => i && assert.ok(c.at > FP.CATS[i - 1].at));
  const all = FP.CATS.flatMap((c) => c.sp);
  assert.equal(new Set(all).size, all.length);
  Object.keys(SP).filter((k) => SP[k].price).forEach((k) => assert.ok(all.includes(k) !== k in FP.TRADE, k));
  FP.CATS.slice(1).forEach((c) => assert.ok(c.sp.length <= 3));
});

test("la fama es larga: nadie llega arriba en un mes y quien no cambia sus animales se traba", () => {
  assert.ok(play("rota", 30) <= 4);
  assert.ok(play("rota", 120) >= 7);
  assert.ok(play("rota", 120) < FP.TOP);
  assert.ok(play("quieto", 60) <= 3);
  assert.ok(play("quieto", 120) <= play("rota", 120) - 3);
});

test("la novedad pasa y queda un clásico, aunque la especie se vaya y vuelva", () => {
  const S = { gt: 0 };
  FP.updateNovelty(S, new Set(["vaca"]));
  assert.equal(FP.novelty(S, "vaca"), 1);
  S.gt = FP.DAY * 6;
  assert.equal(FP.novelty(S, "vaca"), FP.CLASSIC_WORTH);
  FP.updateNovelty(S, new Set());
  S.gt = FP.DAY * 9;
  FP.updateNovelty(S, new Set(["vaca"]));
  assert.equal(FP.novelty(S, "vaca"), FP.CLASSIC_WORTH);
});

test("la fama no baja de la categoría alcanzada", () => {
  const S = { gt: 0, renown: FP.CATS[3].at + 5, anims: [] };
  FP.tickRenown(S, { SP, groups: [], sat: 10 }, FP.DAY);
  assert.equal(S.renown, FP.CATS[3].at);
});

test("crías sólo en grupos felices y cómodos, hasta dos por corral", () => {
  const S = { anims: [{ sp: "vaca", enc: 1, baby: true }, { sp: "vaca", enc: 1, baby: true }, ...[["vaca", 1], ["oveja", 2], ["cerdo", 3], ["cabra", 4]].flatMap(([sp, enc]) => [{ sp, enc }, { sp, enc }])] };
  const groups = [
    { k: "vaca", cnt: 4, mood: "feliz", sc: 0, e: { id: 1 } },
    { k: "oveja", cnt: 3, mood: "feliz", sc: 0, e: { id: 2 } },
    { k: "cerdo", cnt: 3, mood: "regular", sc: 0, e: { id: 3 } },
    { k: "cabra", cnt: 3, mood: "feliz", sc: 2, e: { id: 4 } },
  ];
  assert.deepEqual(FP.birthsFor(S, SP, groups, () => 0), [{ sp: "oveja", enc: 2 }]);
});

test("ofertas: vender y cambiar por una especie que no tenés", () => {
  const S = { gt: 100, renown: FP.CATS[2].at, anims: Array.from({ length: 4 }, () => ({ sp: "oveja" })) };
  const offers = FP.offersFor(S, SP, () => 0.1);
  assert.equal(offers.length, 2);
  assert.equal(offers[0].kind, "sell");
  assert.ok(offers[0].n < 4 && offers[0].money > 0);
  assert.equal(offers[1].kind, "swap");
  assert.notEqual(offers[1].get, "oveja");
  assert.ok(FP.unlockCat(offers[1].get) <= 3);
  assert.deepEqual(FP.offersFor({ ...S, renown: 0 }, SP, () => 0.1), []);
});

test("candidatos: tres con virtudes distintas; el aprendiz mejora con los días", () => {
  const list = FP.candidatesFor("keeper", Math.random);
  assert.equal(new Set(list.map((c) => c.trait)).size, 3);
  const m = { trait: "novato", since: 0 };
  assert.ok(FP.crewSpeed(m, 0) < FP.crewSpeed(m, FP.DAY * 4));
});

test("servicios: el de más nivel atiende a más gente, rinde más y cuesta más", () => {
  for (const s of Object.values(FP.SERVICES)) {
    const [a, b, c] = ["clasico", "mercado", "moderno"].map((k) => s.tiers[k]);
    assert.ok(a.cost < b.cost && b.cost < c.cost);
    assert.ok(a.cap < b.cap && b.cap < c.cap);
    assert.ok(a.up < b.up && b.up < c.up);
    assert.ok(a.cat < b.cat && b.cat < c.cat);
  }
  const small = [{ t: "puesto", design: "clasico" }];
  const big = [{ t: "puesto", design: "moderno" }];
  assert.ok(FP.serviceLoad(small, 40).comida.queue > 1);
  assert.equal(FP.serviceLoad(big, 40).comida.queue, 0);
  assert.ok(FP.serviceIncome(big, 20) > FP.serviceIncome(small, 20) * 2);
  assert.equal(FP.serviceIncome(small, 0), 0);
  assert.deepEqual(FP.serviceLoad(big, 10).comida.joys, ["Comimos riquísimo en el restaurante"]);
});

test("candidatos: tres distintos, el aprendiz mejora con los días y el experto cobra más", () => {
  let n = 0;
  const rand = () => ((n += 0.37) % 1);
  const c = FP.candidatesFor("keeper", rand);
  assert.equal(c.length, 3);
  assert.equal(new Set(c.map((x) => x.trait)).size, 3);
  const novato = { trait: "novato", since: 0 };
  assert.ok(FP.crewSpeed(novato, FP.DAY * 6) > FP.crewSpeed(novato, 0));
  assert.ok(FP.crewSpeed(novato, FP.DAY * 60) <= 1.2);
  assert.ok(FP.crewPay({ trait: "experto" }) > FP.crewPay({ trait: "normal" }));
});

test("los animales de canje no se compran y llegan sólo como propuesta de otro zoo", () => {
  assert.equal(FP.unlocked("jaguar", 11), false);
  const anims = [1, 2, 3, 4].map((id) => ({ id, sp: "cabra" }));
  let seen = false;
  for (let i = 0; i < 60 && !seen; i++) {
    let n = i;
    const offers = FP.offersFor({ renown: FP.CATS[2].at + 1, anims, gt: i }, SP, () => ((n = (n * 9301 + 49297) % 233280) / 233280));
    seen = offers.some((o) => o.get === "carpincho");
    assert.ok(!offers.some((o) => o.get === "jaguar"));
  }
  assert.ok(seen);
});

test("sin dos adultos en el mismo corral no nace nadie", () => {
  const cow = (enc, baby = false) => ({ sp: "vaca", enc, baby });
  const born = (anims) => FP.birthsFor({ anims }, SP, [{ k: "vaca", cnt: anims.length, mood: "feliz", sc: 0, e: { id: 1 } }], () => 0);
  assert.deepEqual(born([cow(1)]), []);
  assert.deepEqual(born([cow(1), cow(1, true)]), []);
  assert.deepEqual(born([cow(1), cow(2)]), []);
  assert.deepEqual(born([cow(1), cow(1)]), [{ sp: "vaca", enc: 1 }]);
  assert.deepEqual(FP.couples([cow(1), { sp: "oveja", enc: 1 }]), []);
  assert.deepEqual(FP.couples([{ sp: "tigre", enc: 1 }, { sp: "tigre", enc: 1 }]), []);
});
