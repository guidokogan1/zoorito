import { createLevels } from "../content/levels.js";

const names = createLevels([], {}).map(({ name }) => name);

export const nameOfLevel = (level) => names[Number(level) - 1] || "";
