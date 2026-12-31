import { charge } from "./economy.js";
import { SP } from "../animal-catalog.js";
import { careExtras } from "./extras.js";
// Los IDs son parte de las partidas guardadas. Duraciones en segundos de simulación.
export const care = {
  agua: { name: "Bebedero", icon: "bebedero", price: 60, capacity: 3, life: 300 },
  comida: { name: "Comedero", icon: "comida", price: 60, life: 240, description: "Cuánta depende del animal." },
  sombra: { name: "Sombrilla", icon: "sombra", price: 60, description: "Con calor, la necesitan." },
  juguete: { name: "Juguete", icon: "juguete", price: 80, description: "Los animales felices ganan más." },
  ...Object.fromEntries(Object.entries(careExtras).map(([id, item]) => [id, { icon: id, ...item }])),
};
export const waterCount = (count) => Math.ceil(count / care.agua.capacity);
export const drinkOf = (sp) => SP[sp]?.drink ?? 1;
export const waterNeed = (counts) =>
  Math.ceil(Object.entries(counts).reduce((t, [sp, n]) => t + n * drinkOf(sp), 0) / care.agua.capacity - 1e-9);
export const careTools = Object.fromEntries(
  Object.entries(care).map(([id, item]) => [
    "o:" + id,
    {
      n: item.name,
      i: item.icon,
      cost: item.price,
      g: "cosas",
      d: item.description ?? "Uno cada " + item.capacity + " animales.",
    },
  ]),
);
export const careFixes = Object.fromEntries(Object.entries(care).map(([id, item]) => [item.icon, "o:" + id]));
export const inEnc = (e, c, r) => c >= e.c0 && c < e.c0 + e.w && r >= e.r0 && r < e.r0 + e.h;
const onEdge = (e, c, r) => c === e.c0 || r === e.r0 || c === e.c0 + e.w - 1 || r === e.r0 + e.h - 1;
export function careIssue(state, c, r, t) {
  if (!Number.isInteger(c) || !Number.isInteger(r) || !state.encs.some((e) => inEnc(e, c, r)))
    return "Elige un lugar dentro del corral.";
  if (state.terr[c + "," + r] === "agua") return "Elige tierra firme, fuera del agua.";
  const here = (o) => o.c === c && o.r === r;
  if (state.deco?.some(here) || state.objs.some(here)) return "Ese lugar ya está ocupado.";
  if (care[t]?.edge && !state.encs.some((e) => inEnc(e, c, r) && onEdge(e, c, r))) return "Va pegada a la valla del corral.";
  return "";
}
// El anfitrión se ocupa del historial, los efectos y el guardado.
export function placeCare(state, c, r, t) {
  if (!Object.hasOwn(care, t)) return "Objeto desconocido.";
  const issue = careIssue(state, c, r, t);
  if (issue) return issue;
  const { price } = care[t];
  const error = charge(state, price);
  if (error) return error;
  state.objs.push({ t, c, r });
  return "";
}
