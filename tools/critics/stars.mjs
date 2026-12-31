import fs from "node:fs";
import { createLevels } from "../../look-test/content/levels.js";

const file = new URL("../../docs/levels.md", import.meta.url);
const zero = () => 0;
const game = new Proxy({ groupsCache: [], fmt: String, DECO: {} }, { get: (t, k) => (k in t ? t[k] : zero) });
const levels = createLevels(["a:panda"], game);
const lower = (text) => text.replace(/^[A-ZÁÉÍÓÚ]/, (c) => c.toLowerCase());
let changed = 0;
const text = fs.readFileSync(file, "utf8").split("\n").map((line) => {
  const n = +(line.match(/^\| (\d+) \|/)?.[1] || 0);
  const cells = line.split(" | ");
  if (!n || n > 10 || cells.length !== 5) return line;
  cells[4] = levels[n - 1].goals.map(({ t }) => lower(t)).join(" · ") + " |";
  const fresh = cells.join(" | ");
  if (fresh !== line) changed += 1;
  return fresh;
});
fs.writeFileSync(file, text.join("\n"));
console.log(changed + " filas al día");
