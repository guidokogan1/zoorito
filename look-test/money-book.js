const SPAN = 60;
const LEAST = 6;

export const INCOME = ["animals", "tickets", "stands", "other"];
export const COSTS = ["food", "crew", "upkeep", "ground", "experts", "fines"];

const tenths = (rate) => Math.round(rate * 10);

export function shareOut(amount, parts) {
  const whole = Object.values(parts).reduce((sum, part) => sum + part, 0);
  if (!whole) return { tickets: amount };
  return Object.fromEntries(Object.entries(parts).map(([source, part]) => [source, (amount * part) / whole]));
}

const listed = (sources, rates, sign) =>
  sources.map((source) => ({ source, tenths: sign * tenths(rates[source] || 0) })).filter((row) => row.tenths);

export function moneyLines(rates) {
  const income = listed(INCOME, rates, 1);
  const costs = listed(COSTS, rates, -1);
  const total = [...income, ...costs].reduce((sum, row) => sum + row.tenths, 0);
  const amount = ({ source, tenths: value }) => ({ source, rate: value / 10 });
  return { income: income.map(amount), costs: costs.map(amount), rate: total / 10 };
}

export function whyNoIncome({ income, animals, pens, reached, canPave }) {
  if (income.length) return null;
  if (!animals) return "empty";
  return pens && canPave && !reached ? "path" : "soon";
}

export function createMoneyBook({ span = SPAN, least = LEAST } = {}) {
  let totals = {};
  let notes = [];
  const add = (parts) => {
    for (const [source, amount] of Object.entries(parts)) totals[source] = (totals[source] || 0) + amount;
  };
  const reset = () => {
    totals = {};
    notes = [];
  };
  return {
    add,
    reset,
    note(time, { earned, fined }) {
      if (notes.length && time < notes.at(-1).time) reset();
      const booked = (totals.animals || 0) + (totals.tickets || 0) + (totals.stands || 0);
      notes.push({ time, totals: { ...totals, other: earned - booked, fines: fined } });
      while (notes.length > 2 && time - notes[1].time >= span) notes.shift();
    },
    rates(costsNow) {
      const first = notes[0];
      const last = notes.at(-1);
      if (!first || last.time - first.time < least) return costsNow;
      const seconds = last.time - first.time;
      return Object.fromEntries([...INCOME, ...COSTS].map((source) => [source, ((last.totals[source] || 0) - (first.totals[source] || 0)) / seconds]));
    },
  };
}
