const at = (c, r) => c + "," + r;

function byCell(things) {
  const cells = new Map();
  for (const thing of things) {
    const k = at(thing.c, thing.r);
    if (!cells.has(k)) cells.set(k, thing);
  }
  return cells;
}

function penCells(pens) {
  const cells = new Map();
  for (const pen of pens)
    for (let c = pen.c0; c < pen.c0 + pen.w; c++)
      for (let r = pen.r0; r < pen.r0 + pen.h; r++) {
        const k = at(c, r);
        if (!cells.has(k)) cells.set(k, pen);
      }
  return cells;
}

export function createYard() {
  let open = null;
  return {
    get open() {
      return !!open;
    },
    during({ encs, deco, objs }, work) {
      if (open) return work();
      open = { pens: penCells(encs), deco: byCell(deco || []), objs: byCell(objs) };
      try {
        return work();
      } finally {
        open = null;
      }
    },
    pen: (c, r) => open.pens.get(at(c, r)),
    deco: (c, r) => open.deco.get(at(c, r)),
    care: (c, r) => open.objs.get(at(c, r)),
  };
}

export function firstOf(list, fits, tries, random = Math.random) {
  const left = [...list];
  for (let i = 0; i < tries && left.length; i++) {
    const [one] = left.splice(Math.floor(random() * left.length), 1);
    if (fits(one)) return [one];
  }
  return [];
}
