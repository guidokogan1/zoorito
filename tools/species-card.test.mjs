import test from "node:test";
import assert from "node:assert/strict";
import { speciesCard } from "../look-test/species-card.js";
import { GUIDE } from "../look-test/fieldguide.js";
import { SP } from "../look-test/animal-catalog.js";
import { WORLD_LAND, WORLD_PINS } from "../look-test/content/world-land.js";

const ids = Object.keys(SP);

test("cada especie tiene ficha con dato, mapa, escalera y espacio", () => {
  for (const id of ids) {
    const html = speciesCard(id);
    assert.match(html, new RegExp(`sprites/${id}\\.webp`), id);
    assert.match(html, /class="sp-fact"/, id);
    assert.match(html, /class="sp-map"/, id);
    assert.equal(html.match(/<li[^>]*><b class="sp-rung/g).length, 5, id);
    assert.equal(html.match(/<li data-step=/g).length, 3, id);
    assert.doesNotMatch(html, /undefined|NaN|null/, id);
  }
});

test("el mapa prende sólo las zonas de la especie y pone un pin", () => {
  for (const id of ids) {
    const zones = GUIDE[id].zones;
    const html = speciesCard(id);
    assert.ok(zones.every((zone) => WORLD_LAND[zone] && WORLD_PINS[zone]), id);
    assert.equal(html.match(/data-on="true"/g).length, zones.length, id);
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
