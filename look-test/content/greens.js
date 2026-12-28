export const TREES = new Set(["arbol", "pino", "palmera", "jacaranda", "cerezo", "sauce", "abedul", "palo", "otonal", "bambu"]);
export const COVER = new Set([...TREES, "arbusto", "xmas", "hortensias", "helecho", "pastizal"]);
export const isTree = (id) => TREES.has(id);
export const isCover = (id) => COVER.has(id);
