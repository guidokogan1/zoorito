import { mkdirSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";

const three = new URL("../look-test/lib/three.module.min.js", import.meta.url).href;
registerHooks({ resolve: (name, context, next) => (name === "three" ? { url: three, shortCircuit: true } : next(name, context)) });
const { STATUES } = await import("../look-test/content/statues.js");
const { carve } = await import("../look-test/statues.js");
const { packStatue } = await import("../look-test/statue-file.js");
const out = new URL("../look-test/m/estatuas/", import.meta.url);

mkdirSync(out, { recursive: true });
for (const id of Object.keys(STATUES)) writeFileSync(new URL(id + ".bin", out), packStatue(carve(id)));
