import { periodOf, type Period } from './bills.ts';
import { addDays, fromLocalDate, toLocalDate, type PlannerDate } from './dates.ts';
import { weekDates, weekStart } from './week.ts';

/** The month as 4 to 6 weeks, Monday to Sunday. Null is a blank box outside the month. */
export function monthGrid(period: Period): (PlannerDate | null)[][] {
  const weeks = [];
  for (let monday = weekStart(`${period}-01`); periodOf(monday) <= period; monday = addDays(monday, 7)) {
    weeks.push(weekDates(monday).map((date) => (periodOf(date) === period ? date : null)));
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
