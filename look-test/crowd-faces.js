const ROOM_PER_FACE = 20000;
const FEWEST = 6;
const WEIGHT = { enojado: 0, regular: 1, feliz: 2 };

export const facesThatFit = (width, height) => Math.max(FEWEST, Math.floor((width * height) / ROOM_PER_FACE));

export function neediest(faces, room) {
  if (faces.length <= room) return new Set(faces);
  const order = faces.map((face, at) => ({ face, at, weight: WEIGHT[face.mood] ?? 1 }));
  return new Set(order.sort((a, b) => a.weight - b.weight || a.at - b.at).slice(0, room).map(({ face }) => face));
}
