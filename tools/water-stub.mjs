const kindOf = (level) => (level.flood ? "rio" : level.marsh ? (level.marsh.rain ? "lluvia" : "canal") : level.thaw ? "calor" : level.sun ? "sol" : null);
const none = () => false;

export const waterOf = (level, change = {}) =>
  kindOf(level) && {
    kind: kindOf(level), up: false, n: 0, ditches: 0, landing: false, crossing: null, swamps: none, soaks: none, later: none, nearer: none, iceAfter: () => 0, wetIn: none, onIce: none,
    digFor: () => [[0, 0]], free: 3, reeds: { c0: 0, r0: 0, w: 1, h: 1 }, iceLeft: 0, shadeSpot: () => [0, 0], proof: false, ...change, ...(kindOf(level) === "canal" && { up: false }),
  };

export const boatStub = (level, change = {}) => (level.boat ? { free: 3, canSail: true, over: false, ...change } : null);
export const lightOf = (level, change = {}) =>
  level.dim ? { lampOn: () => ({ c: 0, r: 0 }), screen: () => [1, 1], toLight: () => [1, 1], toRoad: () => [1, 1], brightest: () => null, ...change } : null;

export const jungleOf = (level, change = {}) =>
  level.jungle ? { spot: () => [1, 1], inTheWay: () => null, branches: () => [[0, 1]], trees: 0, big: 0, unseen: null, nextCrowd: 18, ...change } : null;

export const wildOf = (change = {}) => ({ rival: () => undefined, treesShort: () => 2, trail: () => [[3, 1]], climb: { joined: false, tired: null }, benchSpot: () => [1, 1], bowlsIn: () => true, wildLack: () => "trees", freed: () => false, ...change });
