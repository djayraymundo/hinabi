/** A local calendar date, `YYYY-MM-DD`. Never build one from a UTC timestamp. */
export type PlannerDate = string;

const pad = (n: number) => String(n).padStart(2, '0');

export function fromLocalDate(d: Date): PlannerDate {
  return `${String(d.getFullYear()).padStart(4, '0')}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Noon, so a clock change can never push it into the next or previous day. */
export function toLocalDate(date: PlannerDate): Date {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export function addDays(date: PlannerDate, days: number): PlannerDate {
  const d = toLocalDate(date);
  d.setDate(d.getDate() + days);
  return fromLocalDate(d);
}

/** Whole days from `a` to `b`. */
export function daysBetween(a: PlannerDate, b: PlannerDate): number {
  return Math.round((toLocalDate(b).getTime() - toLocalDate(a).getTime()) / 86_400_000);
}
