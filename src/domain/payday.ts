import { addDays, daysBetween, fromLocalDate, toLocalDate, type PlannerDate } from './dates.ts';
import { HOLIDAYS, type Holiday } from './holidays.ts';
import type { Profile } from './profile.ts';

/** One or two days of the month. Empty means not set. */
export type PaydayDays = number[];

export const PAYDAY_PRESETS: PaydayDays[] = [[15, 30], [5, 20]];

function isDayOff(date: PlannerDate, holidays: Holiday[]): boolean {
  const weekday = toLocalDate(date).getDay();
  return weekday === 0 || weekday === 6 || holidays.some((h) => h.date === date && h.type !== 'special_working' && !h.isTentative);
}

/** The first payday on or after `from`. Every view must use this, so they always agree. */
export function nextPayday(from: PlannerDate, days: PaydayDays, moveEarlier = true, holidays = HOLIDAYS): PlannerDate | null {
  const start = toLocalDate(from);
  // Two months ahead, because a payday on the 1st can move back into the month before it.
  const paydays = [0, 1, 2].flatMap((ahead) =>
    days.map((day) => {
      const lastDay = new Date(start.getFullYear(), start.getMonth() + ahead + 1, 0).getDate();
      let date = fromLocalDate(new Date(start.getFullYear(), start.getMonth() + ahead, Math.min(day, lastDay), 12));
      while (moveEarlier && isDayOff(date, holidays)) date = addDays(date, -1);
      return date;
    }),
  );
  return paydays.filter((date) => date >= from).sort()[0] ?? null;
}

type MarkSettings = Pick<Profile, 'payday' | 'movePayday' | 'showPeligro' | 'peligroDays'>;

/** Whether `date` is a payday, or in Petsa de Peligro just before one. */
export function paydayMark(date: PlannerDate, { payday, movePayday, showPeligro, peligroDays }: MarkSettings): 'sahod' | 'peligro' | null {
  const next = nextPayday(date, payday, movePayday);
  if (next === null) return null;
  if (next === date) return 'sahod';
  return showPeligro && daysBetween(date, next) <= peligroDays ? 'peligro' : null;
}

/** Adds or removes a day. A third pick replaces the oldest one. */
export const togglePayday = (days: PaydayDays, day: number): PaydayDays =>
  days.includes(day) ? days.filter((d) => d !== day) : [...days, day].slice(-2);
