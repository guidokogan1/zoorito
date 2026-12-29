export function createRecentRate({ span = 60, least = 6 } = {}) {
  let notes = [];
  return {
    note(time, flow) {
      if (notes.length && time < notes.at(-1).time) notes = [];
      notes.push({ time, flow });
      while (notes.length > 2 && time - notes[1].time >= span) notes.shift();
    },
    perSecond(time, flow) {
      const first = notes[0];
      if (!first || time - first.time < least) return null;
      return (flow - first.flow) / (time - first.time);
    },
    reset() {
      notes = [];
    },
  };
}
