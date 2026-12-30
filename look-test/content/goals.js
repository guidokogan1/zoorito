import { SP, goodAreaM2 } from "../animal-catalog.js";
import { PEN_MIN_SIDE, tilesFor } from "../scale.js";

const listed = (words) => words.slice(0, -1).join(", ") + (words.length > 1 ? " y " : "") + words.at(-1);
const capital = (word) => word[0].toUpperCase() + word.slice(1);

export function photoGoal(sp) {
  const one = SP[sp].art + " " + SP[sp].name.toLowerCase();
  return {
    asks: "photo",
    snap: sp,
    t: "Foto de cerca de " + one + " feliz",
    ok: (S) => !!S.shots?.[sp],
  };
}

const comfyCount = (game, kinds, min) =>
  game.groupsCache
    .filter((g) => kinds.includes(g.k) && g.mood === "feliz" && g.score >= min)
    .reduce((t, g) => t + g.cnt, 0);

export function comfyGoal(t, kinds, n, game, min = 8) {
  return {
    asks: "well",
    n,
    min,
    kinds,
    t,
    ok: () => comfyCount(game, kinds, min) >= n,
    prog: () => Math.min(n, comfyCount(game, kinds, min)) + "/" + n,
  };
}

export function cozyGoal(sp, n, game) {
  const { pl, terr, shy, peak, calm } = SP[sp];
  const tiles = tilesFor(goodAreaM2(sp, n));
  const who = n > 1 ? capital(pl) + " cómod" + (SP[sp].art === "una" ? "as" : "os") : SP[sp].name + " cómod" + (SP[sp].art === "una" ? "a" : "o");
  const asks = [...Object.keys(terr), ...(shy ? ["un arbusto"] : []), ...(peak ? ["una loma de " + peak] : []), ...(calm ? ["silencio"] : []), ...(tiles > PEN_MIN_SIDE * PEN_MIN_SIDE ? [tiles + " casillas"] : [])];
  return { ...comfyGoal(who + ": " + listed(asks), [sp], n, game), cozy: sp };
}

export const nearlyPerfect = (sp, n) => (game) => comfyGoal(n + " " + SP[sp].pl.toLowerCase() + " con nota 9 o más", [sp], n, game, 9);

export const allCozy = (wants) => (game) => {
  const kinds = Object.keys(wants);
  const total = Object.values(wants).reduce((sum, n) => sum + n, 0);
  return comfyGoal(capital(listed(kinds.map((sp) => SP[sp].pl.toLowerCase()))) + " con nota 8 o más", kinds, total, game);
};

export const newPhoto = (sp) => () => ({
  ...photoGoal(sp),
  prog: (S) => (S.shots?.[sp] ? 1 : 0) + "/1",
  begin: (S) => {
    if (S.shots) delete S.shots[sp];
  },
});
