const before = (a, b) => a.cost < b.cost || (a.cost === b.cost && a.turn < b.turn);

export function createCheapestFirst() {
  const heap = [];
  let turns = 0;

  function rise(i) {
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (!before(heap[i], heap[up])) return;
      [heap[i], heap[up]] = [heap[up], heap[i]];
      i = up;
    }
  }

  function sink(i) {
    for (;;) {
      const [left, right] = [2 * i + 1, 2 * i + 2];
      let least = i;
      if (left < heap.length && before(heap[left], heap[least])) least = left;
      if (right < heap.length && before(heap[right], heap[least])) least = right;
      if (least === i) return;
      [heap[i], heap[least]] = [heap[least], heap[i]];
      i = least;
    }
  }

  return {
    get size() {
      return heap.length;
    },
    put(cost, c, r) {
      heap.push({ cost, turn: turns++, c, r });
      rise(heap.length - 1);
    },
    take() {
      const first = heap[0];
      const last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        sink(0);
      }
      return first;
    },
  };
}
