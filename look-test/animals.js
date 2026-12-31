import { SP } from "./animal-catalog.js";
import { ORDER } from "./menagerie.js";
export { animate, bowReach, mouthOf, buildAnimal, release, ORDER } from "./menagerie.js";
const PLACE = { zorro: "bosque", lobo: "bosque", mono: "sabana", gorila: "selva", lemur: "bosque", mapache: "bosque", pandarojo: "bosque", koala: "bosque" };
export const SPEC = Object.fromEntries(ORDER.map((id) => [id, { n: SP[id].name, hab: PLACE[SP[id].hab] || SP[id].hab }]));
