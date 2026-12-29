const asked = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
const root = globalThis.document?.documentElement;

export const stillness = {
  get asked() {
    return !!asked?.matches;
  },
  get chosen() {
    return !!root && "still" in root.dataset;
  },
  get matches() {
    return this.chosen || this.asked;
  },
  choose(on) {
    root.toggleAttribute("data-still", !!on);
  },
};
