import { packItems, PACKS } from "./content/packs.js";
import { strings as STR } from "./content/strings.js";
import { wireTabs } from "./ui/kit/tabs.js";
import { Good, Rail, Store, Till } from "./ui/store.js";
import { dealOf, KINDS, piecesOf, shelf, SLOT } from "./wardrobe.js";

const FACES = { paq: "circo", cerco: "cerco:blanco", toldo: "toldo:clasico", entrada: "entrada:florida", gorro: "gorro:corona", estatua: "estatua:estatuaLeon", vuela: "vuela:globo" };
const FACING = { paq: 0, cerco: -0.45, toldo: 0.1, entrada: 0.22, gorro: 0, estatua: -0.5, vuela: -0.4 };
const kindOf = (id) => (PACKS[id] ? "paq" : id.split(":")[0]);
const COUNT_MS = 620;

export function createStorefront({ box, stage, wallet, use, zoo, own, wear, wearHere, wornHere, place, canPlace, show, hide, onClose, sounds, still }) {
  const T = STR.store;
  let tab = "paq";
  let chosen = null;
  let peek = null;
  let here = null;
  let counting = 0;
  const $ = (id) => box.querySelector("#" + id);
  const today = () => new Date().toLocaleDateString("en-CA");
  const goods = () => shelf(tab, { own: own(), use: use(), zoo: zoo(), day: today(), here: here && wornHere(here) });
  const actionOf = (item) => {
    if (!item.own) return wallet.get() < item.price ? { id: "shopBuy", label: T.missing, price: item.price - wallet.get(), tone: "secondary", disabled: true } : { id: "shopBuy", label: T.buy, price: item.price, tone: "primary" };
    if (item.kind === "estatua") return canPlace(item.piece) ? { id: "shopUse", label: T.place, tone: "primary" } : null;
    if (item.inUse && (item.kind === "gorro" || item.kind === "vuela")) return { id: "shopUse", label: T.takeOff, tone: "secondary" };
    if (item.done) return null;
    return { id: "shopUse", label: here ? T.useHere : T.use[item.kind], tone: "primary" };
  };
  const piecesFor = (item) =>
    item.kind === "paq" ? [...Object.keys(PACKS[item.id].items).map((id) => ({ id: "cosa:" + id, name: packItems[id].name })), ...piecesOf(item.id).map((id) => ({ id, name: T.piece[id.split(":")[0]] }))] : [];
  const lineOf = (item) => (item.kind === "estatua" && item.own && !canPlace(item.piece) ? T.inDecor : !item.own && wallet.get() < item.price ? T.earn : "");

  const paintTill = (item) => {
    const till = $("storeTill");
    till.innerHTML = Till({ item: { ...item, line: lineOf(item) }, pieces: piecesFor(item), shown: peek, action: actionOf(item), words: T });
    $("shopBuy")?.addEventListener("click", () => buy(item));
    $("shopUse")?.addEventListener("click", () => useIt(item));
    till.querySelectorAll("[data-peek]").forEach((b) =>
      b.addEventListener("click", () => {
        sounds.click();
        peek = peek === b.dataset.peek ? null : b.dataset.peek;
        till.querySelectorAll("[data-peek]").forEach((other) => other.setAttribute("aria-pressed", String(other.dataset.peek === peek)));
        present(item);
      }),
    );
  };
  const present = (item) => {
    const id = peek || item.id;
    stage.show(id, FACING[kindOf(id)] ?? -0.5);
  };
  const paint = (keep) => {
    const list = goods();
    if (!list.some((item) => item.id === chosen)) chosen = (list.find((item) => item.deal) || list.find((item) => item.inUse) || list[0]).id;
    const item = list.find(({ id }) => id === chosen);
    const shelves = $("storeShelves");
    const top = keep ? shelves.scrollTop : 0;
    const focused = keep && shelves.contains(document.activeElement);
    shelves.innerHTML = list.map((one) => Good(one, { selected: one.id === chosen, short: !one.own && wallet.get() < one.price, words: T })).join("");
    shelves.scrollTop = top;
    shelves.querySelectorAll("[data-shop]").forEach((b) => b.addEventListener("click", () => pick(b.dataset.shop)));
    if (focused) shelves.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
    if (!keep) shelves.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest" });
    paintTill(item);
    present(item);
    return item;
  };
  const pick = (id) => {
    sounds.click();
    chosen = id;
    peek = null;
    const item = goods().find((one) => one.id === id);
    box.querySelectorAll("[data-shop]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.shop === id)));
    paintTill(item);
    present(item);
  };
  const count = (from, to) => {
    const at = $("storeTix");
    cancelAnimationFrame(counting);
    if (still()) {
      at.textContent = to;
      return;
    }
    const since = performance.now();
    const step = () => {
      if (!at.isConnected) return;
      const k = Math.min(1, (performance.now() - since) / COUNT_MS);
      at.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3));
      if (k < 1) counting = requestAnimationFrame(step);
    };
    step();
  };
  const refocus = () => ($("shopUse") || box.querySelector('[data-shop][aria-pressed="true"]'))?.focus({ preventScroll: true });
  const buy = (item) => {
    const had = wallet.get();
    if (had < item.price) return sounds.miss();
    wallet.pay(item.price, item.id);
    if (here) wearHere(here, item.piece);
    else if (SLOT[item.kind]) wear({ [SLOT[item.kind]]: item.piece });
    sounds.win();
    stage.cheer();
    count(had, wallet.get());
    paint(true);
    refocus();
    markDeal();
  };
  const useIt = (item) => {
    sounds.click();
    if (here) {
      const spot = here;
      hide();
      wearHere(spot, item.piece);
      return;
    }
    if (item.kind === "estatua") {
      hide();
      place(item.piece);
      return;
    }
    if (item.kind === "paq") wear({ ...PACKS[item.id].wears, gorros: item.id });
    else if (item.inUse && SLOT[item.kind]) wear({ [SLOT[item.kind]]: false });
    else wear({ [SLOT[item.kind] || item.kind]: item.piece });
    paint(true);
    refocus();
  };
  const markDeal = () => {
    const deal = dealOf(today(), own());
    box.querySelectorAll(".zu-store-tab").forEach((b) => b.toggleAttribute("data-deal", !!deal && kindOf(deal) === b.dataset.tab));
  };
  const wireView = () => {
    const view = $("storeView");
    let last = null;
    view.addEventListener("pointerdown", (event) => {
      last = event.clientX;
      view.setPointerCapture(event.pointerId);
      stage.hold(true);
    });
    view.addEventListener("pointermove", (event) => {
      if (last === null) return;
      stage.drag(event.clientX - last);
      last = event.clientX;
    });
    for (const end of ["pointerup", "pointercancel"])
      view.addEventListener(end, () => {
        last = null;
        stage.hold(false);
      });
  };
  const open = (kind, spot) => {
    if (stage.on) stage.close();
    here = spot;
    tab = kind || tab;
    if (kind) chosen = null;
    peek = null;
    const kinds = here ? [] : KINDS.map((id) => ({ id, label: T.tabs[id], face: FACES[id] }));
    show(Store({ title: here ? T.tabs[tab] : STR.dialogs.shop, tickets: wallet.get(), ticketsLabel: "tickets", rail: here ? "" : Rail({ label: STR.dialogs.shop, kinds, active: tab }) }));
    onClose(() => stage.close());
    stage.open($("storeView"));
    $("storeOut").classList.add("dx");
    $("storeOut").addEventListener("click", () => {
      sounds.click();
      hide();
    });
    wireView();
    if (!here)
      wireTabs(box.querySelector(".zu-store-rail"), (next) => {
        sounds.click();
        tab = next;
        chosen = peek = null;
        paint(false);
      });
    markDeal();
    paint(false);
  };
  return { open: () => open(null, null), openFor: (spot) => open(spot.stall ? "toldo" : "cerco", spot), openAt: (kind) => open(kind, null) };
}
