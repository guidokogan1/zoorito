import test from "node:test";
import assert from "node:assert/strict";
import { createLevels } from "../look-test/content/levels.js";
import { STORY } from "../look-test/content/story.js";
import { STAGES } from "../look-test/content/stages.js";
import { eventCards } from "../look-test/content/events.js";
import * as extras from "../look-test/content/extras.js";
import { SP } from "../look-test/animal-catalog.js";

const game = new Proxy({ groupsCache: [], fmt: String, DECO: {} }, { get: (known, key) => (key in known ? known[key] : () => 0) });
const levels = createLevels(Object.keys(SP).map((sp) => "a:" + sp), game);
const overLimit = (texts, limit) => texts.filter(([, text]) => text && [...text].length > limit).map(([where, text]) => where + " (" + [...text].length + "): " + text);

test("el personaje pide y se despide en una frase corta", () => {
  const stories = levels.map(({ key }) => [key, STORY[key]]);
  const textsOf = (list) => list.flatMap(([key, { ask, end }]) => [[key, ask], [key, end]]);
  assert.deepEqual(overLimit(textsOf(stories.slice(0, 10)), 80), []);
  assert.deepEqual(overLimit(textsOf(stories.slice(10)), 58), []);
});

test("cada parte nueva se cuenta en una frase corta", () => {
  assert.deepEqual(overLimit(Object.entries(STAGES).flatMap(([key, parts]) => parts.map(({ beat }) => [key, beat])), 58), []);
});

test("el dato del nivel dice una sola cosa", () => {
  const facts = levels.map(({ key, news }) => [key, news]);
  assert.deepEqual(overLimit(facts.slice(0, 10), 68), []);
  assert.deepEqual(overLimit(facts.slice(10), 52), []);
});

test("una carta de evento entra en dos líneas", () => {
  assert.deepEqual(overLimit(Object.entries(eventCards).map(([key, { d }]) => [key, d]), 58), []);
});

test("la ficha de un objeto no repite lo que ya se ve", () => {
  const items = Object.values(extras).filter((group) => group && typeof group === "object").flatMap(Object.entries).map(([id, item]) => [id, item?.description]);
  assert.ok(items.length > 50);
  assert.deepEqual(overLimit(items, 50), []);
});
