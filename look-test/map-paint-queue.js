export function createPaintQueue(open = () => new Worker(new URL("./map-paint-worker.js", import.meta.url), { type: "module" })) {
  let worker = null;
  let broken = false;
  let busy = null;
  let count = 0;
  const give = () => {
    broken = true;
    busy = null;
    worker?.terminate();
  };
  function start() {
    try {
      worker = open();
      worker.onerror = give;
      worker.onmessage = ({ data }) => {
        if (busy?.id !== data.id) return;
        const { done } = busy;
        if (data.shrink === 1) busy = null;
        done(data.pixels, data.shrink);
      };
    } catch {
      give();
    }
  }
  return {
    paint(site, done) {
      if (!worker && !broken) start();
      if (broken) return false;
      if (busy) return true;
      busy = { id: ++count, done };
      worker.postMessage({ id: count, ...site });
      return true;
    },
  };
}
