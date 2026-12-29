import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

test("el código de la página se puede leer, sin nombres repetidos", () => {
  const html = readFileSync(new URL("../look-test/index.html", import.meta.url), "utf8");
  const scripts = [...html.matchAll(/<script type="module"[^>]*>([\s\S]*?)<\/script>/g)].map(([, code]) => code).filter((code) => code.trim());
  assert.ok(scripts.length > 0);
  for (const code of scripts) {
    const check = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: code, encoding: "utf8" });
    assert.equal(check.status, 0, check.stderr.split("\n").filter((line) => /Error/.test(line)).join(" ").slice(0, 300));
  }
});
