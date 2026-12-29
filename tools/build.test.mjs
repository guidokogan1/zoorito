import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { bundledPage, pageParts } from "../look-test/build/page.mjs";

const at = (name) => new URL("../look-test/" + name, import.meta.url);
const html = readFileSync(at("index.html"), "utf8");
const parts = pageParts(html);
const page = bundledPage(html, { script: "main.js", style: "main.css", three: "three.js" });

test("la página publicada pide un código, un estilo y un three", () => {
  assert.equal(page.match(/<script type="module" src=/g).length, 1);
  assert.equal(page.match(/rel="stylesheet"/g).length, 1);
  assert.match(page, /"three":"\.\/b\/three\.js"/);
  assert.ok(!page.includes(parts.three));
  assert.ok(page.length < 40000);
});

test("lo que se empaqueta existe", () => {
  for (const file of [...parts.styles, parts.three]) assert.ok(existsSync(at(file)), file);
  assert.match(readFileSync(at("map-paint-queue.js"), "utf8"), /"\.\/map-paint-worker\.js"/);
});

test("la partida de la página que no es código queda igual", () => {
  assert.match(page, /window\.zooLoad=/);
  assert.match(page, /<script type="module">zooLoad\.check\(\)<\/script>/);
  assert.ok(page.includes('id="modal"'));
});
