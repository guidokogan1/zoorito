const SCREEN = { ArrowRight: [1, -1], ArrowDown: [-1, -1], ArrowLeft: [-1, 1], ArrowUp: [1, 1] };
const AXES = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const STRIDE = 4;

export function arrowStep(name, angle) {
  const [right, up] = SCREEN[name];
  const agrees = ([c, r]) => (c * Math.cos(angle) - r * Math.sin(angle)) * right - (c * Math.sin(angle) + r * Math.cos(angle)) * up;
  return AXES.reduce((best, axis) => (agrees(axis) > agrees(best) + 1e-6 ? axis : best));
}

const within = (value, low, high) => Math.max(low, Math.min(high, value));

export function createKeyCursor({ home, bounds, angle, canMark, act, menu, stretch, finish, drop, show, hide }) {
  let on = false;
  let cell = null;
  let mark = null;

  const paint = () => {
    show(cell, mark);
    if (mark) stretch(mark, cell);
  };

  const move = ([dc, dr], far) => {
    const { minC, maxC, minR, maxR } = bounds();
    cell = [within(cell[0] + dc * far, minC, maxC), within(cell[1] + dr * far, minR, maxR)];
    paint();
  };

  const close = () => {
    const from = mark;
    mark = null;
    finish(from, cell);
  };

  const release = () => {
    if (!mark) return false;
    mark = null;
    drop();
    return true;
  };

  return {
    get on() {
      return on;
    },
    get marking() {
      return !!mark;
    },
    get cell() {
      return cell;
    },
    enter() {
      on = true;
      cell ??= home();
      paint();
    },
    leave() {
      release();
      on = false;
      hide();
    },
    reset() {
      release();
      cell = null;
    },
    goTo(next) {
      release();
      cell = [...next];
      if (on) paint();
    },
    repaint: () => on && paint(),
    press({ key, shiftKey }) {
      if (!on || !cell) return false;
      if (SCREEN[key]) move(arrowStep(key, angle()), shiftKey ? STRIDE : 1);
      else if (key === " " && !mark && canMark(cell)) {
        mark = [...cell];
        paint();
      } else if (key === "Enter" || key === " ") {
        if (mark) close();
        else act(cell);
      } else if (key === "ContextMenu" || (key === "F10" && shiftKey)) menu(cell);
      else if (key === "Escape") return release();
      else return false;
      return true;
    },
  };
}
