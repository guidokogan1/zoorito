export const GRACE_MS = 5000;
const PROMISE_MS = 15000;

export function createGrace({ now = () => performance.now() } = {}) {
  const bought = new Map();

  const paidFor = (key) => {
    const buy = bought.get(key);
    if (!buy) return null;
    if (now() < buy.until) return buy.paid;
    bought.delete(key);
    return null;
  };

  return {
    mark: (key, paid) => bought.set(key, { paid, until: now() + GRACE_MS }),
    back: (key, later) => paidFor(key) ?? later,
    promise(key, later) {
      const paid = paidFor(key);
      if (paid === null) return later;
      const buy = bought.get(key);
      if (!buy.promised) Object.assign(buy, { promised: true, until: now() + PROMISE_MS });
      return paid;
    },
    forget: (key) => bought.delete(key),
    clear: () => bought.clear(),
  };
}
