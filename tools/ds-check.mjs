import { readFile, writeFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../look-test/", import.meta.url);
const baselinePath = new URL("ds-baseline.json", import.meta.url);

const excluded = new Set([
  "tokens.css", "tokens.js", "palette.js", "assets.js", "icons.js", "playbooks.js", "patterns.js",
  "catalog.js", "catalog.css", "pattern-view.js", "pattern-view.css", "objetos.css", "corrales.css",
]);

async function gameFiles() {
  const uiNames = (await readdir(new URL("ui/", root)))
    .filter((name) => /\.(js|css)$/.test(name) && !excluded.has(name))
    .map((name) => "ui/" + name);
  return ["index.html", "mobile.css", ...uiNames];
}

function stripCssComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "");
}

function distinct(source, pattern) {
  return new Set(Array.from(source.matchAll(pattern), (match) => match[1].trim().toLowerCase()));
}

function collect(files) {
  const rawButtons = { total: 0, byFile: {} };
  const fontSizes = new Set();
  const radii = new Set();
  const colorLiterals = { total: 0, byFile: {} };
  let pxLiterals = 0;
  let inlineStyles = 0;
  let inlineSvgs = 0;
  let inlineHandlers = 0;
  for (const { name, source } of files) {
    const isCss = name.endsWith(".css");
    const text = isCss ? stripCssComments(source) : source;
    const buttons = (text.match(/<button\b/g) || []).length;
    rawButtons.total += buttons;
    if (buttons) rawButtons.byFile[name] = buttons;
    const colors = (text.match(/#[0-9a-f]{3,8}(?![\w-])|rgba?\(\s*\d/gi) || []).length;
    colorLiterals.total += colors;
    if (colors) colorLiterals.byFile[name] = colors;
    for (const value of distinct(text, /font-size\s*:\s*([^;}"']+)/gi)) fontSizes.add(value);
    for (const value of distinct(text, /border-radius\s*:\s*([^;}"']+)/gi)) if (!value.startsWith("var(")) radii.add(value);
    if (isCss) pxLiterals += (text.replace(/--[\w-]+\s*:[^;}]*/g, "").match(/\b\d+(\.\d+)?px\b/g) || []).length;
    inlineStyles += (text.match(/\bstyle\s*=\s*["'`]/g) || []).length;
    inlineSvgs += (text.match(/<svg\b/g) || []).length;
    inlineHandlers += (text.match(/\.onclick\s*=/g) || []).length;
  }
  return {
    rawButtons: rawButtons.total,
    fontSizes: fontSizes.size,
    radii: radii.size,
    colorLiterals: colorLiterals.total,
    pxLiterals,
    inlineStyles,
    inlineSvgs,
    inlineHandlers,
    detail: { rawButtons: rawButtons.byFile, colorLiterals: colorLiterals.byFile },
  };
}

const names = await gameFiles();
const files = await Promise.all(
  names.map(async (name) => ({ name, source: await readFile(new URL(name, root), "utf8") })),
);
const current = collect(files);
const metricKeys = ["rawButtons", "fontSizes", "radii", "colorLiterals", "pxLiterals", "inlineStyles", "inlineSvgs", "inlineHandlers"];
const existing = await readFile(baselinePath, "utf8").then(JSON.parse, () => null);

if (process.argv.includes("--init") || !existing) {
  const baseline = Object.fromEntries(metricKeys.map((key) => [key, current[key]]));
  await writeFile(baselinePath, JSON.stringify(baseline, null, 2) + "\n");
  console.log("Baseline escrita", baseline);
  process.exit(0);
}

const regressions = metricKeys.filter((key) => current[key] > existing[key]);
const improved = metricKeys.filter((key) => current[key] < existing[key]);

for (const key of metricKeys) {
  const delta = current[key] - existing[key];
  const mark = delta > 0 ? "SUBIÓ" : delta < 0 ? "bajó" : "igual";
  console.log(key.padEnd(16), String(current[key]).padStart(6), "base", String(existing[key]).padStart(6), mark);
}

if (process.argv.includes("--detail")) console.log(JSON.stringify(current.detail, null, 2));

if (process.argv.includes("--ratchet") && improved.length && !regressions.length) {
  const next = { ...existing, ...Object.fromEntries(improved.map((key) => [key, current[key]])) };
  await writeFile(baselinePath, JSON.stringify(next, null, 2) + "\n");
  console.log("Baseline bajada para", improved.join(", "));
}

if (regressions.length) {
  console.error("\nds-check falla: subió " + regressions.join(", ") + ". Usá el sistema de diseño (docs/system/playbooks.md) en vez de sumar valores sueltos.");
  process.exit(1);
}
console.log("OK · ds-check");
