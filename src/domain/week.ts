import type { BillDue } from './bills.ts';
import { addDays, toLocalDate, type PlannerDate } from './dates.ts';
import type { Big3Item, Day, TimeBlock } from './day.ts';

/** The first day in Week. 0 is Sunday, 1 is Monday. Month has its own, `MONTH_STARTS_ON`. */
export const WEEK_STARTS_ON = 0;

/** The first day of the week `date` is in. */
export const weekStart = (date: PlannerDate, startsOn: number): PlannerDate => addDays(date, -((toLocalDate(date).getDay() + 7 - startsOn) % 7));

/** The 7 days from `start`. */
export const weekDates = (start: PlannerDate): PlannerDate[] => [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(start, i));

export type DueBill = BillDue & { paid: boolean };
export type WeekItem = { kind: 'big3'; item: Big3Item } | { kind: 'block'; block: TimeBlock } | { kind: 'bill'; bill: DueBill };

/** Everything Week shows for a day, most important first: Big 3, time blocks by hour, then bills. */
export const weekItems = (day: Day, due: DueBill[]): WeekItem[] => [
  ...day.big3.map((item) => ({ kind: 'big3' as const, item })),
  ...[...day.blocks].sort((a, b) => a.hour - b.hour).map((block) => ({ kind: 'block' as const, block })),
  ...due.map((bill) => ({ kind: 'bill' as const, bill })),
];
