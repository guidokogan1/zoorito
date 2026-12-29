const SHELF = "zoorito-buzon-prueba";

export function createLocalPost({ storage = localStorage, page = 200, now = () => Date.now() } = {}) {
  const all = () => JSON.parse(storage.getItem(SHELF) || "[]");
  const put = (list) => storage.setItem(SHELF, JSON.stringify(list));
  return {
    async send(report) {
      const list = all();
      if (!list.some(({ id }) => id === report.id)) put([...list, { ...report, at: now() }]);
    },
    async list(after = Infinity) {
      const rows = all()
        .map(({ save, shot, log, state, ...row }) => row)
        .sort((a, b) => b.at - a.at)
        .filter(({ at }) => at < (after ?? Infinity));
      return { rows: rows.slice(0, page), next: rows.length > page ? rows[page - 1].at : null };
    },
    async read(id) {
      const found = all().find((one) => one.id === id);
      if (!found) return null;
      const { at, ...report } = found;
      return { report, at };
    },
    async remove(ids, done = () => {}) {
      put(all().filter(({ id }) => !ids.includes(id)));
      done(ids);
    },
  };
}
