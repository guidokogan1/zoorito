const HALF = 1;
const SUMMIT = 0.34;
const HILLOCK = 0.48;
const SHELF = 0.66;
const FLARE = 0.36;
const RUN = 0.52;
const WALL_FOOT = 0.78;
const WALL_RUN = 0.3;
const SIDES = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] };

const ease = (t) => t * t * (3 - 2 * t);

export function stepsAt(px, pz, { heightAt, isShelf = () => false }) {
  const [c0, r0] = [Math.round(px / 2), Math.round(pz / 2)];
  const near = [];
  let top = 0;
  for (let c = c0 - 1; c <= c0 + 1; c++)
    for (let r = r0 - 1; r <= r0 + 1; r++) {
      const height = heightAt(c, r);
      if (!height) continue;
      top = Math.max(top, height);
      const beside = {};
      for (const [side, [a, b]] of Object.entries(SIDES)) beside[side] = heightAt(c + a, r + b);
      near.push({ dx: px - c * 2, dz: pz - r * 2, height, beside, summit: isShelf(c, r) ? SHELF : height === 1 ? HILLOCK : SUMMIT });
    }
  let steps = 0;
  for (let level = 1; level <= top; level++) {
    let best = 0;
    for (const { dx, dz, height, beside, summit } of near) {
      if (height < level) continue;
      const beyond = (far, neighbour) => {
        if (neighbour === null) return Math.max(0, far - (WALL_FOOT - WALL_RUN)) / WALL_RUN;
        const reach = neighbour >= level ? HALF : summit + FLARE * (height - level);
        return Math.max(0, far - reach) / RUN;
      };
      const out = Math.hypot(beyond(Math.abs(dx), dx > 0 ? beside.east : beside.west), beyond(Math.abs(dz), dz > 0 ? beside.south : beside.north));
      best = Math.max(best, 1 - out);
    }
    if (best > 0) steps += level === top ? ease(best) : best;
  }
  return steps;
}
