const EPS = 1e-6;

const halfway = ({ have = 0, need = 0 }) => (need ? Math.min(1, have / need) / 2 : 0);
export const troubleOf = ({ mood, score, sc, P }) => ({ mood, score, trouble: sc - P.reduce((sum, problem) => sum + halfway(problem), 0) });

export function moodChange(was, now) {
  if (!was) return { face: now.mood === "feliz" ? "feliz" : "triste" };
  const content = was.mood === "feliz" && now.mood === "feliz";
  const eased = content || Math.abs(was.trouble - now.trouble) < EPS ? 0 : was.trouble - now.trouble;
  const step = Math.sign(now.score - was.score || eased);
  if (!step) return null;
  return step > 0 ? { face: "feliz", way: "up" } : { face: "triste", way: "down" };
}
