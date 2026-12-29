import { DAY, catIndex } from "./content/freeplay.js";

export const PARTS = 3;
export const PART_TIME = DAY / PARTS;
export const WORKS_FROM = 1;
export const SPARE = 1.2;
export const RICH = 2;
export const TRAIN_CROWD = 1.2;
export const CREW_PACE = 2;
export const WORKS = [
  { id: "school", part: 8000, icon: "bus" },
  { id: "crew", part: 35000, icon: "escoba" },
  { id: "train", part: 100000, icon: "gente" },
];

const paidIn = (S, id) => S.works?.[id]?.paid || 0;
const lastPaid = (S, id) => S.works?.[id]?.at ?? 0;
const isRaised = (S, id) => (S.gt || 0) - lastPaid(S, id) >= PART_TIME;

export const isOpen = (S, id) => !!S?.works?.[id]?.open;

export function workNow(S) {
  const work = catIndex(S.renown) >= WORKS_FROM && WORKS.find(({ id }) => !isOpen(S, id));
  if (!work) return null;
  const paid = paidIn(S, work.id);
  return { ...work, paid, building: paid > 0 && !isRaised(S, work.id) };
}

export const canPay = (work) => !!work && !work.building && work.paid < PARTS;

export function layPart(S, id) {
  S.works = { ...S.works, [id]: { paid: paidIn(S, id) + 1, at: S.gt || 0 } };
}

export function openWork(S) {
  const work = workNow(S);
  if (!work || work.paid < PARTS || work.building) return null;
  S.works = { ...S.works, [work.id]: { ...S.works[work.id], open: true } };
  return work.id;
}

export const worksInSight = (S) => WORKS.map(({ id }) => ({ id, paid: paidIn(S, id), building: !isOpen(S, id) && !isRaised(S, id) })).filter(({ paid }) => paid > 0);
