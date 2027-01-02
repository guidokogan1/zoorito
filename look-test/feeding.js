export const BAG_PRICE = 10;
export const BAG_OF = 3;
export const FROM_HOME = 0.3;
export const BITE = 2.6;
export const MY_BITE = 0.95;
export const HASTY_BITE = 0.3;
const RUSHED_BITE = 0.15;
const RUSH = 2;
const SOON = 0.12;
const PATIENT = 2.6;
const BETWEEN = 0.12;
export const MY_QUEUE = 20;
const STAY = 3;
const CALL = 9;
const TOGETHER = 45;
const HAND = 0.95;
export const RAISED_HAND = 1.65;
const LOW_HEAD = 0.95;
const TOWERING = 4.5;

export const HUNGRY_FOR_CARROTS = Object.freeze([
  "caballo", "pony", "burro", "alpaca", "llama", "cabra", "oveja", "vaca", "cerdo", "conejo", "gallina", "carpincho",
  "ciervo", "ciervopantano", "reno", "jirafa", "elefante", "camello", "tapir", "tortuga", "pavoreal", "okapi",
  "cebra", "gacela", "nu", "hipopotamo", "rinoceronte", "mono", "gorila", "lemur", "bisonte", "avestruz", "ibice", "real",
]);
export const likesCarrots = (sp) => HUNGRY_FOR_CARROTS.includes(sp);
export const stoopFor = (headHeight, hand = HAND) => (headHeight > TOWERING ? 0.98 : Math.max(0.05, Math.min(0.85, 1 - hand / Math.max(hand, headHeight))));
export const handFor = (headHeight) => (headHeight < LOW_HEAD ? "feedLow" : "feed");

export const biteFor = (guest, hurried = false) => (!guest.stays ? BITE : guest.treats > RUSH ? RUSHED_BITE : guest.treats > 1 || hurried ? HASTY_BITE : MY_BITE);

export function createFeeding({ find, call, near, free, bite, toss = bite, passOn = () => false }) {
  const feasts = new Map();

  const begin = (guest, feast) => {
    const beast = find(guest, feast.tried);
    if (!beast) return false;
    Object.assign(feast, { beast, phase: "call", t: 0, wait: 0 });
    call(beast, guest);
    return true;
  };

  const letNextCome = (guest, feast) => {
    if (!passOn(feast.beast, guest, feast.tried)) return false;
    free(feast.beast, guest);
    Object.assign(feast, { beast: null, phase: "call", t: 0, all: 0, left: 1 });
    return true;
  };

  const tossing = (guest, feast, dt) => {
    feast.wait += dt;
    if (feast.wait < (guest.treats > 1 || feast.hurried ? SOON : PATIENT)) return;
    guest.treats--;
    toss(feast.beast, guest);
    feast.wait = SOON - BETWEEN;
    feast.all = 0;
    if (guest.treats > 0) letNextCome(guest, feast);
    else Object.assign(feast, { phase: "thanks", t: 0, left: 0 });
  };

  return {
    of: (guest) => feasts.get(guest) ?? null,
    taste: bite,
    drop(guest) {
      const feast = feasts.get(guest);
      if (feast?.beast) free(feast.beast, guest);
      feasts.delete(guest);
    },
    step(guest, dt) {
      let feast = feasts.get(guest);
      if (!feast) feasts.set(guest, (feast = { tried: new Set(), beast: null, phase: "call", t: 0, all: 0, left: 1 }));
      feast.all += dt;
      if (guest.stays && feast.phase === "thanks") {
        feast.t += dt;
        feast.hurried = guest.treats > 1;
        if (guest.treats > 0) letNextCome(guest, feast) || Object.assign(feast, { phase: near(feast.beast, guest) ? "eat" : "call", t: 0, wait: 0, left: 1 });
        else if (feast.t > STAY) return this.drop(guest), false;
        return true;
      }
      if (feast.all > TOGETHER || guest.treats <= 0) return this.drop(guest), false;
      if (!feast.beast && !begin(guest, feast)) return this.drop(guest), false;
      feast.t += dt;
      if (guest.treats > 1) feast.hurried = true;
      if (feast.phase === "call") {
        if (near(feast.beast, guest)) Object.assign(feast, { phase: "eat", t: 0 });
        else if (guest.stays) tossing(guest, feast, dt);
        else if (feast.t > CALL) {
          feast.tried.add(feast.beast);
          free(feast.beast, guest);
          feast.beast = null;
        }
        return true;
      }
      const bites = biteFor(guest, feast.hurried);
      feast.left = Math.max(0, 1 - feast.t / bites);
      if (feast.t < bites) return true;
      guest.treats--;
      bite(feast.beast, guest);
      if (guest.stays) {
        if (guest.treats > 0 && letNextCome(guest, feast)) return true;
        Object.assign(feast, { phase: guest.treats > 0 ? "eat" : "thanks", t: 0, all: 0, left: guest.treats > 0 ? 1 : 0 });
        return true;
      }
      const ate = feast.beast;
      Object.assign(feast, { beast: null, left: 1, tried: new Set([...feast.tried]) });
      free(ate, guest);
      return true;
    },
  };
}
