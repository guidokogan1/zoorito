// Los comandos llaman a esta función dentro de la transacción de deshacer del juego.
export function charge(state, price) {
  if (!Number.isFinite(price) || price < 0) throw new RangeError("Precio inválido");
  if (state.money < price) return "No alcanza la plata. Esperá a juntar más o deshacé algo.";
  state.money -= price;
  state.spent += price;
  return "";
}

export const PEN_BASE_COST = 100;
export const PEN_TILE_PRICE = 15 / 9;
export const PEN_TILE_REFUND = 7 / 9;
export const FLOOR_TILE_PRICE = 10 / 9;
export const FLOOR_PRICE_M2 = 100;
export const floorPrice = (tiles) => Math.round(tiles * FLOOR_TILE_PRICE);
export const penCost = (tiles) => Math.round(PEN_BASE_COST + tiles * PEN_TILE_PRICE);
export const growCost = (fromTiles, toTiles) => Math.round(Math.max(0, toTiles - fromTiles) * PEN_TILE_PRICE);
export const fixMarkup = (lv) => (lv === "free" ? 2 : lv >= 10 ? 1.75 : 1.5);
export const fixPrice = (hand, lv) => Math.max(Math.ceil((hand * fixMarkup(lv)) / 10) * 10, hand + 60);
export const SECOND_GATE_PRICE = 50;
