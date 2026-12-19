// Los comandos llaman a esta función dentro de la transacción de deshacer del juego.
export function charge(state, price) {
  if (!Number.isFinite(price) || price < 0) throw new RangeError("Precio inválido");
  if (state.money < price) return "No alcanza la plata. Esperá a juntar más o deshacé algo.";
  state.money -= price;
  state.spent += price;
  return "";
}

export const PEN_GROW_COST = 100;
