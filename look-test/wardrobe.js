import { FREE_SKINS, SKIN } from "./content/skins.js";
import { PACKS } from "./content/packs.js";
import { designFor, fenceLook } from "./fences.js";

export const STALLS = ["puesto", "bebidas"];
export const PACK_FLOOR = 20;

const pieceOf = (id) => {
  const [kind, skin] = id.split(":");
  return SKIN[kind]?.[skin];
};

const piecesOf = (pack) => Object.entries(PACKS[pack].wears).map(([kind, skin]) => kind + ":" + skin);

export const ownsSkin = (id, own) => FREE_SKINS.has(id) || own.includes(id) || own.includes(pieceOf(id)?.pack);

export function packPrice(pack, own) {
  const paid = piecesOf(pack).filter((id) => own.includes(id)).reduce((sum, id) => sum + pieceOf(id).p, 0);
  return Math.max(PACK_FLOOR, PACKS[pack].p - paid);
}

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
