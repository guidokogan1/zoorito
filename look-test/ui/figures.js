const LOCALE = "es-AR";

export const whole = (amount) => Math.floor(amount).toLocaleString(LOCALE);
export const tenth = (amount) => (Math.round(amount * 10) / 10).toLocaleString(LOCALE, { maximumFractionDigits: 1 });

const signOf = (amount) => (Math.round(amount * 10) < 0 ? "−" : "+");

export const money = (amount) => (amount < 0 ? "−" : "") + "$" + whole(Math.abs(amount));
export const wage = (amount) => "$" + tenth(amount) + "/s";
export const moneyRate = (amount) => signOf(amount) + wage(Math.abs(amount));
export const coinRate = (amount) => signOf(amount) + tenth(Math.abs(amount)) + "/s";
export const tally = (have, need) => have + "/" + need;

export const joinFigures = (sentence) =>
  String(sentence)
    .replace(/(?<![\p{L}\d])(\p{L}{1,2}) (?=\d)/gu, "$1\u00a0")
    .replace(/(\d) (?=\p{L})/gu, "$1\u00a0");
