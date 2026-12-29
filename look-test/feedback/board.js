import { CHOICES } from "./report.js";

const KINDS = Object.keys(CHOICES);
const LEVEL = /^(free|[1-9][0-9]{0,2})$/;
const short = (value, longest) => (typeof value === "string" ? value.slice(0, longest) : "");

export function readRow(row) {
  if (!/^[a-z0-9]{20}$/.test(row?.id) || !KINDS.includes(row.kind) || !LEVEL.test(row.level)) return null;
  const { about, often } = CHOICES[row.kind];
  return {
    id: row.id,
    kind: row.kind,
    level: row.level,
    about: about.includes(row.about) ? row.about : "",
    often: often?.includes(row.often) ? row.often : "",
    text: short(row.text, 1500),
    name: short(row.name, 40),
    at: Number.isFinite(row.at) ? row.at : 0,
  };
}

const tally = (rows) => KINDS.map((kind) => [kind, rows.filter((row) => row.kind === kind).length]).filter(([, count]) => count);

export function boardOf(rows, only = "") {
  const levels = new Map();
  for (const row of rows) {
    if (only && row.kind !== only) continue;
    if (!levels.has(row.level)) levels.set(row.level, []);
    levels.get(row.level).push(row);
  }
  const groups = [...levels].map(([level, list]) => ({ level, name: list.find(({ name }) => name)?.name || "", rows: list.sort((a, b) => b.at - a.at), kinds: tally(list) }));
  return { total: rows.length, kinds: tally(rows), groups: groups.sort((a, b) => b.rows.length - a.rows.length || b.rows[0].at - a.rows[0].at) };
}

export function since(at, now) {
  const minutes = Math.max(0, Math.round((now - at) / 60000));
  if (minutes < 1) return "recién";
  if (minutes < 60) return `hace ${minutes} min`;
  if (minutes < 1440) return `hace ${Math.round(minutes / 60)} h`;
  const days = Math.round(minutes / 1440);
  return days === 1 ? "hace 1 día" : `hace ${days} días`;
}
