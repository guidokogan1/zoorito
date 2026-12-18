const TIER_RANK = { info: 0, warn: 1, alert: 2 };

export function createInbox({ limit = 30, clock = () => Date.now() } = {}) {
  let items = [];

  function push({ key, text, tier = "info" }) {
    const at = clock();
    const existing = items.find((item) => item.key === key);
    if (existing) {
      existing.count += 1;
      existing.text = text;
      existing.at = at;
      existing.read = false;
      if (TIER_RANK[tier] > TIER_RANK[existing.tier]) existing.tier = tier;
      return existing;
    }
    const item = { key, text, tier, count: 1, at, read: false };
    items.push(item);
    if (items.length > limit) items = items.slice(items.length - limit);
    return item;
  }

  return {
    push,
    list: () => [...items].sort((a, b) => b.at - a.at),
    unread: () => items.filter((item) => !item.read).length,
    markAllRead: () => items.forEach((item) => (item.read = true)),
    clear: () => (items = []),
  };
}
