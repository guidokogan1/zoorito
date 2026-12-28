export const HAVE = "tengo";
export const LACK = "falta";
export const WANT = "quieren";
export const WANT_LIMIT = 5;

export function collectionOf(species, animals) {
  const living = new Set(animals.map((animal) => animal.sp));
  return {
    [HAVE]: species.filter((sp) => living.has(sp)),
    [LACK]: species.filter((sp) => !living.has(sp)),
  };
}

export function wantedOf(missing, { interest, canBring, asked }) {
  const open = missing.filter(canBring);
  const popular = [...open].sort((a, b) => interest(b) - interest(a));
  const first = open.includes(asked) ? [asked] : [];
  return [...new Set([...first, ...popular])].slice(0, WANT_LIMIT);
}
