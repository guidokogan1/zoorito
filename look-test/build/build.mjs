import { build } from "esbuild";
import { createHash } from "node:crypto";
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundledPage, pageParts } from "./page.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.resolve(process.argv[2] || path.join(root, "dist"));
const OWN = ["build", "dist", "node_modules", "package.json", "package-lock.json", "vercel.json"];
const WORKER = "map-paint-worker.js";
const TARGET = ["es2022", "safari16.4", "chrome110", "firefox110"];

const ignored = (await readFile(path.join(root, ".vercelignore"), "utf8")).split("\n").filter(Boolean);
const skipped = new Set([...OWN, ...ignored]);

const common = {
  absWorkingDir: root,
  bundle: true,
  format: "esm",
  minify: true,
  legalComments: "inline",
  target: TARGET,
  outdir: path.join(out, "b"),
  entryNames: "[name]-[hash]",
  chunkNames: "[name]-[hash]",
  metafile: true,
  logLevel: "warning",
};

const nameOf = ({ metafile }, entry) => {
  const found = Object.entries(metafile.outputs).find(([, output]) => output.entryPoint === entry);
  if (!found) throw new Error(`no output for ${entry}`);
  return path.basename(found[0]);
};

const assetPaths = {
  name: "asset-paths",
  setup({ onResolve }) {
    onResolve({ filter: /./ }, ({ kind, path: asked, resolveDir }) => {
      if (kind !== "url-token" || /^(data:|https?:|#)/.test(asked)) return null;
      return { path: "../" + path.relative(root, path.join(resolveDir, asked)).split(path.sep).join("/"), external: true };
    });
  },
};

const workerName = (name) => ({
  name: "worker-name",
  setup({ onLoad }) {
    onLoad({ filter: /map-paint-queue\.js$/ }, async ({ path: file }) => {
      const source = await readFile(file, "utf8");
      if (!source.includes(`"./${WORKER}"`)) throw new Error(`${file} no longer opens ${WORKER}`);
      return { contents: source.replace(`"./${WORKER}"`, `"./${name}"`), loader: "js" };
    });
  },
});

await rm(out, { recursive: true, force: true });
await mkdir(path.join(out, "b"), { recursive: true });
for (const name of await readdir(root)) {
  if (!skipped.has(name) && !name.startsWith(".")) await cp(path.join(root, name), path.join(out, name), { recursive: true });
}

const html = await readFile(path.join(root, "index.html"), "utf8");
const parts = pageParts(html);

const three = await readFile(path.join(root, parts.three));
const threeName = `three-${createHash("sha256").update(three).digest("hex").slice(0, 8)}.js`;
await writeFile(path.join(out, "b", threeName), three);

const worker = nameOf(await build({ ...common, entryPoints: [WORKER] }), WORKER);
const [app, styles] = await Promise.all([
  build({
    ...common,
    stdin: { contents: parts.script, resolveDir: root, sourcefile: "zoorito.js", loader: "js" },
    entryNames: "zoorito-[hash]",
    splitting: true,
    external: ["three"],
    plugins: [workerName(worker)],
  }),
  build({
    ...common,
    stdin: { contents: parts.styles.map((href) => `@import url("./${href}");`).join("\n"), resolveDir: root, sourcefile: "zoorito.css", loader: "css" },
    entryNames: "zoorito-[hash]",
    plugins: [assetPaths],
  }),
]);

const built = { script: nameOf(app, "zoorito.js"), style: nameOf(styles, "zoorito.css"), three: threeName };
await writeFile(path.join(out, "index.html"), bundledPage(html, built));
console.log(built);
