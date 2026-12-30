import { periodOf, type Period } from './bills.ts';
import { addDays, fromLocalDate, toLocalDate, type PlannerDate } from './dates.ts';
import { weekDates, weekStart } from './week.ts';

/** The first column in Month. 0 is Sunday, 1 is Monday. Week has its own, `WEEK_STARTS_ON`. */
export const MONTH_STARTS_ON = 0;

/** The month as 4 to 6 weeks, from `MONTH_STARTS_ON`. Null is a blank box outside the month. */
export function monthGrid(period: Period): (PlannerDate | null)[][] {
  const weeks = [];
  for (let start = weekStart(`${period}-01`, MONTH_STARTS_ON); periodOf(start) <= period; start = addDays(start, 7)) {
    weeks.push(weekDates(start).map((date) => (periodOf(date) === period ? date : null)));
  }
  return weeks;
}

export function addMonths(period: Period, months: number): Period {
  const first = toLocalDate(`${period}-01`);
  return periodOf(fromLocalDate(new Date(first.getFullYear(), first.getMonth() + months, 1, 12)));
}

/** Whole months from `a` to `b`. */
export function monthsBetween(a: Period, b: Period): number {
  const count = (period: Period) => Number(period.slice(0, 4)) * 12 + Number(period.slice(5));
  return count(b) - count(a);
}
