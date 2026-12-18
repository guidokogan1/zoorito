export const COMPACT_MAX = 760;
export const COMPACT_TOUCH_MAX = 960;
export const MEDIUM_MAX = 1100;

export function deviceFor({ width, coarse }) {
  if (width <= COMPACT_MAX || (coarse && width <= COMPACT_TOUCH_MAX)) {
    return { device: "compact", input: coarse ? "touch" : "pointer" };
  }
  return { device: width <= MEDIUM_MAX ? "medium" : "expanded", input: coarse ? "touch" : "pointer" };
}

export function bindDevice(win = window) {
  const root = win.document.documentElement;
  const coarseQuery = win.matchMedia("(pointer: coarse)");
  const apply = () => {
    const next = deviceFor({ width: win.innerWidth, coarse: coarseQuery.matches });
    if (root.dataset.device === next.device && root.dataset.input === next.input) return;
    root.dataset.device = next.device;
    root.dataset.input = next.input;
    win.dispatchEvent(new CustomEvent("devicechange", { detail: next }));
  };
  win.addEventListener("resize", apply);
  coarseQuery.addEventListener("change", apply);
  apply();
  return () => {
    win.removeEventListener("resize", apply);
    coarseQuery.removeEventListener("change", apply);
  };
}
