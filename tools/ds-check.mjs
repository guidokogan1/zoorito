import { readFile, writeFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../look-test/", import.meta.url);
const baselinePath = new URL("ds-baseline.json", import.meta.url);

const excluded = new Set([
  "tokens.css", "tokens.js", "palette.js", "assets.js", "icons.js", "playbooks.js", "patterns.js",
  "catalog.js", "catalog.css", "pattern-view.js", "pattern-view.css", "objetos.css", "corrales.css",
]);

const listed = async (folder) =>
  (await readdir(new URL(folder, root))).filter((name) => /\.(js|css)$/.test(name)).map((name) => folder + name);
const kitNames = [...(await listed("ui/kit/")), ...(await listed("ui/screen/"))];
const breakpoints = ["560px"];
const strictFiles = ["ui/foundation.css", ...kitNames.filter((name) => name.endsWith(".css"))];
const kitScripts = kitNames.filter((name) => name.endsWith(".js"));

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

function gradients(text) {
  return Array.from(text.matchAll(/linear-gradient\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)/g), (match) => match[1]);
}

function colorFamilies(args) {
  const families = new Set();
  for (const [, name] of args.matchAll(/var\(--([\w-]+)/g)) {
    if (/^(mat-|btn-hi|btn-bg|ray-)/.test(name)) continue;
    families.add(name.replace(/^toy-/, "").replace(/-(hi|base|lip|line|ink|soft|\d+)$/, "").replace(/-(hi|lip)$/, ""));
  }
  for (const [literal] of args.matchAll(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi)) families.add(literal.toLowerCase());
  for (const word of ["transparent"]) families.delete(word);
  return families;
}

const weakInk =
  /var\(--(?:(?:primary|secondary|danger|reward|neutral)-(?:hi|base)|toy-(?:green|red|orange|blue|gold|lime|pink|sand)(?:-hi)?|toy-orange-ink|reward-lip|good|bad|tx3)\)/;

function weakTextColors(text) {
  const found = [];
  for (const [, selector, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (/svg\s*$|::?(before|after)\s*$/.test(selector.trim().split(",").pop())) continue;
    for (const [, value] of body.matchAll(/(?<![\w-])color\s*:\s*([^;}]+)/g))
      if (weakInk.test(value)) found.push(selector.trim().replace(/\s+/g, " ") + " → " + value.trim());
  }
  return found;
}

function strictProblems(name, source) {
  const text = stripCssComments(source);
  const problems = [];
  for (const [query] of text.matchAll(/@media[^{]*/g))
    for (const [px] of query.matchAll(/\b\d+(\.\d+)?px\b/g)) if (!breakpoints.includes(px)) problems.push("breakpoint fuera del sistema: " + px);
  const outsideProps = text.replace(/@media[^{]*/g, "").replace(/--[\w-]+\s*:[^;}]*/g, "");
  if (/!important/.test(text)) problems.push("usa !important");
  if (/#[0-9a-f]{3,8}(?![\w-])|rgba?\(|hsla?\(/i.test(text)) problems.push("usa un color suelto");
  for (const [px] of outsideProps.matchAll(/\b\d+(\.\d+)?px\b/g)) problems.push("usa " + px + " sin token");
  for (const [, value] of text.matchAll(/font-size\s*:\s*([^;}]+)/g))
    if (!/^var\(--(title|body)-(xl|l|m|s)\)$/.test(value.trim())) problems.push("font-size fuera de escala: " + value.trim());
  for (const [, value] of text.matchAll(/(?<![\w-])font\s*:\s*([^;}]+)/g))
    if (!/^var\(--font-(title|body|num)-(xl|l|m|s)\)$/.test(value.trim()) && !/var\(--(title|body)-(xl|l|m|s)\)/.test(value))
      problems.push("font fuera de escala: " + value.trim());
  for (const [, value] of text.matchAll(/border-radius\s*:\s*([^;}]+)/g))
    if (!/^var\(--r-(chip|button|card|window|pill)\)$/.test(value.trim())) problems.push("radio fuera de los cuatro: " + value.trim());
  for (const args of gradients(text)) if (colorFamilies(args).size > 1) problems.push("degradé de dos colores: " + args.trim());
  for (const rule of weakTextColors(text)) problems.push("texto con un color de relleno, que no llega a 4,5:1 (usá --text-good, --text-warn, --text-bad, --text-reward o una tinta): " + rule);
  return problems.map((problem) => name + " " + problem);
}

function kitScriptProblems(name, source) {
  const problems = [];
  if (/\btitle\s*[:=]\s*["'`]|["']title["']\s*:/.test(source)) problems.push("usa un cartel nativo (title)");
  if (/\bstyle\s*=\s*["'`]|\bstyle\s*:\s*["'`]/.test(source)) problems.push("usa style en línea");
  if (/\.onclick\s*=/.test(source)) problems.push("usa onclick");
  if (/#[0-9a-f]{3,8}(?![\w-])|rgba?\(/i.test(source)) problems.push("usa un color suelto");
  return problems.map((problem) => name + " " + problem);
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
  let nativeTitles = 0;
  let importants = 0;
  let mixedGradients = 0;
  let weakTextColorCount = 0;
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
    if (!isCss) nativeTitles += (text.match(/\btitle\s*=\s*["'`]|\.title\s*=[^=]/g) || []).length;
    if (isCss) importants += (text.match(/!important/g) || []).length;
    mixedGradients += gradients(text).filter((args) => colorFamilies(args).size > 1).length;
    if (isCss) weakTextColorCount += weakTextColors(text).length;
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
    nativeTitles,
    importants,
    mixedGradients,
    weakTextColors: weakTextColorCount,
    detail: { rawButtons: rawButtons.byFile, colorLiterals: colorLiterals.byFile },
  };
}

const names = await gameFiles();
const files = await Promise.all(
  names.map(async (name) => ({ name, source: await readFile(new URL(name, root), "utf8") })),
);
const current = collect(files);
const metricKeys = [
  "rawButtons", "fontSizes", "radii", "colorLiterals", "pxLiterals", "inlineStyles", "inlineSvgs", "inlineHandlers",
  "nativeTitles", "importants", "mixedGradients", "weakTextColors",
];
const kitFiles = await Promise.all(
  kitNames.map(async (name) => ({ name, source: await readFile(new URL(name, root), "utf8") })),
);
const strict = [
  ...[...files, ...kitFiles].filter(({ name }) => strictFiles.includes(name)).flatMap(({ name, source }) => strictProblems(name, source)),
  ...kitFiles.filter(({ name }) => kitScripts.includes(name)).flatMap(({ name, source }) => kitScriptProblems(name, source)),
];
for (const problem of strict) console.error("estricto · " + problem);
const existing = await readFile(baselinePath, "utf8").then(JSON.parse, () => null);

if (process.argv.includes("--init") || !existing) {
  const baseline = Object.fromEntries(metricKeys.map((key) => [key, current[key]]));
  await writeFile(baselinePath, JSON.stringify(baseline, null, 2) + "\n");
  console.log("Baseline escrita", baseline);
  process.exit(0);
}

for (const key of metricKeys) existing[key] ??= current[key];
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

if (strict.length) {
  console.error("\nds-check falla: la base, el kit y las pantallas (ui/foundation.css, ui/kit/, ui/screen/) sólo usan tokens de la escala y no llevan carteles nativos ni estilos en línea.");
  process.exit(1);
}

if (regressions.length) {
  console.error("\nds-check falla: subió " + regressions.join(", ") + ". Usá el sistema de diseño (docs/system/playbooks.md) en vez de sumar valores sueltos.");
  process.exit(1);
}
console.log("OK · ds-check");
