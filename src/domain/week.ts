import type { BillDue } from './bills.ts';
import { addDays, toLocalDate, type PlannerDate } from './dates.ts';
import type { Big3Item, Day, TimeBlock } from './day.ts';

/** The Monday of the week `date` is in. */
export const weekStart = (date: PlannerDate): PlannerDate => addDays(date, -((toLocalDate(date).getDay() + 6) % 7));

/** Monday to Sunday. */
export const weekDates = (monday: PlannerDate): PlannerDate[] => [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(monday, i));

export type DueBill = BillDue & { paid: boolean };
export type WeekItem = { kind: 'big3'; item: Big3Item } | { kind: 'block'; block: TimeBlock } | { kind: 'bill'; bill: DueBill };

/** Everything Week shows for a day, most important first: Big 3, time blocks by hour, then bills. */
export const weekItems = (day: Day, due: DueBill[]): WeekItem[] => [
  ...day.big3.map((item) => ({ kind: 'big3' as const, item })),
  ...[...day.blocks].sort((a, b) => a.hour - b.hour).map((block) => ({ kind: 'block' as const, block })),
  ...due.map((bill) => ({ kind: 'bill' as const, bill })),
];
