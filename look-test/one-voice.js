export const isTrouble = (voice) => !!voice.neg && !!voice.act?.startsWith("enc:");
const costsMoney = (voice) => !!voice.neg && !voice.goal && /^(k|tab):/.test(voice.act || "");

export function sayable(opinions, { saving = false } = {}) {
  return opinions.filter((voice) => !voice.quiet && !(saving && costsMoney(voice))).sort((a, b) => !!b.blocks - !!a.blocks || isTrouble(b) - isTrouble(a) || b.w - a.w);
}

export function overheard(opinions, context) {
  const voices = sayable(opinions, context);
  return voices.some(isTrouble) ? voices.filter((voice) => !voice.neg || isTrouble(voice)) : voices;
}

export function dayReport({ balance, seen, born = [], grew = "", mostSeen = "", trouble = null, visit = null, offers = null }, say) {
  const call = trouble || visit || offers;
  const event = [seen, ...born, grew].find(Boolean) || (mostSeen && say.mostSeen(mostSeen));
  return { heading: balance == null ? "" : say.balance(Math.round(balance)), lines: [event, call?.text].filter(Boolean), act: call?.act || "" };
}

export function fameStep({ trouble, losing, complaint, renewal, canAdd }) {
  if (trouble) return { kind: "trouble", ...trouble };
  if (losing && complaint) return { kind: "complaint", ...complaint };
  if (renewal) return { kind: "renewal", ...renewal };
  return canAdd ? { kind: "add" } : null;
}
