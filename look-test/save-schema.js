export const SAVE_VERSION = 2;

const migrations = {
  0: (save) => ({ ...save, v: 1 }),
  1: (save) => ({ ...save, cleaners: save.cleaners ?? save.keepers ?? 0, v: 2 }),
};

export function migrateSave(save) {
  if (!save || typeof save !== "object" || Array.isArray(save)) return null;
  let current = save;
  let version = Number.isInteger(current.v) ? current.v : 0;
  if (version > SAVE_VERSION) return null;
  while (version < SAVE_VERSION) {
    const step = migrations[version];
    if (!step) return null;
    current = step(current);
    version = current.v;
  }
  return current;
}

export const stampSave = (save) => ({ ...save, v: SAVE_VERSION });
