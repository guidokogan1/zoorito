const cellOf = (key) => key.split(",").map(Number);

export function footprint(state) {
  const things = new Map();
  for (const [family, list] of [["o:", state.objs], ["d:", state.deco]]) for (const { t, c, r } of list || []) things.set(family + t + "@" + c + "," + r, [family + t, c, r]);
  return {
    pens: new Map((state.encs || []).map(({ id, c0, r0, w, h }) => [id, { c0, r0, w, h }])),
    animals: new Map((state.anims || []).map(({ id, sp, enc }) => [id, { sp, enc }])),
    things,
    floor: { ...state.terr },
    paths: { ...state.paths },
    heights: { ...state.hgt },
  };
}

export const marksOf = (state) =>
  [state.spent, state.nid, state.encs?.length, state.anims?.length, state.objs?.length, state.deco?.length].join();

function tally() {
  const found = new Map();
  return {
    count(kind, words, cell) {
      const id = kind + words;
      if (!found.has(id)) found.set(id, { kind, words, cell, count: 0 });
      found.get(id).count++;
    },
    list: () => [...found.values()],
  };
}

const sizeOf = ({ w, h }) => `Corral ${w}×${h}`;

export function changesBetween(was, is, nameOf) {
  const seen = tally();
  const penCell = (print, id) => {
    const pen = print.pens.get(id);
    return pen ? [pen.c0, pen.r0] : null;
  };
  for (const [id, pen] of is.pens) {
    const old = was.pens.get(id);
    if (!old) seen.count("put", sizeOf(pen), [pen.c0, pen.r0]);
    else if (old.w !== pen.w || old.h !== pen.h) seen.count("resize", sizeOf(pen), [pen.c0, pen.r0]);
    else if (old.c0 !== pen.c0 || old.r0 !== pen.r0) seen.count("move", sizeOf(pen), [pen.c0, pen.r0]);
  }
  for (const [id, pen] of was.pens) if (!is.pens.has(id)) seen.count("take", sizeOf(pen), [pen.c0, pen.r0]);
  for (const [id, { sp, enc }] of is.animals) {
    const old = was.animals.get(id);
    if (!old) seen.count("put", nameOf("a:" + sp), penCell(is, enc));
    else if (old.enc !== enc) seen.count("move", nameOf("a:" + sp), penCell(is, enc));
  }
  for (const [id, { sp, enc }] of was.animals) if (!is.animals.has(id)) seen.count("take", nameOf("a:" + sp), penCell(was, enc));
  for (const [id, [tool, c, r]] of is.things) if (!was.things.has(id)) seen.count("put", nameOf(tool), [c, r]);
  for (const [id, [tool, c, r]] of was.things) if (!is.things.has(id)) seen.count("take", nameOf(tool), [c, r]);
  for (const [key, floor] of Object.entries(is.floor)) if (was.floor[key] !== floor) seen.count("paint", nameOf("p:" + floor), cellOf(key));
  for (const key of Object.keys(is.paths)) if (!was.paths[key]) seen.count("put", nameOf("camino"), cellOf(key));
  for (const key of Object.keys(was.paths)) if (!is.paths[key]) seen.count("take", nameOf("camino"), cellOf(key));
  for (const key of new Set([...Object.keys(is.heights), ...Object.keys(was.heights)]))
    if ((is.heights[key] || 0) !== (was.heights[key] || 0)) seen.count("paint", nameOf((is.heights[key] || 0) > (was.heights[key] || 0) ? "h:subir" : "h:bajar"), cellOf(key));
  return seen.list();
}
