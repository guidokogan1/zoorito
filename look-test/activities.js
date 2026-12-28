import { isTree } from "./content/greens.js";
// A 10/10 each species uses a feature the player has built in its enclosure.
export const activities = {
  caballo: ['pista', 'Gallop', 'Galopa por la pista despejada.'],
  cebra: ['pista', 'Gallop', 'Cruza la pradera al galope.'],
  lobo: ['pista', 'Gallop', 'Patrulla el recorrido de la manada a la carrera.'],
  burro: ['pasto', 'Eating', 'Recorre la pradera y se detiene a pastar.'],
  vaca: ['pasto', 'Eating', 'Busca un sitio en el pastizal para pastar.'],
  oveja: ['pasto', 'Eating', 'Camina por el pastizal y mordisquea el pasto.'],
  ciervo: ['claro', 'Eating', 'Come en el claro, junto a la cobertura de árboles.'],
  real: ['claro', 'Idle', 'Se detiene a observar desde el claro junto al bosque.'],
  alpaca: ['roca', 'Idle', 'Recorre la zona rocosa y se detiene a descansar.'],
  cabra: ['roca', 'Idle_2', 'Explora las rocas de su corral.'],
  leon: ['roca', 'Idle', 'Se instala en la zona rocosa para observar.'],
  mono: ['juguete', 'Attack_Headbutt', 'Se acerca a un juguete y lo empuja.'],
  zorro: ['árbol', 'Low', 'Olfatea el suelo bajo los árboles.'],
  jirafa: ['árbol', 'Idle', 'Se acerca al follaje y estira el cuello hacia las hojas.'],
  panda: ['árbol', 'Low', 'Busca un lugar para descansar entre los árboles.'],
  camello: ['arena', 'Idle_2', 'Atraviesa el arenal y hace una pausa.'],
  cerdo: ['barro', 'Eating', 'Hoza en la tierra húmeda de la orilla.'],
  rinoceronte: ['barro', 'Low', 'Recorre el borde de barro y baja la cabeza.'],
  elefante: ['barro', 'Eating', 'Se acerca al agua desde el barro y baja la trompa.'],
  oso: ['agua', 'Walk', 'Nada por la laguna del corral.'],
  tigre: ['agua', 'Walk', 'Se mete en la laguna y la recorre a nado.'],
  hipopotamo: ['agua', 'Walk', 'Busca una zona de la laguna donde sumergirse.'],
  guepardo: ['pista', 'Gallop', 'Sale disparado por la pista y frena de golpe.'],
  gacela: ['pista', 'Gallop', 'Salta y corre por la pradera.'],
  nu: ['pista', 'Gallop', 'Cruza la pradera con la manada.'],
  bisonte: ['pasto', 'Eating', 'Baja la cabeza y pasta en el pastizal.'],
  osopolar: ['agua', 'Walk', 'Se tira a la laguna y nada.'],
  carpincho: ['agua', 'Walk', 'Se mete en la laguna y se queda flotando.'],
  tapir: ['agua', 'Walk', 'Cruza la laguna nadando despacio.'],
  ciervopantano: ['agua', 'Eating', 'Come plantas con las patas en el agua.'],
  reno: ['pasto', 'Eating', 'Pasta con la manada.'],
  jaguar: ['agua', 'Walk', 'Se tira al agua y nada hasta la otra orilla.'],
  cocodrilo: ['agua', 'Walk', 'Se desliza al agua y deja solo los ojos afuera.'],
  tortuga: ['pasto', 'Eating', 'Avanza despacio por el pasto y come.'],
  komodo: ['tierra', 'Walk', 'Recorre su corral sacando la lengua.'],
  avestruz: ['pista', 'Gallop', 'Corre a toda velocidad por la arena.'],
  flamenco: ['agua', 'Eating', 'Filtra comida en la laguna con la cabeza abajo.'],
  pinguino: ['agua', 'Walk', 'Se zambulle en la pileta y nada.'],
  pony: ['pasto', 'Eating', 'Busca el mejor pasto y se queda a pastar.'],
  llama: ['roca', 'Idle', 'Sube a la loma y mira todo desde arriba.'],
  canguro: ['pista', 'Gallop', 'Cruza la pista a los saltos.'],
  lemur: ['árbol', 'Low', 'Se sienta al sol con los brazos abiertos.'],
  mapache: ['árbol', 'Eating', 'Revisa el suelo bajo los árboles con las manos.'],
  pandarojo: ['árbol', 'Low', 'Descansa al pie del árbol, enroscado en su cola.'],
  koala: ['árbol', 'Eating', 'Come hojas despacio, abrazado al árbol.'],
  nessie: ['agua', 'Walk', 'Se hunde, desaparece y vuelve a asomar en otro lado.'],
  gallina: ['tierra', 'Eating', 'Rasca la tierra y picotea lo que encuentra.'],
  conejo: ['pasto', 'Eating', 'Come pasto y mueve la nariz sin parar.'],
  puma: ['roca', 'Low', 'Se echa arriba de las rocas a mirar todo.'],
  ibice: ['cima', 'Low', 'Sube a lo más alto y se queda mirando el valle.'],
  okapi: ['árbol', 'Eating', 'Estira la lengua azul y arranca hojas de a una.'],
  pangolin: ['tierra', 'Eating', 'Camina en dos patas y escarba en busca de hormigas.'],
  lince: ['árbol', 'Low', 'Se echa a la sombra y mueve sólo las orejas.'],
  irbis: ['cima', 'Low', 'Se enrosca en su cola en la cima, como una bufanda.'],
  suricata: ['arena', 'Low', 'Se para en dos patas y hace guardia.'],
  hormiguero: ['tierra', 'Eating', 'Mete el hocico en la tierra a buscar hormigas.'],
  puercoespin: ['tierra', 'Eating', 'Escarba y roe raíces.'],
  pavoreal: ['pasto', 'Idle', 'Elige un claro y abre la cola en abanico.'],
  lobomarino: ['agua', 'Walk', 'Se tira a la pileta y da vueltas a toda velocidad.'],
  gorila: ['árbol', 'Low', 'Se sienta entre los árboles a mirar a la gente.'],
};

const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const neighbors = ([c, r]) => directions.map(([dc, dr]) => [c + dc, r + dr]);

// Search from the animal, so it can get around trees and feeders to reach its destination.
export function activityRoute({species, start, inside, ground, item, passable, runway, patch, random = Math.random}) {
  const [feature, act] = activities[species];
  const queue = [start];
  const parent = new Map([[String(start), null]]);
  for (let i = 0; i < queue.length; i++) {
    for (const cell of neighbors(queue[i])) {
      if (!inside(...cell) || parent.has(String(cell)) || !passable(...cell)) continue;
      parent.set(String(cell), queue[i]);
      queue.push(cell);
    }
  }
  function pathTo(cell) {
    const path = [];
    while (parent.get(String(cell))) {
      path.push(cell);
      cell = parent.get(String(cell));
    }
    return path.reverse();
  }
  if (feature === 'pista') {
    if (!runway?.ends) return null;
    const gates = runway.ends.map(point => ({point, tile: point.map(Math.floor)}))
      .filter(gate => parent.has(String(gate.tile)));
    if (!gates.length) return null;
    const distance = cell => Math.abs(cell[0] - start[0]) + Math.abs(cell[1] - start[1]);
    gates.sort((a,b) => distance(a.tile) - distance(b.tile));
    const entry = gates[0];
    return {path: [...pathTo(entry.tile), entry.point], sprint: runway.ends.find(p => p !== entry.point), act: 'Idle'};
  }
  const candidates = [];
  const fallback = [];
  for (const cell of queue) {
    if (!passable(...cell)) continue;
    const terrain = ground(...cell);
    const adjacent = neighbors(cell).filter(p => inside(...p));
    const tree = adjacent.find(p => isTree(item(...p)));
    let face;
    if (feature === 'árbol' || feature === 'claro') {
      if (terrain === 'agua' || (feature === 'claro' && !patch.has(String(cell)))) continue;
      if (!tree && feature === 'claro') fallback.push({cell});
      if (!tree) continue;
      face = tree;
    } else if (feature === 'barro' || feature === 'juguete') {
      if (terrain === 'agua') continue;
      if (feature === 'barro' && terrain !== 'tierra') continue;
      face = adjacent.find(p => feature === 'barro' ? ground(...p) === 'agua' : item(...p) === 'juguete');
      if (!face) continue;
    } else if (!patch.has(String(cell))) continue;
    candidates.push({cell, face});
  }
  const options = candidates.length ? candidates : fallback;
  if (!options.length) return null;
  const {cell, face} = options[Math.floor(random() * options.length)];
  return {path: pathTo(cell), face, act};
}
