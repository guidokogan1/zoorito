import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const at = (path) => new URL("../look-test/" + path, import.meta.url);
const files = ["index.html", "goal-help.js", "ui/fame.js", "ui/game.js", ...readdirSync(at("content")).filter((name) => name.endsWith(".js")).map((name) => "content/" + name)];
const pages = files.map((path) => [path, readFileSync(at(path), "utf8")]);

const retired = [
  [/Ya vienen/, "no dice quién"],
  [/En rojo/, "se dice Debes dinero"],
  [/Vende algo|Vender algo/, "la herramienta se llama Quitar"],
  [/así así/, "un animal está feliz o triste"],
  [/su lago\b|un lago\b/, "se dice laguna"],
  [/con (?:\d+|" \+ \w+ \+ ")\/10/, "se dice con nota"],
  [/empleado por puesto/, "puesto es el de comida"],
  [/[Tt]e devuelven (?:' ?\+|" ?\+|\d)/, "el dinero lleva $"],
  [/Te faltan (?:' ?\+|" ?\+(?! money))/, "el dinero lleva $"],
  [/["'](?:Ver|Ir|Ok)["']/, "el botón dice qué abre"],
];

for (const [pattern, why] of retired)
  test("ningún texto usa " + pattern.source + ": " + why, () => {
    const found = pages.flatMap(([path, source]) => source.split("\n").flatMap((line, i) => (pattern.test(line) ? [path + ":" + (i + 1) + " " + line.match(pattern)[0]] : [])));
    assert.deepEqual(found, []);
  });
