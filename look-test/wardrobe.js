import { FREE_SKINS, SKIN } from "./content/skins.js";
import { FLYERS } from "./content/flyers.js";
import { HAT_SHOP } from "./content/hats.js";
import { PACKS } from "./content/packs.js";
import { STATUES } from "./content/statues.js";
import { designFor, fenceLook } from "./fences.js";

export const STALLS = ["puesto", "bebidas"];
export const PACK_FLOOR = 20;

export const HAT_PRICE = 20;
const DEAL = 0.7;

const packHats = Object.fromEntries(Object.entries(PACKS).map(([id, { hats }]) => [id, { n: hats.replace(/ para la gente$/, ""), p: HAT_PRICE, pack: id }]));
const LISTS = { ...SKIN, gorro: { ...HAT_SHOP, ...packHats }, estatua: STATUES, vuela: FLYERS };
export const KINDS = ["paq", "cerco", "toldo", "entrada", "gorro", "estatua", "vuela"];
export const SLOT = { entrada: "entrada", gorro: "gorros", vuela: "vuela" };

const pieceOf = (id) => {
  const [kind, name] = id.split(":");
  return Object.hasOwn(LISTS, kind) && Object.hasOwn(LISTS[kind], name) ? LISTS[kind][name] : undefined;
};

export const piecesOf = (pack) => [...Object.entries(PACKS[pack].wears).map(([kind, skin]) => kind + ":" + skin), "gorro:" + pack];

export const ownsSkin = (id, own) => FREE_SKINS.has(id) || own.includes(id) || own.includes(pieceOf(id)?.pack);

export function packPrice(pack, own) {
  const paid = piecesOf(pack).filter((id) => own.includes(id)).reduce((sum, id) => sum + pieceOf(id).p, 0);
  return Math.max(PACK_FLOOR, PACKS[pack].p - paid);
}

export const wornHat = ({ gorros }) => (gorros === true ? "navidad" : pieceOf("gorro:" + gorros) ? gorros : "");
export const flyerOf = ({ vuela }) => (pieceOf("vuela:" + vuela) ? vuela : "");

const hash = (text) => {
  let h = 2166136261;
  for (const letter of text) h = Math.imul(h ^ letter.charCodeAt(0), 16777619);
  return h >>> 0;
};
const idsOf = (kind) => (kind === "paq" ? Object.keys(PACKS) : Object.keys(LISTS[kind]).map((id) => kind + ":" + id));
const forSale = KINDS.flatMap(idsOf).filter((id) => !FREE_SKINS.has(id));
export function dealOf(day, own) {
  const pick = forSale.reduce((best, id) => (hash(day + id) < hash(day + best) ? id : best));
  return own.includes(pick) || ownsSkin(pick, own) ? "" : pick;
}
const lowered = (price) => Math.max(5, Math.round((price * DEAL) / 5) * 5);

export const stallsOf = (zoo) => (zoo?.deco || []).filter(({ t }) => STALLS.includes(t));

export const stallSkin = (stall, inUse) => (SKIN.toldo[stall.skin] ? stall.skin : SKIN.toldo[inUse] ? inUse : "clasico");

const paintedPens = (zoo) => (zoo?.encs || []).filter((pen) => !designFor(pen).natural);

function wornBy(kind, use, zoo) {
  if (kind === "cerco") return paintedPens(zoo).map((pen) => fenceLook(pen, use.cerco, SKIN.cerco).skin);
  if (kind === "toldo") return stallsOf(zoo).map((stall) => stallSkin(stall, use.toldo));
  return [];
}

export const isWorn = (kind, skin, use, zoo) => use[kind] === skin || wornBy(kind, use, zoo).includes(skin);
export const isEverywhere = (kind, skin, use, zoo) => use[kind] === skin && wornBy(kind, use, zoo).every((worn) => worn === skin);

export function dressAll(kind, skin, zoo) {
  if (kind === "cerco")
    for (const pen of paintedPens(zoo)) {
      if (designFor(pen).tint) pen.skin = skin;
      else delete pen.skin;
    }
  if (kind === "toldo") for (const stall of stallsOf(zoo)) delete stall.skin;
}

function wornState(kind, name, use) {
  if (kind === "entrada") return use.entrada === name;
  if (kind === "gorro") return wornHat(use) === name;
  if (kind === "vuela") return flyerOf(use) === name;
  return null;
}

const packOn = (pack, use, zoo) => wornHat(use) === pack && Object.entries(PACKS[pack].wears).every(([kind, skin]) => (kind === "entrada" ? use.entrada === skin : isEverywhere(kind, skin, use, zoo)));

export function shelf(kind, { own, use, zoo, day, here = null }) {
  const deal = here === null && dealOf(day, own);
  return idsOf(kind).map((id) => {
    const isPack = kind === "paq";
    const name = isPack ? id : id.split(":")[1];
    const full = isPack ? packPrice(id, own) : pieceOf(id).p || 0;
    const one = { id, kind, piece: name, name: isPack ? PACKS[id].n : pieceOf(id).n, full, price: id === deal ? lowered(full) : full, deal: id === deal, own: isPack ? own.includes(id) : ownsSkin(id, own) };
    const slot = wornState(kind, name, use);
    if (isPack) one.done = one.inUse = one.own && packOn(id, use, zoo);
    else if (here !== null) one.done = one.inUse = here === name;
    else if (slot !== null) one.done = one.inUse = slot;
    else if (kind === "estatua") one.done = one.inUse = false;
    else {
      one.inUse = one.own && isWorn(kind, name, use, zoo);
      one.done = one.own && isEverywhere(kind, name, use, zoo);
    }
    return one;
  });
}
