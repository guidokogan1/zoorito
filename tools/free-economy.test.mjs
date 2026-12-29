import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DAY, SERVICES, TRAITS, crewPay, crewSpeed, serviceIncome } from "../look-test/content/freeplay.js";
import { demand } from "../look-test/ticket.js";
import { tendVisit } from "../look-test/visit-request.js";

const index = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");
const stands = (t, design, count) => Array.from({ length: count }, () => ({ t, design }));

test("una entrada carísima nunca rinde más que la justa", () => {
  for (const fair of [6, 41, 85]) {
    const income = (price) => price * demand(price, fair);
    for (let price = Math.ceil(fair * 1.3); price <= fair * 100; price++) assert.ok(income(price) < income(fair), price + " de " + fair);
  }
});

test("el público responde igual que antes hasta casi el doble de la entrada justa", () => {
  assert.equal(demand(40, 40), 1);
  assert.ok(Math.abs(demand(20, 40) - 1.15) < 1e-9);
  assert.ok(Math.abs(demand(60, 40) - 0.6) < 1e-9);
  assert.ok(Math.abs(demand(77.5, 40) - 0.25) < 1e-9);
});

test("la entrada vuelve a ser automática con un toque", () => {
  assert.match(index, /pFair'\)\?\.addEventListener\('click',keep\(\(\)=>\{S\.price=null;\}\)\)/);
});

test("un puesto mejor nunca baja lo que ganas", () => {
  for (const t of ["puesto", "bebidas"])
    for (const design of ["mercado", "moderno"])
      for (const happy of [3, 14, 30, 52, 100])
        for (const carts of [0, 1, 4, 9, 30]) {
          const before = stands(t, "clasico", carts);
          assert.ok(serviceIncome([...before, ...stands(t, design, 1)], happy) > serviceIncome(before, happy), [t, design, happy, carts].join());
        }
});

test("el puesto más caro es el que más deja por visitante", () => {
  for (const { svc, tiers } of Object.values(SERVICES)) {
    if (svc === "bano") continue;
    const [first, second, third] = ["clasico", "mercado", "moderno"].map((design) => tiers[design].inc / tiers[design].cap);
    assert.ok(first < second && second < third, svc);
  }
});

const visit = () => ({ sp: "tigre", until: DAY * 2 });

test("comprar, cobrar la visita y devolver ya no funciona", () => {
  const request = visit();
  for (let gt = 0; gt < 15; gt++) assert.equal(tendVisit(request, true, gt, 1), false);
  assert.equal(tendVisit(request, false, 15, 1), false);
  assert.equal(request.done, undefined);
  assert.match(index, /if\(!tendVisit\([^;]*\)\)return;grace\.clear\(\);undoStack=\[\];/);
});

test("la visita paga una sola vez después de un día felices", () => {
  const request = visit();
  let paid = 0;
  for (let gt = 0; gt < DAY * 3; gt++) paid += tendVisit(request, true, gt, 1);
  assert.equal(paid, 1);
});

test("quien trae los animales sobre la hora llega a cumplir", () => {
  const request = visit();
  for (let gt = DAY * 2 - 5; !request.done; gt++) {
    assert.ok(request.until > gt);
    tendVisit(request, true, gt, 1);
  }
  assert.equal(request.stay, DAY);
});

test("un pedido guardado sin avance sigue sirviendo y una visita ya acordada no se cobra acá", () => {
  assert.equal(tendVisit(null, true, 0, 1), false);
  assert.equal(tendVisit({ ...visit(), stay: DAY - 1 }, true, 0, 1), true);
  assert.equal(tendVisit({ ...visit(), see: true, stay: DAY }, true, 0, 1), false);
});

test("el aprendiz termina como uno responsable, un poco más barato", () => {
  const novato = { trait: "novato", since: 0 }, later = DAY * 60;
  assert.equal(crewPay(novato, 0), TRAITS.novato.pay);
  assert.equal(crewSpeed(novato, later), TRAITS.normal.speed);
  assert.ok(crewPay(novato, later) > 0.85 && crewPay(novato, later) < TRAITS.normal.pay);
  assert.ok(crewPay(novato, DAY * 2) > crewPay(novato, 0));
});
