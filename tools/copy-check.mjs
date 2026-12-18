import { readFile, readdir } from "node:fs/promises";

const root = new URL("../look-test/", import.meta.url);
const forbidden = [
  { pattern: /\bpelad[oa]s?\b/i, reason: "jerga" },
  { pattern: /\bbostas?\b/i, reason: "jerga" },
  { pattern: /\bTraer animales\b/, reason: "verbo equivocado: usar Agregar animales" },
];
const skipped = new Set(["lib", "m", "coats", "sprites", "screens"]);

async function walk(dir, found = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (skipped.has(entry.name)) continue;
    const url = new URL(entry.name + (entry.isDirectory() ? "/" : ""), dir);
    if (entry.isDirectory()) await walk(url, found);
    else if (/\.(js|html|css)$/.test(entry.name)) found.push(url);
  }
  return found;
}

const failures = [];
for (const url of await walk(root)) {
  const lines = (await readFile(url, "utf8")).split("\n");
  lines.forEach((line, index) => {
    for (const { pattern, reason } of forbidden) {
      if (pattern.test(line)) failures.push(url.pathname.split("look-test/")[1] + ":" + (index + 1) + " " + reason);
    }
  });
}
if (failures.length) {
  console.error("copy-check falla:\n" + failures.join("\n"));
  process.exit(1);
}
console.log("OK · copy-check");
