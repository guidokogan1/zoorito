export const HERD_AT_ONCE = 90;
const UNSEEN_AT_ONCE = 16;
const SLOWEST = 0.1;

function takeTurns(pens, from, most) {
  const chosen = [];
  let taken = 0;
  let count = 0;
  while (count < pens.length && (taken < most || !count)) {
    const herd = pens[(from + count++) % pens.length];
    chosen.push(...herd);
    taken += herd.length;
  }
  return { chosen, next: pens.length ? (from + count) % pens.length : 0, share: pens.length ? count / pens.length : 1 };
}

export function byPen(beasts) {
  const pens = new Map();
  for (const beast of beasts) {
    if (!pens.has(beast.enc)) pens.set(beast.enc, []);
    pens.get(beast.enc).push(beast);
  }
  return [...pens.values()];
}

export function createHerdPace({ most = HERD_AT_ONCE } = {}) {
  let seenAt = 0;
  let unseenAt = 0;
  return {
    turns(beasts, dt, isSeen) {
      if (beasts.length <= most) return [{ herd: beasts, dt }];
      const [seen, unseen] = [[], []];
      for (const herd of byPen(beasts)) (herd.some((beast) => beast.esc || beast.out || isSeen(beast)) ? seen : unseen).push(herd);
      const front = takeTurns(seen, seenAt, most);
      const back = takeTurns(unseen, unseenAt, UNSEEN_AT_ONCE);
      [seenAt, unseenAt] = [front.next, back.next];
      return [
        { herd: front.chosen, dt: Math.min(Math.max(SLOWEST, dt), dt / front.share) },
        { herd: unseen.length ? back.chosen : [], dt },
      ].filter(({ herd }) => herd.length);
    },
  };
}
