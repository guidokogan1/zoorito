const DAY = 1440;
const OPENING = 540;
const PER_SECOND = 4;
const COMFORTABLE = 7;
const CALM_ODDS = 0.25;

export const dayOf = (seconds) => Math.floor((OPENING + seconds * PER_SECOND) / DAY);

export const mayEscape = (seconds) => dayOf(seconds) >= 1;

export const oddsOf = (score) => (score >= COMFORTABLE ? CALM_ODDS : 1);

export function someoneLeaves(scores, random = Math.random) {
  if (!scores.length) return false;
  const average = scores.reduce((sum, score) => sum + oddsOf(score), 0) / scores.length;
  return random() < average;
}

export function whoLeaves(animals, scoreOf, random = Math.random) {
  const total = animals.reduce((sum, animal) => sum + oddsOf(scoreOf(animal)), 0);
  let draw = random() * total;
  return animals.find((animal) => (draw -= oddsOf(scoreOf(animal))) < 0) || animals.at(-1);
}
