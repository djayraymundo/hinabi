import { addDays, toLocalDate, type PlannerDate } from './dates.ts';
import type { TimeBlock } from './day.ts';

/** The Monday of the week `date` is in. */
export const weekStart = (date: PlannerDate): PlannerDate => addDays(date, -((toLocalDate(date).getDay() + 6) % 7));

/** Monday to Sunday. */
export const weekDates = (monday: PlannerDate): PlannerDate[] => [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(monday, i));

/** The earliest `max` plans of the day, and how many are left out. */
export function firstBlocks(blocks: TimeBlock[], max = 2): { shown: TimeBlock[]; more: number } {
  return { shown: [...blocks].sort((a, b) => a.hour - b.hour).slice(0, max), more: Math.max(0, blocks.length - max) };
}
