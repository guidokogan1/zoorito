import { SP, goodAreaM2 } from "../animal-catalog.js";
import { PEN_MIN_SIDE, tilesFor } from "../scale.js";

const listed = (words) => words.slice(0, -1).join(", ") + (words.length > 1 ? " y " : "") + words.at(-1);
const capital = (word) => word[0].toUpperCase() + word.slice(1);

export function photoGoal(sp) {
  const one = SP[sp].art + " " + SP[sp].name.toLowerCase();
  return {
    asks: "photo",
    snap: sp,
    t: "Foto de cerca de " + one + " feliz",
    ok: (S) => !!S.shots?.[sp],
  };
}

const comfyCount = (game, kinds, min) =>
  game.groupsCache
    .filter((g) => kinds.includes(g.k) && g.mood === "feliz" && g.score >= min)
    .reduce((t, g) => t + g.cnt, 0);

export function comfyGoal(t, kinds, n, game, min = 8) {
  return {
    asks: "well",
    n,
    min,
    kinds,
    t,
    ok: () => comfyCount(game, kinds, min) >= n,
    prog: () => Math.min(n, comfyCount(game, kinds, min)) + "/" + n,
  };
}

export function seenGoal(t, sp, game, min) {
  const calm = comfyGoal(t, [sp], 1, game, min);
  return { ...calm, seen: true, ok: () => calm.ok() && game.looksAt(sp) > 0, prog: () => +(calm.ok() && game.looksAt(sp) > 0) + "/1" };
}

export function cozyGoal(sp, n, game) {
  const { pl, terr, shy, peak, calm } = SP[sp];
  const tiles = tilesFor(goodAreaM2(sp, n));
  const who = n > 1 ? capital(pl) + " cómod" + (SP[sp].art === "una" ? "as" : "os") : SP[sp].name + " cómod" + (SP[sp].art === "una" ? "a" : "o");
  const asks = [...Object.keys(terr), ...(shy ? ["un arbusto"] : []), ...(peak ? ["una loma de " + peak] : []), ...(calm ? ["silencio"] : []), ...(tiles > PEN_MIN_SIDE * PEN_MIN_SIDE ? [tiles + " casillas"] : [])];
  return { ...comfyGoal(who + ": " + listed(asks), [sp], n, game), cozy: sp };
}

export function topGoal(sp, t, game) {
  const snug = comfyGoal(t, [sp], 1, game);
  const above = () => game.peakFor(sp) > game.peakBesides(sp);
  return { ...snug, asks: "top", sp, cozy: sp, snug: snug.ok, ok: () => snug.ok() && above(), prog: () => +snug.ok() + +(snug.ok() && above()) + "/2" };
}

export const nearlyPerfect = (sp, n) => (game) => comfyGoal(n + " " + SP[sp].pl.toLowerCase() + " con nota 9 o más", [sp], n, game, 9);

const bestScore = (game, sp) => Math.max(0, ...game.groupsCache.filter(({ k }) => k === sp).map(({ score }) => score));
export const betterHome = (sp, n) => (game) => {
  const aim = () => game.S?.aim || 9;
  const now = () => comfyGoal(n + " " + SP[sp].pl.toLowerCase() + " con nota " + aim() + (aim() < 10 ? " o más" : ""), [sp], n, game, aim());
  return {
    asks: "well",
    n,
    kinds: [sp],
    get min() { return aim(); },
    get t() { return now().t; },
    ok: () => now().ok(),
    prog: () => now().prog(),
    begin: (S) => {
      S.aim = Math.min(10, Math.max(9, bestScore(game, sp) + 1));
    },
  };
};

export const allCozy = (wants) => (game) => {
  const kinds = Object.keys(wants);
  const total = Object.values(wants).reduce((sum, n) => sum + n, 0);
  return comfyGoal(capital(listed(kinds.map((sp) => SP[sp].pl.toLowerCase()))) + " con nota 8 o más", kinds, total, game);
};

const fedKinds = (S) => Object.keys(S.fed?.by || {}).length;
const givenKinds = (S) => Object.keys(S.fed?.mine || {}).length;
const upTo = (n, count) => ({ ok: (S) => count(S) >= n, prog: (S) => Math.min(n, count(S)) + "/" + n });

export const feedingGoal = (n) => ({ asks: "feeding", n, t: "Las familias dan de comer " + n + " veces", ...upTo(n, (S) => S.fed?.n || 0) });
export const feedKindGoal = (sp, n) => ({ asks: "feeding", sp, n, t: "Las familias alimentan " + n + " veces a " + (SP[sp].art === "una" ? "las " : "los ") + SP[sp].pl.toLowerCase(), ...upTo(n, (S) => S.fed?.by?.[sp] || 0) });
export const handGoal = (n) => ({ asks: "hand", n, t: n === 1 ? "Dale de comer en la mano" : "Dales de comer en la mano a " + n + " especies", ...upTo(n, givenKinds) });
const homesOf = (S, sp) => (S?.encs || []).filter((pen) => S.anims.some((one) => one.enc === pen.id && one.sp === sp));
const inside = (pen, { c, r }) => c >= pen.c0 && c < pen.c0 + pen.w && r >= pen.r0 && r < pen.r0 + pen.h;
export const sheltered = (S, sp) => homesOf(S, sp).some((pen) => (S.deco || []).some((one) => /^arb(ol|usto)/.test(one.t) && inside(pen, one)));
export const shelterGoal = (sp) => ({ asks: "shelter", sp, t: "Un escondite para los " + SP[sp].pl.toLowerCase(), ok: (S) => sheltered(S, sp) });
export const strollingGoal = (n, game) => ({ asks: "strolling", n, t: n + " animales de paseo a la vez", ...upTo(n, () => game.strolling) });
export const orchardGoal = (game) => {
  const shut = () => game.rim - game.gaps;
  return { asks: "orchard", holds: true, t: "Pasean sin comerse las lechugas", ok: () => game.rim > 0 && game.outings && !game.gaps, prog: () => (game.outings ? shut() : 0) + "/" + game.rim };
};
export const paradeGoal = (n, game) => ({ asks: "parade", n, t: "Camina con " + n + " animales detrás de ti", ok: (S) => (S.parade || 0) >= n, prog: (S) => Math.min(n, Math.max(S.parade || 0, game.trailing || 0)) + "/" + n });
export const lookedAtGoal = (n) => ({ asks: "met", n, t: n + " familias se paran a mirarlos", ...upTo(n, (S) => S.met || 0) });
export const everyoneFed = (n) => () => ({ asks: "feeding", every: n, t: "Las familias alimentan a " + n + " especies", ...upTo(n, fedKinds) });
export const broughtGoal = (n) => (game) => ({ asks: "brought", n, t: "Llévale " + n + " animales a Rosa", ok: (S) => (S.brought || 0) >= n, prog: (S) => Math.min(n, Math.max(S.brought || 0, game.trailing || 0)) + "/" + n });

export const treesGoal = (n, { big = false, alongside = null, game } = {}) => {
  const count = (S) => (S.deco || []).filter(({ t }) => t === "ceiba" || (!big && t === "brote")).length;
  const calm = (S) => !alongside || Object.entries(alongside).every(([sp, many]) => game.happy(S, sp) >= many);
  return { asks: "trees", n, big, with: alongside, t: big ? n + " árboles grandes siguen en pie" : n + " árboles, grandes o pequeños", ok: (S) => count(S) >= n && calm(S), prog: (S) => Math.min(calm(S) ? n : n - 1, count(S)) + "/" + n };
};
export const machinesGoal = (n) => ({ asks: "machines", n, t: "Las " + n + " máquinas se van", ...upTo(n, (S) => (S.drove || []).length) });
export const besideGoal = (sp, others, t, game) => {
  const ok = (S) => game.happy(S, sp) >= 1 && Object.entries(others).every(([one, n]) => game.happy(S, one) >= n);
  return { wants: { ...others, [sp]: 1 }, beside: sp, t, ok, prog: (S) => +ok(S) + "/1" };
};

export const kindsGoal = (n, game) => {
  const count = (S) => [...new Set((S.anims || []).map(({ sp }) => sp))].filter((sp) => game.happy(S, sp) >= 1).length;
  return { asks: "species", n, t: n + " especies felices", ok: (S) => count(S) >= n, prog: (S) => Math.min(n, count(S)) + "/" + n };
};
export const quietGoal = (n, game) => ({ asks: "quiet", n, t: n + " animales felices sin que nadie los mire", ...upTo(n, () => game.quietNow()) });
export const unseenGoal = (kinds, n, t, game) => ({ asks: "quiet", kinds, n, t, ...upTo(n, () => kinds.reduce((sum, sp) => sum + game.quietOf(sp), 0)) });
export const unlitGoal = (n, game) => ({ asks: "unlit", n, t: n + " corrales felices a oscuras", ...upTo(n, () => game.unlitNow()) });
export const tripsGoal = (n, game) => ({ budget: n, trips: true, t: "Máximo " + n + (n === 1 ? " viaje" : " viajes") + " del barco", ok: () => game.tripsUsed <= n });
export const waitingPen = (guests, doorPens, sp) => doorPens[Object.keys(guests || {}).indexOf(sp)];
export const guestsGoal = (game, doorPens) => {
  const settled = (S, sp) => S.anims.filter((a) => a.sp === sp && a.enc !== waitingPen(S.guests, doorPens, sp)).length;
  const happy = (S) => Object.entries(S.guests || {}).reduce((sum, [sp, n]) => sum + Math.min(n, settled(S, sp), game.happy(S, sp)), 0);
  const all = (S) => Object.values(S.guests || {}).reduce((sum, n) => sum + n, 0);
  return { asks: "guests", doorPens, t: "Los de la puerta, felices en otro corral", ok: (S) => all(S) > 0 && happy(S) >= all(S), prog: (S) => happy(S) + "/" + all(S) };
};

const highWater = (S, ring) => !!S.tide?.up && S.tide.n >= ring;
export const dryGoal = (goal, { ring = 1 } = {}) => ({
  ...goal,
  asks: "dry",
  ring,
  ok: (S) => highWater(S, ring) && goal.ok(S),
  prog: (S) => (highWater(S, ring) ? goal.prog(S) : goal.prog(S).replace(/^\d+/, "0")),
});
export const calmGoal = (goal) => ({
  ...goal,
  asks: "calm",
  ok: (S) => !S.tide?.up && goal.ok(S),
  prog: (S) => (S.tide?.up ? goal.prog(S).replace(/^\d+/, "0") : goal.prog(S)),
});
export const bothGoal = (goal) => ({
  ...goal,
  asks: "both",
  ok: (S) => {
    const fine = goal.ok(S);
    if (S.tide?.up && fine) S.proof = 1;
    return !S.tide?.up && !!S.proof && fine;
  },
  prog: (S) => (S.proof ? "1/2" : "0/2"),
  parts: null,
});
export const climbGoal = (game) => ({
  asks: "climb",
  holds: true,
  t: "Rosa llega al mirador sin cansarse",
  ok: () => game.climb.joined && !game.climb.tired,
  prog: () => +!!game.climb.joined + +(!!game.climb.joined && !game.climb.tired) + "/2",
});
export const wildGoal = (sp, n, game) => ({ asks: "wild", sp, n, kinds: [sp], t: n + " " + SP[sp].pl.toLowerCase() + " felices sin comedero ni bebedero", ...upTo(n, () => game.fedWild(sp)) });
export const openGoal = (kinds) => ({ asks: "open", kinds, n: kinds.length, t: "Abre la puerta a las " + kinds.length + " familias", ...upTo(kinds.length, (S) => kinds.filter((sp) => S.freed?.[sp]).length) });
export const reedsGoal = (game) => ({ asks: "reeds", t: "El agua llega al juncal", ok: () => game.reedsWet });
export const iceGoal = (n, game, { ring = 1 } = {}) => ({
  asks: "ice",
  n,
  ring,
  t: "Quedan " + n + " casillas de hielo tras el " + (ring > 1 ? "segundo " : "") + "deshielo",
  ok: (S) => highWater(S, ring) && game.iceLeft >= n,
  prog: (S) => (highWater(S, ring) ? Math.min(n, game.iceLeft) : 0) + "/" + n,
});
export const ditchesIn = (S) => (S.deco || []).filter(({ t }) => t === "zanja").length;
export const ditchGoal = (n, game) => ({
  asks: "ditch",
  n,
  t: "Todos a salvo con " + n + " zanjas o menos",
  ok: (S) => highWater(S, 1) && ditchesIn(S) <= n && game.allHappy(S),
});
export const bloomGoal = (n) => (game) => ({ asks: "bloom", n, t: "Flores en " + n + " casillas donde hubo agua", ...upTo(n, () => game.bloomed) });
export const islandGoal = (sp, sides, game) => ({
  asks: "island",
  sp,
  t: capital(SP[sp].pl.toLowerCase()) + " secos y con río en " + sides + " lados",
  ok: (S) => !!S.tide?.up && game.happy(S, sp) > 0 && game.wetSides(sp) >= sides,
  prog: () => Math.min(sides, game.wetSides(sp)) + "/" + sides,
});
export const wharfGoal = (game) => ({
  asks: "wharf",
  t: "Un camino hasta un corral con río",
  ok: (S) => !!S.tide?.up && game.riverSeen,
});

export function lightGoal(share, game) {
  const lit = () => Math.round(game.litShare * 100);
  return { asks: "light", t: share + "% iluminado sin molestar a nadie", ok: () => lit() >= share && !game.dazzled, prog: () => lit() + "%/" + share + "%" };
}

const gapOf = (a, b) => Math.max(a.c0 - b.c0 - b.w, b.c0 - a.c0 - a.w, a.r0 - b.r0 - b.h, b.r0 - a.r0 - a.h);
export const neighbours = (S, one, other) => homesOf(S, one).some((a) => homesOf(S, other).some((b) => a !== b && gapOf(a, b) <= 1));
export const neighbourGoal = (one, other, wants) => (game) => {
  const calm = (S) => Object.entries(wants).every(([sp, n]) => game.happy(S, sp) >= n);
  return { asks: "neighbours", pair: [one, other], near: () => neighbours(game.S, one, other), wants, t: capital(SP[one].pl.toLowerCase()) + " y " + SP[other].pl.toLowerCase() + " vecinos y felices", ok: (S) => calm(S) && neighbours(S, one, other), prog: (S) => +neighbours(S, one, other) + +(neighbours(S, one, other) && calm(S)) + "/2" };
};

export const newPhoto = (sp) => () => ({
  ...photoGoal(sp),
  prog: (S) => (S.shots?.[sp] ? 1 : 0) + "/1",
  begin: (S) => {
    if (S.shots) delete S.shots[sp];
  },
});

export const shownGoal = (sp, game, n = 0) => ({
  asks: "shown",
  sp,
  n,
  kinds: [sp],
  t: capital(SP[sp].name) + " feliz " + (n ? "con " + n + " visitantes" : "y a la vista"),
  ok: (S) => game.happy(S, sp) > 0 && game.looksAt(sp) > 0 && game.crowd >= n,
  prog: (S) => (n ? Math.min(n, game.happy(S, sp) ? game.crowd : 0) + "/" + n : +(game.happy(S, sp) > 0 && game.looksAt(sp) > 0) + "/1"),
});
export const hiddenGoal = (sp, n, game) => ({
  asks: "hidden",
  sp,
  n,
  t: "Gana $" + n + " por segundo sin mostrarlo",
  ok: (S) => S.anims.some((one) => one.sp === sp) && !game.looksAt(sp) && game.earning >= n,
  prog: () => Math.min(n, Math.floor(game.earning)) + "/" + n,
});
