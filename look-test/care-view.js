// La previsualización y el objeto definitivo comparten fábrica y transformación.
export const careAngle = ({ c, r, rot }) => (Number.isFinite(rot) ? rot : ((c * 3 + r * 5) % 8) * 0.7);

export function createCareView({ factories, at, height }) {
  return ({ t, c, r, rot }) => {
    const model = factories[t]();
    const [x, z] = at(c, r);
    model.position.set(x, height(c, r), z);
    model.rotation.y = careAngle({ c, r, rot });
    return model;
  };
}
