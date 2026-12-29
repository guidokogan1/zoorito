const SHELF = "zoorito-buzon-salida";
const TALLY = "zoorito-buzon-cuenta";
const KEPT = 2;
const PER_DAY = 10;
const TRIES = 5;
const DAY = 864e5;

export function createOutbox({ post, storage = localStorage, now = () => Date.now() }) {
  const read = (shelf, empty) => {
    try {
      return JSON.parse(storage.getItem(shelf)) ?? empty;
    } catch {
      return empty;
    }
  };
  const write = (shelf, value) => {
    try {
      storage.setItem(shelf, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  };
  const waiting = () => {
    const list = read(SHELF, []);
    return Array.isArray(list) ? list : [];
  };
  const recent = () => {
    const list = read(TALLY, []);
    return (Array.isArray(list) ? list : []).filter((at) => now() - at < DAY);
  };
  const keep = (report) => {
    const list = waiting();
    if (list.length >= KEPT) return false;
    return write(SHELF, [...list, { report, tries: 0 }]) || write(SHELF, [...list, { report: { ...report, shot: "" }, tries: 0 }]);
  };
  let sending = null;

  const flush = async () => {
    for (const { report } of waiting()) {
      const others = () => waiting().filter((one) => one.report.id !== report.id);
      try {
        await post.send(report);
        write(SHELF, others());
      } catch (error) {
        if (error.code === "waiting") return;
        write(SHELF, waiting().map((one) => (one.report.id === report.id ? { ...one, tries: one.tries + 1 } : one)).filter(({ tries }) => tries < TRIES));
      }
    }
  };

  return {
    get waiting() {
      return waiting().length;
    },
    async submit(report) {
      const today = recent();
      if (today.length >= PER_DAY) return "enough";
      const count = () => write(TALLY, [...today, now()]);
      try {
        await post.send(report);
        count();
        return "sent";
      } catch (error) {
        if (error.code !== "waiting" || !keep(report)) return "failed";
        count();
        return "kept";
      }
    },
    flush() {
      sending ||= flush().finally(() => (sending = null));
      return sending;
    },
  };
}
