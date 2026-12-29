import { DAY } from "./content/freeplay.js";

export const CROWDED = 4;
export const BLEND = DAY * 5;
export const SETTLE = DAY * 2;
export const EXPERTS_FROM = 3;
const FIRST = { feliz: 5, regular: 2 };
const EXTRA = { feliz: 1, regular: 0 };
const EXPERT_SHARE = 0.05;
const MOST_OF_REST = 0.5;

const blended = (since, gt) => Math.min(1, Math.max(0, (gt - since) / BLEND));

const headcount = (groups) => {
  const kinds = new Map();
  for (const { k, mood, cnt } of groups) {
    const kind = kinds.get(k) || { feliz: 0, regular: 0 };
    if (mood in kind) kind[mood] += cnt;
    kinds.set(k, kind);
  }
  return kinds;
};

const byHead = ({ feliz, regular }) => feliz * FIRST.feliz + regular * FIRST.regular;

function byVariety({ feliz, regular }) {
  const stars = Math.min(feliz, CROWDED);
  const fair = Math.min(regular, CROWDED - stars);
  return stars * FIRST.feliz + (feliz - stars) * EXTRA.feliz + fair * FIRST.regular + (regular - fair) * EXTRA.regular;
}

const total = (kinds, worth) => [...kinds.values()].reduce((people, kind) => people + worth(kind), 0);

export function beginFairPull(S, isNew) {
  if (S.fairPull != null) return false;
  S.fairPull = isNew ? (S.gt || 0) - BLEND : S.gt || 0;
  return !isNew;
}

export const fairNow = (S) => blended(S.fairPull ?? S.gt ?? 0, S.gt || 0);

export const worthOf = (S, penSeen) => (penSeen ? 1 : 1 - fairNow(S));

export function peoplePulled(S, groups, seen) {
  const now = fairNow(S);
  const inSight = seen ? groups.filter((group) => seen.has(group.e.id)) : groups;
  return total(headcount(groups), byHead) * (1 - now) + total(headcount(inSight), byVariety) * now;
}

export const hasEnough = (groups, sp) => (headcount(groups).get(sp)?.feliz || 0) > CROWDED;

export function trackArrivals(S, present) {
  const before = S.arrived || {};
  S.arrived = Object.fromEntries([...present].map((sp) => [sp, before[sp] ?? (S.gt || 0)]));
}

export function expertsCost(S, SP, { step, left }) {
  if (step < EXPERTS_FROM) return 0;
  S.experts ??= S.gt || 0;
  const settled = Object.entries(S.arrived || {}).filter(([, since]) => S.gt - since >= SETTLE);
  const full = settled.reduce((sum, [sp]) => sum + (SP[sp].price || 0) * EXPERT_SHARE, 0);
  return Math.min(full * blended(S.experts, S.gt), Math.max(0, left) * MOST_OF_REST);
}
