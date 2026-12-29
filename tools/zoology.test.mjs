import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SP, SOLO, LONERS, GROUP_MIN, AREA_SOURCES } from "../look-test/animal-catalog.js";
import { GUIDE, PREDATION } from "../look-test/fieldguide.js";
import { dietOf } from "../look-test/care-view.js";
import { getsAlong } from "../look-test/company.js";
import { speciesCard } from "../look-test/species-card.js";
import { RANGES } from "../look-test/content/ranges.js";
import { strings } from "../look-test/content/strings.js";

const ids = Object.keys(SP);
const MEALS = {
  meat: ["zorro", "lobo", "leon", "tigre", "guepardo", "jaguar", "cocodrilo", "komodo", "puma", "irbis", "lince"],
  fish: ["oso", "osopolar", "pinguino", "lobomarino", "nessie"],
  leaves: ["jirafa", "okapi", "koala", "panda", "pandarojo"],
  insects: ["pangolin", "hormiguero", "suricata"],
  shrimp: ["flamenco"],
  grain: ["gallina", "pavoreal"],
  fruit: ["cerdo", "mono", "tapir", "lemur", "mapache", "puercoespin", "gorila"],
};

test("el comedero sirve lo que la ficha dice que come", () => {
  const named = new Map(Object.entries(MEALS).flatMap(([meal, eaters]) => eaters.map((id) => [id, meal])));
  for (const id of ids) assert.equal(dietOf(id, SP[id]), named.get(id) || "hay", id);
  for (const id of MEALS.fruit) assert.match(GUIDE[id].food, /frut/i, id);
  const model = readFileSync(new URL("../look-test/habitat.js", import.meta.url), "utf8");
  const fillings = model.slice(model.indexOf("const FILLINGS = {"));
  for (const meal of [...Object.keys(MEALS), "hay"]) assert.match(fillings, new RegExp(`\\n  ${meal}\\(m\\)`), meal);
});

test("una norma de otra especie se nombra y no se presenta como propia", () => {
  for (const id of ids) {
    const { src, proxy, min, extra, norm } = SP[id].area, card = speciesCard(id);
    assert.ok(AREA_SOURCES[src], id);
    if (proxy) {
      assert.ok(card.includes("a partir de la norma alemana para " + proxy), id);
      assert.doesNotMatch(card, /La norma alemana pide/, id);
    } else if (src !== "juego" && src !== "leyenda") {
      assert.ok(AREA_SOURCES[src].replace(".", "").includes((norm || min) + " m²"), `${id}: ${min} no está en su fuente`);
      if (/^§(21\.2|23|22)/.test(src)) assert.ok(AREA_SOURCES[src].includes(String(extra)) || src === "§23.8", id);
    }
  }
});

test("quien vive solo nunca muestra espacio para varios", () => {
  for (const id of [...SOLO, ...LONERS]) {
    const card = speciesCard(id);
    assert.doesNotMatch(card, /Para hasta|En grupo de/, id);
    assert.ok((GROUP_MIN[id] || 1) === 1, id);
  }
});

test("si la norma pide más que el juego, la ficha no lo llama excepcional", () => {
  for (const id of ids) {
    const card = speciesCard(id);
    if (card.includes("Zoorito pide menos")) assert.match(card, /<span>Muy amplio<\/span>/, id);
  }
});

test("el lobo marino no convive con pingüinos, pero una partida vieja no pierde a ninguno", () => {
  assert.equal(getsAlong("lobomarino", "pinguino"), false);
  assert.equal(PREDATION.lobomarino, undefined);
  for (const id of ids) if (speciesCard(id).includes("se la come")) assert.ok(PREDATION[id], id);
  assert.match(speciesCard("lobomarino"), /No lo mezcles con pingüinos/);
});

test("los animales se trasladan, no se venden", () => {
  assert.equal(strings.pen.sold("una", "cebra", "190"), "Trasladaste una cebra. Te devuelven $190.");
  const said = [strings.pen.sell("280"), strings.free.sell("el zoo del lago", 2, "pangolines"), strings.free.sellGet("9", 1), strings.free.sold(2, "okapis", "9"), strings.stages.goodbye("cebras", true), strings.help.goodbye(3, "cebras")];
  for (const text of said) assert.doesNotMatch(text, /vend|compra|paga/i, text);
});

test("el estado de conservación es uno de los cuatro de la lista roja", () => {
  for (const id of ids) if (SP[id].status) assert.ok(["CR", "EN", "VU", "NT"].includes(SP[id].status) && speciesCard(id).includes("en la naturaleza"), id);
});

test("las manchas del mapa no llegan a donde la especie no vive", () => {
  const PLACES = { siberia: [100, 62], madagascar: [47, -19], perth: [118, -31], guinea: [141, -5], zelanda: [172, -43], sahara: [10, 24], britania: [-1.5, 52.5], chile: [-71, -35], tasmania: [146.5, -42] };
  const reaches = (id, place) => Object.values(RANGES[id]).flat().some(([lon, lat, wide, tall]) => wide && Math.hypot((PLACES[place][0] - lon) / wide, (PLACES[place][1] - lat) / tall) <= 1);
  const away = {
    siberia: ["pangolin", "elefante", "tigre", "gacela", "leon", "rinoceronte", "panda", "guepardo"],
    madagascar: ids.filter((id) => id !== "lemur"),
    perth: ["koala"],
    guinea: ["koala", "canguro", "komodo", "elefante", "tigre"],
    zelanda: ids,
    tasmania: ["koala", "canguro"],
    sahara: ["gorila", "elefante", "jirafa", "leon", "cebra", "okapi", "hipopotamo"],
    britania: ["lince", "ibice", "bisonte", "oso", "lobo"],
    chile: ["carpincho", "tapir", "jaguar", "hormiguero"],
  };
  for (const [place, species] of Object.entries(away)) for (const id of species) assert.ok(!reaches(id, place), `${id} en ${place}`);
  for (const id of ["komodo", "tortuga", "nessie"]) assert.ok(Object.values(RANGES[id]).flat().every((spot) => spot.length === 2), id);
  for (const id of ["komodo", "lemur", "koala"]) assert.equal(Object.keys(RANGES[id]).length, 1, id);
});
