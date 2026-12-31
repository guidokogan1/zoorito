// La previsualización y el objeto definitivo comparten fábrica y transformación.
export const careAngle = ({ c, r, rot }) => (Number.isFinite(rot) ? rot : ((c * 3 + r * 5) % 8) * 0.7);

export function createCareView({ factories, at, height, diet = () => undefined, empty = () => false }) {
  return (item) => {
    const { t, c, r, rot } = item;
    const model = factories[t](t === "comida" ? diet(c, r) : undefined, empty(item));
    const [x, z] = at(c, r);
    model.position.set(x, height(c, r), z);
    model.rotation.y = careAngle({ c, r, rot });
    return model;
  };
}

const FISHERS = new Set(["osopolar", "pinguino", "lobomarino", "nessie", "oso"]);
const HUNTERS = new Set(["zorro"]);
const HAY_EATERS = new Set(["rinoceronte", "hipopotamo", "elefante", "ibice"]);
const MEALS = {
  leaves: new Set(["jirafa", "okapi", "koala", "panda", "pandarojo"]),
  insects: new Set(["pangolin", "hormiguero", "suricata"]),
  shrimp: new Set(["flamenco"]),
  grain: new Set(["gallina", "pavoreal"]),
};

export function dietOf(species, traits = {}) {
  const meal = Object.keys(MEALS).find((name) => MEALS[name].has(species));
  if (meal) return meal;
  if (FISHERS.has(species)) return "fish";
  if (traits.predator || HUNTERS.has(species)) return "meat";
  if (traits.graze || HAY_EATERS.has(species)) return "hay";
  return "fruit";
}
