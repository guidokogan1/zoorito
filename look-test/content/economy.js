// Los comandos llaman a esta función dentro de la transacción de deshacer del juego.
export function charge(state, price) {
  if (!Number.isFinite(price) || price < 0) throw new RangeError("Precio inválido");
  if (state.money < price) return "No alcanza la plata. Esperá a juntar más o deshacé algo.";
  state.money -= price;
  state.spent += price;
  return "";
}

export const PEN_BASE_COST = 100;
export const PEN_TILE_PRICE = 15;
export const PEN_TILE_REFUND = 7;
export const FLOOR_PRICES = { tierra: 5, arena: 8, pasto: 10, roca: 12, agua: 14 };
export const floorPrice = (kind, tiles = 1) => Math.round(tiles * FLOOR_PRICES[kind]);
export const PATH_PRICES = { arena: 5, piedra: 8, madera: 9, ladrillo: 10, laja: 12, adoquin: 14, damero: 18 };
export const PATH_BEAUTY = { arena: 0, piedra: 0.4, madera: 0.45, ladrillo: 0.5, laja: 0.6, adoquin: 0.75, damero: 1 };
export const penCost = (tiles) => Math.round(PEN_BASE_COST + tiles * PEN_TILE_PRICE);
export const growCost = (fromTiles, toTiles) => Math.round(Math.max(0, toTiles - fromTiles) * PEN_TILE_PRICE);
export const SECOND_GATE_PRICE = 50;
