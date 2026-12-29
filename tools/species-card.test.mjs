import test from "node:test";
import assert from "node:assert/strict";
import { speciesCard } from "../look-test/species-card.js";
import { RANGES } from "../look-test/content/ranges.js";
import { SP } from "../look-test/animal-catalog.js";
import { WORLD_LAND } from "../look-test/content/world-land.js";

const ids = Object.keys(SP);

test("cada especie tiene ficha con dato, mapa, escalera y espacio", () => {
  for (const id of ids) {
    const html = speciesCard(id);
    assert.match(html, new RegExp(`sprites/${id}\\.webp`), id);
    assert.match(html, /class="sp-fact"/, id);
    assert.match(html, /class="sp-map"/, id);
    assert.equal(html.match(/<li[^>]*><b class="sp-rung/g).length, 5, id);
    const steps = [...html.matchAll(/<li data-step="\d"><b class="zu-num">([^<]+)</g)].map((step) => step[1]);
    assert.ok(steps.length > 1, id);
    assert.equal(new Set(steps).size, steps.length, `${id}: dos pasos iguales`);
    assert.doesNotMatch(html, /BMEL|Gutachten|Fuente:|\d m\b/, id);
    assert.doesNotMatch(html, /undefined|NaN|null/, id);
  }
});

test("el mapa pinta manchas de la especie y pone un pin", () => {
  assert.deepEqual(Object.keys(RANGES).sort(), [...ids].sort());
  for (const id of ids) {
    const zones = Object.keys(RANGES[id]);
    const html = speciesCard(id);
    assert.ok(zones.length > 0 && zones.every((zone) => WORLD_LAND[zone] && RANGES[id][zone].length), id);
    assert.equal(html.match(/class="sp-range"/g).length, zones.length, id);
    for (const [lon, lat] of Object.values(RANGES[id]).flat()) assert.ok(Math.abs(lon) <= 180 && Math.abs(lat) <= 90, id);
    assert.equal(html.match(/class="sp-pin"/g).length, 1, id);
  }
});

test("la escalera marca lo logrado y el próximo paso según el puntaje", () => {
  const id = ids[0];
  const at7 = speciesCard(id, { score: 7 });
  assert.equal(at7.match(/<li data-done/g).length, 2);
  assert.match(at7, /<li data-next><b class="sp-rung zu-num">8</);
  const low = speciesCard(id, { score: 3 });
  assert.doesNotMatch(low, /data-done/);
  assert.match(low, /<li data-next><b class="sp-rung zu-num">6</);
  assert.doesNotMatch(speciesCard(id), /data-done|data-next/);
});
