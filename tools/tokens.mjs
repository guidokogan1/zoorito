import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { tokens } from "../look-test/ui/tokens.js";

const target = new URL("../look-test/ui/tokens.css", import.meta.url);
function compile(groups) {
  const all = new Map();
  for (const [type, values] of Object.entries(groups)) {
    if (!["color", "font-family", "width", "box-shadow"].includes(type))
      throw Error("Tipo no soportado " + type);
    for (const [key, value] of Object.entries(values)) {
      if (!/^[a-z][a-z0-9-]*$/.test(key) || all.has(key)) throw Error("Nombre inválido o repetido " + key);
      if (typeof value !== "string" || !value.trim() || /[;{}\n]|var\(/.test(value))
        throw Error("Valor inválido " + key);
      all.set(key, { type, value });
    }
  }
  const lines = [
    "/* Generado por node tools/tokens.mjs desde ui/tokens.js */",
    ":root {",
    "  color-scheme: dark;",
  ];
  for (const [key, { type, value }] of all) {
    const visited = new Set([key]);
    let raw = value;
    while (raw.startsWith("@")) {
      const ref = raw.slice(1);
      if (visited.has(ref)) throw Error("Ciclo en " + key);
      visited.add(ref);
      if (!all.has(ref)) throw Error("Falta " + ref);
      if (all.get(ref).type !== type) throw Error("Tipo incompatible " + ref);
      raw = all.get(ref).value;
    }
    if (type === "width" && !/^\d+(\.\d+)?px$/.test(raw)) throw Error("Medida inválida " + key);
    lines.push("  --" + key + ": " + (value.startsWith("@") ? "var(--" + value.slice(1) + ")" : value) + ";");
  }
  return lines.concat("}", "").join("\n");
}
const css = compile(tokens);
if (process.argv.includes("--check")) {
  assert.throws(() => compile({ color: { a: "@b", b: "@a" } }), /Ciclo/);
  assert.throws(() => compile({ color: { a: "@b" } }), /Falta/);
  assert.throws(() => compile({ color: { a: "@b" }, width: { b: "2px" } }), /incompatible/);
  assert.equal(css, await readFile(target, "utf8"), "Regenerá el CSS con node tools/tokens.mjs");
} else if (
  css !==
  (await readFile(target, "utf8").catch((e) => {
    if (e.code !== "ENOENT") throw e;
  }))
) {
  await writeFile(target, css);
}
console.log("OK · tokens");
