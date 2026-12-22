const BOLD = {
  x: "<path d=\"M70 70l116 116M186 70L70 186\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"44\" stroke-linecap=\"round\"/>",
  plus: "<path d=\"M228,128a12,12,0,0,1-12,12H140v76a12,12,0,0,1-24,0V140H40a12,12,0,0,1,0-24h76V40a12,12,0,0,1,24,0v76h76A12,12,0,0,1,228,128Z\"/>",
  check: "<path d=\"M52 134l50 50L206 80\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"44\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>",
};

export const glyph = (name, size = 20) =>
  '<svg viewBox="0 0 256 256" width="' + size + '" height="' + size + '" aria-hidden="true" class="zk-glyph" fill="currentColor">' + BOLD[name] + "</svg>";
