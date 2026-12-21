const stroke = (d, size) =>
  '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" aria-hidden="true" class="zk-glyph" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';

export const GLYPHS = {
  x: "M6.5 6.5l11 11M17.5 6.5l-11 11",
  plus: "M12 5.5v13M5.5 12h13",
  check: "M5.5 12.5l4.2 4.2 8.8-9.4",
};

export const glyph = (name, size = 20) => stroke(GLYPHS[name], size);
