const key = (c, r) => `${c},${r}`;

export function owned(w, h, cells, c, r) {
  return (c >= 0 && c < w && r >= 0 && r < h) || !!cells?.[key(c, r)];
}

export function limits(w, h, land) {
  const extraW = Math.max(0, land.mw - w);
  return { minC: -Math.floor(extraW / 2), maxC: w + Math.ceil(extraW / 2) - 1,
    minR: h - land.mh, maxR: h - 1 };
}

export function canBuy(w, h, land, cells, c, r) {
  if (!land || owned(w, h, cells, c, r)) return false;
  const b = limits(w, h, land);
  return c >= b.minC && c <= b.maxC && r >= b.minR && r <= b.maxR &&
    [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => owned(w, h, cells, c + dc, r + dr));
}

export function plotCells(w, h, cells) {
  const out = [];
  for (let c = 0; c < w; c++) for (let r = 0; r < h; r++) out.push([c, r]);
  for (const k of Object.keys(cells || {})) {
    const [c, r] = k.split(',').map(Number);
    if (Number.isInteger(c) && Number.isInteger(r) && !(c >= 0 && c < w && r >= 0 && r < h)) out.push([c, r]);
  }
  return out;
}

export function outerCells(w, h, cells) {
  const out = new Map();
  for (const [c, r] of plotCells(w, h, cells))
    for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
      const x = c + dc, y = r + dr;
      if (!owned(w, h, cells, x, y)) out.set(key(x, y), [x, y]);
    }
  return [...out.values()];
}

export function entranceCells(w, h) {
  const left = Math.floor((w - 1) / 2), right = Math.ceil((w - 1) / 2);
  const out = [];
  for (let r = h + 1; r <= h + 45; r++) {
    out.push([left, r]);
    if (right !== left) out.push([right, r]);
  }
  return out;
}

export function plotBounds(w, h, cells) {
  let minC = 0, minR = 0, maxC = w - 1, maxR = h - 1;
  for (const [c, r] of plotCells(w, h, cells)) {
    minC = Math.min(minC, c); maxC = Math.max(maxC, c);
    minR = Math.min(minR, r); maxR = Math.max(maxR, r);
  }
  return { minC, minR, maxC, maxR };
}
