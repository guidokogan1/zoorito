import { strings } from "./content/strings.js";

const ROUTINE = new Set(["reponer", "reponerA", "sucio", "enfermo"]);

export function createJoy(species) {
  const needs = new Map();
  const names = (key, count) => ({ sp: species[key], count });
  return {
    reset: () => needs.clear(),
    note(groups) {
      const solved = [];
      const alive = new Set();
      for (const group of groups) {
        const id = group.e.id + "|" + group.k;
        alive.add(id);
        const missing = group.P.filter(({ k }) => !ROUTINE.has(k)).map(({ k, floor }) => strings.joy.need(k, floor)).filter(Boolean);
        if (group.P.length) {
          if (missing.length) needs.set(id, [...new Set([...(needs.get(id) || []), ...missing])]);
        } else if (needs.has(id)) {
          solved.push(strings.joy.now(names(group.k, group.cnt), needs.get(id)));
          needs.delete(id);
        }
      }
      for (const id of needs.keys()) if (!alive.has(id)) needs.delete(id);
      return solved;
    },
  };
}
