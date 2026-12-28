import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { strings } from "../look-test/content/strings.js";

const root = new URL("../look-test/", import.meta.url);
const sources = ["index.html", ...["", "ui/", "content/"].flatMap((dir) =>
  readdirSync(new URL(dir || "./", root)).filter((name) => name.endsWith(".js")).map((name) => dir + name))];

test("todo texto que usa el juego existe", () => {
  const missing = [];
  for (const file of sources) {
    const code = readFileSync(new URL(file, root), "utf8");
    for (const [path] of code.matchAll(/\b(?:STR|strings(?!\.js))(?:\.[a-zA-Z]\w*)+/g)) {
      let at = strings;
      for (const key of path.split(".").slice(1)) {
        if (typeof at !== "object" || at === null) break;
        at = at[key];
        if (at === undefined) { missing.push(file + ": " + path); break; }
      }
    }
  }
  assert.deepEqual([...new Set(missing)], []);
});
