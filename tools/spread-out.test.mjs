import assert from "node:assert/strict";
import test from "node:test";
import { overlap, spreadOut } from "../look-test/spread-out.js";
import { SP } from "../look-test/animal-catalog.js";
import { fitBody } from "../look-test/body-size.js";

const beast = (enc, x, z, y = 0, more = {}) => ({ enc, scale: 1, v: 0, root: { position: { x, y: 0, z }, rotation: { y } }, ...more });
const reach = () => [1.2, 0.5];
const free = (b, x, z) => Math.abs(x) < 6 && Math.abs(z) < 6;
const run = (herd, secs) => {
  for (let t = 0; t < secs; t += 1 / 60) spreadOut(herd, 1 / 60, { reach, free, ground: () => 0 });
};
const body = (b) => [-0.62, 0, 0.62].map((k) => [b.root.position.x + Math.sin(b.root.rotation.y) * 1.2 * k, b.root.position.z + Math.cos(b.root.rotation.y) * 1.2 * k, 0.5]);
const deepest = (herd) => {
  let worst = 0;
  herd.forEach((a, i) => herd.slice(0, i).forEach((b) => (worst = Math.max(worst, overlap(body(a), body(b))?.deep || 0))));
  return worst;
};

test("un grupo apilado en el mismo punto se separa y nadie sale del corral", () => {
  const herd = Array.from({ length: 8 }, (_, i) => beast(1, 0, i * 0.01, i));
  run(herd, 12);
  assert.ok(deepest(herd) < 0.1, String(deepest(herd)));
  herd.forEach((b) => assert.ok(free(b, b.root.position.x, b.root.position.z)));
});

test("corrales distintos, escapados y peleas no se empujan", () => {
  const a = beast(1, 0, 0),
    b = beast(2, 0, 0.1);
  run([a, b], 1);
  assert.equal(a.root.position.x, 0);
  const c = beast(1, 0, 0),
    d = beast(1, 0, 0.1, 0, { plan: { fight: null } });
  d.plan.fight = c;
  run([c, d], 1);
  assert.equal(c.root.position.x, 0);
  const e = beast(1, 0, 0, 0, { esc: true }),
    f = beast(1, 0, 0.1);
  run([e, f], 1);
  assert.equal(f.root.position.z, 0.1);
});

test("cada especie tiene medidas de cuerpo", () => {
  for (const id of Object.keys(SP)) {
    const { k, size } = fitBody(id);
    assert.ok(k > 0.3 && size > 1 && size < 14, id + " " + size);
  }
});
