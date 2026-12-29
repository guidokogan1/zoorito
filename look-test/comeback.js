import { DAY, unlocked } from "./content/freeplay.js";

export const STAY = DAY * 2;
export const PRIZE = 15;

export const TASTES = {
  birds: ["gallina", "flamenco", "pinguino", "avestruz", "pavoreal"],
  cats: ["leon", "tigre", "puma", "jaguar", "lince", "irbis", "guepardo"],
  bears: ["oso", "osopolar", "panda"],
  savanna: ["cebra", "jirafa", "gacela", "nu", "suricata", "elefante", "rinoceronte", "hipopotamo"],
};

export const dateKey = (date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");

function drawsFrom(text) {
  let seed = 2166136261;
  for (const letter of text) seed = Math.imul(seed ^ letter.charCodeAt(0), 16777619);
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export function surpriseFor(today, { step, kinds, happy, roomy }) {
  const draw = drawsFrom(today + "/" + step);
  const pick = (list) => list[Math.floor(draw() * list.length)];
  const tastes = Object.keys(TASTES).filter((taste) => !TASTES[taste].some((sp) => happy.includes(sp)) && TASTES[taste].some((sp) => unlocked(sp, step)));
  const options = [
    roomy.length && (() => ({ kind: "rescue", sp: pick([...roomy].sort()) })),
    kinds.length && (() => ({ kind: "photo", sp: pick([...kinds].sort()) })),
    tastes.length && (() => ({ kind: "taste", taste: pick(tastes) })),
  ];
  const first = Math.floor(draw() * options.length);
  const chosen = options.map((_, turn) => options[(first + turn) % options.length]).find(Boolean);
  return chosen ? { day: today, ...chosen() } : null;
}

export function welcomeBack(visits, today, zoo) {
  const last = visits?.last;
  if (last && today <= last) return { visits, surprise: null };
  return { visits: { last: today, stamps: visits?.stamps || [] }, surprise: last ? surpriseFor(today, zoo) : null };
}

export function isGranted(surprise, { photo = "", happy = [], gt = 0 }) {
  if (surprise.kind === "photo") return photo === surprise.sp;
  if (surprise.kind === "taste") return TASTES[surprise.taste].some((sp) => happy.includes(sp));
  return surprise.until != null && gt >= surprise.until;
}

export function stamped(visits, surprise) {
  if (visits.stamps.includes(surprise.day)) return { visits, tickets: 0 };
  return { visits: { ...visits, stamps: [...visits.stamps, surprise.day] }, tickets: PRIZE };
}
