import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { careExtras, decoExtras } from "../look-test/content/extras.js";
import { care, careIssue, placeCare } from "../look-test/content/care.js";

const habitat = ["habitat", "garden"].map((file) => readFileSync(new URL(`../look-test/${file}.js`, import.meta.url), "utf8")).join("\n");
const all = { ...careExtras, ...decoExtras };

test("every new object has a model, a transparent sprite, a price and a world", () => {
  assert.equal(Object.keys(all).length, 60);
  for (const [id, item] of Object.entries(all)) {
    assert.match(habitat, new RegExp("^  " + id + ": \\(\\) =>", "m"), id);
    assert.ok(existsSync(new URL("../look-test/sprites/" + id + ".webp", import.meta.url)), id);
    assert.ok(item.price > 0 && item.from >= 2 && item.from <= 4, id);
    assert.ok(item.description.length > 10, id);
  }
});

test("corral objects become care tools and the door goes on the fence", () => {
  for (const id of Object.keys(careExtras)) assert.ok(care[id], id);
  const state = () => ({ money: 1000, spent: 0, encs: [{ id: 1, c0: 0, r0: 0, w: 4, h: 4 }], terr: {}, objs: [], deco: [] });
  assert.ok(careIssue(state(), 1, 1, "puerta"));
  assert.equal(careIssue(state(), 0, 2, "puerta"), "");
  const s = state();
  assert.equal(placeCare(s, 1, 1, "comidaAuto"), "");
  assert.equal(s.money, 1000 - careExtras.comidaAuto.price);
});
