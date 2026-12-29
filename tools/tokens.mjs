import { readFile, writeFile, readdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { tokens, largeText } from "../look-test/ui/tokens.js";

const target = new URL("../look-test/ui/tokens.css", import.meta.url);
const PIXELS = /^\d+(\.\d+)?px$/;
const SHAPES = {
  color: null,
  "font-family": null,
  "box-shadow": null,
  filter: null,
  offset: /^-?\d+px$/,
  width: PIXELS,
  space: PIXELS,
  radius: PIXELS,
  "font-size": PIXELS,
  "font-relative": /^0?\.\d+em$/,
  duration: /^\d+ms$/,
  easing: /^cubic-bezier\(-?[\d.]+(, ?-?[\d.]+){3}\)$/,
  "z-index": /^\d+$/,
};

function compile(groups, large = {}) {
  const all = new Map();
  for (const [type, values] of Object.entries(groups)) {
    if (!Object.hasOwn(SHAPES, type)) throw Error("Tipo no soportado " + type);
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
  const line = (key, { type, value }) => {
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
    if (SHAPES[type] && !SHAPES[type].test(raw)) throw Error("Valor inválido para " + type + ": " + key);
    return "  --" + key + ": " + (value.startsWith("@") ? "var(--" + value.slice(1) + ")" : value) + ";";
  };
  for (const [key, token] of all) lines.push(line(key, token));
  lines.push("}");
  if (Object.keys(large).length) {
    lines.push(":root.bigtext {");
    for (const [key, value] of Object.entries(large)) {
      if (!all.has(key)) throw Error("Falta " + key);
      lines.push(line(key, { type: all.get(key).type, value }));
    }
    lines.push("}");
  }
  return lines.concat("").join("\n");
}
const css = compile(tokens, largeText);
if (process.argv.includes("--check")) {
  const dir = new URL("../look-test/ui/", import.meta.url);
  const files = [
    ...(await readdir(dir)).filter((name) => name.endsWith(".css") && name !== "tokens.css"),
    ...(await readdir(new URL("kit/", dir))).filter((name) => name.endsWith(".css")).map((name) => "kit/" + name),
    ...(await readdir(new URL("screen/", dir))).filter((name) => name.endsWith(".css")).map((name) => "screen/" + name),
    "../mobile.css",
    "../lab.css",
  ];
  const defined = new Set(Array.from(css.matchAll(/(--[\w-]+)\s*:/g), (m) => m[1]));
  const sources = await Promise.all(files.map((file) => readFile(new URL(file, dir), "utf8")));
  const local = new Set(sources.flatMap((source) => Array.from(source.matchAll(/(--[\w-]+)\s*:/g), (m) => m[1])));
  for (const [index, file] of files.entries()) {
    const source = sources[index];
    for (const [, token] of source.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) {
      assert.ok(defined.has(token) || local.has(token), file + " usa " + token + " sin definir");
    }
    // Los valores dinámicos y las rutas SVG no son colores del tema.
    const declarations = source
      .replace(/\/\*[\s\S]*?\*\/|url\("[^"]*"\)/g, "")
      .matchAll(/:[^{;]*?(#[\da-f]{3,8}(?![\w-])|rgba?\([\d., ]+\))/gi);
    for (const match of declarations) assert.fail(file + " usa " + match[1] + ". Definí un token de color.");
  }
  assert.throws(() => compile({ color: { a: "@b", b: "@a" } }), /Ciclo/);
  assert.throws(() => compile({ color: { a: "@b" } }), /Falta/);
  assert.throws(() => compile({ color: { a: "@b" }, width: { b: "2px" } }), /incompatible/);
  assert.throws(() => compile({ width: { b: "2px" } }, { c: "3px" }), /Falta/);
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
