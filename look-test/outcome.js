const ROUTINE = new Set(["reponer", "reponerA", "sucio", "enfermo"]);
const signature = (needs) => needs.map(({ k, left, have }) => [k, left, have].join(":")).join();

export const moodsOf = (groups) =>
  groups.map((group) => {
    const needs = group.P.filter(({ k }) => !ROUTINE.has(k));
    return { id: group.e.id + "|" + group.k, cnt: group.cnt, needs: needs.map(({ k }) => k), sign: signature(needs), group: { ...group, P: needs } };
  });

export function judge({ before = [], after = [], refused = false, guided = false, offGoal = false }) {
  if (refused) return { tone: "warn", need: null };
  if (offGoal) return { tone: "warn", need: null, offGoal: true };
  const known = new Map(before.map((mood) => [mood.id, mood]));
  const unhappy = after.filter(({ needs }) => needs.length).sort((a, b) => b.needs.length - a.needs.length || b.cnt - a.cnt);
  const worse = unhappy.find(({ id, needs }) => known.has(id) && needs.some((need) => !known.get(id).needs.includes(need)));
  if (worse) return { tone: "warn", need: worse.group };
  if (unhappy.some(({ id, cnt }) => known.get(id)?.cnt > cnt)) return { tone: "info", need: null };
  const left = unhappy.find(({ id, cnt, sign }) => !known.has(id) || known.get(id).cnt !== cnt || known.get(id).sign !== sign);
  if (!left) return { tone: "good", need: null };
  return guided ? { tone: "info", need: null } : { tone: "warn", need: left.group };
}
