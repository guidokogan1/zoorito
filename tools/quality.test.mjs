import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../look-test/post.js", import.meta.url), "utf8");
const from = source.indexOf("const TIERS");
const body = source.slice(from, source.indexOf("const ORDER")).replace("export ", "");
const pixelRatioFor = new Function(`${body}; return pixelRatioFor;`)();
const pixels = (tier, width, height, device) => width * height * pixelRatioFor(tier, width, height, device) ** 2;

test("a phone keeps its sharpness", () => {
  assert.equal(pixelRatioFor("alta", 390, 844, 3), 2);
});

test("a large monitor does not draw more pixels than its tier allows", () => {
  assert.ok(pixels("alta", 2560, 1440, 2) <= 4.6e6 + 1);
  assert.ok(pixels("minima", 2560, 1440, 2) <= 1.1e6 + 1);
});

test("each tier draws fewer pixels than the one above", () => {
  const all = ["alta", "media", "simple", "minima"].map((tier) => pixels(tier, 1920, 1080, 2));
  assert.deepEqual(all, [...all].sort((a, b) => b - a));
});
