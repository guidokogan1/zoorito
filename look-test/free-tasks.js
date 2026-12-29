import { CATS, catIndex } from "./content/freeplay.js";

export const TRIAL = 60;
export const PROUD = 8;
export const COOL_SHARE = 0.8;
export const MESS = 3;

const coolShare = ({ happy, animals }) => (animals ? happy / animals : 0);

export const TASKS = [
  { id: "variety", need: 3, have: (zoo) => zoo.happyKinds, act: "tab:animales" },
  { id: "cub", need: PROUD, have: (zoo) => zoo.bestPair, act: "pair" },
  { id: "clean", trial: true, need: MESS, have: (zoo, trial) => trial.mess - zoo.mess },
  { id: "heat", trial: true, need: 10, have: (zoo) => coolShare(zoo) * 10, pass: (zoo) => coolShare(zoo) >= COOL_SHARE },
];

export function settleTasks(S) {
  if (!Array.isArray(S.asks)) S.asks = TASKS.slice(0, catIndex(S.renown)).map((task) => task.id);
}

export function taskOf(S) {
  const task = TASKS[catIndex(S.renown)];
  return task && !S.asks?.includes(task.id) ? task : null;
}

export const fameCeiling = (S) => (taskOf(S) ? CATS[catIndex(S.renown) + 1].at - 1 : Infinity);

export const fameWaits = (S) => !!taskOf(S) && S.renown >= fameCeiling(S);

export function progressOf(S, zoo) {
  const task = taskOf(S);
  if (!task) return null;
  const running = S.trial?.id === task.id ? S.trial : null;
  const need = running?.mess || task.need;
  const have = task.trial && !running ? 0 : Math.max(0, Math.min(need, Math.floor(task.have(zoo, running))));
  return { id: task.id, have, need, act: task.act || "", start: !!task.trial && !running, left: running ? Math.max(0, Math.ceil(running.until - S.gt)) : 0 };
}

export function startTrial(S, { mess = 0 } = {}) {
  const task = taskOf(S);
  if (!task?.trial || S.trial) return null;
  S.trial = { id: task.id, until: (S.gt || 0) + TRIAL, ...(mess && { mess }) };
  return S.trial;
}

export function tendTask(S, zoo) {
  const task = taskOf(S);
  if (S.trial && S.trial.id !== task?.id) S.trial = null;
  if (!task || (task.trial && !S.trial)) return null;
  const passed = task.pass ? task.pass(zoo) : task.have(zoo, S.trial) >= (S.trial?.mess || task.need);
  if (!passed && (!task.trial || S.gt < S.trial.until)) return null;
  if (passed) S.asks.push(task.id);
  S.trial = null;
  return { id: task.id, done: passed };
}
