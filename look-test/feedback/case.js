import { words as all } from "./words.js";

const words = all.mailbox;
const SHELF = "zoorito-caso";

export const packCase = (zoo, storage = sessionStorage) => storage.setItem(SHELF, JSON.stringify(zoo));

export function openCase(storage = sessionStorage) {
  try {
    return JSON.parse(storage.getItem(SHELF));
  } catch {
    return null;
  }
}

export function caseStore(zoo, levels) {
  const everyLevel = (value) => Object.fromEntries(Array.from({ length: levels }, (_, i) => [i, value]));
  const last = zoo?.lv === "free" || (Number.isInteger(zoo?.lv) && zoo.lv >= 0 && zoo.lv < levels) ? zoo.lv : 0;
  const shelf = new Map([
    ["prog", { seen: true, stars: everyLevel(3), pass: everyLevel(1) }],
    ["tix0", true],
    ["last", last],
    ["free-slots", [{ id: "zoo-1", name: "Zoo del mensaje" }]],
    ["free-active", "zoo-1"],
  ]);
  if (zoo) shelf.set(last === "free" ? "s-free-zoo-1" : "s-" + last, zoo);
  return {
    get: (key, fallback) => (shelf.has(key) ? (structuredClone(shelf.get(key)) ?? fallback) : fallback),
    set: (key, value) => void shelf.set(key, structuredClone(value)),
  };
}

const backTo = ({ search, hash }) => {
  const query = new URLSearchParams(search);
  query.delete("informe");
  return (query.size ? "?" + query : "") + hash;
};

export function caseSign({ zoo, page = document }) {
  const sign = page.createElement("div");
  sign.className = "zk-case";
  sign.setAttribute("role", "status");
  const text = page.createElement("span");
  text.textContent = zoo ? words.case : words.caseEmpty;
  const back = page.createElement("a");
  back.className = "zu-mat zk-btn";
  back.dataset.role = "surface";
  back.dataset.size = "s";
  back.href = "buzon.html" + backTo(page.defaultView.location);
  back.textContent = words.back;
  sign.append(text, back);
  page.body.append(sign);
  return {
    opened(state) {
      if (zoo && (state.lv !== zoo.lv || state.spent !== zoo.spent)) text.textContent = words.caseChanged;
    },
    failed: () => (text.textContent = words.caseBroken),
  };
}
