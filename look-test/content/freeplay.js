import { SOLO } from "../animal-catalog.js";

export const HOUR = 15;
export const DAY = HOUR * 24;

export const CATS = [
  { n: "Granjita", at: 0, sp: ["vaca", "oveja", "cerdo", "cabra", "caballo", "burro", "pony", "gallina", "conejo"] },
  { n: "Granja escuela", at: 60, sp: ["alpaca", "llama", "ciervo"], staff: 1 },
  { n: "Zoo de barrio", at: 220, sp: ["zorro", "mapache", "lobo"] },
  { n: "Zoo del pueblo", at: 520, sp: ["camello", "cebra", "suricata"], staff: 1 },
  { n: "Zoo municipal", at: 1000, sp: ["gacela", "nu", "canguro"] },
  { n: "Parque de fauna", at: 1700, sp: ["mono", "bisonte", "lemur"], staff: 1 },
  { n: "Zoo regional", at: 2700, sp: ["oso", "guepardo", "pandarojo"] },
  { n: "Reserva", at: 4000, sp: ["jirafa", "hipopotamo", "koala"], staff: 1 },
  { n: "Gran zoo", at: 5700, sp: ["rinoceronte", "gorila", "hormiguero"] },
  { n: "Zoo nacional", at: 7900, sp: ["leon", "tigre", "puma"], staff: 1 },
  { n: "Zoo famoso", at: 10700, sp: ["osopolar", "panda", "pavoreal"] },
  { n: "Zoo de renombre mundial", at: 14500, sp: ["elefante", "lobomarino", "irbis"], staff: 1 },
];

export const TOP = CATS.length - 1;

export const catIndex = (renown) => {
  let i = 0;
  CATS.forEach((c, k) => {
    if ((renown || 0) >= c.at) i = k;
  });
  return i;
};

export const TRADE = { carpincho: 2, puercoespin: 3, ciervopantano: 4, reno: 6, ibice: 6, pangolin: 7, okapi: 9, lince: 12, tapir: 8, jaguar: 10, flamenco: 3, tortuga: 5, pinguino: 7, avestruz: 8, cocodrilo: 9, komodo: 11 };

export const unlockCat = (sp) => {
  if (sp in TRADE) return Infinity;
  const i = CATS.findIndex((c) => c.sp.includes(sp));
  return i < 0 ? 0 : i;
};

export const unlocked = (sp, cat) => unlockCat(sp) <= cat;

export const staffBonus = (cat) => CATS.slice(0, cat + 1).reduce((t, c) => t + (c.staff || 0), 0);

export const expectation = (cat) => Math.min(88, 45 + cat * 4);

export const appeal = (SP, sp) => {
  const s = SP[sp] || {};
  return 1 + (s.price || 100) / 300 + (s.star ? 1.5 : 0);
};

const NOVELTY_SPAN = DAY * 5;
const NOVELTY_FLOOR = 0.25;
const COMEBACK_GAP = DAY * 2;

export function updateNovelty(S, present) {
  S.nov = S.nov || {};
  const gt = S.gt || 0;
  for (const sp of present) {
    const n = S.nov[sp];
    if (!n) S.nov[sp] = { in: gt };
    else if (n.out != null) {
      const away = gt - n.out;
      S.nov[sp] = { in: away >= COMEBACK_GAP ? Math.max(n.in, gt - NOVELTY_SPAN * 0.3) : n.in + away };
    }
  }
  for (const [sp, n] of Object.entries(S.nov)) if (!present.has(sp) && n.out == null) n.out = gt;
}

export function novelty(S, sp) {
  const n = S.nov && S.nov[sp];
  if (!n) return 1;
  const age = Math.max(0, (n.out != null ? n.out : S.gt || 0) - n.in);
  return Math.max(NOVELTY_FLOOR, 1 - (age / NOVELTY_SPAN) * (1 - NOVELTY_FLOOR));
}

export function speciesDraw(S, SP, groups) {
  const by = {};
  for (const g of groups) {
    const b = (by[g.k] = by[g.k] || 0);
    by[g.k] = b + (g.mood === "feliz" ? g.cnt : g.mood === "regular" ? g.cnt * 0.5 : 0);
  }
  return Object.entries(by).map(([sp, eq]) => ({ sp, value: appeal(SP, sp) * novelty(S, sp) * Math.min(1, eq / 2) }));
}

export function renownRate(S, { SP, groups, sat }) {
  const cat = catIndex(S.renown);
  const draw = speciesDraw(S, SP, groups).reduce((t, d) => t + d.value, 0);
  const gain = draw * (sat / 100) * 0.6;
  const gap = expectation(cat) - sat;
  const loss = gap > 0 ? gap * 0.04 * (cat + 1) : 0;
  return gain - loss;
}

export function tickRenown(S, ctx, gdt) {
  const before = catIndex(S.renown);
  const floor = CATS[before].at;
  S.renown = Math.max(floor, (S.renown || 0) + (renownRate(S, ctx) * gdt) / HOUR);
  const after = catIndex(S.renown);
  return after > before ? after : null;
}

export function couples(anims) {
  const grown = new Map();
  for (const a of anims) {
    if (a.baby) continue;
    const k = a.enc + "|" + a.sp;
    const group = grown.get(k) || { sp: a.sp, enc: a.enc, count: 0 };
    group.count++;
    grown.set(k, group);
  }
  return [...grown.values()].filter((group) => group.count >= 2 && !SOLO.has(group.sp));
}

export const proudPairs = (anims, groups, SP) => couples(anims).filter(({ sp, enc }) => !SP[sp].star && groups.some((g) => g.k === sp && g.e?.id === enc && g.mood === "feliz"));

export function birthsFor(S, SP, groups, rand) {
  const born = [], pairs = couples(S.anims);
  for (const g of groups) {
    if (g.mood !== "feliz" || !pairs.some((p) => p.sp === g.k && p.enc === g.e?.id) || (g.sc || 0) > 0.5 || !g.e) continue;
    const babies = S.anims.filter((a) => a.enc === g.e.id && a.sp === g.k && a.baby).length;
    if (babies >= 2 || rand() > 0.3) continue;
    born.push({ sp: g.k, enc: g.e.id });
  }
  return born;
}

const ZOOS = ["el zoo del lago", "el zoo de la montaña", "el parque del río", "el zoo de las colinas", "la reserva del bosque", "el zoo del puerto"];

const pick = (list, rand) => list[Math.floor(rand() * list.length)];

export function offersFor(S, SP, rand) {
  const cat = catIndex(S.renown);
  if (cat < 1) return [];
  const counts = {};
  S.anims.forEach((a) => (counts[a.sp] = (counts[a.sp] || 0) + 1));
  const mine = Object.keys(counts).filter((sp) => counts[sp] >= 3);
  const owned = new Set(Object.keys(counts));
  const wanted = Object.keys(SP).filter((sp) => !owned.has(sp) && (sp in TRADE ? TRADE[sp] <= cat : unlockCat(sp) <= cat + 1) && SP[sp].price);
  const out = [];
  if (mine.length) {
    const give = pick(mine, rand);
    const n = Math.min(counts[give] - 1, 2 + Math.floor(rand() * 2));
    out.push({ kind: "sell", give, n, money: Math.round((SP[give].price * n * 1.4) / 10) * 10, renown: 3 * n, zoo: pick(ZOOS, rand) });
  }
  if (mine.length && wanted.length) {
    const give = pick(mine, rand);
    const ahead = wanted.filter((sp) => !unlocked(sp, cat));
    const get = pick(ahead.length && rand() < 0.7 ? ahead : wanted, rand);
    const n = Math.min(counts[give] - 1, Math.max(2, Math.round(SP[get].price / SP[give].price)));
    out.push({ kind: "swap", give, n, get, getN: 2, zoo: pick(ZOOS, rand) });
  }
  return out.map((o, i) => ({ ...o, id: (S.gt | 0) + "-" + i }));
}

export function requestFor(S, SP, rand) {
  const cat = catIndex(S.renown);
  if (cat < 1) return null;
  const owned = new Set(S.anims.map((a) => a.sp));
  const options = Object.keys(SP).filter((sp) => !owned.has(sp) && unlocked(sp, cat) && SP[sp].price);
  if (!options.length) return null;
  const sp = pick(options, rand);
  const who = pick(["Una escuela", "Un grupo de turistas", "Una familia grande", "Un club de fotos"], rand);
  return { id: "r" + (S.gt | 0), sp, who, until: (S.gt || 0) + DAY * 2, renown: 20 + cat * 12, money: Math.round(SP[sp].price * 0.8 / 10) * 10 };
}

export const TRAITS = {
  rapido: { n: "Veloz", speed: 1.35, pay: 1.1, d: "trabaja más rápido" },
  carinoso: { n: "Paciente", speed: 1, pay: 1, happy: 1, d: "más calma" },
  experto: { n: "Experto", speed: 1.6, pay: 1.9, d: "rinde mucho más" },
  novato: { n: "Aprendiz", speed: 0.75, pay: 0.6, learns: true, d: "aprende rápido" },
  normal: { n: "Responsable", speed: 1, pay: 1, d: "ritmo normal" },
};

const NAMES = ["Ana", "Beto", "Carla", "Dani", "Ema", "Fede", "Gabi", "Hugo", "Inés", "Juan", "Lola", "Mati", "Nico", "Olga", "Pato", "Rita", "Santi", "Tere", "Vale", "Zoe"];

export function candidatesFor(role, rand) {
  const keys = Object.keys(TRAITS);
  const used = new Set();
  const out = [];
  while (out.length < 3) {
    const t = pick(keys, rand);
    if (used.has(t)) continue;
    used.add(t);
    out.push({ role, name: pick(NAMES, rand), trait: t });
  }
  return out;
}

export function crewSpeed(member, gt) {
  const T = TRAITS[member.trait] || TRAITS.normal;
  if (!T.learns) return T.speed;
  const days = Math.max(0, ((gt || 0) - (member.since || 0)) / DAY);
  return Math.min(1.2, T.speed + days * 0.08);
}

export const crewPay = (member) => (TRAITS[member.trait] || TRAITS.normal).pay;

export const SERVICES = {
  puesto: {
    svc: "comida",
    tiers: {
      clasico: { n: "Carrito de comida", cost: 200, cap: 14, inc: 5, up: 0.15, cat: 0 },
      mercado: { n: "Heladería", cost: 480, cap: 28, inc: 8, up: 0.3, cat: 3, joy: "¡Qué rico el helado!" },
      moderno: { n: "Restaurante", cost: 1100, cap: 50, inc: 14, up: 0.6, cat: 6, joy: "Comimos riquísimo en el restaurante" },
    },
  },
  bebidas: {
    svc: "bebida",
    tiers: {
      clasico: { n: "Puesto de jugos", cost: 180, cap: 14, inc: 4, up: 0.15, cat: 0 },
      mercado: { n: "Kiosco", cost: 420, cap: 28, inc: 7, up: 0.3, cat: 3, joy: "Había de todo para tomar" },
      moderno: { n: "Cafetería", cost: 950, cap: 50, inc: 12, up: 0.55, cat: 6, joy: "Qué rico el café" },
    },
  },
  banos: {
    svc: "bano",
    tiers: {
      clasico: { n: "Baño químico", cost: 250, cap: 16, inc: 0, up: 0.2, cat: 0 },
      mercado: { n: "Baños", cost: 520, cap: 34, inc: 0, up: 0.35, cat: 3 },
      moderno: { n: "Baños familiares", cost: 1100, cap: 60, inc: 0, up: 0.6, cat: 6, joy: "Los baños están impecables" },
    },
  },
};

export const tierOf = (d) => {
  const s = SERVICES[d.t];
  return s ? s.tiers[d.design] || s.tiers.clasico : null;
};

export function serviceLoad(deco, crowd) {
  const out = {};
  for (const { svc } of Object.values(SERVICES)) out[svc] = { cap: 0, n: 0, joys: [] };
  for (const d of deco || []) {
    const t = tierOf(d);
    if (!t) continue;
    const o = out[SERVICES[d.t].svc];
    o.cap += t.cap;
    o.n++;
    if (t.joy && !o.joys.includes(t.joy)) o.joys.push(t.joy);
  }
  for (const o of Object.values(out)) o.queue = o.n ? Math.max(0, crowd / o.cap - 1) : 0;
  return out;
}

export function serviceIncome(deco, happyN) {
  const served = { comida: 0, bebida: 0 };
  let total = 0;
  const list = (deco || []).filter((d) => tierOf(d) && tierOf(d).inc).sort((a, b) => tierOf(b).inc - tierOf(a).inc);
  for (const d of list) {
    const svc = SERVICES[d.t].svc;
    const t = tierOf(d);
    const room = Math.max(0, happyN - served[svc]);
    if (!room) continue;
    const use = Math.min(room, t.cap / 4);
    served[svc] += use;
    total += t.inc * (use / (t.cap / 4));
  }
  return total;
}
