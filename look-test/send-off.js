export function createSendOff({ points, speed, wait = 0 }) {
  const state = { x: points[0][0], z: points[0][1], heading: 0, moving: false, done: points.length < 2 };
  let left = wait;
  let leg = 1;

  function advance(dt) {
    const waited = Math.min(left, dt);
    left -= waited;
    let reach = (dt - waited) * speed;
    state.moving = reach > 0 && !state.done;
    while (reach > 0 && !state.done) {
      const [x, z] = points[leg];
      const [dx, dz] = [x - state.x, z - state.z];
      const gap = Math.hypot(dx, dz);
      if (gap > 1e-6) state.heading = Math.atan2(dx, dz);
      if (gap > reach) {
        state.x += (dx / gap) * reach;
        state.z += (dz / gap) * reach;
        return state;
      }
      [state.x, state.z] = [x, z];
      reach -= gap;
      leg += 1;
      state.done = leg >= points.length;
    }
    return state;
  }

  return { advance, state };
}
