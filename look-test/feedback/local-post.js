const SHELF = "zoorito-buzon-prueba";

export function createLocalPost({ storage = localStorage, now = () => Date.now() } = {}) {
  const all = () => JSON.parse(storage.getItem(SHELF) || "[]");
  const put = (list) => storage.setItem(SHELF, JSON.stringify(list));
  return {
    async send(report) {
      const list = all();
      if (!list.some(({ id }) => id === report.id)) put([...list, { ...report, at: now() }]);
    },
    async list() {
      return all()
        .map(({ save, shot, log, state, ...row }) => ({ ...row, name: JSON.parse(state).name || "" }))
        .sort((a, b) => b.at - a.at);
    },
    async read(id) {
      const found = all().find((one) => one.id === id);
      if (!found) return null;
      const { at, ...report } = found;
      return { report, at };
    },
    async remove(id) {
      put(all().filter((one) => one.id !== id));
    },
  };
}
