import { BODY } from "./body-measures.js";
const SHOULDER = { caballo: 1.55, burro: 1.2, alpaca: 0.95, ciervo: 0.9, real: 1.2, zorro: 0.43, lobo: 0.83, vaca: 1.45, oveja: 0.75, cerdo: 0.85, cabra: 0.8, camello: 1.9, cebra: 1.34, mono: 0.63, oso: 1.3, jirafa: 3, rinoceronte: 1.75, hipopotamo: 1.4, leon: 1.1, tigre: 0.95, elefante: 2.9, panda: 0.75, guepardo: 0.8, osopolar: 1.4, bisonte: 1.8, gacela: 0.85, nu: 1.35, gorila: 1.3, carpincho: 0.6, tapir: 1, ciervopantano: 1.15, reno: 1.15, jaguar: 0.75, cocodrilo: 0.38, tortuga: 0.75, komodo: 0.45, avestruz: 1.35, flamenco: 1, pinguino: 0.65, llama: 1.1, pony: 1.05, lemur: 0.5, mapache: 0.5, pandarojo: 0.52, ibice: 0.95, irbis: 0.62, okapi: 1.5, pangolin: 0.35, lince: 0.6, koala: 0.5, canguro: 0.72, nessie: 1.45, gallina: 0.4, conejo: 0.32, puma: 0.72, suricata: 0.32, hormiguero: 0.66, puercoespin: 0.36, pavoreal: 0.7, lobomarino: 0.72 };
const SHAPE = { jirafa: 0.85, camello: 1.13 };
const PER_METER = 1.677;
const playable = (size) => (size > 4 ? 4 + (size - 4) * 0.7 : size < 2.6 ? 2.6 - (2.6 - size) * 0.6 : size);
export function fitBody(id) {
  const { back, length } = BODY[id];
  const size = playable((PER_METER * SHOULDER[id] * (SHAPE[id] || 1) * length) / back);
  return { k: size / length, size };
}
