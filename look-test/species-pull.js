import { SP } from "./animal-catalog.js";
import { DAY } from "./content/freeplay.js";

export const CROWDED = 4;
export const BLEND = DAY * 5;
export const SETTLE = DAY * 2;
export const EXPERTS_FROM = 3;
const BY_HEAD = { feliz: 5, regular: 2 };
const MODEST = 5;
const FAMOUS = 12;
const EXTRA = 1;
const HALF_HAPPY = 0.4;
const EXPERT_SHARE = 0.0125;
const MOST_OF_REST = 0.1;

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

export const pullOf = (sp) => Math.min(FAMOUS, Math.max(MODEST, MODEST + (SP[sp].price - 200) / 120));

const byHead = (_, { feliz, regular }) => feliz * BY_HEAD.feliz + regular * BY_HEAD.regular;

function byVariety(sp, { feliz, regular }) {
  const stars = Math.min(feliz, CROWDED);
  const fair = Math.min(regular, CROWDED - stars);
  return (stars + fair * HALF_HAPPY) * pullOf(sp) + (feliz - stars) * EXTRA;
}

const total = (kinds, worth) => [...kinds].reduce((people, [sp, kind]) => people + worth(sp, kind), 0);

export function beginFairPull(S, isNew) {
  if (S.fairPull != null) return false;
  S.fairPull = isNew ? (S.gt || 0) - BLEND : S.gt || 0;
  if (isNew) S.moodPull = S.fairPull;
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

const FULL_PAY = 0.75;
const LEAST_PAY = 0.4;
const BIG_ZOO = 30;

export function moodPay(S, groups) {
  const all = groups.reduce((sum, { cnt }) => sum + cnt, 0);
  if (!all) return 1;
  const happy = groups.reduce((sum, { cnt, mood }) => sum + (mood === "feliz" ? cnt : 0), 0) / all;
  const lost = (1 - LEAST_PAY) * (1 - Math.min(1, happy / FULL_PAY)) * Math.min(1, all / BIG_ZOO);
  return 1 - lost * blended((S.moodPull ??= S.gt || 0), S.gt || 0);
}

export const paidByMood = (before, costs, share) => Math.max(before * share, Math.min(before, costs + 1));

export function trackArrivals(S, present) {
  const before = S.arrived || {};
  S.arrived = Object.fromEntries([...present].map((sp) => [sp, before[sp] ?? (S.gt || 0)]));
}

export function expertsCost(S, { step, left }) {
  if (step < EXPERTS_FROM) return 0;
  S.experts ??= S.gt || 0;
  const settled = Object.entries(S.arrived || {}).filter(([, since]) => S.gt - since >= SETTLE);
  const full = settled.reduce((sum, [sp]) => sum + (SP[sp].price || 0) * EXPERT_SHARE, 0);
  return Math.min(full * blended(S.experts, S.gt), Math.max(0, left) * MOST_OF_REST);
}
