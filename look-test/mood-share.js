const DOUBT = 10;

export function moodShare(praise, complaints) {
  const doubt = Math.min(DOUBT, complaints + Math.max(0, DOUBT - praise / 2));
  return Math.round((100 * (praise + DOUBT)) / (praise + DOUBT + complaints + doubt));
}
