const EVERY = 10;
const MOST = 2;

export const mayAsk = ({ level, from, last, refused }) => level >= from && refused < MOST && (last == null || level - last >= EVERY);
