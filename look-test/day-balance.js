const ledger = (S) => ({ earned: S.earned || 0, run: S.run || 0, fined: S.fined || 0 });

export function closeDay(S) {
  const now = ledger(S);
  const then = S.dayBook;
  S.dayBook = now;
  return then ? now.earned - then.earned - (now.run - then.run) - (now.fined - then.fined) : null;
}
