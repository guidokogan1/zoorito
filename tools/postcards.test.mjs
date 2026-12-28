import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { strings } from "../look-test/content/strings.js";

const page = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");
const list = page.slice(page.indexOf("const CHAPTERS=["), page.indexOf("];", page.indexOf("const CHAPTERS=[")));
const worlds = [...list.matchAll(/biome:'(\w+)',card:'([\w-]+)'|card:'([\w-]+)',biome:'(\w+)'/g)].map((m) => ({ biome: m[1] || m[4], card: m[2] || m[3] }));

test("cada mundo tiene su postal y su texto", () => {
  assert.equal(worlds.length, list.split("name:").length - 1);
  for (const { biome, card } of worlds) {
    assert.ok(existsSync(new URL("../look-test/m/postales/" + card + ".webp", import.meta.url)), "falta la postal " + card);
    assert.ok(strings.postcard.lines[biome], "falta el texto de " + biome);
  }
});
