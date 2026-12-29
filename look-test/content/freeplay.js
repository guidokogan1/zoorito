import { GROUP_MIN, SOLO } from "../animal-catalog.js";

export const HOUR = 15;
export const DAY = HOUR * 24;

export const CATS = [
  { n: "Granjita", at: 0, sp: ["vaca", "oveja", "cerdo", "cabra", "caballo", "burro", "pony", "gallina", "conejo"] },
  { n: "Granja escuela", at: 45, sp: ["alpaca", "llama", "ciervo"], staff: 1 },
  { n: "Zoo de barrio", at: 170, sp: ["zorro", "mapache", "lobo"] },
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

export const TRADE = { carpincho: 2, puercoespin: 3, ciervopantano: 4, reno: 6, ibice: 6, pangolin: 7, okapi: 9, lince: 11, tapir: 8, jaguar: 10, flamenco: 3, tortuga: 5, pinguino: 7, avestruz: 8, cocodrilo: 9, komodo: 11 };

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
export const CLASSIC_WORTH = 0.5;
const NEW_ABOVE = 0.7;
const BIGGER = 1.2;
const NEEDS = new Set(["agua", "comida", "sombra"]);

export function updateNovelty(S, present) {
  S.nov = S.nov || {};
  const gt = S.gt || 0;
  for (const sp of present) {
    const n = S.nov[sp];
    if (!n) S.nov[sp] = { in: gt };
    else if (n.out != null) {
      const { out, ...kept } = n;
      S.nov[sp] = { ...kept, in: n.in + (gt - out) };
    }
  }
  for (const [sp, n] of Object.entries(S.nov)) if (!present.has(sp) && n.out == null) n.out = gt;
}

export function novelty(S, sp) {
  const n = S.nov && S.nov[sp];
  if (!n) return 1;
  const age = Math.max(0, (n.out != null ? n.out : S.gt || 0) - n.in);
  return Math.max(CLASSIC_WORTH, 1 - (age / NOVELTY_SPAN) * (1 - CLASSIC_WORTH));
}

export const isNew = (S, sp) => novelty(S, sp) > NEW_ABOVE;

export function renew(S, sp) {
  const n = S.nov && S.nov[sp];
  if (!n || n.out != null) return false;
  const faded = !isNew(S, sp);
  n.in = S.gt || 0;
  return faded;
}

const within = (pen, { c, r }) => c >= pen.c0 && c < pen.c0 + pen.w && r >= pen.r0 && r < pen.r0 + pen.h;

function careSeen(S, sp) {
  const homes = new Set(S.anims.filter((a) => a.sp === sp).map((a) => a.enc));
  const pens = (S.encs || []).filter((pen) => homes.has(pen.id));
  const things = [...(S.objs || []).filter(({ t }) => !NEEDS.has(t)), ...(S.deco || [])].filter((thing) => pens.some((pen) => within(pen, thing)));
  return { things: [...new Set(things.map(({ t }) => t))], area: Math.max(0, ...pens.map(({ w, h }) => w * h)) };
}

export function renewByCare(S) {
  const renewed = [];
  for (const [sp, n] of Object.entries(S.nov || {})) {
    if (n.out != null) continue;
    const { things, area } = careSeen(S, sp);
    if (!n.care) {
      n.care = { things, area };
      continue;
    }
    const added = things.filter((t) => !n.care.things.includes(t));
    const bigger = area >= n.care.area * BIGGER;
    if (!added.length && !bigger) continue;
    n.care = { things: [...n.care.things, ...added], area: bigger ? area : n.care.area };
    if (renew(S, sp)) renewed.push(sp);
  }
  return renewed;
}

export function renewalFor(S, SP, happy) {
  const classics = [...new Set(happy)].filter((sp) => !isNew(S, sp)).sort((a, b) => appeal(SP, b) - appeal(SP, a));
  const plain = classics.find((sp) => !(S.nov[sp].care?.things || careSeen(S, sp).things).includes("juguete"));
  if (plain) return { sp: plain, how: "toy" };
  return classics.length ? { sp: classics[0], how: "bigger" } : null;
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
  const gain = draw * (sat / 100) * 0.36;
  const gap = expectation(cat) - sat;
  const loss = gap > 0 ? gap * 0.04 * (cat + 1) : 0;
  return gain - loss;
}

export function tickRenown(S, ctx, gdt, ceiling = Infinity) {
  const before = catIndex(S.renown);
  const floor = CATS[before].at;
  S.renown = Math.min(ceiling, Math.max(floor, (S.renown || 0) + (renownRate(S, ctx) * gdt) / HOUR));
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

const herdOf = (sp) => (SOLO.has(sp) ? 1 : Math.max(2, GROUP_MIN[sp] || 1));
const lentBy = (S, sp) => (sp in TRADE ? Infinity : (S.lent && S.lent[sp]) || 0);

export function surplusOf(S, sp) {
  const none = { enc: null, n: 0 };
  if (SOLO.has(sp) || (S.req && !S.req.done && S.req.sp === sp)) return none;
  const pens = new Map();
  let grown = 0;
  for (const a of S.anims) {
    if (a.sp !== sp || a.baby) continue;
    grown++;
    pens.set(a.enc, (pens.get(a.enc) || 0) + 1);
  }
  const own = grown - lentBy(S, sp);
  return [...pens].map(([enc, n]) => ({ enc, n: Math.max(0, Math.min(own, n - herdOf(sp))) })).sort((a, b) => b.n - a.n)[0] || none;
}

export const offerStands = (S, offer) => offer.n <= surplusOf(S, offer.give).n && (offer.kind !== "swap" || (offer.pay != null && offer.getN >= herdOf(offer.get)));

const SWAP_VALUE = 0.8;

export function offersFor(S, SP, rand) {
  const cat = catIndex(S.renown);
  if (cat < 1) return [];
  const owned = new Set(S.anims.map((a) => a.sp));
  const mine = [...owned].filter((sp) => SP[sp]?.price && surplusOf(S, sp).n > 0);
  const wanted = Object.keys(SP).filter((sp) => !owned.has(sp) && !S.gifts?.[sp] && (sp in TRADE ? TRADE[sp] <= cat : unlockCat(sp) <= cat + 1) && SP[sp].price);
  const out = [];
  if (mine.length) {
    const give = pick(mine, rand);
    const n = Math.min(surplusOf(S, give).n, 2 + Math.floor(rand() * 2));
    out.push({ kind: "sell", give, n, money: Math.round((SP[give].price * n * 1.4) / 10) * 10, renown: 3 * n, zoo: pick(ZOOS, rand) });
  }
  if (mine.length && wanted.length) {
    const give = pick(mine, rand);
    const ahead = wanted.filter((sp) => !unlocked(sp, cat));
    const get = pick(ahead.length && rand() < 0.7 ? ahead : wanted, rand);
    const getN = herdOf(get);
    const worth = SP[get].price * getN * SWAP_VALUE;
    const n = Math.min(surplusOf(S, give).n, Math.max(1, Math.round(worth / SP[give].price)));
    const pay = Math.max(0, Math.round((worth - SP[give].price * n) / 10) * 10);
    out.push({ kind: "swap", give, n, pay, get, getN, zoo: pick(ZOOS, rand) });
  }
  return out.map((o, i) => ({ ...o, id: (S.gt | 0) + "-" + i }));
}

const FORGET = DAY * 10;
const nextDay = (gt) => (Math.floor(gt / DAY) + 1) * DAY;

export function requestFor(S, SP, rand, happy = [], school = false) {
  const cat = catIndex(S.renown);
  if (cat < 1) return null;
  const gt = S.gt || 0;
  const id = "r" + (gt | 0);
  const owned = new Set(S.anims.map((a) => a.sp));
  const givenAway = (sp) => S.nov?.[sp]?.out != null && gt - S.nov[sp].out < FORGET;
  const loved = happy.filter((sp) => owned.has(sp) && sp !== S.saw);
  const missing = Object.keys(SP).filter((sp) => !owned.has(sp) && !S.gifts?.[sp] && unlocked(sp, cat) && SP[sp].price && !givenAway(sp));
  if (loved.length && (school || !missing.length || rand() < 0.55)) {
    const sp = pick(loved, rand);
    const who = school ? "Una escuela" : pick(["Una escuela", "Un club de fotos", "Un grupo de turistas"], rand);
    return { id, see: true, sp, who, until: nextDay(gt), renown: 8 + cat * 6, money: Math.max(20, Math.round((SP[sp].price || 200) * 0.03) * 10) };
  }
  if (!missing.length) return null;
  const sp = pick(missing, rand);
  const who = pick(["Un grupo de turistas", "Una familia grande", "Un club de fotos"], rand);
  return { id, sp, who, until: gt + DAY * 2, renown: 20 + cat * 12, money: Math.round((SP[sp].price * 0.5) / 10) * 10 };
}

export const TRAITS = {
  rapido: { n: "Veloz", speed: 1.35, pay: 1.1, d: "trabaja más rápido" },
  carinoso: { n: "Paciente", speed: 1, pay: 1, happy: 1, d: "más calma" },
  experto: { n: "Experto", speed: 1.6, pay: 1.9, d: "rinde mucho más" },
  novato: { n: "Aprendiz", speed: 0.75, pay: 0.6, learns: { speed: 1, pay: 0.9 }, d: "aprende rápido" },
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
  return Math.min(T.learns.speed, T.speed + days * 0.08);
}

export function crewPay(member, gt) {
  const T = TRAITS[member.trait] || TRAITS.normal;
  if (!T.learns) return T.pay;
  const learned = (crewSpeed(member, gt) - T.speed) / (T.learns.speed - T.speed);
  return T.pay + (T.learns.pay - T.pay) * learned;
}

export const SERVICES = {
  puesto: {
    svc: "comida",
    tiers: {
      clasico: { n: "Carrito de comida", cost: 200, cap: 14, inc: 5, up: 0.15, cat: 0 },
      mercado: { n: "Heladería", cost: 480, cap: 28, inc: 12, up: 0.3, cat: 3, joy: "¡Qué rico el helado!" },
      moderno: { n: "Restaurante", cost: 1100, cap: 50, inc: 24, up: 0.6, cat: 6, joy: "¡Comimos muy bien!" },
    },
  },
  bebidas: {
    svc: "bebida",
    tiers: {
      clasico: { n: "Puesto de jugos", cost: 180, cap: 14, inc: 4, up: 0.15, cat: 0 },
      mercado: { n: "Kiosco", cost: 420, cap: 28, inc: 10, up: 0.3, cat: 3, joy: "¡Qué rico el jugo!" },
      moderno: { n: "Cafetería", cost: 950, cap: 50, inc: 20, up: 0.55, cat: 6, joy: "Qué rico el café" },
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
