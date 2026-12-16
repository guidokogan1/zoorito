// Inventario estático de candidatos a migrar. Conserva una fila por aparición,
// incluso si hay varios fragmentos de HTML en la misma línea de un módulo.
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { relative, join } from "node:path";
import * as game from "../look-test/ui/game.js";
import * as components from "../look-test/ui/components.js";
import * as assets from "../look-test/ui/assets.js";

const root = fileURLToPath(new URL("../look-test/", import.meta.url));
const files = [];
async function scan(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== "lib") await scan(path);
    if (entry.isFile() && /\.(html|js|css)$/.test(path) && entry.name !== "fonts.css") files.push(path);
  }
}
await scan(root);
const patterns = {
  control: /<(?:button|select|textarea|input)\b|createElement\(\s*["'](?:button|select|textarea|input)["']/gi,
  color: /#[\da-f]{3,8}(?![\da-z_-])|\b(?:rgb|hsl)a?\([^)]*\)/gi,
  icon: /\bsvgI\(|\bdata-i=/g,
  event: /\.addEventListener\(|\.on(?:click|input|change|pointerdown|keydown)\s*=/g,
  component: new RegExp(
    "\\b(?:" + Object.keys({ ...game, ...components, ...assets }).join("|") + ")\\(",
    "g",
  ),
};
const counts = [];
const detailed = process.argv.includes("--json");
const rows = [];
for (const path of files.sort()) {
  const file = relative(root, path);
  const lines = (await readFile(path, "utf8")).split("\n");
  const count = { file };
  for (const [kind, re] of Object.entries(patterns)) {
    count[kind] = 0;
    for (const [index, line] of lines.entries()) {
      for (const match of line.matchAll(re)) {
        count[kind]++;
        if (detailed)
          rows.push({
            file,
            line: index + 1,
            column: match.index + 1,
            kind,
            sample: line.slice(match.index, match.index + 72),
          });
      }
    }
  }
  if (Object.keys(patterns).some((k) => count[k])) counts.push(count);
}
if (detailed) console.log(JSON.stringify(rows, null, 2));
else console.table(counts);
